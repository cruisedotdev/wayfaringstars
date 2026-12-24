// (stub)
import { afterBreak } from './mech.js';
export default {
  push: { flight: { open: ['…'], methods: [{ id: 'a', label: 'a', level: 'mild', beats: ['…'] }, { id: 'b', label: 'b', level: 'mild', beats: ['…'] }, { id: 'c', label: 'c', level: 'hard', beats: ['…'] }, { id: 'd', label: 'd', level: 'hard', sore: true, beats: ['…'] }, { id: 'e', label: 'e', level: 'cruel', sore: true, beats: ['…'] }, { id: 'm', label: 'm', level: 'mercy', beats: ['…'] }] } },
  raceday: { flight: { open: ['…'], pray: ['…'], heels: ['…'], provoke: ['…'], own: ['…'] } },
  events: [{ id: 'khan.break.flight', title: 'x', beats: ['…'] }, { id: 'khan.break2.flight', title: 'x', beats: ['…'] }, { id: 'khan.back.flight', title: 'x', beats: [{ choice: [{ text: 'Drop', do: { fn: afterBreak('drop') } }, { text: 'Sorry', do: { fn: afterBreak('sorry') } }, { text: 'Again', do: { fn: afterBreak('again') } }] }] }],
};
