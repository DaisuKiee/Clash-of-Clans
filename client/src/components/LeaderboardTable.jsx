import { Link } from 'react-router-dom';
import { Trophy, Medal } from 'lucide-react';
import { formatNumber, formatTag } from '../utils/formatters';
import { getTownHallIcon, handleImageFallback } from '../utils/clashkingAssets';

function LeaderboardTable({ players, criteria = 'trophies', showClan = true }) {
  const getStatValue = (player) => {
    const data = player.cachedApiData || {};
    switch (criteria) {
      case 'trophies':
        return formatNumber(data.trophies || 0);
      case 'donations':
        return formatNumber(data.donations || 0);
      case 'warStars':
        return formatNumber(data.warStars || 0);
      case 'townHall':
        return data.townHallLevel || 0;
      case 'expLevel':
        return data.expLevel || 0;
      case 'versusTrophies':
        return formatNumber(data.versusTrophies || 0);
      default:
        return 'N/A';
    }
  };

  const getStatLabel = () => {
    const labels = {
      trophies: 'Trophies',
      donations: 'Donations',
      warStars: 'War Stars',
      townHall: 'Town Hall',
      expLevel: 'XP Level',
      versusTrophies: 'Versus Trophies',
    };
    return labels[criteria] || 'Value';
  };

  const getRankIcon = (rank) => {
    // No medals, just show the rank number
    return null;
  };

  return (
    <div className="coc-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-coc-brown-dark">
            <tr>
              <th className="px-4 py-3 text-left text-coc-gold font-bold">Rank</th>
              <th className="px-4 py-3 text-left text-coc-gold font-bold">Player</th>
              {showClan && (
                <th className="px-4 py-3 text-left text-coc-gold font-bold">Clan</th>
              )}
              <th className="px-4 py-3 text-left text-coc-gold font-bold">TH</th>
              <th className="px-4 py-3 text-right text-coc-gold font-bold">
                {getStatLabel()}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-coc-wood-light">
            {players.map((player, index) => {
              const rank = index + 1;
              const data = player.cachedApiData || {};

              return (
                <tr
                  key={player.playerTag}
                  className="hover:bg-coc-wood transition-colors"
                >
                  {/* Rank */}
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      {data.league?.iconUrls?.small && (
                        <img
                          src={data.league.iconUrls.small}
                          alt={data.league.name || 'League'}
                          className="w-6 h-6 object-contain"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <span className="text-coc-cream font-bold">{rank}</span>
                    </div>
                  </td>

                  {/* Player */}
                  <td className="px-4 py-3">
                    <Link
                      to={`/players/${encodeURIComponent(player.playerTag)}`}
                      className="hover:text-coc-gold transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-coc-cream">
                          {player.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatTag(player.playerTag)}
                        </p>
                      </div>
                    </Link>
                  </td>

                  {/* Clan */}
                  {showClan && (
                    <td className="px-4 py-3">
                      {data.clan ? (
                        <p className="text-sm text-coc-cream">
                          {data.clan.name}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500">No Clan</p>
                      )}
                    </td>
                  )}

                  {/* Town Hall */}
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <img
                        src={getTownHallIcon(data.townHallLevel || 1)}
                        alt={`TH ${data.townHallLevel}`}
                        className="w-8 h-8 object-contain"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <span className="text-coc-gold font-bold">
                        {data.townHallLevel || 1}
                      </span>
                    </div>
                  </td>

                  {/* Stat Value */}
                  <td className="px-4 py-3 text-right">
                    <span className="text-coc-gold font-bold text-lg">
                      {getStatValue(player)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {players.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No players found
        </div>
      )}
    </div>
  );
}

export default LeaderboardTable;
