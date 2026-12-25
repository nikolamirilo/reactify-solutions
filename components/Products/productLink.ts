/**
 * Label for the button that leaves the site for the product itself.
 *
 * A product's `productUrl` is not always a website - a mobile app points at
 * its store listing - so the label follows where the link actually goes.
 */
export const productLinkLabel = (url: string): string => {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Visit website";
  }

  if (host === "play.google.com") return "Get it on Google Play";
  if (host === "apps.apple.com" || host === "itunes.apple.com")
    return "Get it on the App Store";
  return "Visit website";
};
