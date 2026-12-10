export function trackLandingPage() {
  const { hostname, pathname } = window.location;
  if (!import.meta.env.PROD || hostname !== import.meta.env.VITE_ANALYTICS_DOMAIN || pathname !== "/") return;

  const endpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT;
  if (!endpoint) return;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return;

  const pageview = { hostname, url: "/", title: "Transcriber" };
  const website = import.meta.env.VITE_UMAMI_WEBSITE_ID;
  const event = website ? { type: "event", payload: { ...pageview, website } } : pageview;

  // Keep tracking failure separate from app startup. Send no account data,
  // document title, query string, fragment, referrer, or cookies.
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
