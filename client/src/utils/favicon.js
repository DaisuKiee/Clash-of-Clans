/**
 * Dynamic favicon helpers.
 * Lets the app swap the browser tab icon to the main clan's badge at runtime.
 */

/**
 * Point the document favicon at a URL (e.g. the main clan badge).
 * Reuses the existing <link rel="icon"> if present, otherwise creates one.
 */
export const setFavicon = (href) => {
  if (!href || typeof document === 'undefined') return;

  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  // Clan badges are PNGs; drop the SVG type hint so the browser sniffs it.
  link.removeAttribute('type');
  link.href = href;

  // Keep the Apple touch icon in step for home-screen bookmarks.
  let apple = document.querySelector("link[rel='apple-touch-icon']");
  if (!apple) {
    apple = document.createElement('link');
    apple.rel = 'apple-touch-icon';
    document.head.appendChild(apple);
  }
  apple.href = href;
};

/** Pull the best available badge URL from a clan's cached API data. */
export const clanBadgeFromClan = (clan) => {
  const b = clan?.cachedApiData?.badgeUrls || clan?.badgeUrls;
  return b?.medium || b?.large || b?.small || null;
};
