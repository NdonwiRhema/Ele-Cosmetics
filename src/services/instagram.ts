// Frontend Instagram integration service

/**
 * Check if the user's Instagram Business/Creator account is connected.
 */
export async function isInstagramConnected(): Promise<boolean> {
  // Simulator: check local storage token first. If it exists, they are connected.
  const storedToken = localStorage.getItem("ele_instagram_token");
  if (storedToken) {
    return true;
  }
  return false;
}

/**
 * Redirect the user to the Instagram OAuth URL.
 * For local simulation, we redirect to `/profile?ig_connected=true` after a brief delay.
 */
export async function connectInstagram(): Promise<void> {
  // In a real application, this would invoke the Firebase cloud function to get the OAuth URL:
  // const getAuthUrl = httpsCallable(functions, "getInstagramAuthUrl");
  // const res = await getAuthUrl();
  // window.location.href = res.data.url;

  // Simulator: simulate redirection to Meta login and back
  console.log("Redirecting to Instagram OAuth redirect url...");
  localStorage.setItem("ele_instagram_token", "mock-ig-access-token-xyz-999");
  localStorage.setItem("ele_instagram_username", "ele_glow_laboratory");
  
  // Redirect back to profile page with the connection success flag
  setTimeout(() => {
    window.location.href = `${window.location.origin}/profile?ig_connected=true`;
  }, 1000);
}

/**
 * Disconnect the user's Instagram account.
 */
export async function disconnectInstagram(): Promise<void> {
  localStorage.removeItem("ele_instagram_token");
  localStorage.removeItem("ele_instagram_username");
}

/**
 * Publish a post to Instagram using the two-step media container process.
 * If not connected, it will trigger the connection flow.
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
      // Connect Instagram first
      await connectInstagram();
      return false; // Redirecting...
    }

    const caption = `${payload.text}\n\n${payload.url || window.location.href}`;
    console.log("Publishing container to Instagram feed with caption:", caption);
    
    // Simulate API delay for container creation and publication
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // In a real setup, we would invoke the Firebase function:
    // const publishFeed = httpsCallable(functions, "publishToInstagramFeed");
    // await publishFeed({ imageUrl: payload.imageUrl, caption });

    return true;
  } catch (err) {
    console.error("Instagram publishing failed:", err);
    return false;
  }
}
