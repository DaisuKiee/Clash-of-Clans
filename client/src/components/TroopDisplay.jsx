import { getTroopImage, handleImageError } from '../utils/assetMapper';

function TroopDisplay({ troop, maxLevel, compact = false }) {
  const { name, level } = troop;

  if (compact) {
    return (
      <div className="flex items-center space-x-2 p-2 bg-coc-brown-dark rounded border border-coc-wood-light">
        <img
          src={getTroopImage(name)}
          alt={name}
          className="w-8 h-8 object-contain"
          onError={(e) => handleImageError(e, 'troop')}
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-coc-cream truncate">{name}</p>
          <p className="text-xs text-coc-gold font-bold">
            Lv {level}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="coc-panel bg-coc-brown-dark hover:bg-coc-wood transition-colors">
      <div className="flex flex-col items-center space-y-2">
        {/* Troop Image */}
        <img
          src={getTroopImage(name)}
          alt={name}
          className="w-16 h-16 object-contain"
          onError={(e) => handleImageError(e, 'troop')}
        />

        {/* Troop Name */}
        <h4 className="text-xs font-bold text-coc-gold text-center">
          {name}
        </h4>

        {/* Level Display */}
        <div className="w-full">
          <div className="flex justify-center items-center space-x-2">
            <span className="text-xs text-coc-cream">Level</span>
            <span className="text-sm font-bold text-coc-gold">
              {level}{maxLevel ? `/${maxLevel}` : ''}
            </span>
          </div>

          {/* Progress Bar */}
          {maxLevel && (
            <div className="w-full bg-coc-stone-light rounded-full h-1.5 overflow-hidden mt-2">
              <div
                className="bg-coc-gold h-full rounded-full transition-all"
                style={{ width: `${(level / maxLevel) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* Max Level Badge */}
        {maxLevel && level >= maxLevel && (
          <span className="text-xs bg-coc-gold text-coc-brown-dark px-2 py-0.5 rounded font-bold">
            MAX
          </span>
        )}
      </div>
    </div>
  );
}

export default TroopDisplay;
