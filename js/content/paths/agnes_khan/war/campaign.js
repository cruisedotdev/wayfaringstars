// (stub)
import { startWar } from '../war_mech.js';
export default { events: [{ id: 'khan.war.prophecy', pool: 'dream:special', priority: 95, once: true, title: 'x', when: { all: [{ meter: 'gDarley', gte: 100 }, { fn: (ctx) => ctx.game.state.absTurn >= 58 }] }, beats: [{ choice: [{ text: 'No', do: { flags: { prophecyRefused: true } } }, { text: 'Yes', do: { fn: startWar } }] }] }, ...['travel', 'preach', 'unheard', 'convert', 'strike', 'hide'].map((p) => ({ id: 'khan.war.x.' + p, pool: 'war:' + p, title: 'x', beats: ['…'] }))] };
