/**
 * Asset mapper for Clash of Clans game images
 * Uses ClashKing Assets CDN with local fallback
 * Credit: https://assets.clashk.ing
 */

import {
  HEROES,
  TROOPS,
  SIEGE_MACHINES,
  SPELLS,
  PETS,
  HERO_EQUIPMENT,
  LEAGUES,
  WAR_LEAGUES,
} from './assetRegistry';

// ClashKing Assets CDN
const CDN = 'https://assets.clashk.ing/';

// Helper to convert name to slug (for local files)
const nameToSlug = (name) => {
  return String(name || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
};

// Helper to clean name for CDN (ClashKing format)
const cleanName = (name) => {
  return String(name || '')
    .toLowerCase()
    .replace(/ /g, '_')
    .replace(/\./g, '')
    .replace(/\?/g, '')
    .replace(/'/g, '')
    .replace(/\u2019/g, ''); // Unicode apostrophe
};

/**
 * Get multiple image URLs to try in order (ClashKing CDN online first, then local fallback)
 * Returns array of URLs to try in sequence
 */
const getImageUrls = (name, category) => {
  const slug = nameToSlug(name);
  const clean = cleanName(name);
  const urls = [];

  switch (category) {
    case 'hero':
      urls.push(`${CDN}heroes/${clean}/icon.webp`);
      urls.push(`${CDN}troops/${clean}/icon.webp`);
      urls.push(`/assets/heroes/${slug}.png`);
      break;

    case 'troop':
      urls.push(`${CDN}troops/${clean}/icon.webp`);
      urls.push(`/assets/troops/${slug}.png`);
      break;

    case 'super-troop':
      urls.push(`${CDN}troops/${clean}/icon.webp`);
      urls.push(`/assets/super-troops/${slug}.png`);
      break;

    case 'spell':
      urls.push(`${CDN}spells/${clean}.webp`);
      urls.push(`${CDN}spells/${clean}.png`);
      urls.push(`/assets/spells/${slug}.png`);
      break;

    case 'siege':
      urls.push(`${CDN}troops/${clean}/icon.webp`);
      urls.push(`/assets/siege-machines/${slug}.png`);
      break;

    case 'pet':
      urls.push(`${CDN}pets/${clean}/icon.webp`);
      urls.push(`${CDN}troops/${clean}/icon.webp`);
      urls.push(`/assets/pets/${slug}.png`);
      break;

    case 'equipment':
      urls.push(`${CDN}equipment/${clean}.webp`);
      urls.push(`${CDN}equipment/${clean}/icon.webp`);
      urls.push(`${CDN}hero-equipment/${clean}.webp`);
      urls.push(`/assets/equipment/${slug}.png`);
      break;

    default:
      urls.push(`/assets/${category}/${slug}.png`);
  }

  return urls;
};

// Get hero image paths (array to try in order)
export const getHeroImage = (heroName) => {
  return getImageUrls(heroName, 'hero');
};

// Get troop image paths
export const getTroopImage = (troopName) => {
  const troopInfo = TROOPS[troopName];
  const category = troopInfo?.category === 'super' ? 'super-troop' : 'troop';
  return getImageUrls(troopName, category);
};

// Get spell image paths
export const getSpellImage = (spellName) => {
  return getImageUrls(spellName, 'spell');
};

// Get siege machine image paths
export const getSiegeMachineImage = (machineName) => {
  return getImageUrls(machineName, 'siege');
};

// Get pet image paths
export const getPetImage = (petName) => {
  return getImageUrls(petName, 'pet');
};

// Get hero equipment image paths
export const getEquipmentImage = (equipmentName) => {
  return getImageUrls(equipmentName, 'equipment');
};

// Get Town Hall image URLs (ClashKing CDN first, local fallback)
export const getTownHallImage = (level) => {
  if (!level || level < 1) {
    return [getFallbackImage('building')];
  }
  return [
    `${CDN}buildings/home-village/town_hall/level_${level}.webp`,
    `/assets/buildings/town-halls/th${level}.png`,
  ];
};

// Get Builder Hall image URLs (ClashKing CDN first, local fallback)
export const getBuilderHallImage = (level) => {
  if (!level || level < 1) {
    return [getFallbackImage('building')];
  }
  return [
    `${CDN}buildings/builder-base/builder_hall/level_${level}.webp`,
    `/assets/buildings/builder-halls/bh${level}.png`,
  ];
};

// Get league badge image (use API URLs directly)
export const getLeagueBadge = (leagueName, apiUrls) => {
  // If API provides URLs, use them directly
  if (apiUrls) {
    return apiUrls.medium || apiUrls.large || apiUrls.small || getFallbackImage('general');
  }
  // Otherwise use local asset or fallback
  if (!leagueName) return getFallbackImage('general');
  const leagueInfo = LEAGUES[leagueName];
  const filename = leagueInfo?.filename || nameToSlug(leagueName);
  return `/assets/leagues/${filename}.png`;
};

// Get war league badge image
export const getWarLeagueBadge = (leagueName) => {
  const leagueInfo = WAR_LEAGUES[leagueName];
  const filename = leagueInfo?.filename || nameToSlug(leagueName);
  return `/assets/war-leagues/${filename}.png`;
};

// Get clan capital district image
export const getCapitalDistrictImage = (districtName) => {
  const filename = nameToSlug(districtName);
  return `/assets/buildings/clan-capital/${filename}.png`;
};

// Get clan badge (from API or placeholder)
export const getClanBadge = (badgeUrls) => {
  return badgeUrls?.medium || badgeUrls?.large || badgeUrls?.small || '/assets/clan-badges/default.svg';
};

// Fallback image for missing assets
export const getFallbackImage = (type = 'general') => {
  const fallbacks = {
    hero: '/assets/ui/placeholder-hero.svg',
    troop: '/assets/ui/placeholder-troop.svg',
    building: '/assets/ui/placeholder-building.svg',
    clan: '/assets/clan-badges/default.svg',
    general: '/assets/ui/placeholder.svg',
  };
  return fallbacks[type] || fallbacks.general;
};

/**
 * Smart image component helper
 * Tries multiple URLs in sequence until one loads
 * Usage: <img {...getSmartImageProps(getHeroImage(unit.name), 'hero')} alt={unit.name} />
 */
export const getSmartImageProps = (urls, type = 'general') => {
  // If urls is a string, convert to array
  const urlArray = Array.isArray(urls) ? urls : [urls];

  return {
    src: urlArray[0],
    'data-fallback-urls': JSON.stringify(urlArray.slice(1)),
    'data-fallback-type': type,
    onError: handleImageError,
  };
};

// Handle image loading errors with fallback chain
export const handleImageError = (e, fallbackType = null) => {
  const img = e.target;
  if (img.dataset.fallbackDone === 'true') return;

  const fallbackUrls = JSON.parse(img.dataset.fallbackUrls || '[]');
  const type = fallbackType || img.dataset.fallbackType || 'general';

  if (fallbackUrls.length > 0) {
    // Try next URL in the chain
    const nextUrl = fallbackUrls.shift();
    img.dataset.fallbackUrls = JSON.stringify(fallbackUrls);
    img.src = nextUrl;
  } else {
    // All URLs failed, use placeholder
    img.dataset.fallbackUrls = '[]';
    img.dataset.fallbackDone = 'true';
    img.src = getFallbackImage(type);
  }
};

// Troop categories for organization
export const TROOP_CATEGORIES = {
  ELIXIR: 'Elixir Troops',
  DARK_ELIXIR: 'Dark Elixir Troops',
  SUPER: 'Super Troops',
  SIEGE: 'Siege Machines',
};

// Spell categories
export const SPELL_CATEGORIES = {
  ELIXIR: 'Elixir Spells',
  DARK_ELIXIR: 'Dark Elixir Spells',
};

// Helpers to distinguish pets, siege machines, and super troops (mirrors old/index.html)
export const isPetUnit = (name) => Boolean(PETS[name]);

export const isSiegeUnit = (name) => Boolean(SIEGE_MACHINES[name]);

export const isSuperTroopUnit = (name) => {
  if (TROOPS[name]?.category === 'super') return true;
  const lowerName = String(name || '').toLowerCase();
  return (
    /^super /i.test(name) ||
    ['sneaky goblin', 'inferno dragon', 'ice hound', 'rocket balloon'].includes(lowerName)
  );
};

// Categorize troops based on name
export const categorizeTroop = (troopName) => {
  if (isPetUnit(troopName)) {
    return 'Hero Pets';
  }
  if (isSiegeUnit(troopName)) {
    return TROOP_CATEGORIES.SIEGE;
  }

  const troopInfo = TROOPS[troopName];

  if (troopInfo) {
    switch (troopInfo.category) {
      case 'super':
        return TROOP_CATEGORIES.SUPER;
      case 'dark':
        return TROOP_CATEGORIES.DARK_ELIXIR;
      case 'elixir':
      default:
        return TROOP_CATEGORIES.ELIXIR;
    }
  }

  // Fallback to keyword matching for unknown troops
  const lowerName = troopName.toLowerCase();
  const darkTroops = ['minion', 'hog rider', 'valkyrie', 'golem', 'witch', 'lava hound', 'bowler', 'ice golem', 'headhunter', 'apprentice warden', 'druid'];

  if (isSuperTroopUnit(troopName)) {
    return TROOP_CATEGORIES.SUPER;
  }
  if (darkTroops.some(troop => lowerName.includes(troop))) {
    return TROOP_CATEGORIES.DARK_ELIXIR;
  }
  return TROOP_CATEGORIES.ELIXIR;
};

// Categorize spells
export const categorizeSpell = (spellName) => {
  const spellInfo = SPELLS[spellName];
  
  if (spellInfo) {
    return spellInfo.category === 'dark' 
      ? SPELL_CATEGORIES.DARK_ELIXIR 
      : SPELL_CATEGORIES.ELIXIR;
  }
  
  // Fallback to keyword matching
  const darkSpells = ['poison', 'earthquake', 'haste', 'skeleton', 'bat', 'overgrowth'];
  const lowerName = spellName.toLowerCase();
  
  if (darkSpells.some(spell => lowerName.includes(spell))) {
    return SPELL_CATEGORIES.DARK_ELIXIR;
  }
  return SPELL_CATEGORIES.ELIXIR;
};

// Get max level for a unit
export const getMaxLevel = (name, type) => {
  const registries = {
    hero: HEROES,
    troop: TROOPS,
    siege: SIEGE_MACHINES,
    spell: SPELLS,
    pet: PETS,
  };
  
  return registries[type]?.[name]?.maxLevel || null;
};

// Export registry for external use
export { 
  HEROES,
  TROOPS,
  SIEGE_MACHINES,
  SPELLS,
  PETS,
  HERO_EQUIPMENT,
  LEAGUES,
  WAR_LEAGUES,
};
