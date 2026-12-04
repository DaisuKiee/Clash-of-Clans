import { getHeroImage, handleImageError } from '../utils/assetMapper';

function HeroDisplay({ hero, maxLevel }) {
  const { name, level, village } = hero;

  return (
    <div className="coc-panel bg-coc-brown-dark hover:bg-coc-wood transition-colors">
      <div className="flex flex-col items-center space-y-2">
        {/* Hero Image */}
        <div className="relative">
          <img
            src={getHeroImage(name)}
            alt={name}
            className="w-20 h-20 object-contain"
            onError={(e) => handleImageError(e, 'hero')}
          />
          {/* Village indicator */}
          {village === 'builderBase' && (
            <div className="absolute top-0 right-0 bg-purple-600 text-white text-xs px-1 rounded">
              BB
            </div>
          )}
        </div>

        {/* Hero Name */}
        <h4 className="text-sm font-bold text-coc-gold text-center">
          {name}
        </h4>

        {/* Level Display */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-coc-cream">Level</span>
            <span className="text-sm font-bold text-coc-gold">
              {level}{maxLevel ? `/${maxLevel}` : ''}
            </span>
          </div>

          {/* Progress Bar */}
          {maxLevel && (
            <div className="w-full bg-coc-stone-light rounded-full h-2 overflow-hidden">
              <div
                className="bg-coc-gold h-full rounded-full transition-all"
                style={{ width: `${(level / maxLevel) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* Max Level Badge */}
        {maxLevel && level >= maxLevel && (
          <span className="text-xs bg-coc-gold text-coc-brown-dark px-2 py-1 rounded font-bold">
            MAX
          </span>
        )}
      </div>
    </div>
  );
}

export default HeroDisplay;
