import { ref, uploadString, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Upload a base64-encoded selfie image to Cloud Storage.
 * Returns the public download URL.
 */
export async function uploadSelfieImage(
  userId: string,
  base64Data: string,
  scanId?: string
): Promise<string> {
  const fileName = scanId
    ? `selfies/${userId}/${scanId}.jpg`
    : `selfies/${userId}/${Date.now()}.jpg`;

  const storageRef = ref(storage, fileName);

  // Remove the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Content = base64Data.includes(",")
    ? base64Data.split(",")[1]
    : base64Data;

  await uploadString(storageRef, base64Content, "base64", {
    contentType: "image/jpeg",
  });

  return await getDownloadURL(storageRef);
}

/**
 * Upload a share card image (rendered from canvas) to Cloud Storage.
 * Returns a publicly accessible URL for Instagram/social media posting.
 */
export async function uploadShareCardImage(
  userId: string,
  imageBlob: Blob
): Promise<string> {
  const fileName = `share-cards/${userId}/${Date.now()}-scan.png`;
  const storageRef = ref(storage, fileName);

  await uploadBytes(storageRef, imageBlob, {
    contentType: "image/png",
  });

  return await getDownloadURL(storageRef);
}
