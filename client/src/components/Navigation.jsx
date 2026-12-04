import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Shield, Users, Trophy, Swords, Crown, Newspaper, UserPlus, Gift, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { clanBadgeFromClan } from '../utils/favicon';

const COC_NAV_CSS = `
.coc-nav {
  position: sticky;
  /* carved-wood plank background */
  background:
    linear-gradient(180deg, rgba(255,215,0,.12), transparent 18%),
    repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 7px),
    linear-gradient(180deg, #5a4018 0%, #4a3418 45%, #38260f 100%);
  border-top: 3px solid #ffd700;
  border-bottom: 5px solid #8a6a1f;
  box-shadow: 0 6px 0 #2b1810, 0 12px 22px rgba(0,0,0,.55);
}
/* inner gold hairline under the top border */
.coc-nav::before {
  content: '';
  position: absolute; left: 0; right: 0; top: 0; height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255,237,78,.8), transparent);
  pointer-events: none;
}
/* row of gilded rivets */
.coc-rivets {
  position: absolute; left: 0; right: 0; top: 5px; height: 8px;
  background-image: radial-gradient(circle, #ffe14e 0 2px, #b8860b 2px 3px, transparent 3px);
  background-size: 34px 8px; background-repeat: repeat-x;
  opacity: .55; pointer-events: none;
}
.coc-link {
  display: inline-flex; align-items: center; gap: .4rem;
  padding: .45rem .9rem; border-radius: 9999px;
  font-weight: 700; color: #f5f1e8;
  border: 1px solid transparent;
  transition: all .15s ease;
}
.coc-link:hover {
  color: #ffd700;
  background: linear-gradient(180deg, rgba(255,215,0,.18), rgba(0,0,0,.25));
  border-color: rgba(255,215,0,.45);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 2px 6px rgba(0,0,0,.4);
  text-shadow: 0 1px 2px rgba(0,0,0,.5);
}
`;

function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isClanDropdownOpen, setIsClanDropdownOpen] = useState(false);
  const [clans, setClans] = useState([]);
  const [mainClan, setMainClan] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const navLinks = [
    { to: '/', label: 'Home', icon: Shield },
    { to: '/clans', label: 'Clans', icon: Users },
    { to: '/leaderboards', label: 'Leaderboards', icon: Trophy },
    { to: '/gold-pass', label: 'Gold Pass', icon: Crown },
    { to: '/news', label: 'News', icon: Newspaper },
    { to: '/giveaway', label: 'Giveaway', icon: Gift },
    { to: '/join', label: 'Join', icon: UserPlus },
  ];

  // Fetch clans for the clan selector
  useEffect(() => {
    const fetchClans = async () => {
      try {
        setLoading(true);
        const response = await api.getClans();
        const clansData = response.data.data || [];
        setClans(clansData.filter(clan => clan.isActive));
        setMainClan(clansData.find((c) => c.isMainClan) || clansData[0] || null);
      } catch (error) {
        console.error('Failed to fetch clans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClans();
  }, []);

  // Close clan dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsClanDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClanSelect = (slug) => {
    navigate(`/clans/${slug}`);
    setIsClanDropdownOpen(false);
    setIsOpen(false);
  };

  return (
    <nav className="coc-nav sticky top-0 z-50">
      <style>{COC_NAV_CSS}</style>
      {/* decorative gold rivets along the top trim */}
      <span className="coc-rivets" aria-hidden="true" />
      <div className="container mx-auto px-4 relative">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-3 hover:opacity-95 transition-opacity">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-coc-wood-dark border-2 border-coc-gold shadow-coc group-hover:scale-105 transition-transform overflow-hidden">
              {clanBadgeFromClan(mainClan) ? (
                <img
                  src={clanBadgeFromClan(mainClan)}
                  alt={`${mainClan?.name || 'Always Filipino'} badge`}
                  className="w-9 h-9 object-contain drop-shadow"
                />
              ) : (
                <Shield className="w-6 h-6 text-coc-gold" />
              )}
            </span>
            <span className="hidden sm:flex flex-col leading-none">
              <span className="text-lg font-bold text-coc-gold tracking-wide">Always Filipino</span>
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-coc-cream/70">
                Clan Network
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const badge = link.to === '/' ? clanBadgeFromClan(mainClan) : null;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="coc-link"
                >
                  {badge ? (
                    <img src={badge} alt="" className="w-[18px] h-[18px] object-contain" />
                  ) : (
                    <Icon size={18} />
                  )}
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {/* Clan Selector Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsClanDropdownOpen(!isClanDropdownOpen)}
                className="coc-link"
                disabled={loading}
              >
                <Swords size={18} />
                <span>Clans</span>
                <ChevronDown size={16} className={`transition-transform ${isClanDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isClanDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-coc-wood border-2 border-coc-gold rounded shadow-coc-lg max-h-96 overflow-y-auto">
                  {loading ? (
                    <div className="px-4 py-3 text-coc-cream text-sm">Loading clans...</div>
                  ) : clans.length === 0 ? (
                    <div className="px-4 py-3 text-coc-cream text-sm">No clans available</div>
                  ) : (
                    <>
                      <div className="px-4 py-2 bg-coc-wood-dark border-b border-coc-gold">
                        <span className="text-coc-gold text-xs font-bold uppercase">Select a Clan</span>
                      </div>
                      {clans.map((clan) => (
                        <button
                          key={clan._id}
                          onClick={() => handleClanSelect(clan.slug)}
                          className="w-full px-4 py-3 text-left hover:bg-coc-wood-dark transition-colors border-b border-coc-wood-light last:border-b-0"
                        >
                          <div className="flex items-center space-x-3">
                            {clan.cachedApiData?.badgeUrls?.small && (
                              <img
                                src={clan.cachedApiData.badgeUrls.small}
                                alt={clan.name}
                                className="w-8 h-8"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-coc-cream font-semibold truncate">{clan.name}</div>
                              <div className="text-coc-gold text-xs">{clan.cachedApiData?.tag || ''}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-coc-gold hover:text-coc-gold-light transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t-2 border-coc-gold">
            {/* Main Nav Links */}
            {navLinks.map((link) => {
              const Icon = link.icon;
              const badge = link.to === '/' ? clanBadgeFromClan(mainClan) : null;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center space-x-2 py-3 px-2 text-coc-cream hover:text-coc-gold hover:bg-coc-wood-dark rounded transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {badge ? (
                    <img src={badge} alt="" className="w-5 h-5 object-contain" />
                  ) : (
                    <Icon size={20} />
                  )}
                  <span className="font-semibold">{link.label}</span>
                </Link>
              );
            })}

            {/* Mobile Clan List */}
            <div className="mt-4 pt-4 border-t-2 border-coc-gold">
              <div className="px-2 mb-2">
                <span className="text-coc-gold text-xs font-bold uppercase flex items-center space-x-1">
                  <Swords size={16} />
                  <span>Quick Clan Access</span>
                </span>
              </div>
              {loading ? (
                <div className="px-2 py-2 text-coc-cream text-sm">Loading clans...</div>
              ) : clans.length === 0 ? (
                <div className="px-2 py-2 text-coc-cream text-sm">No clans available</div>
              ) : (
                <div className="max-h-64 overflow-y-auto">
                  {clans.slice(0, 5).map((clan) => (
                    <button
                      key={clan._id}
                      onClick={() => handleClanSelect(clan.slug)}
                      className="w-full px-2 py-2 text-left hover:bg-coc-wood-dark transition-colors rounded flex items-center space-x-2"
                    >
                      {clan.cachedApiData?.badgeUrls?.small && (
                        <img
                          src={clan.cachedApiData.badgeUrls.small}
                          alt={clan.name}
                          className="w-6 h-6"
                        />
                      )}
                      <span className="text-coc-cream text-sm font-semibold">{clan.name}</span>
                    </button>
                  ))}
                  {clans.length > 5 && (
                    <Link
                      to="/clans"
                      onClick={() => setIsOpen(false)}
                      className="block px-2 py-2 text-coc-gold text-sm hover:text-coc-gold-light transition-colors"
                    >
                      View all clans →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
