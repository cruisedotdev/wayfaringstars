// The widgets of the nights that were added in the seventeenth pass (docs/khan/HORROR17.md §5): one file each, with the place in 3D and the same thing in words.
import { turfWidget, turfText } from './turf.js';
import { festWidget, festText } from './fest.js';
import { chairsWidget, chairsText } from './chairs.js';
import { huntWidget, huntText } from './hunt.js';
import { storyWidget, storyText } from './story.js';
import { tankWidget, tankText } from './tank.js';
import { seaWidget, seaText } from './sea.js';
import { wardWidget, wardText } from './ward.js';
import { lullabyWidget, lullabyText } from './lullaby.js';
import { examWidget, examText } from './exam.js';
import { drillWidget, drillText } from './drill.js';
import { trenchWidget, trenchText } from './trench.js';
import { stairsWidget, stairsText } from './stairs.js';
import { umbrellaWidget, umbrellaText } from './umbrella.js';
import { fairWidget, fairText } from './fair.js';

export const DECK = { turf: [turfWidget, turfText], fest: [festWidget, festText], chairs: [chairsWidget, chairsText], hunt: [huntWidget, huntText], story: [storyWidget, storyText], tank: [tankWidget, tankText], sea: [seaWidget, seaText], ward: [wardWidget, wardText], lullaby: [lullabyWidget, lullabyText], exam: [examWidget, examText], drill: [drillWidget, drillText], trench: [trenchWidget, trenchText], stairs: [stairsWidget, stairsText], umbrella: [umbrellaWidget, umbrellaText], fair: [fairWidget, fairText] };
