import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

export interface SkinAnalysisResult {
  undertone: string;
  overtone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  unevenTextures: string;
  explanation: string;
  recommendedProducts: Array<{
    id: string;
    name: string;
    matchScore: number;
    reason: string;
    targetedConcerns: string[];
  }>;
}

/**
 * Call the Genkit skin analysis Cloud Function.
 * Sends a base64-encoded selfie image and receives AI-powered skin analysis
 * with ranked product recommendations.
 */
export async function analyzeSkinWithGenkit(
  imageBase64: string
): Promise<SkinAnalysisResult> {
  const analyzeFn = httpsCallable<{ imageBase64: string }, SkinAnalysisResult>(
    functions,
    "analyzeSkin"
  );

  // Strip the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Content = imageBase64.includes(",")
    ? imageBase64.split(",")[1]
    : imageBase64;

  const result = await analyzeFn({ imageBase64: base64Content });
  return result.data;
}
