import { getBuilderHallImage, handleImageError } from '../utils/assetMapper';
import { Trophy, Award } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

function BuilderBasePanel({ builderHallLevel, versusTrophies, bestVersusTrophies }) {
  if (!builderHallLevel) {
    return null;
  }

  return (
    <div className="coc-panel bg-gradient-to-r from-purple-900 to-purple-700 border-purple-500">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
        {/* Builder Hall Image */}
        <div className="flex-shrink-0">
          <img
            src={getBuilderHallImage(builderHallLevel)}
            alt={`Builder Hall ${builderHallLevel}`}
            className="w-24 h-24 md:w-32 md:h-32 object-contain"
            onError={(e) => handleImageError(e, 'building')}
          />
        </div>

        {/* Stats */}
        <div className="flex-1 w-full">
          <h2 className="text-2xl font-bold text-coc-gold mb-4 text-center md:text-left">
            Builder Hall {builderHallLevel}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Current Versus Trophies */}
            <div className="bg-coc-brown-dark bg-opacity-50 p-4 rounded-lg border-2 border-purple-400">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="w-5 h-5 text-purple-300" />
                <span className="text-sm text-gray-300">Versus Trophies</span>
              </div>
              <p className="text-2xl font-bold text-purple-300">
                {formatNumber(versusTrophies || 0)}
              </p>
            </div>

            {/* Best Versus Trophies */}
            <div className="bg-coc-brown-dark bg-opacity-50 p-4 rounded-lg border-2 border-purple-500">
              <div className="flex items-center space-x-2 mb-2">
                <Award className="w-5 h-5 text-purple-300" />
                <span className="text-sm text-gray-300">Best</span>
              </div>
              <p className="text-2xl font-bold text-purple-300">
                {formatNumber(bestVersusTrophies || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BuilderBasePanel;
