import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Shield, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function ClanSelector({ currentClanSlug = null, onSelect = null, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [clans, setClans] = useState([]);
  const [filteredClans, setFilteredClans] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentClan, setCurrentClan] = useState(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Fetch clans
  useEffect(() => {
    const fetchClans = async () => {
      try {
        setLoading(true);
        const response = await api.getClans();
        const activeClans = response.data.filter(clan => clan.isActive);
        setClans(activeClans);
        setFilteredClans(activeClans);

        // Set current clan if slug is provided
        if (currentClanSlug) {
          const current = activeClans.find(c => c.slug === currentClanSlug);
          setCurrentClan(current);
        }
      } catch (error) {
        console.error('Failed to fetch clans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClans();
  }, [currentClanSlug]);

  // Filter clans based on search
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredClans(clans);
    } else {
      const filtered = clans.filter((clan) => {
        const name = clan.name?.toLowerCase() || '';
        const tag = clan.cachedApiData?.tag?.toLowerCase() || '';
        const search = searchTerm.toLowerCase();
        return name.includes(search) || tag.includes(search);
      });
      setFilteredClans(filtered);
    }
  }, [searchTerm, clans]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClanSelect = (clan) => {
    setCurrentClan(clan);
    setIsOpen(false);
    setSearchTerm('');

    if (onSelect) {
      onSelect(clan);
    } else {
      navigate(`/clans/${clan.slug}`);
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className="w-full flex items-center justify-between space-x-3 px-4 py-3 bg-coc-wood border-2 border-coc-gold rounded hover:bg-coc-wood-dark transition-colors disabled:opacity-50"
      >
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {currentClan ? (
            <>
              {currentClan.cachedApiData?.badgeUrls?.small && (
                <img
                  src={currentClan.cachedApiData.badgeUrls.small}
                  alt={currentClan.name}
                  className="w-8 h-8 flex-shrink-0"
                />
              )}
              <div className="text-left flex-1 min-w-0">
                <div className="text-coc-cream font-semibold truncate">{currentClan.name}</div>
                <div className="text-coc-gold text-xs">{currentClan.cachedApiData?.tag || ''}</div>
              </div>
            </>
          ) : (
            <>
              <Shield className="w-8 h-8 text-coc-gold flex-shrink-0" />
              <span className="text-coc-cream font-semibold">
                {loading ? 'Loading clans...' : 'Select a clan'}
              </span>
            </>
          )}
        </div>
        <ChevronDown
          className={`w-5 h-5 text-coc-gold flex-shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-coc-wood border-2 border-coc-gold rounded shadow-coc-lg z-50 max-h-96 overflow-hidden flex flex-col">
          {/* Search Input */}
          {clans.length > 5 && (
            <div className="p-3 border-b-2 border-coc-gold bg-coc-wood-dark">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-coc-gold" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search clans..."
                  className="w-full pl-10 pr-3 py-2 bg-coc-wood border border-coc-gold rounded text-coc-cream placeholder-coc-stone focus:outline-none focus:ring-2 focus:ring-coc-gold"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          )}

          {/* Clans List */}
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="px-4 py-3 text-coc-cream text-sm text-center">Loading clans...</div>
            ) : filteredClans.length === 0 ? (
              <div className="px-4 py-3 text-coc-cream text-sm text-center">
                {searchTerm ? 'No clans found' : 'No clans available'}
              </div>
            ) : (
              filteredClans.map((clan) => (
                <button
                  key={clan._id}
                  onClick={() => handleClanSelect(clan)}
                  className={`w-full px-4 py-3 text-left hover:bg-coc-wood-dark transition-colors border-b border-coc-wood-light last:border-b-0 ${
                    currentClan?._id === clan._id ? 'bg-coc-wood-dark' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {clan.cachedApiData?.badgeUrls?.small && (
                      <img
                        src={clan.cachedApiData.badgeUrls.small}
                        alt={clan.name}
                        className="w-8 h-8 flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-coc-cream font-semibold truncate flex items-center gap-2">
                        {clan.name}
                        {currentClan?._id === clan._id && (
                          <span className="text-coc-gold text-xs">(Current)</span>
                        )}
                      </div>
                      <div className="text-coc-gold text-xs">{clan.cachedApiData?.tag || ''}</div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          {clans.length > 0 && (
            <div className="p-2 border-t-2 border-coc-gold bg-coc-wood-dark">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/clans');
                }}
                className="w-full text-center text-coc-gold text-sm hover:text-coc-gold-light transition-colors py-1"
              >
                View all clans →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ClanSelector;
