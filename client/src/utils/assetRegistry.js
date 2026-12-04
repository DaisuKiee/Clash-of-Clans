/**
 * Comprehensive asset registry for Clash of Clans game images
 * This file maintains the complete list of game assets and their paths
 */

// Heroes Registry
export const HEROES = {
  'Barbarian King': { filename: 'barbarian-king', maxLevel: 95 },
  'Archer Queen': { filename: 'archer-queen', maxLevel: 95 },
  'Grand Warden': { filename: 'grand-warden', maxLevel: 70 },
  'Royal Champion': { filename: 'royal-champion', maxLevel: 45 },
  'Minion Prince': { filename: 'minion-prince', maxLevel: 90 },
  'Battle Machine': { filename: 'battle-machine', maxLevel: 35 },
  'Battle Copter': { filename: 'battle-copter', maxLevel: 35 },
};

// Troops Registry
export const TROOPS = {
  // Elixir Troops
  'Barbarian': { filename: 'barbarian', category: 'elixir', maxLevel: 11 },
  'Archer': { filename: 'archer', category: 'elixir', maxLevel: 11 },
  'Giant': { filename: 'giant', category: 'elixir', maxLevel: 11 },
  'Goblin': { filename: 'goblin', category: 'elixir', maxLevel: 9 },
  'Wall Breaker': { filename: 'wall-breaker', category: 'elixir', maxLevel: 11 },
  'Balloon': { filename: 'balloon', category: 'elixir', maxLevel: 10 },
  'Wizard': { filename: 'wizard', category: 'elixir', maxLevel: 11 },
  'Healer': { filename: 'healer', category: 'elixir', maxLevel: 8 },
  'Dragon': { filename: 'dragon', category: 'elixir', maxLevel: 10 },
  'P.E.K.K.A': { filename: 'pekka', category: 'elixir', maxLevel: 10 },
  'Baby Dragon': { filename: 'baby-dragon', category: 'elixir', maxLevel: 9 },
  'Miner': { filename: 'miner', category: 'elixir', maxLevel: 9 },
  'Electro Dragon': { filename: 'electro-dragon', category: 'elixir', maxLevel: 6 },
  'Yeti': { filename: 'yeti', category: 'elixir', maxLevel: 5 },
  'Dragon Rider': { filename: 'dragon-rider', category: 'elixir', maxLevel: 4 },
  'Electro Titan': { filename: 'electro-titan', category: 'elixir', maxLevel: 3 },
  'Root Rider': { filename: 'root-rider', category: 'elixir', maxLevel: 3 },
  'Thrower': { filename: 'thrower', category: 'elixir', maxLevel: 3 },
  
  // Dark Elixir Troops
  'Minion': { filename: 'minion', category: 'dark', maxLevel: 11 },
  'Hog Rider': { filename: 'hog-rider', category: 'dark', maxLevel: 12 },
  'Valkyrie': { filename: 'valkyrie', category: 'dark', maxLevel: 10 },
  'Golem': { filename: 'golem', category: 'dark', maxLevel: 12 },
  'Witch': { filename: 'witch', category: 'dark', maxLevel: 7 },
  'Lava Hound': { filename: 'lava-hound', category: 'dark', maxLevel: 7 },
  'Bowler': { filename: 'bowler', category: 'dark', maxLevel: 7 },
  'Ice Golem': { filename: 'ice-golem', category: 'dark', maxLevel: 8 },
  'Headhunter': { filename: 'headhunter', category: 'dark', maxLevel: 4 },
  'Apprentice Warden': { filename: 'apprentice-warden', category: 'dark', maxLevel: 3 },
  'Druid': { filename: 'druid', category: 'dark', maxLevel: 4 },
  
  // Super Troops
  'Super Barbarian': { filename: 'super-barbarian', category: 'super', maxLevel: 11 },
  'Super Archer': { filename: 'super-archer', category: 'super', maxLevel: 11 },
  'Super Giant': { filename: 'super-giant', category: 'super', maxLevel: 11 },
  'Sneaky Goblin': { filename: 'sneaky-goblin', category: 'super', maxLevel: 9 },
  'Super Wall Breaker': { filename: 'super-wall-breaker', category: 'super', maxLevel: 11 },
  'Rocket Balloon': { filename: 'rocket-balloon', category: 'super', maxLevel: 10 },
  'Super Wizard': { filename: 'super-wizard', category: 'super', maxLevel: 11 },
  'Super Dragon': { filename: 'super-dragon', category: 'super', maxLevel: 10 },
  'Inferno Dragon': { filename: 'inferno-dragon', category: 'super', maxLevel: 9 },
  'Super Minion': { filename: 'super-minion', category: 'super', maxLevel: 11 },
  'Super Valkyrie': { filename: 'super-valkyrie', category: 'super', maxLevel: 10 },
  'Super Witch': { filename: 'super-witch', category: 'super', maxLevel: 7 },
  'Ice Hound': { filename: 'ice-hound', category: 'super', maxLevel: 7 },
  'Super Bowler': { filename: 'super-bowler', category: 'super', maxLevel: 7 },
  'Super Miner': { filename: 'super-miner', category: 'super', maxLevel: 9 },
  'Super Hog Rider': { filename: 'super-hog-rider', category: 'super', maxLevel: 12 },
};

// Siege Machines Registry
export const SIEGE_MACHINES = {
  'Wall Wrecker': { filename: 'wall-wrecker', maxLevel: 5 },
  'Battle Blimp': { filename: 'battle-blimp', maxLevel: 4 },
  'Stone Slammer': { filename: 'stone-slammer', maxLevel: 5 },
  'Siege Barracks': { filename: 'siege-barracks', maxLevel: 4 },
  'Log Launcher': { filename: 'log-launcher', maxLevel: 4 },
  'Flame Flinger': { filename: 'flame-flinger', maxLevel: 4 },
  'Battle Drill': { filename: 'battle-drill', maxLevel: 4 },
  'Troop Launcher': { filename: 'troop-launcher', maxLevel: 4 },
};

// Spells Registry
export const SPELLS = {
  // Elixir Spells
  'Lightning Spell': { filename: 'lightning', category: 'elixir', maxLevel: 11 },
  'Healing Spell': { filename: 'healing', category: 'elixir', maxLevel: 10 },
  'Rage Spell': { filename: 'rage', category: 'elixir', maxLevel: 6 },
  'Jump Spell': { filename: 'jump', category: 'elixir', maxLevel: 5 },
  'Freeze Spell': { filename: 'freeze', category: 'elixir', maxLevel: 7 },
  'Clone Spell': { filename: 'clone', category: 'elixir', maxLevel: 8 },
  'Invisibility Spell': { filename: 'invisibility', category: 'elixir', maxLevel: 4 },
  'Recall Spell': { filename: 'recall', category: 'elixir', maxLevel: 6 },
  
  // Dark Spells
  'Poison Spell': { filename: 'poison', category: 'dark', maxLevel: 10 },
  'Earthquake Spell': { filename: 'earthquake', category: 'dark', maxLevel: 5 },
  'Haste Spell': { filename: 'haste', category: 'dark', maxLevel: 5 },
  'Skeleton Spell': { filename: 'skeleton', category: 'dark', maxLevel: 8 },
  'Bat Spell': { filename: 'bat', category: 'dark', maxLevel: 6 },
  'Overgrowth Spell': { filename: 'overgrowth', category: 'dark', maxLevel: 4 },
};

// Pets Registry
export const PETS = {
  'L.A.S.S.I': { filename: 'lassi', maxLevel: 10 },
  'Electro Owl': { filename: 'electro-owl', maxLevel: 10 },
  'Mighty Yak': { filename: 'mighty-yak', maxLevel: 10 },
  'Unicorn': { filename: 'unicorn', maxLevel: 10 },
  'Frosty': { filename: 'frosty', maxLevel: 10 },
  'Diggy': { filename: 'diggy', maxLevel: 10 },
  'Poison Lizard': { filename: 'poison-lizard', maxLevel: 10 },
  'Phoenix': { filename: 'phoenix', maxLevel: 10 },
  'Spirit Fox': { filename: 'spirit-fox', maxLevel: 10 },
  'Angry Jelly': { filename: 'angry-jelly', maxLevel: 10 },
  'Sneezy': { filename: 'sneezy', maxLevel: 10 },
};

// Hero Equipment Registry
export const HERO_EQUIPMENT = {
  'Barbarian Puppet': { filename: 'barbarian-puppet', hero: 'Barbarian King' },
  'Rage Vial': { filename: 'rage-vial', hero: 'Barbarian King' },
  'Earthquake Boots': { filename: 'earthquake-boots', hero: 'Barbarian King' },
  'Vampstache': { filename: 'vampstache', hero: 'Barbarian King' },
  'Giant Gauntlet': { filename: 'giant-gauntlet', hero: 'Barbarian King' },
  'Spiky Ball': { filename: 'spiky-ball', hero: 'Barbarian King' },
  
  'Archer Puppet': { filename: 'archer-puppet', hero: 'Archer Queen' },
  'Invisibility Vial': { filename: 'invisibility-vial', hero: 'Archer Queen' },
  'Giant Arrow': { filename: 'giant-arrow', hero: 'Archer Queen' },
  'Healer Puppet': { filename: 'healer-puppet', hero: 'Archer Queen' },
  'Frozen Arrow': { filename: 'frozen-arrow', hero: 'Archer Queen' },
  'Magic Mirror': { filename: 'magic-mirror', hero: 'Archer Queen' },
  
  'Eternal Tome': { filename: 'eternal-tome', hero: 'Grand Warden' },
  'Life Gem': { filename: 'life-gem', hero: 'Grand Warden' },
  'Rage Gem': { filename: 'rage-gem', hero: 'Grand Warden' },
  'Healing Tome': { filename: 'healing-tome', hero: 'Grand Warden' },
  'Fireball': { filename: 'fireball', hero: 'Grand Warden' },
  'Lavaloon Puppet': { filename: 'lavaloon-puppet', hero: 'Grand Warden' },
  
  'Royal Gem': { filename: 'royal-gem', hero: 'Royal Champion' },
  'Haste Vial': { filename: 'haste-vial', hero: 'Royal Champion' },
  'Hog Rider Puppet': { filename: 'hog-rider-puppet', hero: 'Royal Champion' },
  'Rocket Spear': { filename: 'rocket-spear', hero: 'Royal Champion' },
  'Seeking Shield': { filename: 'seeking-shield', hero: 'Royal Champion' },
  'Healing Shield': { filename: 'healing-shield', hero: 'Royal Champion' },
};

// Leagues Registry
export const LEAGUES = {
  'Unranked': { filename: 'unranked', order: 0 },
  'Bronze League III': { filename: 'bronze-3', order: 1 },
  'Bronze League II': { filename: 'bronze-2', order: 2 },
  'Bronze League I': { filename: 'bronze-1', order: 3 },
  'Silver League III': { filename: 'silver-3', order: 4 },
  'Silver League II': { filename: 'silver-2', order: 5 },
  'Silver League I': { filename: 'silver-1', order: 6 },
  'Gold League III': { filename: 'gold-3', order: 7 },
  'Gold League II': { filename: 'gold-2', order: 8 },
  'Gold League I': { filename: 'gold-1', order: 9 },
  'Crystal League III': { filename: 'crystal-3', order: 10 },
  'Crystal League II': { filename: 'crystal-2', order: 11 },
  'Crystal League I': { filename: 'crystal-1', order: 12 },
  'Master League III': { filename: 'master-3', order: 13 },
  'Master League II': { filename: 'master-2', order: 14 },
  'Master League I': { filename: 'master-1', order: 15 },
  'Champion League III': { filename: 'champion-3', order: 16 },
  'Champion League II': { filename: 'champion-2', order: 17 },
  'Champion League I': { filename: 'champion-1', order: 18 },
  'Titan League III': { filename: 'titan-3', order: 19 },
  'Titan League II': { filename: 'titan-2', order: 20 },
  'Titan League I': { filename: 'titan-1', order: 21 },
  'Legend League': { filename: 'legend', order: 22 },
};

// Town Hall Levels
export const TOWN_HALL_LEVELS = Array.from({ length: 18 }, (_, i) => i + 1);

// Builder Hall Levels
export const BUILDER_HALL_LEVELS = Array.from({ length: 10 }, (_, i) => i + 1);

// Capital Hall Levels
export const CAPITAL_HALL_LEVELS = Array.from({ length: 10 }, (_, i) => i + 1);

// Capital Districts
export const CAPITAL_DISTRICTS = [
  'Capital Peak',
  "Barbarian Camp",
  'Wizard Valley',
  'Balloon Lagoon',
  'Builder\'s Workshop',
  'Dragon Cliffs',
  'Golem Quarry',
  'Skeleton Park',
  'Goblin Mines',
];

// War League Badges
export const WAR_LEAGUES = {
  'Unranked': { filename: 'unranked', order: 0 },
  'Bronze League III': { filename: 'bronze-3', order: 1 },
  'Bronze League II': { filename: 'bronze-2', order: 2 },
  'Bronze League I': { filename: 'bronze-1', order: 3 },
  'Silver League III': { filename: 'silver-3', order: 4 },
  'Silver League II': { filename: 'silver-2', order: 5 },
  'Silver League I': { filename: 'silver-1', order: 6 },
  'Gold League III': { filename: 'gold-3', order: 7 },
  'Gold League II': { filename: 'gold-2', order: 8 },
  'Gold League I': { filename: 'gold-1', order: 9 },
  'Crystal League III': { filename: 'crystal-3', order: 10 },
  'Crystal League II': { filename: 'crystal-2', order: 11 },
  'Crystal League I': { filename: 'crystal-1', order: 12 },
  'Master League III': { filename: 'master-3', order: 13 },
  'Master League II': { filename: 'master-2', order: 14 },
  'Master League I': { filename: 'master-1', order: 15 },
  'Champion League III': { filename: 'champion-3', order: 16 },
  'Champion League II': { filename: 'champion-2', order: 17 },
  'Champion League I': { filename: 'champion-1', order: 18 },
};

// Get asset info by name
export const getAssetInfo = (name, type) => {
  const registries = {
    hero: HEROES,
    troop: TROOPS,
    siege: SIEGE_MACHINES,
    spell: SPELLS,
    pet: PETS,
    equipment: HERO_EQUIPMENT,
    league: LEAGUES,
    warLeague: WAR_LEAGUES,
  };
  
  return registries[type]?.[name] || null;
};

// Check if asset exists in registry
export const assetExists = (name, type) => {
  return getAssetInfo(name, type) !== null;
};

export default {
  HEROES,
  TROOPS,
  SIEGE_MACHINES,
  SPELLS,
  PETS,
  HERO_EQUIPMENT,
  LEAGUES,
  WAR_LEAGUES,
  TOWN_HALL_LEVELS,
  BUILDER_HALL_LEVELS,
  CAPITAL_HALL_LEVELS,
  CAPITAL_DISTRICTS,
  getAssetInfo,
  assetExists,
};
