import { logEvent } from "./firebase";

// ─── Page View Tracking ───
export function trackPageView(pageName: string, pagePath: string) {
  logEvent("page_view", {
    page_title: pageName,
    page_path: pagePath,
  });
}

// ─── Custom Events ───
export function trackScanCompleted(scanData: {
  undertone: string;
  skinType: string;
  toneName: string;
}) {
  logEvent("scan_completed", {
    undertone: scanData.undertone,
    skin_type: scanData.skinType,
    tone_name: scanData.toneName,
  });
}

export function trackProductFavorited(productId: string, productName: string) {
  logEvent("product_favorited", {
    product_id: productId,
    product_name: productName,
  });
}

export function trackProductUnfavorited(productId: string) {
  logEvent("product_unfavorited", {
    product_id: productId,
  });
}

export function trackAddToCart(productId: string, productName: string, shade: string, quantity: number) {
  logEvent("add_to_cart", {
    product_id: productId,
    product_name: productName,
    shade,
    quantity,
    currency: "USD",
  });
}

export function trackCheckoutStarted(cartTotal: number, itemCount: number) {
  logEvent("begin_checkout", {
    value: cartTotal,
    currency: "USD",
    items: itemCount,
  });
}

export function trackPurchaseCompleted(purchaseId: string, totalAmount: number) {
  logEvent("purchase", {
    transaction_id: purchaseId,
    value: totalAmount,
    currency: "USD",
  });
}

export function trackShareAction(platform: string, contentType: string) {
  logEvent("share", {
    method: platform,
    content_type: contentType,
  });
}

export function trackSignUp(method: string) {
  logEvent("sign_up", { method });
}

export function trackLogin(method: string) {
  logEvent("login", { method });
}

export function trackRescanNudgeAccepted() {
  logEvent("rescan_nudge_accepted");
}

export function trackRescanNudgeDismissed() {
  logEvent("rescan_nudge_dismissed");
}
