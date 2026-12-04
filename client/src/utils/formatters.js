/**
 * Utility functions for formatting data
 */

// Format number with commas (e.g., 1234567 -> 1,234,567)
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// Format large numbers with K/M suffix (e.g., 1500 -> 1.5K)
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined) return '0';
  
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Format date to relative time (e.g., "2 hours ago")
export const formatRelativeTime = (date) => {
  if (!date) return 'Never';
  
  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  
  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  
  return then.toLocaleDateString();
};

// Format date to readable string
export const formatDate = (date) => {
  if (!date) return 'N/A';
  
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Format date and time
export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format clan tag (ensure # prefix)
export const formatTag = (tag) => {
  if (!tag) return '';
  return tag.startsWith('#') ? tag : `#${tag}`;
};

// Format percentage
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%';
  return `${value.toFixed(decimals)}%`;
};

// Get role badge color
export const getRoleBadgeColor = (role) => {
  const colors = {
    leader: 'bg-coc-gold text-coc-brown-dark',
    coLeader: 'bg-orange-500 text-white',
    admin: 'bg-purple-600 text-white',
    member: 'bg-coc-stone text-white',
  };
  return colors[role] || colors.member;
};

// Get role display name
export const getRoleDisplayName = (role) => {
  const names = {
    leader: 'Leader',
    coLeader: 'Co-Leader',
    admin: 'Elder',
    member: 'Member',
  };
  return names[role] || role;
};

// Get war state display
export const getWarStateDisplay = (state) => {
  const states = {
    preparation: 'Preparation',
    inWar: 'Battle Day',
    warEnded: 'War Ended',
    notInWar: 'Not in War',
  };
  return states[state] || state;
};

// Get war state color
export const getWarStateColor = (state) => {
  const colors = {
    preparation: 'text-blue-400',
    inWar: 'text-red-400',
    warEnded: 'text-coc-stone-light',
    notInWar: 'text-gray-500',
  };
  return colors[state] || 'text-gray-400';
};

// Calculate war time remaining
export const getWarTimeRemaining = (endTime) => {
  if (!endTime) return 'Unknown';
  
  const now = Date.now();
  const end = new Date(endTime).getTime();
  const diffMs = end - now;
  
  if (diffMs <= 0) return 'Ended';
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

// Truncate text with ellipsis
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
