/**
 * Asset Setup Script
 * Creates necessary directories and generates asset lists
 */

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'client', 'public', 'assets');

// Directory structure to create
const directories = [
  'heroes',
  'troops',
  'super-troops',
  'spells',
  'siege-machines',
  'pets',
  'equipment',
  'buildings/town-halls',
  'buildings/builder-halls',
  'buildings/clan-capital',
  'leagues',
  'war-leagues',
  'clan-badges',
  'backgrounds',
  'ui',
];

// Create directories
function createDirectories() {
  console.log('Creating asset directories...\n');
  
  directories.forEach((dir) => {
    const fullPath = path.join(assetsDir, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`✓ Created: ${dir}`);
    } else {
      console.log(`- Exists: ${dir}`);
    }
  });
  
  console.log('\n✓ Directory structure ready!');
}

// Generate asset checklist
function generateChecklist() {
  const checklistPath = path.join(assetsDir, 'ASSET_CHECKLIST.md');
  
  const checklist = `# Clash of Clans Asset Checklist

This file lists all assets needed for the application.

## Heroes (5 total)
- [ ] barbarian-king.png
- [ ] archer-queen.png
- [ ] grand-warden.png
- [ ] royal-champion.png
- [ ] battle-machine.png (Builder Base)

## Elixir Troops (16 total)
- [ ] barbarian.png
- [ ] archer.png
- [ ] giant.png
- [ ] goblin.png
- [ ] wall-breaker.png
- [ ] balloon.png
- [ ] wizard.png
- [ ] healer.png
- [ ] dragon.png
- [ ] pekka.png
- [ ] baby-dragon.png
- [ ] miner.png
- [ ] electro-dragon.png
- [ ] yeti.png
- [ ] dragon-rider.png
- [ ] electro-titan.png

## Dark Elixir Troops (10 total)
- [ ] minion.png
- [ ] hog-rider.png
- [ ] valkyrie.png
- [ ] golem.png
- [ ] witch.png
- [ ] lava-hound.png
- [ ] bowler.png
- [ ] ice-golem.png
- [ ] headhunter.png
- [ ] apprentice-warden.png

## Super Troops (16 total)
Place in super-troops/ directory:
- [ ] super-barbarian.png
- [ ] super-archer.png
- [ ] super-giant.png
- [ ] sneaky-goblin.png
- [ ] super-wall-breaker.png
- [ ] rocket-balloon.png
- [ ] super-wizard.png
- [ ] super-dragon.png
- [ ] inferno-dragon.png
- [ ] super-minion.png
- [ ] super-valkyrie.png
- [ ] super-witch.png
- [ ] ice-hound.png
- [ ] super-bowler.png
- [ ] super-miner.png
- [ ] super-hog-rider.png

## Siege Machines (7 total)
- [ ] wall-wrecker.png
- [ ] battle-blimp.png
- [ ] stone-slammer.png
- [ ] siege-barracks.png
- [ ] log-launcher.png
- [ ] flame-flinger.png
- [ ] battle-drill.png

## Elixir Spells (8 total)
- [ ] lightning.png
- [ ] healing.png
- [ ] rage.png
- [ ] jump.png
- [ ] freeze.png
- [ ] clone.png
- [ ] invisibility.png
- [ ] recall.png

## Dark Spells (6 total)
- [ ] poison.png
- [ ] earthquake.png
- [ ] haste.png
- [ ] skeleton.png
- [ ] bat.png
- [ ] overgrowth.png

## Hero Pets (9 total)
- [ ] lassi.png
- [ ] electro-owl.png
- [ ] mighty-yak.png
- [ ] unicorn.png
- [ ] frosty.png
- [ ] diggy.png
- [ ] poison-lizard.png
- [ ] phoenix.png
- [ ] spirit-fox.png

## Town Halls (16 total)
Place in buildings/town-halls/:
- [ ] th1.png through th16.png

## Builder Halls (10 total)
Place in buildings/builder-halls/:
- [ ] bh1.png through bh10.png

## Clan Capital Districts (9 total)
Place in buildings/clan-capital/:
- [ ] capital-peak.png
- [ ] barbarian-camp.png
- [ ] wizard-valley.png
- [ ] balloon-lagoon.png
- [ ] builders-workshop.png
- [ ] dragon-cliffs.png
- [ ] golem-quarry.png
- [ ] skeleton-park.png
- [ ] goblin-mines.png

## League Badges (23 total)
- [ ] unranked.png
- [ ] bronze-3.png, bronze-2.png, bronze-1.png
- [ ] silver-3.png, silver-2.png, silver-1.png
- [ ] gold-3.png, gold-2.png, gold-1.png
- [ ] crystal-3.png, crystal-2.png, crystal-1.png
- [ ] master-3.png, master-2.png, master-1.png
- [ ] champion-3.png, champion-2.png, champion-1.png
- [ ] titan-3.png, titan-2.png, titan-1.png
- [ ] legend.png

## War League Badges (19 total)
Place in war-leagues/ (similar to league badges)

## Background Images (Optional)
Place in backgrounds/:
- [ ] wood-texture.jpg
- [ ] stone-texture.jpg
- [ ] village.jpg
- [ ] war-background.jpg

## UI Elements
✓ placeholder.svg (created)
✓ placeholder-hero.svg (created)
✓ placeholder-troop.svg (created)
✓ placeholder-building.svg (created)
✓ default.svg in clan-badges/ (created)

## Asset Sources

1. **Official Supercell Resources**
   - Fan Kit: Check Supercell's official website
   - Press Kit: Available for media/fan content

2. **Clash of Clans Wiki**
   - https://clashofclans.fandom.com/
   - Has many extracted game assets

3. **Game Files** (requires proper tools and permissions)
   - Extract directly from game APK/IPA
   - Ensure compliance with fan content policy

4. **Community Resources**
   - Various fan sites offer asset packs
   - Always verify licensing and permissions

## Important Notes

- All assets must comply with Supercell's Fan Content Policy
- Use PNG format with transparency when possible
- Maintain consistent image dimensions within each category
- Compress images for web use
- Update assetRegistry.js when adding new units

---

Generated: ${new Date().toISOString()}
`;

  fs.writeFileSync(checklistPath, checklist);
  console.log(`\n✓ Checklist created: ASSET_CHECKLIST.md`);
}

// Main execution
function main() {
  console.log('═══════════════════════════════════════');
  console.log('  COC Network - Asset Setup Script');
  console.log('═══════════════════════════════════════\n');
  
  try {
    createDirectories();
    generateChecklist();
    
    console.log('\n═══════════════════════════════════════');
    console.log('Setup complete! Next steps:\n');
    console.log('1. Review assets/ASSET_CHECKLIST.md');
    console.log('2. Add game assets to appropriate directories');
    console.log('3. Test asset loading in the application');
    console.log('4. Update assetRegistry.js as needed');
    console.log('═══════════════════════════════════════\n');
  } catch (error) {
    console.error('Error during setup:', error);
    process.exit(1);
  }
}

main();
