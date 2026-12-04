import { Link } from 'react-router-dom';
import { Trophy, Home, Award } from 'lucide-react';
import { formatNumber, formatTag, getRoleBadgeColor, getRoleDisplayName } from '../utils/formatters';
import { getTownHallImage, getLeagueBadge, handleImageError } from '../utils/assetMapper';

function PlayerCard({ player }) {
  const {
    playerTag,
    name,
    cachedApiData = {},
  } = player;

  const {
    townHallLevel = 0,
    expLevel = 0,
    trophies = 0,
    role = 'member',
    donations = 0,
    league = {},
  } = cachedApiData;

  return (
    <Link to={`/players/${encodeURIComponent(playerTag)}`} className="block">
      <div className="coc-card hover:shadow-coc-lg">
        {/* Card Header */}
        <div className="bg-coc-brown-dark p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              {league?.iconUrls && (
                <img
                  src={league.iconUrls.small || league.iconUrls.tiny}
                  alt={league.name}
                  className="w-8 h-8 object-contain"
                  onError={(e) => handleImageError(e, 'general')}
                />
              )}
              <div>
                <h3 className="text-lg font-bold text-coc-gold truncate">
                  {name}
                </h3>
                <p className="text-xs text-gray-400">{formatTag(playerTag)}</p>
              </div>
            </div>
            <span className="coc-badge text-xs">XP {expLevel}</span>
          </div>
          <span className={`coc-badge text-xs ${getRoleBadgeColor(role)}`}>
            {getRoleDisplayName(role)}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-3">
          {/* Town Hall */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <img
                src={getTownHallImage(townHallLevel)}
                alt={`TH ${townHallLevel}`}
                className="w-6 h-6 object-contain"
                onError={(e) => handleImageError(e, 'building')}
              />
              <span className="font-semibold">Town Hall</span>
            </div>
            <span className="text-coc-gold font-bold">{townHallLevel}</span>
          </div>

          {/* Trophies */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <Trophy className="w-5 h-5 text-coc-gold" />
              <span className="font-semibold">Trophies</span>
            </div>
            <span className="text-coc-gold font-bold">
              {formatNumber(trophies)}
            </span>
          </div>

          {/* Donations */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <Award className="w-5 h-5 text-coc-gold" />
              <span className="font-semibold">Donations</span>
            </div>
            <span className="text-coc-gold font-bold">
              {formatNumber(donations)}
            </span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="bg-coc-brown-dark px-4 py-3 border-t-2 border-coc-wood-light">
          <span className="text-coc-gold font-semibold hover:underline">
            View Profile →
          </span>
        </div>
      </div>
    </Link>
  );
}

export default PlayerCard;
