# Clash of Clans Assets Directory

This directory contains all visual assets for the Clash of Clans Clan Network application.

## Directory Structure

```
assets/
├── heroes/              # Hero character images
├── troops/              # Regular troop images
├── super-troops/        # Super troop images
├── spells/              # Spell images
├── siege-machines/      # Siege machine images
├── pets/                # Hero pet images
├── equipment/           # Hero equipment images
├── buildings/           # Building images
│   ├── town-halls/      # Town Hall levels (th1.png - th16.png)
│   ├── builder-halls/   # Builder Hall levels (bh1.png - bh10.png)
│   └── clan-capital/    # Clan Capital districts
├── leagues/             # League badge images
├── war-leagues/         # War league badge images
├── clan-badges/         # Clan badge placeholders
├── backgrounds/         # Background images and textures
└── ui/                  # UI elements and placeholders
```

## Asset Naming Convention

All asset filenames follow this pattern:
- Lowercase letters only
- Hyphens instead of spaces
- No special characters
- Example: `barbarian-king.png`, `super-wizard.png`

## Supported Formats

- **Primary:** PNG with transparency (recommended)
- **Alternative:** WebP for better compression
- **Fallback:** SVG for placeholders

## Image Specifications

### Heroes
- Size: 200x200px minimum
- Format: PNG with transparency
- Background: Transparent

### Troops & Spells
- Size: 128x128px minimum
- Format: PNG with transparency
- Background: Transparent

### Buildings (Town Hall, Builder Hall)
- Size: 256x256px minimum
- Format: PNG with transparency
- Background: Transparent

### League Badges
- Size: 128x128px
- Format: PNG with transparency
- Background: Transparent

### Clan Badges
- Size: 128x128px
- Format: PNG or SVG
- Provided by Supercell API (external URLs)

## Placeholder Images

When actual game assets are not available, the system uses SVG placeholders:

- `placeholder.svg` - Generic placeholder
- `placeholder-hero.svg` - Hero placeholder
- `placeholder-troop.svg` - Troop/spell placeholder
- `placeholder-building.svg` - Building placeholder
- `default.svg` (in clan-badges/) - Default clan badge

## Asset Sources

### Official Assets
Clash of Clans is a trademark of Supercell. Game assets should be:
1. Sourced from official Supercell resources
2. Extracted from the game files (with proper permissions)
3. Used in compliance with Supercell's Fan Content Policy

**Supercell Fan Content Policy:**
https://supercell.com/en/fan-content-policy/

### API-Provided Assets
Some assets are provided directly by the Clash of Clans API:
- Clan badges (badgeUrls)
- League icons (iconUrls)

These are referenced directly via their URLs.

## Adding New Assets

1. Download or create the asset following the specifications above
2. Name it according to the naming convention
3. Place it in the appropriate directory
4. Update `assetRegistry.js` if adding a new unit/building
5. Test the asset displays correctly in the application

## Asset Registry

The file `src/utils/assetRegistry.js` maintains a comprehensive list of all game units and their metadata:
- Exact names as they appear in the API
- Filename mappings
- Max levels
- Categories

When adding new content, update this registry to ensure proper asset resolution.

## Fallback Behavior

If an asset is not found:
1. The application attempts to load from the mapped path
2. On error, the `onError` handler loads the appropriate placeholder
3. The UI remains functional with placeholder graphics

## Performance Considerations

- Use WebP format where supported for smaller file sizes
- Lazy load images using React's loading strategies
- Consider using sprite sheets for small, frequently used icons
- Compress PNG files using tools like TinyPNG or ImageOptim

## Legal Notice

Clash of Clans and Supercell are trademarks of Supercell Oy. This project is a fan-made community tool and is not affiliated with, endorsed by, or connected to Supercell.

All game assets remain the property of Supercell. This application is designed for community use in accordance with Supercell's Fan Content Policy.

## Maintenance

Asset updates should be performed when:
- New troops/buildings are added to the game
- Town Hall or Builder Hall level cap increases
- New game features are released
- Supercell updates official asset designs

Check for game updates at: https://clashofclans.com
