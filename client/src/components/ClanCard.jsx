import { Link } from 'react-router-dom';
import { Users, Trophy, Sword, Castle } from 'lucide-react';
import { formatNumber, formatTag } from '../utils/formatters';
import { getClanBadge, handleImageError } from '../utils/assetMapper';

function ClanCard({ clan }) {
  const {
    name,
    slug,
    clanTag,
    cachedApiData = {},
  } = clan;

  const {
    badgeUrls,
    clanLevel = 0,
    members = 0,
    clanPoints = 0,
    warWins = 0,
    clanCapital = {},
  } = cachedApiData;

  return (
    <Link to={`/clans/${slug}`} className="block">
      <div className="coc-card hover:shadow-coc-lg">
        {/* Card Header with Badge */}
        <div className="bg-coc-brown-dark p-4 flex items-center space-x-4">
          <img
            src={getClanBadge(badgeUrls)}
            alt={`${name} badge`}
            className="w-16 h-16 object-contain"
            onError={(e) => handleImageError(e, 'general')}
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-coc-gold truncate">
              {name}
            </h3>
            <p className="text-sm text-gray-400">{formatTag(clanTag)}</p>
            <div className="flex items-center space-x-2 mt-1">
              <span className="coc-badge-gold">Level {clanLevel}</span>
            </div>
          </div>
        </div>

        {/* Card Body with Stats */}
        <div className="p-4 space-y-3">
          {/* Members */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <Users className="w-5 h-5 text-coc-gold" />
              <span className="font-semibold">Members</span>
            </div>
            <span className="text-coc-gold font-bold">{members}/50</span>
          </div>

          {/* Trophies */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <Trophy className="w-5 h-5 text-coc-gold" />
              <span className="font-semibold">Trophies</span>
            </div>
            <span className="text-coc-gold font-bold">
              {formatNumber(clanPoints)}
            </span>
          </div>

          {/* War Wins */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-coc-cream">
              <Sword className="w-5 h-5 text-coc-gold" />
              <span className="font-semibold">War Wins</span>
            </div>
            <span className="text-coc-gold font-bold">
              {formatNumber(warWins)}
            </span>
          </div>

          {/* Capital Hall */}
          {clanCapital?.capitalHallLevel && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-coc-cream">
                <Castle className="w-5 h-5 text-coc-gold" />
                <span className="font-semibold">Capital Hall</span>
              </div>
              <span className="text-coc-gold font-bold">
                Level {clanCapital.capitalHallLevel}
              </span>
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="bg-coc-brown-dark px-4 py-3 border-t-2 border-coc-wood-light">
          <span className="text-coc-gold font-semibold hover:underline">
            View Clan →
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ClanCard;
