import { getTownHallImage, handleImageError } from '../utils/assetMapper';
import { Trophy, Award, Swords } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

function TownHallPanel({ townHallLevel, trophies, bestTrophies, warStars }) {
  return (
    <div className="coc-gold-border bg-coc-wood p-6">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
        {/* Town Hall Image */}
        <div className="flex-shrink-0">
          <img
            src={getTownHallImage(townHallLevel)}
            alt={`Town Hall ${townHallLevel}`}
            className="w-32 h-32 md:w-40 md:h-40 object-contain"
            onError={(e) => handleImageError(e, 'building')}
          />
        </div>

        {/* Stats */}
        <div className="flex-1 w-full">
          <h2 className="text-3xl font-bold text-coc-gold mb-4 text-center md:text-left">
            Town Hall {townHallLevel}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Current Trophies */}
            <div className="bg-coc-brown-dark p-4 rounded-lg border-2 border-coc-gold">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="w-5 h-5 text-coc-gold" />
                <span className="text-sm text-gray-400">Trophies</span>
              </div>
              <p className="text-2xl font-bold text-coc-gold">
                {formatNumber(trophies)}
              </p>
            </div>

            {/* Best Trophies */}
            <div className="bg-coc-brown-dark p-4 rounded-lg border-2 border-coc-wood-light">
              <div className="flex items-center space-x-2 mb-2">
                <Award className="w-5 h-5 text-coc-gold" />
                <span className="text-sm text-gray-400">Best</span>
              </div>
              <p className="text-2xl font-bold text-coc-gold">
                {formatNumber(bestTrophies)}
              </p>
            </div>

            {/* War Stars */}
            <div className="bg-coc-brown-dark p-4 rounded-lg border-2 border-coc-wood-light">
              <div className="flex items-center space-x-2 mb-2">
                <Swords className="w-5 h-5 text-coc-gold" />
                <span className="text-sm text-gray-400">War Stars</span>
              </div>
              <p className="text-2xl font-bold text-coc-gold">
                {formatNumber(warStars)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TownHallPanel;
