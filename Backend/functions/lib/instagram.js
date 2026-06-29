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
exports.checkInstagramConnection = exports.publishToInstagramFeed = exports.instagramCallback = exports.getInstagramAuthUrl = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const config = functions.config().instagram || {
    app_id: "mock_app_id",
    app_secret: "mock_app_secret",
    redirect_uri: "http://localhost:5173/profile?ig_connected=true"
};
const GRAPH_API = "https://graph.instagram.com/v21.0";
/**
 * 1. Generate the Instagram OAuth authorization URL.
 *    Frontend calls this to get the URL, then redirects the user to it.
 */
exports.getInstagramAuthUrl = functions.https.onCall((data, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError("unauthenticated", "Login required");
    const scopes = "instagram_business_basic,instagram_business_content_publish";
    const state = context.auth.uid; // Pass Firebase UID as state for verification
    const url = `https://www.instagram.com/oauth/authorize`
        + `?client_id=${config.app_id}`
        + `&redirect_uri=${encodeURIComponent(config.redirect_uri)}`
        + `&response_type=code`
        + `&scope=${scopes}`
        + `&state=${state}`;
    return { url };
});
/**
 * 2. OAuth callback — exchanges the auth code for a long-lived token.
 *    Instagram redirects here after user authorizes the app.
 */
exports.instagramCallback = functions.https.onRequest(async (req, res) => {
    const { code, state: firebaseUid } = req.query;
    if (!code || !firebaseUid) {
        res.status(400).send("Missing code or state parameter.");
        return;
    }
    try {
        // Step 1: Exchange short-lived code for short-lived token
        const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: config.app_id,
                client_secret: config.app_secret,
                grant_type: "authorization_code",
                redirect_uri: config.redirect_uri,
                code: code,
            }),
        });
        const tokenData = await tokenRes.json();
        // Step 2: Exchange for long-lived token (60-day expiry)
        const longLivedRes = await fetch(`${GRAPH_API}/access_token`
            + `?grant_type=ig_exchange_token`
            + `&client_secret=${config.app_secret}`
            + `&access_token=${tokenData.access_token}`);
        const longLivedData = await longLivedRes.json();
        // Step 3: Get the user's Instagram Business Account ID
        const meRes = await fetch(`${GRAPH_API}/me?fields=user_id,username&access_token=${longLivedData.access_token}`);
        const meData = await meRes.json();
        // Step 4: Store token + IG user ID in Firestore, linked to Firebase Auth UID
        await admin.firestore().collection("instagram_tokens").doc(firebaseUid).set({
            accessToken: longLivedData.access_token,
            expiresIn: longLivedData.expires_in,
            igUserId: meData.user_id,
            igUsername: meData.username,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // Redirect user back to the app with a success indicator
        res.redirect(`${config.redirect_uri.split("/profile")[0]}/profile?ig_connected=true`);
    }
    catch (err) {
        console.error("Instagram OAuth failed:", err);
        res.status(500).send("Instagram connection failed. Please try again.");
    }
});
/**
 * 3. Publish content to the user's Instagram feed.
 *    Frontend calls this with the image URL and caption.
 */
exports.publishToInstagramFeed = functions.https.onCall(async (data, context) => {
    if (!context.auth)
        throw new functions.https.HttpsError("unauthenticated", "Login required");
    const { imageUrl, caption } = data;
    if (!imageUrl || !caption) {
        throw new functions.https.HttpsError("invalid-argument", "imageUrl and caption are required");
    }
    // Retrieve stored token from Firestore
    const tokenDoc = await admin.firestore()
        .collection("instagram_tokens")
        .doc(context.auth.uid)
        .get();
    if (!tokenDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Instagram account not connected.");
    }
    const { accessToken, igUserId } = tokenDoc.data();
    // STEP 1: Create a media container
    const containerRes = await fetch(`${GRAPH_API}/${igUserId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            image_url: imageUrl, // Public URL
            caption: caption,
            access_token: accessToken,
        }),
    });
    const containerData = await containerRes.json();
    if (containerData.error) {
        throw new functions.https.HttpsError("internal", containerData.error.message);
    }
    // STEP 2: Publish the container
    const publishRes = await fetch(`${GRAPH_API}/${igUserId}/media_publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            creation_id: containerData.id,
            access_token: accessToken,
        }),
    });
    const publishData = await publishRes.json();
    if (publishData.error) {
        throw new functions.https.HttpsError("internal", publishData.error.message);
    }
    return { success: true, mediaId: publishData.id };
});
/**
 * 4. Check if the current user has connected their Instagram account.
 */
exports.checkInstagramConnection = functions.https.onCall(async (data, context) => {
    if (!context.auth)
        return { connected: false };
    const tokenDoc = await admin.firestore()
        .collection("instagram_tokens")
        .doc(context.auth.uid)
        .get();
    return { connected: tokenDoc.exists, username: tokenDoc.exists ? tokenDoc.data()?.igUsername : null };
});
//# sourceMappingURL=instagram.js.map