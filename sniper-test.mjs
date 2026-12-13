// The reworked body's poses (the Sniper's, and Ken's, Emman's, Bourbon's, Rods', Shade's, William's, Mae's and her fan guards', and Seedea's casts, on the same body): every baked frame's planted boots reach the ground and a held grip
// is reached. Run: node sniper-test.mjs
import { sniperCheck } from './site/sniper.js';
import { addKenStates } from './site/ken.js';
import { addEmmanStates } from './site/emman.js';
import { addMossStates } from './site/moss.js';
import { addRodsStates } from './site/rods.js';
import { addShadeStates } from './site/shade.js';
import { addWilliamStates } from './site/william.js';
import { addMaeStates } from './site/mae.js';
import { addKalpeStates } from './site/kalpe.js';
import { addSeedeaStates } from './site/seedea.js';

addKenStates();
addEmmanStates();
addMossStates();
addRodsStates();
addShadeStates();
addWilliamStates();
addMaeStates();
addKalpeStates();
addSeedeaStates();
const bad = sniperCheck();
console.log(bad.length ? bad.join('\n') : 'sniper, ken, emman, bourbon, rods, shade, william, mae, fan guard, kalpe and seedea poses ok');
process.exit(bad.length ? 1 : 0);
