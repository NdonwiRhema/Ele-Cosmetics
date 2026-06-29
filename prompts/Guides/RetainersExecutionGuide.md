# Retainers Execution Guide — ELE Cosmetics

> **Goal**: Convert visitors into registered users and retain them within the platform by gating key value actions behind authentication, enriching the scan history experience, and enabling real social media sharing.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Feature 1 — Auth-Gated Favorites](#2-feature-1--auth-gated-favorites)
3. [Feature 2 — Auth-Gated Scan Saving & Enhanced Scan History](#3-feature-2--auth-gated-scan-saving--enhanced-scan-history)
4. [Feature 3 — 14-Day Rescan Nudge (AI Recommendation)](#4-feature-3--14-day-rescan-nudge-ai-recommendation)
5. [Feature 4 — Real Social Media Sharing](#5-feature-4--real-social-media-sharing)
6. [Shared Infrastructure — Auth Gate Modal](#6-shared-infrastructure--auth-gate-modal)
7. [Data Model Changes](#7-data-model-changes)
8. [File-by-File Change Map](#8-file-by-file-change-map)
9. [Verification Checklist](#9-verification-checklist)

---

## 1. Architecture Overview

### Current State Audit

| Concern | Current Behavior | Gap |
|---------|-----------------|-----|
| **Favorites** | `toggleFavorite()` in AppContext works without auth; stores to localStorage | No auth gate; visitors can favorite without signing up |
| **Scan Saving** | `addScanResult()` checks `user` but just shows a transient toast banner and nothing happens | No redirect to sign-in; no post-login redirect back |
| **Scan History** | Shows date, tone, undertone, skin type, explanation | Missing: time-since-scan, "Take New Scan" per-entry, before/after comparison, sharing per scan |
| **14-Day Nudge** | Does not exist | No AI recommendation card, no "next scan date" scheduling |
| **Social Sharing** | `ShareDrawer.tsx` simulates sharing with a success toast; no real API calls | Must use Web Share API / platform intent URLs for real sharing |

### Shared Pattern: Auth Gate Modal

All retainers share the same friction point — *the user must sign in*. Instead of scattering auth logic everywhere, we will build a single **reusable `AuthGateModal` component** that:
- Renders as a centered overlay with the existing sign-in/register form
- Accepts an `onSuccess` callback so the caller can redirect after auth
- Accepts a `reason` string to show context ("Sign in to save favorites", "Sign in to save your scan results", etc.)

This component will be triggered by all retainer touchpoints.

---

## 2. Feature 1 — Auth-Gated Favorites

### User Story
> As a visitor, when I tap the heart icon on a product, I am prompted to sign in. After signing in, I am redirected back to the product page and the product is automatically favorited.

### Implementation Steps

#### Step 1: Modify `toggleFavorite()` in AppContext

**File**: `src/context/AppContext.tsx`

Current `toggleFavorite` blindly adds/removes favorites. Change it to accept an auth-check callback pattern:

```typescript
// Add to context interface:
pendingFavorite: string | null;
setPendingFavorite: (id: string | null) => void;
```

Add state:
```typescript
const [pendingFavorite, setPendingFavorite] = useState<string | null>(null);
```

Modify `toggleFavorite`:
```typescript
const toggleFavorite = (productId: string) => {
  if (!user) {
    // Store the product ID the user wanted to favorite
    setPendingFavorite(productId);
    return; // Caller will detect pendingFavorite and open AuthGateModal
  }
  setFavorites((prev) =>
    prev.includes(productId)
      ? prev.filter((id) => id !== productId)
      : [...prev, productId]
  );
};
```

#### Step 2: Resolve pending favorite after login

In the `setUser` function within AppContext, after a successful login, check if there's a pending favorite and apply it:

```typescript
const setUser = (newUser: any) => {
  setUserState(newUser);
  if (newUser) {
    loadScans();
    // Auto-apply any pending favorite
    if (pendingFavorite) {
      setFavorites((prev) =>
        prev.includes(pendingFavorite)
          ? prev
          : [...prev, pendingFavorite]
      );
      setPendingFavorite(null);
    }
  }
};
```

#### Step 3: Show AuthGateModal when `pendingFavorite` is set

**File**: `src/pages/ProductDetail.tsx`

Add the `AuthGateModal` to ProductDetail. When the user taps the heart and `pendingFavorite` is set (meaning they are not logged in), open the modal:

```tsx
const { pendingFavorite, setPendingFavorite } = useApp();
const [showAuthGate, setShowAuthGate] = useState(false);

// Watch for pending favorite trigger
useEffect(() => {
  if (pendingFavorite && pendingFavorite === product?.id) {
    setShowAuthGate(true);
  }
}, [pendingFavorite, product]);

const handleAuthSuccess = () => {
  setShowAuthGate(false);
  // The favorite is auto-applied by setUser in AppContext
};

const handleAuthDismiss = () => {
  setShowAuthGate(false);
  setPendingFavorite(null);
};
```

Render the modal:
```tsx
{showAuthGate && (
  <AuthGateModal
    reason="Sign in to save this formula to your favorites"
    onSuccess={handleAuthSuccess}
    onDismiss={handleAuthDismiss}
  />
)}
```

#### Step 4: Apply same pattern to ProductPurchaseSection

**File**: `src/components/ProductPurchaseSection.tsx`

The `onToggleFav` handler already calls `toggleFavorite`. Since `toggleFavorite` now sets `pendingFavorite` instead of toggling when unauthenticated, the modal in `ProductDetail.tsx` (the parent) will handle the gate. No changes needed in this component beyond ensuring the prop flow is intact.

#### Step 5: Apply pattern to CatalogGrid (optional enhancement)

If the catalog cards gain a favorite heart icon in the future, the same pattern applies: call `toggleFavorite`, watch `pendingFavorite`, open `AuthGateModal`.

---

## 3. Feature 2 — Auth-Gated Scan Saving & Enhanced Scan History

### User Story
> As a visitor, when I complete a scan and tap "Save Scan Results", I am prompted to sign in. After signing in, the scan is saved and I can see it on my profile.
> 
> On my profile, each scan shows how long ago it was taken, a "Take New Scan" button for before/after comparison, and a "Share" button to post results to social media.

### Implementation Steps

#### Step 1: Store pending scan data in AppContext

**File**: `src/context/AppContext.tsx`

```typescript
// Add to interface:
pendingScan: Omit<ScanResult, "id" | "date"> | null;
setPendingScan: (scan: Omit<ScanResult, "id" | "date"> | null) => void;
```

Add state:
```typescript
const [pendingScan, setPendingScan] = useState<Omit<ScanResult, "id" | "date"> | null>(null);
```

Update `setUser` to auto-save pending scan on login:
```typescript
const setUser = (newUser: any) => {
  setUserState(newUser);
  if (newUser) {
    loadScans();
    // Auto-apply pending favorite
    if (pendingFavorite) { /* ... existing code ... */ }
    // Auto-save pending scan
    if (pendingScan) {
      addScanResult(pendingScan);
      setPendingScan(null);
    }
  }
};
```

#### Step 2: Modify MatchLab save flow

**File**: `src/pages/MatchLab.tsx`

Update `handleSaveToFavorites` (which is actually saving scan results):

```typescript
const handleSaveToFavorites = () => {
  if (!user) {
    // Store the scan data for after auth
    if (result) {
      setPendingScan({
        undertone: result.undertone,
        skinType: result.skinType,
        toneHex: result.toneHex,
        toneName: result.toneName,
        explanation: result.explanation,
        blemishes: result.blemishes,
        wrinkles: result.wrinkles,
        spots: result.spots,
      });
    }
    setShowAuthGate(true); // Open the auth gate modal
    return;
  }
  // ... existing save logic ...
};
```

After successful auth in the modal callback:
```typescript
const handleAuthSuccess = () => {
  setShowAuthGate(false);
  setFavSaved(true);
  // pendingScan is auto-saved by setUser in AppContext
};
```

#### Step 3: Enhance the ScanResult data model

**File**: `src/context/AppContext.tsx`

Add fields to the `ScanResult` interface:

```typescript
export interface ScanResult {
  id: string;
  date: string;              // ISO date string (change from formatted display string)
  undertone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  explanation: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  // NEW FIELDS:
  nextScanDate?: string;     // ISO date string, 14 days from scan date
  previousScanId?: string;   // ID of the scan this is a "rescan" of (for before/after)
}
```

Update `addScanResult` to store full ISO date instead of formatted date:
```typescript
const addScanResult = (scan: Omit<ScanResult, "id" | "date">) => {
  const now = new Date();
  const newScan: ScanResult = {
    id: Math.random().toString(36).substring(7),
    date: now.toISOString(), // Store ISO so we can compute relative time
    ...scan
  };
  // ... persist to localStorage/Firestore ...
};
```

#### Step 4: Enhance ProfileScansList display

**File**: `src/components/ProfileScansList.tsx`

Add a `timeAgo()` helper:
```typescript
function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}
```

Update each scan card to show:
1. **Relative time** label: "Scanned 3d ago" instead of just the date
2. **"Take New Scan" button** — links to `/match-lab?rescanOf=<scanId>` to enable before/after comparison
3. **"Share Results" button** — triggers the social share flow (see Feature 4)
4. **Next scan reminder** — if `nextScanDate` exists, show "Next comparison scan in X days"

```tsx
{/* Per scan card additions */}
<div className="flex items-center gap-2 pl-2 pt-2">
  <Link
    to={`/match-lab?rescanOf=${scan.id}`}
    className="text-[10px] uppercase tracking-wider font-bold text-brand-gold
               hover:text-brand-charcoal transition-colors flex items-center gap-1"
  >
    <RefreshCw className="w-3 h-3" />
    <span>Take New Scan</span>
  </Link>
  <button
    onClick={() => onShareScan(scan)}
    className="text-[10px] uppercase tracking-wider font-bold text-brand-charcoal/50
               hover:text-brand-gold transition-colors flex items-center gap-1"
  >
    <Share2 className="w-3 h-3" />
    <span>Share</span>
  </button>
</div>

{scan.nextScanDate && (
  <div className="text-[10px] text-brand-gold font-semibold pl-2 pt-1 flex items-center gap-1">
    <CalendarClock className="w-3 h-3" />
    <span>Next comparison scan: {formatDate(scan.nextScanDate)}</span>
  </div>
)}
```

#### Step 5: Handle `rescanOf` query parameter in MatchLab

**File**: `src/pages/MatchLab.tsx`

When the URL contains `?rescanOf=<scanId>`, after the new scan completes, save the new scan with `previousScanId` linking to the original scan. This enables before/after comparison rendering in the profile.

```typescript
import { useSearchParams } from "react-router-dom";

const [searchParams] = useSearchParams();
const rescanOfId = searchParams.get("rescanOf");

// In addScanResult call, pass the previousScanId:
addScanResult({
  ...scanData,
  previousScanId: rescanOfId || undefined,
});
```

---

## 4. Feature 3 — 14-Day Rescan Nudge (AI Recommendation)

### User Story
> After swiping through recommended products, an AI-generated callout says: "Some of these products have a duration of 14 days to see changes. Come back and take a comparison scan in 14 days." Clicking "Yes, I'm In" prompts auth (if not signed in), saves the scan with a nextScanDate, and redirects to the profile scans page.

### Implementation Steps

#### Step 1: Create `RescanNudgeCard` component

**File**: `src/components/RescanNudgeCard.tsx` [NEW]

```tsx
import React from "react";
import { CalendarClock, Sparkles } from "lucide-react";

interface RescanNudgeCardProps {
  onAccept: () => void;
  onDismiss: () => void;
}

export const RescanNudgeCard: React.FC<RescanNudgeCardProps> = ({
  onAccept,
  onDismiss,
}) => {
  return (
    <div className="bg-gradient-to-br from-brand-cream/60 to-brand-cream/20
                    rounded-2xl border border-brand-gold/20 p-6 space-y-4
                    text-center max-w-sm mx-auto shadow-sm">
      <div className="w-12 h-12 rounded-full bg-brand-gold/15 flex items-center
                      justify-center mx-auto">
        <Sparkles className="w-6 h-6 text-brand-gold" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-brand-charcoal">
        Track Your Progress
      </h3>
      <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans">
        Some of these products take <strong>14 days</strong> to show visible
        changes. Come back and take a comparison scan to see your before &
        after results.
      </p>
      <div className="flex flex-col gap-2 pt-2">
        <button
          onClick={onAccept}
          className="w-full bg-brand-charcoal hover:bg-brand-gold
                     text-brand-alabaster hover:text-brand-charcoal py-3 px-6
                     font-semibold text-xs uppercase tracking-widest rounded-md
                     transition-all duration-300 flex items-center justify-center
                     space-x-2 shadow-sm"
        >
          <CalendarClock className="w-4 h-4" />
          <span>Yes, I'm In</span>
        </button>
        <button
          onClick={onDismiss}
          className="text-[10px] text-brand-charcoal/40 uppercase tracking-wider
                     font-semibold hover:text-brand-charcoal transition-colors"
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
};
```

#### Step 2: Integrate into MatchLabSwiper

**File**: `src/components/MatchLabSwiper.tsx`

Add the nudge card between the action buttons and the auth warning. Pass a new `onRescanNudgeAccept` prop:

```typescript
interface MatchLabSwiperProps {
  // ... existing props ...
  onRescanNudgeAccept: () => void;
}
```

Render the card after the action row:
```tsx
{/* 14-Day Rescan Nudge — AI Recommendation */}
<div className="w-full max-w-sm mt-6">
  <RescanNudgeCard
    onAccept={onRescanNudgeAccept}
    onDismiss={() => {}} // Could hide the card with local state
  />
</div>
```

#### Step 3: Handle the accept flow in MatchLab

**File**: `src/pages/MatchLab.tsx`

```typescript
const navigate = useNavigate();

const handleRescanNudgeAccept = () => {
  if (!user) {
    // Store the scan with nextScanDate for after auth
    if (result) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 14);
      setPendingScan({
        ...scanDataFromResult,
        nextScanDate: nextDate.toISOString(),
      });
    }
    setShowAuthGate(true);
    return;
  }

  // User is already signed in — save scan with nextScanDate and redirect
  if (result) {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 14);
    addScanResult({
      ...scanDataFromResult,
      nextScanDate: nextDate.toISOString(),
    });
    navigate("/profile"); // Redirect to see the scan with the scheduled date
  }
};
```

The `onSuccess` callback of `AuthGateModal` should redirect to `/profile` after login when the nudge was the trigger.

---

## 5. Feature 4 — Real Social Media Sharing

### User Story
> The "Share Recommendations" button (and any future share buttons) should trigger real platform sharing using native APIs — not just show a toast.

### Implementation Strategy

Use a three-tier approach:
1. **Web Share API** (primary) — works on mobile browsers and modern desktop browsers; provides the native OS share sheet
2. **Platform intent URLs** (fallback) — opens a new tab with pre-filled share text for Twitter/X, Facebook, WhatsApp, etc.
3. **Instagram Graph API** (dedicated) — uses the Meta Content Publishing API to post scan results directly to the user's Instagram feed (requires Business/Creator account + OAuth)

#### Step 1: Create a `shareToSocial()` utility

**File**: `src/services/sharing.ts` [NEW]

```typescript
export interface SharePayload {
  title: string;
  text: string;
  url?: string;
  imageUrl?: string; // For platforms that accept media
}

/**
 * Attempts Web Share API first; falls back to platform intent URLs.
 */
export async function shareToSocial(
  platform: string,
  payload: SharePayload
): Promise<boolean> {
  const shareUrl = payload.url || window.location.href;
  const fullText = `${payload.text}\n\n${shareUrl}`;

  // Try native Web Share API for supported platforms
  if (platform === "Native" && navigator.share) {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: shareUrl,
      });
      return true;
    } catch (err) {
      // User cancelled or API failed
      console.warn("Web Share cancelled:", err);
      return false;
    }
  }

  // Platform-specific intent URLs
  const encodedText = encodeURIComponent(payload.text);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(payload.title);

  let intentUrl = "";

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
      // Instagram uses the Meta Graph API for content publishing.
      // Delegate to the dedicated Instagram publishing service.
      return await publishToInstagram(payload);
    case "Instagram-Fallback":
      // Fallback for users without connected Instagram Business/Creator accounts.
      await navigator.clipboard.writeText(fullText);
      return true;
    case "SMS":
      intentUrl = `sms:?&body=${encodeURIComponent(fullText)}`;
      break;
    case "Email":
      intentUrl = `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(fullText)}`;
      break;
    case "Copy Link":
      await navigator.clipboard.writeText(fullText);
      return true;
    default:
      // Fallback: try native share if available
      if (navigator.share) {
        try {
          await navigator.share({ title: payload.title, text: payload.text, url: shareUrl });
          return true;
        } catch { return false; }
      }
      return false;
  }

  if (intentUrl) {
    window.open(intentUrl, "_blank", "noopener,noreferrer,width=600,height=400");
    return true;
  }

  return false;
}
```

#### Step 2: Update ShareDrawer to use real sharing

**File**: `src/components/ShareDrawer.tsx`

Add new platforms and replace the simulated toast with real API calls:

1. Add **WhatsApp** and **Facebook** buttons alongside Instagram, Twitter/X, SMS, and Copy Link
2. If `navigator.share` is available (mobile), add a prominent **"Share via..."** native button at the top
3. The `onShare` callback from the parent should call `shareToSocial()`:

In MatchLab.tsx, update `handleSocialShare`:
```typescript
import { shareToSocial } from "../services/sharing";

const handleSocialShare = async (platform: string) => {
  const payload = {
    title: "My ELE Cosmetics Skin Match",
    text: result
      ? `I just matched my ${result.toneName} (${result.undertone}) skin tone on ELE Cosmetics Match Lab! Check out my personalized botanical recommendations.`
      : "Check out ELE Cosmetics Match Lab — AI-powered skin tone matching!",
    url: window.location.origin + "/match-lab",
  };

  const success = await shareToSocial(platform, payload);
  if (success) {
    setShareMessage(`Shared on ${platform} successfully!`);
    setTimeout(() => {
      setShareMessage("");
      setShareOpen(false);
    }, 2000);
  }
};
```

#### Step 3: Add sharing to ProfileScansList

**File**: `src/components/ProfileScansList.tsx`

Each scan card gets a "Share" button. When clicked, compose a scan-specific share payload:

```typescript
const handleShareScan = async (scan: ScanLog) => {
  const payload = {
    title: "My Skin Analysis — ELE Cosmetics",
    text: `My skin analysis results:\n• Tone: ${scan.toneName}\n• Undertone: ${scan.undertone}\n• Type: ${scan.skinType}\n\n${scan.explanation}`,
    url: window.location.origin + "/match-lab",
  };

  // Try native share first; fall back to clipboard
  if (navigator.share) {
    await shareToSocial("Native", payload);
  } else {
    await shareToSocial("Copy Link", payload);
    // Show some feedback that it was copied
  }
};
```

#### Step 4: Before/After comparison sharing

When a scan has a `previousScanId`, the share text can include both scan results for a compelling before/after narrative:

```typescript
const previousScan = scans.find(s => s.id === scan.previousScanId);
if (previousScan) {
  payload.text = `Before & After with ELE Cosmetics!\n\nBEFORE (${timeAgo(previousScan.date)}):\n• ${previousScan.toneName} — ${previousScan.undertone}\n\nAFTER:\n• ${scan.toneName} — ${scan.undertone}\n\nTrack your skin journey at ELE Cosmetics Match Lab.`;
}
```

#### Step 5: Instagram Content Publishing API Integration

Instagram does **not** support web intent URLs for feed posts like Twitter or Facebook. To allow users to post their scan results directly to Instagram, we use the **Meta Instagram Graph API** (Content Publishing endpoint).

> [!IMPORTANT]
> This requires users to have an **Instagram Business or Creator account** linked to a Facebook Page. Personal accounts cannot use the Content Publishing API. The app must also pass **Meta App Review** for the `instagram_business_content_publish` permission before it can be used by non-developer/tester accounts.

##### 5a. Meta Developer App Setup (One-Time)

1. Go to [Meta for Developers](https://developers.facebook.com/) and create a new App of type **"Business"**
2. Under **App Settings > Basic**, note your `APP_ID` and `APP_SECRET`
3. Add the product **"Instagram API with Instagram Login"** (or "Facebook Login for Business")
4. Under **Permissions and Features**, request:
   - `instagram_business_basic` — Read user profile and media
   - `instagram_business_content_publish` — Publish content to user's feed
5. Set the **Valid OAuth Redirect URI** to your Firebase Cloud Function URL (e.g., `https://us-central1-<project>.cloudfunctions.net/instagramCallback`)
6. Submit for **App Review** (required for production use with non-tester accounts)

##### 5b. Store Meta App secrets in Firebase environment config

```bash
# Store secrets securely (never expose in frontend)
firebase functions:config:set \
  instagram.app_id="YOUR_META_APP_ID" \
  instagram.app_secret="YOUR_META_APP_SECRET" \
  instagram.redirect_uri="https://us-central1-<project>.cloudfunctions.net/instagramCallback"
```

##### 5c. Create Firebase Cloud Functions for OAuth + Publishing

**File**: `functions/src/instagram.ts` [NEW]

This file contains three Cloud Functions:

```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const config = functions.config().instagram;
const GRAPH_API = "https://graph.instagram.com/v21.0";
const FB_GRAPH_API = "https://graph.facebook.com/v21.0";

/**
 * 1. Generate the Instagram OAuth authorization URL.
 *    Frontend calls this to get the URL, then redirects the user to it.
 */
export const getInstagramAuthUrl = functions.https.onCall((data, context) => {
  if (!context.auth) throw new functions.https.HttpsError("unauthenticated", "Login required");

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
export const instagramCallback = functions.https.onRequest(async (req, res) => {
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
        code: code as string,
      }),
    });
    const tokenData = await tokenRes.json();

    // Step 2: Exchange for long-lived token (60-day expiry)
    const longLivedRes = await fetch(
      `${GRAPH_API}/access_token`
      + `?grant_type=ig_exchange_token`
      + `&client_secret=${config.app_secret}`
      + `&access_token=${tokenData.access_token}`
    );
    const longLivedData = await longLivedRes.json();

    // Step 3: Get the user's Instagram Business Account ID
    const meRes = await fetch(
      `${GRAPH_API}/me?fields=user_id,username&access_token=${longLivedData.access_token}`
    );
    const meData = await meRes.json();

    // Step 4: Store token + IG user ID in Firestore, linked to Firebase Auth UID
    await admin.firestore().collection("instagram_tokens").doc(firebaseUid as string).set({
      accessToken: longLivedData.access_token,
      expiresIn: longLivedData.expires_in,
      igUserId: meData.user_id,
      igUsername: meData.username,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Redirect user back to the app with a success indicator
    res.redirect(`${YOUR_APP_URL}/profile?ig_connected=true`);
  } catch (err) {
    console.error("Instagram OAuth failed:", err);
    res.status(500).send("Instagram connection failed. Please try again.");
  }
});

/**
 * 3. Publish content to the user's Instagram feed.
 *    Frontend calls this with the image URL and caption.
 *    Uses the two-step container model required by Meta.
 */
export const publishToInstagramFeed = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError("unauthenticated", "Login required");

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

  const { accessToken, igUserId } = tokenDoc.data()!;

  // STEP 1: Create a media container
  const containerRes = await fetch(
    `${GRAPH_API}/${igUserId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: imageUrl, // Must be a publicly accessible URL
        caption: caption,
        access_token: accessToken,
      }),
    }
  );
  const containerData = await containerRes.json();

  if (containerData.error) {
    throw new functions.https.HttpsError("internal", containerData.error.message);
  }

  // STEP 2: Publish the container
  const publishRes = await fetch(
    `${GRAPH_API}/${igUserId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: accessToken,
      }),
    }
  );
  const publishData = await publishRes.json();

  if (publishData.error) {
    throw new functions.https.HttpsError("internal", publishData.error.message);
  }

  return { success: true, mediaId: publishData.id };
});
```

> [!WARNING]
> The `image_url` provided to the container creation endpoint must be a **publicly accessible URL** that Meta's servers can fetch via cURL. Firebase Storage signed URLs or Cloudinary URLs work well. Base64 data URIs are **not** accepted.

##### 5d. Create frontend Instagram service

**File**: `src/services/instagram.ts` [NEW]

```typescript
import { getFunctions, httpsCallable } from "firebase/functions";

const functions = getFunctions();

/**
 * Check if the current user has connected their Instagram account.
 */
export async function isInstagramConnected(): Promise<boolean> {
  try {
    // Check Firestore for stored token (via a callable function or direct read)
    const checkFn = httpsCallable(functions, "checkInstagramConnection");
    const result = await checkFn();
    return (result.data as any).connected;
  } catch {
    return false;
  }
}

/**
 * Start the Instagram OAuth flow by redirecting to Meta's authorization page.
 */
export async function connectInstagram(): Promise<void> {
  const getAuthUrl = httpsCallable(functions, "getInstagramAuthUrl");
  const result = await getAuthUrl();
  const { url } = result.data as { url: string };
  window.location.href = url; // Redirect to Instagram authorization
}

/**
 * Publish a scan result image and caption to the user's Instagram feed.
 * @param imageUrl - Publicly accessible URL of the image to post
 * @param caption  - Post caption text
 */
export async function publishToInstagram(payload: {
  title: string;
  text: string;
  url?: string;
  imageUrl?: string;
}): Promise<boolean> {
  try {
    const connected = await isInstagramConnected();
    if (!connected) {
      // Prompt the user to connect their Instagram account first
      await connectInstagram();
      return false; // Will redirect away; caller should not continue
    }

    const publishFn = httpsCallable(functions, "publishToInstagramFeed");
    const caption = `${payload.text}\n\n${payload.url || window.location.href}`;

    await publishFn({
      imageUrl: payload.imageUrl || "", // Must be a public URL
      caption,
    });

    return true;
  } catch (err) {
    console.error("Instagram publishing failed:", err);
    return false;
  }
}
```

##### 5e. Generate a shareable scan result image

The Instagram API requires a **publicly accessible image URL** — it cannot accept raw text. To convert scan results into a shareable image:

1. **Option A — Server-side rendering** (recommended): Create a Firebase Cloud Function that uses a headless renderer (e.g., `puppeteer`, `@vercel/og`, or `satori`) to render the scan results into a branded card image. Upload it to Firebase Storage and return the public URL.

2. **Option B — Client-side canvas**: Use the HTML `<canvas>` API or a library like `html2canvas` to render the scan results card into a PNG, upload it to Firebase Storage via the client SDK, and get the download URL.

Example client-side flow:
```typescript
import html2canvas from "html2canvas";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

async function generateScanCardImage(scanCardElement: HTMLElement): Promise<string> {
  // Render the DOM element to a canvas
  const canvas = await html2canvas(scanCardElement, {
    backgroundColor: "#FAF8F5", // brand-alabaster
    scale: 2, // High-res output
  });

  // Convert canvas to blob
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/png")
  );

  // Upload to Firebase Storage
  const storage = getStorage();
  const fileName = `share-cards/${Date.now()}-scan.png`;
  const storageRef = ref(storage, fileName);
  await uploadBytes(storageRef, blob);

  // Return the public download URL
  return await getDownloadURL(storageRef);
}
```

##### 5f. Update ShareDrawer UI for Instagram

**File**: `src/components/ShareDrawer.tsx`

The Instagram button in the ShareDrawer should show contextual UI:
- If the user's Instagram account is **connected**: Show "Post to Instagram" with the Instagram icon
- If **not connected**: Show "Connect Instagram" with a link/connect icon
- After posting: Show a success confirmation with a link to view the post

```tsx
// In the ShareDrawer grid:
<button
  onClick={() => onShare("Instagram")}
  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70
             hover:text-brand-gold transition-colors"
>
  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500
                  via-pink-500 to-orange-400 flex items-center justify-center
                  text-white">
    <InstagramIcon />
  </div>
  <span>{isIgConnected ? "Post" : "Connect"}</span>
</button>
```

##### 5g. Handling the OAuth redirect return

When the user returns to the app after authorizing Instagram (the Cloud Function redirects to `/profile?ig_connected=true`), detect the query parameter and show a success toast:

**File**: `src/pages/UserProfile.tsx`

```typescript
import { useSearchParams } from "react-router-dom";

const [searchParams, setSearchParams] = useSearchParams();

useEffect(() => {
  if (searchParams.get("ig_connected") === "true") {
    // Show success notification
    setIgConnectedToast(true);
    setTimeout(() => setIgConnectedToast(false), 4000);
    // Clean up URL
    searchParams.delete("ig_connected");
    setSearchParams(searchParams, { replace: true });
  }
}, [searchParams]);
```

---

## 6. Shared Infrastructure — Auth Gate Modal

### Create `AuthGateModal` component

**File**: `src/components/AuthGateModal.tsx` [NEW]

This is a modal overlay that contains the sign-in / sign-up form (reusing `AuthPortal` logic), with a `reason` prop for contextual messaging and `onSuccess` / `onDismiss` callbacks.

```tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { auth } from "../services/firebase";
import { useApp } from "../context/AppContext";
import { AuthPortal } from "./AuthPortal";

interface AuthGateModalProps {
  reason: string;          // "Sign in to save this formula to your favorites"
  onSuccess: () => void;   // Called after successful auth
  onDismiss: () => void;   // Called when user closes the modal
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  reason,
  onSuccess,
  onDismiss,
}) => {
  const { setUser } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const fn = isLogin
        ? auth.signInWithEmailAndPassword
        : auth.createUserWithEmailAndPassword;
      const creds = await fn(email, password);
      setUser(creds.user);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 flex items-center
                   justify-center p-4"
        onClick={onDismiss}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md"
        >
          {/* Close button */}
          <button
            onClick={onDismiss}
            className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full
                       bg-brand-charcoal text-brand-alabaster flex items-center
                       justify-center shadow-lg hover:bg-brand-gold
                       hover:text-brand-charcoal transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Contextual reason banner */}
          <div className="bg-brand-gold/15 border border-brand-gold/25
                          rounded-t-2xl px-6 py-4 text-center">
            <p className="text-xs font-semibold text-brand-charcoal/80
                          uppercase tracking-wider">
              {reason}
            </p>
          </div>

          {/* Reuse AuthPortal form */}
          <AuthPortal
            onSubmit={handleSubmit}
            isLogin={isLogin}
            setIsLogin={(v) => { setIsLogin(v); setError(null); }}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            error={error}
            loading={loading}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
```

**Key design decisions:**
- The modal uses `AuthPortal` internally (no code duplication)
- A gold-tinted contextual banner at the top explains *why* auth is needed
- Clicking the backdrop dismisses the modal
- The `onSuccess` callback lets the caller decide what happens next (navigate, apply favorite, save scan, etc.)

---

## 7. Data Model Changes

### Updated `ScanResult` interface

```typescript
export interface ScanResult {
  id: string;
  date: string;              // ISO 8601 string (was: formatted display string)
  undertone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  explanation: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  // --- NEW ---
  nextScanDate?: string;     // ISO date string, 14 days from original scan
  previousScanId?: string;   // Links to the original scan for before/after
}
```

### Updated `AppContextType` interface

```typescript
interface AppContextType {
  // ... existing ...
  pendingFavorite: string | null;
  setPendingFavorite: (id: string | null) => void;
  pendingScan: Omit<ScanResult, "id" | "date"> | null;
  setPendingScan: (scan: Omit<ScanResult, "id" | "date"> | null) => void;
}
```

### localStorage key impacts

| Key | Change |
|-----|--------|
| `ele_favorites` | Now only persists if user is authenticated (or uses a user-scoped key) |
| `ele_db_scans` | `date` field changes from formatted to ISO string; new `nextScanDate`, `previousScanId` fields |

---

## 8. File-by-File Change Map

### New Files

| File | Purpose |
|------|---------|
| `src/components/AuthGateModal.tsx` | Reusable auth-required modal overlay |
| `src/components/RescanNudgeCard.tsx` | 14-day AI recommendation card |
| `src/services/sharing.ts` | Web Share API + platform intent URL utility (all platforms) |
| `src/services/instagram.ts` | Instagram OAuth + Content Publishing API frontend service |
| `functions/src/instagram.ts` | Firebase Cloud Functions for Instagram OAuth callback + publish endpoint |

### Modified Files

| File | Changes |
|------|---------|
| `src/context/AppContext.tsx` | Add `pendingFavorite`, `pendingScan` state; gate `toggleFavorite` behind auth; auto-resolve pending actions in `setUser`; update `ScanResult` interface; change `date` to ISO format |
| `src/pages/MatchLab.tsx` | Add `AuthGateModal` for scan saving; add rescan nudge accept handler; use `useSearchParams` for `rescanOf`; update `handleSocialShare` to use real API |
| `src/pages/ProductDetail.tsx` | Add `AuthGateModal` for favorites; watch `pendingFavorite` state |
| `src/pages/UserProfile.tsx` | Handle `?ig_connected=true` redirect; show Instagram connection success toast |
| `src/components/MatchLabSwiper.tsx` | Add `RescanNudgeCard`; add `onRescanNudgeAccept` prop |
| `src/components/ShareDrawer.tsx` | Add WhatsApp + Facebook + Instagram buttons; add native share button; Instagram button shows "Post" or "Connect" based on connection status |
| `src/components/ProfileScansList.tsx` | Add `timeAgo()` display; add "Take New Scan" link; add "Share" per scan; add `nextScanDate` display; handle before/after comparison view |
| `src/components/ProductPurchaseSection.tsx` | No direct changes (parent handles auth gate) |

---

## 9. Verification Checklist

### Build & Compile
- [ ] `npm run build` completes with zero TypeScript errors
- [ ] No unused imports or variables (strict mode)

### Auth Gate - Favorites
- [ ] Tapping heart while signed out opens AuthGateModal
- [ ] Signing in via modal auto-favorites the product
- [ ] Dismissing the modal clears the pending favorite
- [ ] Tapping heart while signed in toggles normally

### Auth Gate - Scan Saving
- [ ] Tapping "Save Scan Results" while signed out opens AuthGateModal
- [ ] Signing in via modal auto-saves the scan to profile
- [ ] Scan appears in Profile > Scan History after auth

### Enhanced Scan History
- [ ] Each scan card shows relative time ("3d ago")
- [ ] "Take New Scan" button navigates to `/match-lab?rescanOf=<id>`
- [ ] New scan saved with `previousScanId` linking to original
- [ ] "Share" button triggers native share or clipboard copy

### 14-Day Rescan Nudge
- [ ] `RescanNudgeCard` appears in MatchLabSwiper after swiping
- [ ] "Yes, I'm In" while signed out opens AuthGateModal
- [ ] After auth, scan saved with `nextScanDate` = now + 14 days
- [ ] User is redirected to `/profile`
- [ ] Profile shows "Next comparison scan: [date]" on the scan card

### Social Media Sharing
- [ ] Share button opens native OS share sheet on mobile (Web Share API)
- [ ] Twitter/X button opens intent URL with pre-filled text
- [ ] Facebook button opens sharer URL
- [ ] WhatsApp button opens wa.me with encoded text
- [ ] SMS button opens native SMS compose
- [ ] Copy Link copies full share text to clipboard
- [ ] Scan-specific share from profile composes scan data text

### Instagram Content Publishing API
- [ ] Meta Developer App created with `instagram_business_content_publish` permission
- [ ] Firebase Cloud Functions deployed: `getInstagramAuthUrl`, `instagramCallback`, `publishToInstagramFeed`
- [ ] Instagram OAuth flow redirects to Meta, returns to `/profile?ig_connected=true`
- [ ] Access token stored securely in Firestore `instagram_tokens` collection
- [ ] ShareDrawer Instagram button shows "Connect" when not connected, "Post" when connected
- [ ] Scan result card is rendered to image (canvas or server-side) and uploaded to Firebase Storage
- [ ] Published post appears on user's Instagram feed with scan caption
- [ ] Fallback to clipboard copy if user declines Instagram connection or has a personal (non-Business) account

---

## Execution Order (Recommended)

1. **Phase 1 — Shared Infrastructure** (~1 hour)
   - Create `AuthGateModal.tsx`
   - Create `src/services/sharing.ts`
   - Update `ScanResult` interface + `AppContext` pending state

2. **Phase 2 — Auth-Gated Favorites** (~30 min)
   - Modify `toggleFavorite` in AppContext
   - Add AuthGateModal to ProductDetail
   - Test favorite flow end-to-end

3. **Phase 3 — Auth-Gated Scan Saving** (~30 min)
   - Add `pendingScan` to AppContext
   - Modify MatchLab save handler
   - Test scan save flow end-to-end

4. **Phase 4 — Enhanced Scan History** (~1 hour)
   - Update ProfileScansList with timeAgo, share, rescan buttons
   - Handle `rescanOf` query param in MatchLab
   - Test before/after linking

5. **Phase 5 — 14-Day Rescan Nudge** (~45 min)
   - Create RescanNudgeCard
   - Integrate into MatchLabSwiper
   - Wire up accept handler with auth gate + redirect

6. **Phase 6 — Real Social Sharing (Non-Instagram)** (~45 min)
   - Integrate `sharing.ts` into ShareDrawer and ProfileScansList
   - Add WhatsApp + Facebook platform buttons
   - Test on mobile (Web Share API) and desktop (intent URLs)

7. **Phase 7 — Instagram Content Publishing API** (~2–3 hours)
   - Register Meta Developer App, configure permissions and redirect URIs
   - Create Firebase Cloud Functions (`getInstagramAuthUrl`, `instagramCallback`, `publishToInstagramFeed`)
   - Create `src/services/instagram.ts` frontend service
   - Implement scan result → image rendering (canvas or server-side)
   - Update ShareDrawer Instagram button with connection state awareness
   - Handle OAuth redirect return in UserProfile
   - Deploy Cloud Functions and test end-to-end with a test Business/Creator account

8. **Phase 8 — Build Verification** (~15 min)
   - Full `npm run build`
   - Manual smoke test of all flows
   - Submit Meta App Review for production access (if needed)

**Total estimated effort: ~7–8 hours** (includes Instagram API setup and Meta App Review preparation)
