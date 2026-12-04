import { useState, useEffect } from 'react';
import { getFallbackImage } from '../utils/assetMapper';

/**
 * SmartImage component with automatic fallback chain
 * Tries multiple image URLs in sequence until one loads successfully
 * 
 * Usage:
 * <SmartImage 
 *   urls={getHeroImage('Barbarian King')} 
 *   alt="Barbarian King" 
 *   fallbackType="hero"
 *   className="w-12 h-12"
 * />
 */
function SmartImage({ urls, alt = '', fallbackType = 'general', className = '', ...props }) {
  // Convert to array if single URL provided and filter empty entries
  const urlArray = (Array.isArray(urls) ? urls : [urls]).filter(Boolean);
  const urlKey = urlArray.join('|');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  // Reset state whenever the target URLs change
  useEffect(() => {
    setCurrentIndex(0);
    setFailed(false);
  }, [urlKey]);

  const handleError = () => {
    if (currentIndex < urlArray.length - 1) {
      // Try next URL in the chain
      setCurrentIndex(currentIndex + 1);
    } else {
      // All URLs failed, use fallback
      setFailed(true);
    }
  };

  const handleLoad = () => {
    // Reset failed state if image loads successfully
    if (failed) setFailed(false);
  };

  const currentSrc =
    failed || urlArray.length === 0
      ? getFallbackImage(fallbackType)
      : urlArray[currentIndex];

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={handleError}
      onLoad={handleLoad}
      {...props}
    />
  );
}

export default SmartImage;
