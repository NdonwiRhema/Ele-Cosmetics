"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeSkin = exports.analyzeSkinFlow = void 0;
const genkit_1 = require("genkit");
const googleai_1 = require("@genkit-ai/googleai");
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
// Initialize Genkit with Google AI plugin
const ai = (0, genkit_1.genkit)({
    plugins: [
        (0, googleai_1.googleAI)({
            apiKey: process.env.GOOGLE_GENAI_API_KEY ||
                process.env.GEMINI_API_KEY ||
                functions.config().googleai?.api_key
        })
    ],
});
// ─── Output Schema ───
const SkinAnalysisOutputSchema = genkit_1.z.object({
    undertone: genkit_1.z.string().describe("The detected skin undertone (e.g., Warm Gold, Cool Pink, Neutral Olive)"),
    overtone: genkit_1.z.string().describe("The detected skin overtone"),
    skinType: genkit_1.z.string().describe("The overall skin type assessment"),
    toneHex: genkit_1.z.string().describe("The closest hex color code for the skin tone"),
    toneName: genkit_1.z.string().describe("A human-readable name for the skin tone shade"),
    blemishes: genkit_1.z.string().describe("Detailed description of any blemishes detected"),
    wrinkles: genkit_1.z.string().describe("Description of wrinkles or fine lines detected"),
    spots: genkit_1.z.string().describe("Description of spots, hyperpigmentation, or uneven areas"),
    unevenTextures: genkit_1.z.string().describe("Description of any uneven textures detected"),
    explanation: genkit_1.z.string().describe("A detailed explanation of the overall skin analysis"),
    recommendedProducts: genkit_1.z.array(genkit_1.z.object({
        id: genkit_1.z.string(),
        name: genkit_1.z.string(),
        matchScore: genkit_1.z.number().min(0).max(100),
        reason: genkit_1.z.string().describe("Why this product is recommended for the user's skin"),
        targetedConcerns: genkit_1.z.array(genkit_1.z.string()),
    })).max(3).describe("Top 3 most suitable products, ranked by match score"),
});
// ─── System Prompt ───
const SYSTEM_PROMPT = `Detect the undertone, overtone and skin blemishes and uneven textures in the male or female skin from the provided image. Make sure to properly identify and be very specific about THE BLEMISHES ON all the different skin types as pertaining to African skin tones, lighter skin tones, fair skin tones, light medium skin tones, tan skin tones, dark tan skin tones, dark skin tones and deep skin tones. And provided to you is a JSON of all the products and the benefits they have and what aspects of the skin they remedy. Using all the identified imperfections and blemishes in the skin in the image provided create the most suitable product and provide a list of all the products that are a match as the most suitable for the user based on the identified imperfections and blemishes in the skin in the image provided viz a viz the Products JSON from the database which will contain information as to what gender the product is for (male or female), the issues addressible by products (and their ingredients) then return a JSON of all the suitable products and the benefits they have and what aspects of the skin they remedy. Rank the recommended products from the most suitable to the least suitable. Pick the top 3 products that best match the user's skin and skin concerns and return this array of JSON objects.

IMPORTANT: You must return ONLY valid JSON matching the specified output schema. Do not include any markdown formatting, code blocks, or explanatory text outside the JSON.`;
// ─── Genkit Flow ───
exports.analyzeSkinFlow = ai.defineFlow({
    name: "analyzeSkin",
    inputSchema: genkit_1.z.object({
        imageBase64: genkit_1.z.string().describe("Base64-encoded selfie image"),
        userId: genkit_1.z.string().optional(),
    }),
    outputSchema: SkinAnalysisOutputSchema,
}, async (input) => {
    // Fetch all products from Firestore for context
    const productsSnap = await admin.firestore().collection("products").get();
    const products = productsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    const productsJSON = JSON.stringify(products, null, 2);
    // Call Gemini with multimodal input (image + text)
    const response = await ai.generate({
        model: googleai_1.gemini20Flash,
        prompt: [
            {
                media: {
                    contentType: "image/jpeg",
                    url: `data:image/jpeg;base64,${input.imageBase64}`,
                },
            },
            {
                text: `${SYSTEM_PROMPT}\n\nHere is the Products JSON from the database:\n\n${productsJSON}`,
            },
        ],
        output: {
            schema: SkinAnalysisOutputSchema,
        },
        config: {
            temperature: 0.3,
            maxOutputTokens: 2048,
        },
    });
    const result = response.output;
    if (!result) {
        throw new Error("Gemini returned no output");
    }
    return result;
});
// ─── Cloud Function Wrapper ───
exports.analyzeSkin = functions.https.onCall(async (data, context) => {
    const { imageBase64 } = data;
    if (!imageBase64) {
        throw new functions.https.HttpsError("invalid-argument", "imageBase64 is required");
    }
    try {
        const result = await (0, exports.analyzeSkinFlow)({
            imageBase64,
            userId: context.auth?.uid,
        });
        return result;
    }
    catch (err) {
        console.error("Skin analysis failed:", err);
        throw new functions.https.HttpsError("internal", err.message);
    }
});
//# sourceMappingURL=skinAnalysis.js.map