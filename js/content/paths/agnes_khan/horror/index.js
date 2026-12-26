// The horror's scenes (horror_mech.js plays them, one a night, and what comes in between).
import { INTRO } from './intro.js';
import { ACT1 } from './act1.js';
import { ACT2 } from './act2.js';
import { ACT3 } from './act3.js';
import { ACT4 } from './act4.js';
import { DAYS } from './days.js';
import { FORM } from './form.js';
import { STRANGE } from './strange.js';
import { EVENINGS } from './evenings.js';
import { DECK } from './deck/index.js';

export default { events: [...INTRO, ...ACT1, ...ACT2, ...ACT3, ...ACT4, ...DAYS, ...FORM, ...STRANGE, ...EVENINGS, ...DECK] };
