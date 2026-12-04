/**
 * Helper functions for Clash of Clans API
 */

/**
 * Encode clan/player tag for URL
 * @param {string} tag - Clan or player tag
 * @returns {string} - URL encoded tag
 */
export const encodeTag = (tag) => {
  if (!tag) return '';
  
  // Remove # if present
  let cleanTag = tag.trim().toUpperCase();
  if (cleanTag.startsWith('#')) {
    cleanTag = cleanTag.substring(1);
  }
  
  // URL encode the tag
  return encodeURIComponent(`#${cleanTag}`);
};

/**
 * Normalize tag format (uppercase, with #)
 * @param {string} tag - Clan or player tag
 * @returns {string} - Normalized tag
 */
export const normalizeTag = (tag) => {
  if (!tag) return '';
  
  let cleanTag = tag.trim().toUpperCase();
  if (!cleanTag.startsWith('#')) {
    cleanTag = `#${cleanTag}`;
  }
  
  return cleanTag;
};

/**
 * Validate tag format
 * @param {string} tag - Clan or player tag
 * @returns {boolean} - True if valid
 */
export const isValidTag = (tag) => {
  if (!tag) return false;
  
  const cleanTag = tag.replace('#', '').trim();
  
  // Tag should be 3-15 alphanumeric characters
  const tagRegex = /^[0289CGJLPQRUVY]{3,15}$/;
  return tagRegex.test(cleanTag);
};

/**
 * Extract error message from API response
 * @param {object} error - Axios error object
 * @returns {string} - Error message
 */
export const extractErrorMessage = (error) => {
  if (error.response) {
    // API responded with error
    if (error.response.data && error.response.data.message) {
      return error.response.data.message;
    }
    if (error.response.data && error.response.data.reason) {
      return error.response.data.reason;
    }
    return `API Error: ${error.response.status} ${error.response.statusText}`;
  } else if (error.request) {
    // Request made but no response
    return 'No response from Clash of Clans API';
  } else {
    // Error in request setup
    return error.message || 'Unknown error occurred';
  }
};
