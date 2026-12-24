// The horror's scenes (horror_mech.js plays them, one a night).
import { ACT1 } from './act1.js';
import { ACT2 } from './act2.js';
import { ACT3 } from './act3.js';
import { DAYS } from './days.js';

export default { events: [...ACT1, ...ACT2, ...ACT3, ...DAYS] };
