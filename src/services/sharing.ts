import { publishToInstagram } from "./instagram";

export interface SharePayload {
  title: string;
  text: string;
  url?: string;
  imageUrl?: string; // For platforms that accept media URLs (like Instagram Graph API)
}

/**
 * Attempts Web Share API first; falls back to platform intent URLs or custom API publishing.
 */
export async function shareToSocial(
  platform: string,
  payload: SharePayload
): Promise<boolean> {
  const shareUrl = payload.url || window.location.href;
  const fullText = `${payload.text}\n\n${shareUrl}`;

  // Try native Web Share API first for mobile OS share sheet
  if (platform === "Native" && typeof navigator.share !== "undefined") {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: shareUrl,
      });
      return true;
    } catch (err) {
      console.warn("Web Share API cancelled/failed:", err);
      return false;
    }
  }

  const encodedText = encodeURIComponent(payload.text);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(payload.title);

  let intentUrl = "";

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  switch (platform) {
    case "Twitter":
      intentUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
      break;
    case "Facebook":
      intentUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
      break;
    case "WhatsApp":
      intentUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(fullText)}`;
      break;
    case "Instagram":
      if (isMobile && typeof navigator.share !== "undefined") {
        try {
          await navigator.share({
            title: payload.title,
            text: payload.text,
            url: shareUrl,
          });
          return true;
        } catch (err) {
          console.warn("Mobile Instagram sharing via native sheet cancelled/failed:", err);
          return false;
        }
      } else {
        alert("Instagram sharing is only supported on mobile devices using the system share menu.");
        return false;
      }
    case "Instagram-Fallback":
      // Fallback: copy text & link, prompt to paste
      try {
        await navigator.clipboard.writeText(fullText);
        alert("Your personalized recommendations have been copied to your clipboard. Open Instagram and share them!");
        return true;
      } catch (err) {
        console.error("Clipboard copy failed:", err);
        return false;
      }
    case "SMS":
      intentUrl = `sms:?&body=${encodeURIComponent(fullText)}`;
      break;
    case "Email":
      intentUrl = `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(fullText)}`;
      break;
    case "Copy Link":
      try {
        await navigator.clipboard.writeText(fullText);
        return true;
      } catch (err) {
        console.error("Clipboard copy failed:", err);
        return false;
      }
    default:
      // General fallback using Web Share API if possible
      if (typeof navigator.share !== "undefined") {
        try {
          await navigator.share({ title: payload.title, text: payload.text, url: shareUrl });
          return true;
        } catch {
          return false;
        }
      }
      return false;
  }

  if (intentUrl) {
    window.open(intentUrl, "_blank", "noopener,noreferrer,width=600,height=400");
    return true;
  }

  return false;
}
