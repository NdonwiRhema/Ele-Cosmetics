import { genkit, z } from "genkit";
import { googleAI, gemini20Flash } from "@genkit-ai/googleai";
import * as admin from "firebase-admin";
import * as functions from "firebase-functions";

// Initialize Genkit with Google AI plugin
const ai = genkit({
  plugins: [googleAI()],
});

// ─── Output Schema ───
const SkinAnalysisOutputSchema = z.object({
  undertone: z.string().describe("The detected skin undertone (e.g., Warm Gold, Cool Pink, Neutral Olive)"),
  overtone: z.string().describe("The detected skin overtone"),
  skinType: z.string().describe("The overall skin type assessment"),
  toneHex: z.string().describe("The closest hex color code for the skin tone"),
  toneName: z.string().describe("A human-readable name for the skin tone shade"),
  blemishes: z.string().describe("Detailed description of any blemishes detected"),
  wrinkles: z.string().describe("Description of wrinkles or fine lines detected"),
  spots: z.string().describe("Description of spots, hyperpigmentation, or uneven areas"),
  unevenTextures: z.string().describe("Description of any uneven textures detected"),
  explanation: z.string().describe("A detailed explanation of the overall skin analysis"),
  recommendedProducts: z.array(z.object({
    id: z.string(),
    name: z.string(),
    matchScore: z.number().min(0).max(100),
    reason: z.string().describe("Why this product is recommended for the user's skin"),
    targetedConcerns: z.array(z.string()),
  })).max(3).describe("Top 3 most suitable products, ranked by match score"),
});

// ─── System Prompt ───
const SYSTEM_PROMPT = `Detect the undertone, overtone and skin blemishes and uneven textures in the male or female skin from the provided image. Make sure to properly identify and be very specific about THE BLEMISHES ON all the different skin types as pertaining to African skin tones, lighter skin tones, fair skin tones, light medium skin tones, tan skin tones, dark tan skin tones, dark skin tones and deep skin tones. And provided to you is a JSON of all the products and the benefits they have and what aspects of the skin they remedy. Using all the identified imperfections and blemishes in the skin in the image provided create the most suitable product and provide a list of all the products that are a match as the most suitable for the user based on the identified imperfections and blemishes in the skin in the image provided viz a viz the Products JSON from the database which will contain information as to what gender the product is for (male or female), the issues addressible by products (and their ingredients) then return a JSON of all the suitable products and the benefits they have and what aspects of the skin they remedy. Rank the recommended products from the most suitable to the least suitable. Pick the top 3 products that best match the user's skin and skin concerns and return this array of JSON objects.

IMPORTANT: You must return ONLY valid JSON matching the specified output schema. Do not include any markdown formatting, code blocks, or explanatory text outside the JSON.`;

// ─── Genkit Flow ───
export const analyzeSkinFlow = ai.defineFlow(
  {
    name: "analyzeSkin",
    inputSchema: z.object({
      imageBase64: z.string().describe("Base64-encoded selfie image"),
      userId: z.string().optional(),
    }),
    outputSchema: SkinAnalysisOutputSchema,
  },
  async (input: { imageBase64: string; userId?: string }) => {
    // Fetch all products from Firestore for context
    const productsSnap = await admin.firestore().collection("products").get();
    const products = productsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const productsJSON = JSON.stringify(products, null, 2);

    // Call Gemini with multimodal input (image + text)
    const response = await ai.generate({
      model: gemini20Flash,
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
  }
);

// ─── Cloud Function Wrapper ───
export const analyzeSkin = functions.https.onCall(async (data, context) => {
  const { imageBase64 } = data;
  if (!imageBase64) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "imageBase64 is required"
    );
  }

  try {
    const result = await analyzeSkinFlow({
      imageBase64,
      userId: context.auth?.uid,
    });
    return result;
  } catch (err: any) {
    console.error("Skin analysis failed:", err);
    throw new functions.https.HttpsError("internal", err.message);
  }
});
