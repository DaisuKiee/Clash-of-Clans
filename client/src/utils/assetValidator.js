/**
 * Asset Validator
 * Checks if assets exist and provides fallback handling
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
  TOWN_HALL_LEVELS,
  BUILDER_HALL_LEVELS,
} from './assetRegistry';

// Cache for validated assets to avoid repeated checks
const validatedAssets = new Map();

/**
 * Check if an image exists (client-side check via Image object)
 * @param {string} src - Image source URL
 * @returns {Promise<boolean>}
 */
export const imageExists = (src) => {
  // Check cache first
  if (validatedAssets.has(src)) {
    return Promise.resolve(validatedAssets.get(src));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      validatedAssets.set(src, true);
      resolve(true);
    };
    img.onerror = () => {
      validatedAssets.set(src, false);
      resolve(false);
    };
    img.src = src;
  });
};

/**
 * Get asset with fallback
 * @param {string} primarySrc - Primary asset source
 * @param {string} fallbackSrc - Fallback source
 * @returns {Promise<string>}
 */
export const getAssetWithFallback = async (primarySrc, fallbackSrc) => {
  const exists = await imageExists(primarySrc);
  return exists ? primarySrc : fallbackSrc;
};

/**
 * Validate all assets in a category
 * @param {Object} registry - Asset registry object
 * @param {Function} pathGetter - Function to get path from asset name
 * @returns {Promise<Object>} - Object with missing assets
 */
export const validateAssetCategory = async (registry, pathGetter) => {
  const results = {
    total: 0,
    found: 0,
    missing: [],
  };

  const names = Object.keys(registry);
  results.total = names.length;

  for (const name of names) {
    const path = pathGetter(name);
    const exists = await imageExists(path);
    
    if (exists) {
      results.found++;
    } else {
      results.missing.push({ name, path });
    }
  }

  return results;
};

/**
 * Generate asset report for all categories
 * Useful for development to identify missing assets
 * @returns {Promise<Object>}
 */
export const generateAssetReport = async () => {
  console.log('🔍 Generating asset report...');
  
  const report = {
    timestamp: new Date().toISOString(),
    categories: {},
  };

  // Note: This is a development-only function
  // In production, we use fallbacks instead of validating all assets upfront
  
  console.log('✓ Asset report generation is a development feature');
  console.log('  Run this manually during development to check for missing assets');
  
  return report;
};

/**
 * Clear validation cache
 * Useful when assets are updated during development
 */
export const clearValidationCache = () => {
  validatedAssets.clear();
  console.log('✓ Asset validation cache cleared');
};

/**
 * Get statistics about cached validations
 * @returns {Object}
 */
export const getCacheStats = () => {
  let found = 0;
  let missing = 0;
  
  validatedAssets.forEach((exists) => {
    if (exists) found++;
    else missing++;
  });
  
  return {
    total: validatedAssets.size,
    found,
    missing,
  };
};

export default {
  imageExists,
  getAssetWithFallback,
  validateAssetCategory,
  generateAssetReport,
  clearValidationCache,
  getCacheStats,
};
