/**
 * ClashKing Asset Utilities
 * Based on the Village Scout implementation
 */

const CDN = 'https://assets.clashk.ing/';

/**
 * Clean name for ClashKing CDN URLs
 * - lowercase
 * - replace spaces with underscores
 * - remove dots, question marks, apostrophes
 */
export const cleanName = (name) => {
  return String(name)
    .toLowerCase()
    .replace(/ /g, '_')
    .replace(/\./g, '')
    .replace(/\?/g, '')
    .replace(/'/g, '')
    .replace(/\u2019/g, ''); // Smart apostrophe
};

/**
 * Get Town Hall icon URL
 */
export const getTownHallIcon = (level) => {
  return `${CDN}buildings/home-village/town_hall/level_${level}.webp`;
};

/**
 * Get league icon URLs with fallbacks
 */
export const getLeagueIconUrls = (leagueName) => {
  const clean = cleanName(leagueName);
  return [
    `${CDN}leagues/${clean}.webp`,
    `${CDN}leagues/${clean}.png`,
  ];
};

/**
 * Get troop icon URLs with fallbacks
 */
export const getTroopIconUrls = (troopName) => {
  const clean = cleanName(troopName);
  return [
    `${CDN}troops/${clean}/icon.webp`,
    `${CDN}troops/${clean}.webp`,
  ];
};

/**
 * Get hero icon URLs with fallbacks
 */
export const getHeroIconUrls = (heroName) => {
  const clean = cleanName(heroName);
  return [
    `${CDN}heroes/${clean}/icon.webp`,
    `${CDN}troops/${clean}/icon.webp`,
  ];
};

/**
 * Get spell icon URLs with fallbacks
 */
export const getSpellIconUrls = (spellName) => {
  const clean = cleanName(spellName);
  return [
    `${CDN}spells/${clean}.webp`,
    `${CDN}spells/${clean}.png`,
  ];
};

/**
 * Get equipment icon URLs with fallbacks
 */
export const getEquipmentIconUrls = (equipmentName) => {
  const clean = cleanName(equipmentName);
  return [
    `${CDN}equipment/${clean}.webp`,
    `${CDN}equipment/${clean}/icon.webp`,
    `${CDN}hero-equipment/${clean}.webp`,
  ];
};

/**
 * Get pet icon URLs with fallbacks
 */
export const getPetIconUrls = (petName) => {
  const clean = cleanName(petName);
  return [
    `${CDN}pets/${clean}/icon.webp`,
    `${CDN}troops/${clean}/icon.webp`,
  ];
};

/**
 * Handle image error by trying next URL in fallback array
 * Usage: <img src={urls[0]} onError={(e) => handleImageFallback(e, urls)} />
 */
export const handleImageFallback = (event, urls) => {
  const img = event.target;
  const currentSrc = img.src;
  const currentIndex = urls.findIndex(url => currentSrc.includes(url.split('/').pop()));
  const nextIndex = currentIndex + 1;
  
  if (nextIndex < urls.length) {
    img.src = urls[nextIndex];
  } else {
    // All fallbacks failed - hide image or show placeholder
    img.style.display = 'none';
  }
};

/**
 * Create SmartImage component props with fallback support
 */
export const getImageWithFallback = (urls) => {
  return {
    src: urls[0],
    onError: (e) => handleImageFallback(e, urls),
  };
};
