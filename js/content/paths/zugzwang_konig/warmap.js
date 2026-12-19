// Zugzwang König's career: the war map (hub panel "War Map"; docs/konig/BRIEF.md §5 H).
//
// A text map of the Fourth Franco-German War, white on black, for a <pre> at 12px: France,
// Germany, Benelux and Switzerland (with their neighbors, faint), shaded by who holds the ground,
// rivers, cities, the front line and the units on it. The line follows game.state.m.front:
//   0 = the French at Munich · 50 = the border, on the Rhine · 100 = the Germans at Reims.
// Under the map: the front meter (west to east, like the map), the month, and the funding.
//
// Also exported for the war scenes (war.js): frontWhere(front) and frontNews(front), which name the
// places the same geometry puts on either side of the line, so the words match the map.
import * as M from './mech.js';
import { councilBlocks } from './features/war_council.js';

// ── projection ──
// The map's inside is W×H cells. Each cell is about 15 km wide and 35 km tall, which is the shape
// of a 12px monospace cell, so the countries keep their shape.
const W = 98;
const H = 38;
const LON0 = -5.0;
const DLON = 0.209;
const LAT0 = 54.8;
const DLAT = 0.316;
const lonOf = (c) => LON0 + (c + 0.5) * DLON;
const latOf = (r) => LAT0 - (r + 0.5) * DLAT;
const colOf = (lon) => Math.floor((lon - LON0) / DLON);
const rowOf = (lat) => Math.floor((LAT0 - lat) / DLAT);

// ── borders (lon, lat), shared so neighbours meet exactly ──
const rev = (a) => [...a].reverse();
const FR_BE = [[2.55, 51.08], [2.65, 50.82], [2.95, 50.75], [3.25, 50.65], [3.3, 50.5], [3.65, 50.42], [4.05, 50.32], [4.2, 50.1], [4.15, 49.98], [4.5, 49.95], [4.8, 50.15], [4.88, 50.05], [4.95, 49.8], [5.4, 49.62], [5.82, 49.55]];
const FR_LU = [[5.82, 49.55], [6.1, 49.47], [6.37, 49.46]];
const FR_DE = [[6.37, 49.46], [6.55, 49.35], [6.75, 49.17], [7.05, 49.12], [7.35, 49.17], [7.6, 49.08], [8.0, 49.03], [8.23, 48.97], [7.95, 48.7], [7.8, 48.5], [7.6, 48.1], [7.55, 47.8], [7.59, 47.58]];
const FR_CH = [[7.59, 47.58], [7.15, 47.49], [6.95, 47.4], [6.9, 47.3], [6.45, 47.0], [6.1, 46.6], [6.1, 46.4], [5.97, 46.2], [6.15, 46.15], [6.3, 46.3], [6.85, 46.42], [6.8, 46.15], [7.04, 45.92]];
const FR_IT = [[7.04, 45.92], [6.8, 45.75], [7.1, 45.5], [6.8, 45.15], [7.0, 44.85], [6.85, 44.5], [7.0, 44.2], [7.5, 44.1], [7.53, 43.78]];
const FR_MED = [[7.53, 43.78], [7.2, 43.65], [6.6, 43.2], [5.9, 43.1], [5.35, 43.3], [4.85, 43.35], [4.2, 43.45], [3.6, 43.3], [3.1, 43.05], [3.05, 42.6], [3.17, 42.43]];
const FR_ES = [[3.17, 42.43], [2.5, 42.35], [1.75, 42.5], [0.7, 42.85], [-0.3, 42.8], [-1.0, 43.05], [-1.78, 43.37]];
const FR_ATL = [[-1.78, 43.37], [-1.5, 43.5], [-1.25, 44.1], [-1.2, 44.65], [-1.1, 45.5], [-1.2, 45.9], [-1.55, 46.4], [-2.15, 46.9], [-2.5, 47.3], [-3.0, 47.55], [-3.5, 47.7], [-4.35, 47.8], [-4.7, 48.0], [-4.75, 48.4], [-4.6, 48.6], [-4.0, 48.7], [-3.5, 48.85], [-2.8, 48.55], [-2.0, 48.65], [-1.55, 48.65], [-1.6, 49.2], [-1.9, 49.72], [-1.25, 49.7], [-1.2, 49.35], [-0.2, 49.3], [0.2, 49.45], [0.6, 49.85], [1.4, 50.1], [1.6, 50.5], [1.85, 50.95], [2.55, 51.08]];
const BE_COAST = [[2.55, 51.08], [3.0, 51.25], [3.4, 51.37]];
const BE_NL = [[3.4, 51.37], [3.9, 51.2], [4.4, 51.35], [4.85, 51.45], [5.1, 51.42], [5.55, 51.25], [5.85, 51.15], [5.7, 50.8], [6.02, 50.75]];
const BE_DE = [[6.02, 50.75], [6.25, 50.6], [6.4, 50.32], [6.13, 50.13]];
const BE_LU = [[6.13, 50.13], [5.75, 50.05], [5.8, 49.75], [5.82, 49.55]];
const LU_DE = [[6.37, 49.46], [6.5, 49.72], [6.45, 49.82], [6.15, 50.1], [6.13, 50.13]];
const NL_DE = [[6.02, 50.75], [6.1, 51.0], [6.2, 51.2], [6.1, 51.6], [5.95, 51.75], [6.15, 51.85], [6.8, 51.95], [6.75, 52.1], [7.05, 52.25], [7.0, 52.4], [6.7, 52.5], [7.05, 52.65], [7.2, 53.0], [7.2, 53.3]];
const NL_COAST = [[7.2, 53.3], [6.9, 53.45], [6.0, 53.45], [5.4, 53.2], [5.1, 53.1], [4.75, 52.95], [4.6, 52.45], [4.4, 52.2], [4.1, 52.0], [3.8, 51.75], [3.4, 51.55], [3.4, 51.37]];
const DE_CH = [[7.59, 47.58], [8.2, 47.6], [8.6, 47.75], [8.9, 47.7], [9.2, 47.65], [9.55, 47.55]];
const DE_AT = [[9.55, 47.55], [9.95, 47.5], [10.45, 47.55], [11.1, 47.4], [11.6, 47.5], [12.2, 47.6], [12.75, 47.65], [13.0, 47.5], [12.9, 47.75], [12.95, 47.95], [13.0, 48.3], [13.45, 48.55], [13.8, 48.75]];
const DE_CZ = [[13.8, 48.75], [13.4, 48.95], [13.0, 49.3], [12.65, 49.4], [12.4, 49.7], [12.5, 49.95], [12.1, 50.3], [12.9, 50.45], [13.5, 50.65], [14.3, 51.05], [14.8, 50.85]];
const DE_PL = [[14.8, 50.85], [15.0, 51.1], [14.6, 51.6], [14.75, 52.1], [14.6, 52.6], [14.15, 52.85], [14.4, 53.3], [14.25, 53.9]];
const DE_BALTIC = [[14.25, 53.9], [13.8, 54.15], [13.4, 54.6], [12.9, 54.45], [12.1, 54.18], [11.5, 54.05], [11.0, 54.0], [10.9, 54.35], [10.1, 54.4], [9.9, 54.8], [9.45, 54.83]];
const DE_DK = [[9.45, 54.83], [8.65, 54.91]];
const DE_NORTH = [[8.65, 54.91], [8.85, 54.45], [9.0, 54.0], [8.9, 53.9], [8.5, 53.55], [8.3, 53.6], [7.6, 53.7], [7.0, 53.45], [7.2, 53.3]];
const CH_AT = [[9.55, 47.55], [9.6, 47.35], [9.5, 47.1], [9.85, 46.95], [10.15, 46.85], [10.47, 46.85]];
const CH_IT = [[10.47, 46.85], [10.45, 46.55], [10.15, 46.25], [9.6, 46.3], [9.0, 45.85], [8.6, 46.1], [8.45, 46.45], [7.9, 45.95], [7.04, 45.92]];
const AT_IT = [[10.47, 46.85], [11.0, 46.78], [11.5, 46.98], [12.2, 47.05], [12.4, 46.7], [13.7, 46.52]];
const AT_SI = [[13.7, 46.52], [14.5, 46.42], [15.5, 46.62], [16.0, 46.7]];
const AT_CZ = [[13.8, 48.75], [14.1, 48.6], [14.7, 48.6], [15.0, 49.0], [15.6, 48.9], [16.0, 48.8]];
const CZ_PL = [[16.0, 50.6], [15.4, 50.8], [14.8, 50.85]];
const IT_SI = [[13.6, 45.75], [13.8, 46.1], [13.7, 46.52]];
const IT_COAST = [[7.53, 43.78], [8.2, 43.9], [8.75, 44.4], [9.5, 44.1], [10.2, 43.9], [10.3, 43.5], [10.55, 42.95], [11.0, 42.4], [14.3, 42.4], [13.6, 43.5], [12.6, 44.0], [12.3, 44.5], [12.45, 45.0], [12.3, 45.4], [12.9, 45.65], [13.6, 45.75]];

// Countries, in the order a cell is tested. `war` = France or Germany; `near` = the neutral
// neighbours the war presses against; the rest are faint.
const COUNTRIES = [
  { id: 'LU', kind: 'near', poly: [...FR_LU, ...LU_DE, ...BE_LU] },
  { id: 'BE', kind: 'near', poly: [...BE_COAST, ...BE_NL, ...BE_DE, ...BE_LU, ...rev(FR_BE)] },
  { id: 'NL', kind: 'near', poly: [...NL_COAST, ...BE_NL, ...NL_DE] },
  { id: 'CH', kind: 'near', poly: [...DE_CH, ...CH_AT, ...CH_IT, ...rev(FR_CH)] },
  { id: 'FR', kind: 'war', poly: [...FR_ATL, ...FR_BE, ...FR_LU, ...FR_DE, ...FR_CH, ...FR_IT, ...FR_MED, ...FR_ES] },
  { id: 'FR', kind: 'war', poly: [[9.35, 43.05], [9.5, 42.8], [9.55, 42.4], [8.6, 42.4], [8.75, 42.65], [9.3, 42.7]] },
  { id: 'DE', kind: 'war', poly: [...DE_NORTH, ...rev(NL_DE), ...BE_DE, ...rev(LU_DE), ...FR_DE, ...DE_CH, ...DE_AT, ...DE_CZ, ...DE_PL, ...DE_BALTIC, ...DE_DK] },
  { id: 'AT', kind: 'far', poly: [...rev(DE_AT), ...CH_AT, ...AT_IT, ...AT_SI, [16.0, 48.8], ...rev(AT_CZ)] },
  { id: 'IT', kind: 'far', poly: [...IT_COAST, ...IT_SI, ...rev(AT_IT), ...CH_IT, ...FR_IT] },
  { id: 'SI', kind: 'far', poly: [[13.6, 45.75], [13.75, 45.6], [13.5, 45.3], [13.9, 44.9], [14.4, 45.3], [14.9, 44.6], [15.6, 43.9], [16.0, 43.6], [16.0, 46.7], ...rev(AT_SI), ...rev(IT_SI)] },
  { id: 'CZ', kind: 'far', poly: [...AT_CZ, [16.0, 50.6], ...CZ_PL, ...rev(DE_CZ)] },
  { id: 'PL', kind: 'far', poly: [...DE_PL, [14.6, 53.95], [15.5, 54.15], [16.0, 54.25], [16.0, 50.6], ...CZ_PL] },
  { id: 'DK', kind: 'far', poly: [...rev(DE_DK), [10.0, 54.95], [10.0, 55.6], [8.2, 55.6], [8.4, 55.0]] },
  { id: 'ES', kind: 'far', poly: [...rev(FR_ES), [3.3, 42.0], [-5.5, 42.0], [-5.5, 43.55], [-3.8, 43.45], [-2.9, 43.35]] },
  { id: 'UK', kind: 'far', poly: [[-5.7, 50.05], [-5.05, 50.0], [-4.2, 50.35], [-3.5, 50.6], [-2.9, 50.7], [-2.0, 50.6], [-1.3, 50.8], [-0.8, 50.75], [0.25, 50.75], [0.95, 50.95], [1.4, 51.15], [1.45, 51.35], [0.9, 51.45], [0.6, 51.5], [1.0, 51.8], [1.6, 52.1], [1.75, 52.5], [1.7, 52.75], [1.0, 52.95], [0.4, 52.95], [0.3, 53.4], [0.1, 53.6], [-0.2, 54.1], [-0.4, 54.45], [-1.0, 54.6], [-1.2, 54.8], [-1.6, 55.3], [-3.0, 55.3], [-3.4, 54.85], [-3.5, 54.3], [-3.0, 53.75], [-3.0, 53.4], [-4.0, 53.3], [-4.6, 53.3], [-4.2, 52.8], [-4.2, 52.5], [-4.9, 51.9], [-5.3, 51.75], [-4.0, 51.55], [-3.1, 51.45], [-2.7, 51.5], [-3.0, 51.2], [-4.2, 51.2], [-4.5, 51.0], [-5.1, 50.6], [-5.7, 50.05]] },
];

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// ── rivers (polylines, lon/lat) ──
const RIVERS = [
  { name: 'Rhine', pts: [[9.55, 47.55], [8.6, 47.62], [7.59, 47.58], [7.55, 47.8], [7.6, 48.1], [7.8, 48.5], [7.95, 48.7], [8.23, 48.97], [8.45, 49.4], [8.3, 49.95], [7.9, 50.0], [7.6, 50.36], [7.2, 50.65], [6.96, 50.94], [6.75, 51.25], [6.6, 51.65], [6.1, 51.85], [5.5, 51.9], [4.8, 51.9], [4.1, 51.95]] },
  { name: 'Moselle', pts: [[6.9, 47.85], [6.45, 48.17], [6.2, 48.45], [5.9, 48.68], [6.18, 48.75], [6.18, 49.12], [6.17, 49.36], [6.37, 49.46], [6.64, 49.75], [7.0, 50.0], [7.35, 50.15], [7.6, 50.36]] },
  { name: 'Meuse', pts: [[5.6, 48.0], [5.55, 48.6], [5.38, 49.16], [5.1, 49.5], [4.94, 49.7], [4.72, 49.77], [4.83, 50.13], [4.87, 50.47], [5.57, 50.63], [5.69, 50.85], [5.9, 51.15], [6.17, 51.37], [5.9, 51.75], [5.3, 51.75], [4.6, 51.85]] },
  { name: 'Marne', pts: [[5.3, 47.85], [5.14, 48.1], [4.95, 48.64], [4.36, 48.96], [3.95, 49.04], [3.4, 49.05], [2.8, 48.95], [2.45, 48.82]] },
  { name: 'Seine', pts: [[4.7, 47.5], [4.3, 48.0], [4.07, 48.3], [3.5, 48.5], [2.9, 48.45], [2.35, 48.86], [1.9, 49.0], [1.5, 49.15], [1.1, 49.44], [0.5, 49.45], [0.2, 49.45]] },
  { name: 'Loire', pts: [[4.0, 45.0], [4.1, 45.8], [3.6, 46.5], [3.16, 46.99], [2.4, 47.5], [1.9, 47.9], [1.3, 47.6], [0.69, 47.39], [-0.55, 47.47], [-1.55, 47.22], [-2.2, 47.28]] },
  { name: 'Rhône', pts: [[6.15, 46.2], [5.6, 46.0], [4.84, 45.76], [4.8, 45.3], [4.89, 44.93], [4.75, 44.4], [4.8, 43.95], [4.65, 43.4]] },
  { name: 'Danube', pts: [[8.5, 47.95], [9.2, 48.05], [10.0, 48.4], [10.9, 48.7], [11.42, 48.76], [12.1, 49.0], [12.9, 48.8], [13.46, 48.57], [14.3, 48.3], [15.5, 48.2]] },
];

// ── cities ──  kind: 'cap' (capital) | 'city' | 'home' (the Institute).  side: label to the 'r'ight or 'l'eft first.
// The Institute's name goes first, so it keeps its place beside Munich.
const CITIES = [
  { name: 'Königsstätten', lon: 11.25, lat: 47.9, kind: 'home', side: 'l' },
  { name: 'Munich', lon: 11.58, lat: 48.14, kind: 'city', side: 'r' },
  { name: 'Paris', lon: 2.35, lat: 48.86, kind: 'cap', side: 'l' },
  { name: 'Berlin', lon: 13.4, lat: 52.52, kind: 'cap', side: 'r' },
  { name: 'Reims', lon: 4.03, lat: 49.26, kind: 'city', side: 'l' },
  { name: 'Strasbourg', lon: 7.75, lat: 48.58, kind: 'city', side: 'l' },
  { name: 'Metz', lon: 6.18, lat: 49.12, kind: 'city', side: 'l' },
  { name: 'Stuttgart', lon: 9.18, lat: 48.78, kind: 'city', side: 'r' },
  { name: 'Frankfurt', lon: 8.68, lat: 50.11, kind: 'city', side: 'r' },
  { name: 'Brussels', lon: 4.35, lat: 50.85, kind: 'cap', side: 'l' },
  { name: 'Nancy', lon: 6.18, lat: 48.69, kind: 'city', side: 'l' },
  { name: 'Verdun', lon: 5.38, lat: 49.16, kind: 'city', side: 'l' },
  { name: 'Karlsruhe', lon: 8.4, lat: 49.01, kind: 'city', side: 'r' },
  { name: 'Ulm', lon: 9.99, lat: 48.4, kind: 'city', side: 'r' },
  { name: 'Augsburg', lon: 10.9, lat: 48.37, kind: 'city', side: 'r' },
  { name: 'Nuremberg', lon: 11.08, lat: 49.45, kind: 'city', side: 'r' },
  { name: 'Cologne', lon: 6.96, lat: 50.94, kind: 'city', side: 'r' },
  { name: 'Luxembourg', lon: 6.13, lat: 49.61, kind: 'cap', side: 'r' },
  { name: 'Amsterdam', lon: 4.9, lat: 52.37, kind: 'cap', side: 'l' },
  { name: 'Hamburg', lon: 9.99, lat: 53.55, kind: 'city', side: 'r' },
  { name: 'Bern', lon: 7.45, lat: 46.95, kind: 'cap', side: 'l' },
  { name: 'Zürich', lon: 8.54, lat: 47.37, kind: 'city', side: 'r' },
  { name: 'Lyon', lon: 4.84, lat: 45.76, kind: 'city', side: 'l' },
  { name: 'Dijon', lon: 5.04, lat: 47.32, kind: 'city', side: 'l' },
  { name: 'Lille', lon: 3.06, lat: 50.63, kind: 'city', side: 'l' },
  { name: 'Marseille', lon: 5.37, lat: 43.3, kind: 'city', side: 'r' },
  { name: 'Bordeaux', lon: -0.58, lat: 44.84, kind: 'city', side: 'r' },
  { name: 'Nantes', lon: -1.55, lat: 47.22, kind: 'city', side: 'r' },
  { name: 'London', lon: -0.13, lat: 51.5, kind: 'cap', side: 'l' },
  { name: 'Prague', lon: 14.42, lat: 50.08, kind: 'cap', side: 'r' },
  { name: 'Vienna', lon: 15.45, lat: 48.2, kind: 'cap', side: 'l' },
  { name: 'Milan', lon: 9.19, lat: 45.46, kind: 'city', side: 'r' },
  { name: 'Geneva', lon: 6.14, lat: 46.2, kind: 'city', side: 'l' },
];

// ── the front ──
// German gains (front > 50): a bulge west into France, deepest near Metz, from the Rhine at 50 to
// Reims at 100. French gains (front < 50): a bulge east into Germany, deepest along the Danube,
// from the Saar at 50 to past Munich at 0. A cell of France is German-held when it lies east of the
// German line; a cell of Germany is French-held when it lies west of the French line.
function germanLine(lat, p) {
  const s = ((lat - 49.0) / 1.6) ** 2;
  return 8.2 - 4.25 * p + 1.5 * p * s;
}
function frenchLine(lat, q) {
  const s = ((lat - 48.4) / 1.6) ** 2;
  return 6.0 + 6.0 * q - 2.0 * q * s;
}
// A little wobble, so the line isn't a drawn curve. Grows with the distance from the border.
const wobble = (lat, k) => k * (0.16 * Math.sin(lat * 5.3) + 0.1 * Math.sin(lat * 11.7 + 1));
function heldBy(country, lon, lat, front, noisy = true) {
  const p = (front - 50) / 50;
  if (country === 'FR') {
    if (p <= 0) return 'F';
    const x = germanLine(lat, p) + (noisy ? wobble(lat, Math.min(1, p * 4)) : 0);
    return lon > x ? 'G' : 'F';
  }
  if (country === 'DE') {
    if (p >= 0) return 'G';
    const q = -p;
    // North of 50° the line bends back to the Belgian border, so it doesn't run up the Dutch one.
    const x = frenchLine(lat, q) + (noisy ? wobble(lat + 0.4, Math.min(1, q * 4)) : 0) - Math.max(0, lat - 50.0) * 3;
    return lon < x ? 'F' : 'G';
  }
  return null;
}

// The places the line passes, in order, and the front value at which each changes hands.
const ROUTE_G = [
  ['Strasbourg', 7.75, 48.58], ['Colmar', 7.36, 48.08], ['Mulhouse', 7.34, 47.75], ['Metz', 6.18, 49.12], ['Nancy', 6.18, 48.69],
  ['Épinal', 6.45, 48.17], ['Belfort', 6.86, 47.64], ['Verdun', 5.38, 49.16], ['Besançon', 6.02, 47.24], ['Châlons', 4.36, 48.96],
  ['Reims', 4.03, 49.26],
];
const ROUTE_F = [
  ['Saarbrücken', 7.0, 49.23], ['Kaiserslautern', 7.77, 49.44], ['Karlsruhe', 8.4, 49.01], ['Freiburg', 7.85, 48.0], ['Mannheim', 8.47, 49.49],
  ['Stuttgart', 9.18, 48.78], ['Ulm', 9.99, 48.4], ['Augsburg', 10.9, 48.37], ['Munich', 11.58, 48.14],
];
function flipAt(country, lon, lat) {
  if (country === 'FR') { for (let f = 50; f <= 100; f += 0.5) if (heldBy('FR', lon, lat, f, false) === 'G') return f; return null; }
  for (let f = 50; f >= 0; f -= 0.5) if (heldBy('DE', lon, lat, f, false) === 'F') return f;
  return null;
}
// Reims and Munich fall only at the very ends: taking either ends the war (war.js konig.war.end.*).
const END_AT = { Reims: 100, Munich: 0 };
const LANDMARKS = {
  german: ROUTE_G.map(([name, lon, lat]) => ({ name, at: END_AT[name] ?? flipAt('FR', lon, lat) })).filter((x) => x.at != null).sort((a, b) => a.at - b.at),
  french: ROUTE_F.map(([name, lon, lat]) => ({ name, at: END_AT[name] ?? flipAt('DE', lon, lat) })).filter((x) => x.at != null).sort((a, b) => b.at - a.at),
};

// Where the line is, in words. → { side: 'german' | 'french' | 'border', held, next, taken: [names] }
export function frontWhere(front) {
  const f = Math.max(0, Math.min(100, front ?? 50));
  if (f > 50) {
    const taken = LANDMARKS.german.filter((x) => x.at <= f).map((x) => x.name);
    const next = LANDMARKS.german.find((x) => x.at > f)?.name || 'Paris';
    return { side: taken.length ? 'german' : 'border', held: taken.at(-1) || null, next, taken };
  }
  if (f < 50) {
    const taken = LANDMARKS.french.filter((x) => x.at >= f).map((x) => x.name);
    const next = LANDMARKS.french.find((x) => x.at < f)?.name || null;
    return { side: taken.length ? 'french' : 'border', held: taken.at(-1) || null, next, taken };
  }
  return { side: 'border', held: null, next: null, taken: [] };
}
// One plain sentence for where the line runs now.
export function frontNews(front) {
  const w = frontWhere(front);
  const short = w.next ? ` The line runs short of ${w.next}.` : '';
  if (w.side === 'german') return `The Bundeswehr holds ${w.held}.${short}`;
  if (w.side === 'french') return `The French army holds ${w.held}.${short}`;
  return 'The line is on the border, along the Rhine, where it started.';
}

// ── drawing ──
const TEX = { G: '▒', F: '░', near: ':', far: '·' };
const LINE = '┃━┏┓┗┛';
// Mountains, roughly (lon, lat, radius in degrees): a '^' now and then over the shading.
const HILLS = [
  [9.6, 46.6, 1.1], [11.6, 47.0, 0.8], [13.2, 47.1, 0.9], [7.4, 46.2, 0.7], [6.6, 45.2, 0.8], [6.8, 44.3, 0.5], // the Alps
  [0.6, 42.75, 0.9], [-1.0, 42.95, 0.6], [2.2, 42.55, 0.5], // the Pyrenees
  [2.8, 45.3, 1.0], [3.6, 44.4, 0.6], // the Massif Central
  [7.1, 48.3, 0.35], [8.15, 48.1, 0.35], [6.3, 46.9, 0.35], // the Vosges, the Black Forest, the Jura
];
const hill = (lon, lat) => HILLS.some(([x, y, rad]) => ((lon - x) / 1.3) ** 2 + (lat - y) ** 2 < rad * rad);

function buildGrid(front) {
  const country = [];
  for (let r = 0; r < H; r++) {
    const row = [];
    for (let c = 0; c < W; c++) {
      const hit = COUNTRIES.find((k) => inPoly(lonOf(c), latOf(r), k.poly));
      row.push(hit ? hit.id : null);
    }
    country.push(row);
  }
  const kindOf = Object.fromEntries(COUNTRIES.map((k) => [k.id, k.kind]));
  const held = country.map((row, r) => row.map((id, c) => (id === 'FR' || id === 'DE' ? heldBy(id, lonOf(c), latOf(r), front) : null)));
  return { country, held, kindOf };
}

const inside = (r, c) => r >= 0 && r < H && c >= 0 && c < W;

function drawLine(g, pts, ch, ok) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = [colOf(pts[i][0]), rowOf(pts[i][1])];
    const [x1, y1] = [colOf(pts[i + 1][0]), rowOf(pts[i + 1][1])];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      if (ok(y, x)) g[y][x] = ch;
    }
  }
}

// The map itself: H rows of W characters.
function mapRows(game) {
  const s = game.state;
  const front = Math.max(0, Math.min(100, s.m.front ?? 50));
  const { country, held, kindOf } = buildGrid(front);
  const land = (r, c) => inside(r, c) && !!country[r][c];
  const war = (r, c) => land(r, c) && (country[r][c] === 'FR' || country[r][c] === 'DE');
  // Shading: who holds the ground. Occupied ground is the holder's shade, striped.
  const g = country.map((row, r) => row.map((id, c) => {
    if (!id) return ' ';
    const k = kindOf[id];
    const lon = lonOf(c);
    const lat = latOf(r);
    if (k === 'war') {
      const h = held[r][c];
      const own = id === 'FR' ? 'F' : 'G';
      if (h !== own && (c + r) % 3 === 0) return h === 'G' ? '╱' : '╲';
      if (hill(lon, lat) && (3 * r + c) % 5 === 0) return '^';
      return TEX[h];
    }
    if (hill(lon, lat) && (3 * r + c) % 5 === 0) return '^';
    if (k === 'near') return (c + r) % 2 === 0 ? TEX.near : ' ';
    return (c + 2 * r) % 4 === 0 ? TEX.far : ' ';
  }));
  // Borders: a gap on the near side of every line between two countries.
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const id = country[r][c];
    if (!id) continue;
    const right = c + 1 < W ? country[r][c + 1] : null;
    const down = r + 1 < H ? country[r + 1][c] : null;
    if ((right && right !== id) || (down && down !== id)) g[r][c] = ' ';
  }
  // Rivers.
  for (const rv of RIVERS) drawLine(g, rv.pts, '~', land);
  // The front: in each row, the edge between French-held and German-held ground.
  const edge = [];
  for (let r = 0; r < H; r++) {
    let at = null;
    for (let c = 0; c < W - 1; c++) if (war(r, c) && war(r, c + 1) && held[r][c] === 'F' && held[r][c + 1] === 'G') { at = c; break; }
    edge.push(at);
  }
  const rows = [];
  for (let r = 0; r < H; r++) if (edge[r] != null) rows.push(r);
  const span = {}; // row → [first, last] column of the line on it
  for (const r of rows) {
    const c = edge[r];
    const n = edge[r + 1];
    if (n == null || n === c) { g[r][c] = '┃'; span[r] = [c, c]; continue; }
    // Step to the next row's column along this row: a corner, a run, a corner.
    if (n > c) { g[r][c] = '┗'; for (let x = c + 1; x < n; x++) g[r][x] = '━'; g[r][n] = '┓'; span[r] = [c, n]; }
    else { g[r][c] = '┛'; for (let x = n + 1; x < c; x++) g[r][x] = '━'; g[r][n] = '┏'; span[r] = [n, c]; }
  }
  // Cities and their names. Nothing is written over the front or another name.
  const locked = (r, c) => !inside(r, c) || LINE.includes(g[r][c]) || '■□◄►═'.includes(g[r][c]);
  const named = new Set();
  const free = (r, c, len) => { for (let i = -1; i <= len; i++) if (locked(r, c + i) || named.has(`${r}:${c + i}`)) return false; return true; };
  const write = (r, c, text) => { [...text].forEach((ch, i) => { g[r][c + i] = ch; named.add(`${r}:${c + i}`); }); named.add(`${r}:${c - 1}`); named.add(`${r}:${c + text.length}`); };
  // Every dot first, so no name lands on a city further down the list.
  const dots = [];
  for (const city of CITIES) {
    const r = rowOf(city.lat);
    const c = colOf(city.lon);
    if (!inside(r, c) || named.has(`${r}:${c}`)) continue;
    // On the line itself, the dot moves a cell aside, onto the side that holds the city.
    const west = held[r]?.[c] === 'F';
    const mc = (west ? [c, c - 1, c + 1, c - 2, c + 2] : [c, c + 1, c - 1, c + 2, c - 2]).find((x) => !locked(r, x) && !named.has(`${r}:${x}`));
    if (mc == null) continue;
    g[r][mc] = city.kind === 'cap' ? '◆' : city.kind === 'home' ? '◈' : '●';
    named.add(`${r}:${mc}`);
    dots.push({ city, r, mc });
  }
  // Then the names: beside the dot, or failing that just under or over it.
  for (const { city, r, mc } of dots) {
    const L = city.name.length;
    const side = city.side === 'l' ? [[r, mc - L - 1], [r, mc + 2]] : [[r, mc + 2], [r, mc - L - 1]];
    const near = [[r + 1, mc - Math.floor(L / 2)], [r - 1, mc - Math.floor(L / 2)]];
    const at = [...side, ...near].find(([y, x]) => free(y, x, L));
    if (at) write(at[0], at[1], city.name);
  }
  // Units on both sides of the line, every other row.
  rows.forEach((r, i) => {
    if (i % 2 !== (rows.length > 3 ? 1 : 0)) return;
    const [a, b] = span[r];
    if (war(r, a - 1) && held[r][a - 1] === 'F' && !named.has(`${r}:${a - 1}`)) g[r][a - 1] = '□';
    if (war(r, b + 1) && held[r][b + 1] === 'G' && !named.has(`${r}:${b + 1}`)) g[r][b + 1] = '■';
  });
  // This month's push: arrows on the side that gave ground.
  const kind = s.flags.warMonth || s.flags.warLast || null;
  if ((kind === 'german' || kind === 'french') && rows.length) {
    const mid = rows.slice(Math.floor(rows.length / 4), Math.ceil((rows.length * 3) / 4));
    const picks = mid.filter((r) => span[r][0] === span[r][1]);
    const use = (picks.length ? picks : mid).filter((r, i) => i % 2 === 0).slice(0, 3);
    for (const r of use) {
      const [a, b] = span[r];
      const text = kind === 'german' ? '◄══' : '══►';
      const at = kind === 'german' ? a - 5 : b + 3;
      if ([...text].every((ch, k) => war(r, at + k) && !LINE.includes(g[r][at + k]) && !named.has(`${r}:${at + k}`))) [...text].forEach((ch, k) => { g[r][at + k] = ch; named.add(`${r}:${at + k}`); });
    }
  }
  // Country and sea names.
  const LABELS = [
    ['F R A N C E', 1.2, 46.9], ['G E R M A N Y', 10.6, 51.75], ['BELGIUM', 4.0, 50.3], ['NETHERLANDS', 5.0, 52.95],
    ['SWITZERLAND', 6.9, 46.55], ['AUSTRIA', 12.4, 47.3], ['ITALY', 8.4, 45.0], ['CZECH REP.', 13.0, 50.85], ['POLAND', 15.3, 52.0],
    ['SPAIN', -2.3, 42.95], ['UNITED KINGDOM', -3.1, 52.4], ['NORTH SEA', 3.0, 54.3], ['ENGLISH CHANNEL', -3.6, 49.95],
    ['ATLANTIC', -4.7, 46.2], ['MEDITERRANEAN', 4.6, 42.9], ['BALTIC', 12.3, 54.65],
  ];
  for (const [t, lon, lat] of LABELS) {
    const r = rowOf(lat);
    const c = colOf(lon);
    if (free(r, c, t.length)) write(r, c, t);
  }
  return g.map((row) => row.join(''));
}

// ── the meter and the words under the map ──
// Laid out like the map: west (Reims) on the left, east (Munich) on the right. The marker sits where
// the line is; French-held ground is left of it, German-held right. The Bundeswehr wins by pushing it
// all the way left, the French army by pushing it all the way right.
function meterRows(front) {
  const w = 60;
  const x = (f) => Math.round(((100 - f) / 100) * w);
  const at = x(front);
  const bar = '░'.repeat(at) + '┃' + '▒'.repeat(w - at);
  const marks = Array(w + 1).fill(' ');
  const names = Array(w + 1).fill(' ');
  const label = (f, name) => {
    if (f == null) return;
    const i = x(f);
    marks[i] = '╵';
    const start = Math.max(0, Math.min(w + 1 - name.length, i - Math.floor(name.length / 2)));
    [...name].forEach((ch, k) => { names[start + k] = ch; });
  };
  const at_ = (list, n) => list.find((l) => l.name === n)?.at;
  label(100, 'Reims');
  label(at_(LANDMARKS.german, 'Metz'), 'Metz');
  label(50, 'Rhine');
  label(at_(LANDMARKS.french, 'Stuttgart'), 'Stuttgart');
  label(0, 'Munich');
  const pad = ' '.repeat(16);
  return [
    `GERMAN VICTORY  ${bar}  FRENCH VICTORY`,
    `${pad}${marks.join('')}`,
    `${pad}${names.join('')}`,
  ];
}

const LEGEND = [
  '┌ LEGEND ──────────┐',
  '│ ▒ German-held    │',
  '│ ░ French-held    │',
  '│ ╱ ╲ occupied     │',
  '│ : · neutral      │',
  '│ ┃ the front      │',
  '│ ■ Bundeswehr     │',
  '│ □ French army    │',
  '│ ◄══ ══► advance  │',
  '│ ~ river  ^ hills │',
  '│ ● city ◆ capital │',
  '│ ◈ the Institute  │',
  '└──────────────────┘',
];

export function warMapText(game) {
  const s = game.state;
  const f = s.flags;
  const front = Math.max(0, Math.min(100, s.m.front ?? 50));
  const rows = mapRows(game);
  const months = f.warStartAbs != null ? Math.max(1, Math.ceil((s.absTurn - f.warStartAbs) / 2)) : 1;
  const title = ` THE FOURTH FRANCO-GERMAN WAR · ${game.dateShort ? game.dateShort() : ''} `;
  const top = `┌──${title}${'─'.repeat(Math.max(0, W - 2 - title.length))}┐`;
  // The legend sits in the bottom right corner, over Italy and the Adriatic.
  const L0 = H - LEGEND.length;
  const LC = W - LEGEND[0].length;
  const body = rows.map((row, r) => {
    const li = r - L0;
    const line = li >= 0 ? row.slice(0, LC) + LEGEND[li] : row;
    return `│${line}│`;
  });
  const out = [top, ...body, `└${'─'.repeat(W)}┘`, ''];
  out.push(...meterRows(front));
  out.push('');
  const n = f.warFunds || 0;
  const ago = f.warFundedAt != null ? s.absTurn - f.warFundedAt : null;
  if (f.warEnd) {
    out.push(f.warEnd === 'german' ? 'THE WAR IS OVER. Germany has won it.' : f.warEnd === 'french' ? 'THE WAR IS OVER. France has won it.' : 'THE WAR IS OVER. There will be talks in Brussels.');
    out.push(`Front ${Math.round(front)} / 100 · ${months} month${months === 1 ? '' : 's'} of war · ${n} payment${n === 1 ? '' : 's'} toward it.`);
  } else {
    out.push(`Front ${Math.round(front)} / 100 · Month ${months}`);
    out.push(frontNews(front));
    if (ago != null && ago <= 4) out.push(`Funding: FUNDED, signed ${ago === 0 ? 'this turn' : `${ago} turn${ago === 1 ? '' : 's'} ago`} · ${n} payment${n === 1 ? '' : 's'} so far · months lean German · Beowulf holds.`);
    else out.push(`Funding: NONE in the last two months · ${n} payment${n === 1 ? '' : 's'} so far · months lean French · Beowulf decays.`);
    out.push('It ends at Reims (100) or Munich (0).');
  }
  return out.map((l) => l.trimEnd()).join('\n');
}

// The ground, cell by cell, for the drawn map: 0 Germany (German-held), 1 France (French-held),
// 2 France German-held, 3 Germany French-held, 255 anything else. Cells of b px. Browser only.
function holdings(X, Y, mapW, mapH, ox, front) {
  if (typeof document === 'undefined') return null;
  const b = 2;
  const cols = Math.ceil(mapW / b), rows = Math.ceil(mapH / b);
  const m = document.createElement('canvas');
  m.width = cols; m.height = rows;
  const mg = m.getContext('2d', { willReadFrequently: true });
  const fill = (id, col) => {
    mg.beginPath();
    for (const c of COUNTRIES) if (c.id === id) c.poly.forEach(([lon, lat], i) => { const x = (X(lon) - ox) / b, y = Y(lat) / b; if (i) mg.lineTo(x, y); else mg.moveTo(x, y); });
    mg.fillStyle = col; mg.fill();
  };
  fill('FR', '#f00');
  fill('DE', '#0f0');
  const px = mg.getImageData(0, 0, cols, rows).data;
  const cells = new Uint8Array(cols * rows).fill(255);
  const span = VIEW.lon1 - VIEW.lon0;
  for (let r = 0; r < rows; r++) {
    const lat = VIEW.lat0 - ((r + 0.5) * b) / (mapW / (span * KX)) ;
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const id = px[i] > 127 && px[i] >= px[i + 1] ? 'FR' : px[i + 1] > 127 ? 'DE' : null;
      if (!id) continue;
      const lon = VIEW.lon0 + ((c + 0.5) * b) / ((mapW / (span * KX)) * KX);
      const h = heldBy(id, lon, lat, front);
      cells[r * cols + c] = id === 'FR' ? (h === 'G' ? 2 : 1) : (h === 'F' ? 3 : 0);
    }
  }
  return { cells, cols, rows, b };
}

// ── the map, drawn (hub panel blocks; ui/hub.js panelBody) ──
// The same borders, rivers, cities and front as the text map, on a canvas: France blue-grey,
// Germany sapphire, occupied ground striped in the holder's colour, the front in red (PLAN §4, 113).
// Under the map, the front strip, west to east like the map. Runs only in the browser.
const COLS = {
  sea: '#000', far: '#111', farLine: '#2a2a2a', near: '#1b1b1b', nearLine: '#4a4a4a',
  fr: '#566373', de: '#27457e', frLine: '#9aa6b4', deLine: '#8fa6d6', border: '#cfcfcf',
  river: '#3f6685', front: '#c4473b', city: '#e8e8e8', label: '#cfcfcf', dim: '#8c8c8c', home: '#ffe2a0',
};
const VIEW = { lon0: -4.9, lon1: 15.4, lat0: 54.4, lat1: 42.9 };
const KX = Math.cos((48.5 * Math.PI) / 180);
const ASPECT = (VIEW.lat0 - VIEW.lat1) / ((VIEW.lon1 - VIEW.lon0) * KX);
const FRONT_COL = (front) => (front > 50 ? COLS.de : front < 50 ? COLS.fr : COLS.dim);

export function drawWarMap(game) {
  const s = game.state;
  const f = s.flags;
  const front = Math.max(0, Math.min(100, s.m.front ?? 50));
  const p = (front - 50) / 50;
  const last = f.warMonth || f.warLast;
  return (g, Wc, Hc) => {
    const strip = 64;
    const mapH = Hc - strip;
    const mapW = Math.min(Wc, mapH / ASPECT);
    const ox = Math.round((Wc - mapW) / 2);
    const sc = mapW / ((VIEW.lon1 - VIEW.lon0) * KX);
    const X = (lon) => ox + (lon - VIEW.lon0) * KX * sc;
    const Y = (lat) => (VIEW.lat0 - lat) * sc;
    const path = (pts, close = true) => { g.beginPath(); pts.forEach(([lon, lat], i) => (i ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat)))); if (close) g.closePath(); };
    g.fillStyle = COLS.sea;
    g.fillRect(0, 0, Wc, Hc);
    g.save();
    g.beginPath(); g.rect(ox, 0, mapW, mapH); g.clip();
    // Neighbours, faint.
    for (const c of COUNTRIES) {
      if (c.kind === 'war') continue;
      path(c.poly);
      g.fillStyle = c.kind === 'near' ? COLS.near : COLS.far;
      g.fill();
      g.strokeStyle = c.kind === 'near' ? COLS.nearLine : COLS.farLine;
      g.lineWidth = 1;
      g.stroke();
    }
    // France and Germany, their own colours.
    const fr = COUNTRIES.filter((c) => c.id === 'FR');
    const de = COUNTRIES.find((c) => c.id === 'DE');
    const polys = (list) => { g.beginPath(); for (const c of list) c.poly.forEach(([lon, lat], i) => (i ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat)))); };
    polys(fr); g.fillStyle = COLS.fr; g.fill();
    polys([de]); g.fillStyle = COLS.de; g.fill();
    // Who holds what, cell by cell (heldBy, the same rule the landmarks use): occupied ground in
    // the holder's colour, striped, and the front in red wherever German-held ground meets
    // French-held ground. So the line moves with every point of the front, and where nobody has
    // advanced it is the old border.
    const held = holdings(X, Y, mapW, mapH, ox, front);
    if (held) {
      const { cells, cols, rows, b } = held;
      const dpr = g.getTransform ? g.getTransform().a || 1 : 1;
      const occ = document.createElement('canvas');
      occ.width = Math.ceil(Wc * dpr); occ.height = Math.ceil(mapH * dpr);
      const og = occ.getContext('2d');
      og.setTransform(dpr, 0, 0, dpr, 0, 0);
      og.fillStyle = '#fff';
      // (2 = German-held France, 3 = French-held Germany)
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = cells[r * cols + c]; if (v === 2 || v === 3) og.fillRect(ox + c * b, r * b, b + 0.6, b + 0.6); }
      og.globalCompositeOperation = 'source-in';
      og.fillStyle = p > 0 ? COLS.de : COLS.fr;
      og.globalAlpha = 0.6;
      og.fillRect(0, 0, Wc, mapH);
      og.globalAlpha = 0.45;
      og.globalCompositeOperation = 'source-atop';
      og.strokeStyle = p > 0 ? COLS.deLine : COLS.frLine;
      og.lineWidth = 2;
      for (let x = -mapH; x < Wc + mapH; x += 9) { og.beginPath(); og.moveTo(x, 0); og.lineTo(x + (p > 0 ? mapH : -mapH), mapH); og.stroke(); }
      g.drawImage(occ, 0, 0, Wc, mapH);
    }
    // Rivers, on land only.
    g.save();
    for (const c of COUNTRIES) path(c.poly);
    g.clip();
    g.strokeStyle = COLS.river;
    g.lineWidth = 1.2;
    for (const rv of RIVERS) { path(rv.pts, false); g.stroke(); }
    g.restore();
    // Borders of the two at war.
    g.lineWidth = 1.2;
    polys(fr); g.strokeStyle = COLS.frLine; g.stroke();
    polys([de]); g.strokeStyle = COLS.deLine; g.stroke();
    // The front, over the borders.
    if (held) {
      const { cells, cols, rows, b } = held;
      const side = (v) => (v === 1 || v === 3 ? 'F' : v === 0 || v === 2 ? 'G' : null);
      g.fillStyle = COLS.front;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const me = side(cells[r * cols + c]);
        if (!me) continue;
        let edge = false;
        for (let dr = -2; dr <= 2 && !edge; dr++) for (let dc = -2; dc <= 2 && !edge; dc++) {
          if (Math.abs(dr) + Math.abs(dc) > 2) continue;
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
          const o = side(cells[rr * cols + cc]);
          if (o && o !== me) edge = true;
        }
        if (edge && me === (p > 0 ? 'F' : 'G')) { g.beginPath(); g.arc(ox + (c + 0.5) * b, (r + 0.5) * b, 1.9, 0, Math.PI * 2); g.fill(); }
      }
    }
    // Where the line runs at this latitude (the arrow sits on it).
    const lineLon = (lat) => {
      if (!held) return 7.6;
      const { cells, cols, b } = held;
      const r = Math.round(Y(lat) / b);
      let best = null;
      for (let c = 1; c < cols; c++) {
        const a = cells[r * cols + c - 1], z = cells[r * cols + c];
        const sa = a === 1 || a === 3 ? 'F' : a === 0 || a === 2 ? 'G' : null;
        const sz = z === 1 || z === 3 ? 'F' : z === 0 || z === 2 ? 'G' : null;
        if (sa && sz && sa !== sz) { best = c; break; }
      }
      return best == null ? 7.6 : VIEW.lon0 + (best * b) / (KX * sc);
    };
    // Last month's push: an arrow across the line, in the colour of whoever moved it.
    if (last === 'german' || last === 'french') {
      const lat = 48.9;
      const x0 = lineLon(lat);
      const dir = last === 'german' ? -1 : 1;
      const ax = X(x0 + dir * 0.2);
      const ay = Y(lat);
      const len = 46 * dir;
      g.strokeStyle = last === 'german' ? COLS.deLine : COLS.frLine;
      g.fillStyle = g.strokeStyle;
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(ax - len * 0.2, ay); g.lineTo(ax + len, ay); g.stroke();
      g.beginPath(); g.moveTo(ax + len + dir * 10, ay); g.lineTo(ax + len, ay - 7); g.lineTo(ax + len, ay + 7); g.closePath(); g.fill();
    }
    // Cities. Every dot, then the names that fit: beside the dot on its side, else the other side,
    // else none (the Institute and the capitals go first).
    g.font = '11px "DejaVu Sans Mono", Menlo, monospace';
    g.textBaseline = 'middle';
    const taken = [];
    const clash = (r) => taken.some((t) => r.x < t.x + t.w && r.x + r.w > t.x && r.y < t.y + t.h && r.y + r.h > t.y);
    for (const c of CITIES) {
      const x = X(c.lon);
      const y = Y(c.lat);
      if (x < ox || x > ox + mapW || y < 0 || y > mapH) continue;
      taken.push({ x: x - 3, y: y - 3, w: 6, h: 6 });
    }
    const KEY = ['Strasbourg', 'Brussels', 'Geneva', 'Paris', 'Berlin', 'Munich', 'Reims', 'Metz'];
    const rank = (c) => (c.kind === 'home' ? 0 : KEY.includes(c.name) ? 1 : c.kind === 'cap' ? 2 : 3);
    const order = [...CITIES].sort((a, b) => rank(a) - rank(b));
    for (const c of order) {
      const x = X(c.lon);
      const y = Y(c.lat);
      if (x < ox || x > ox + mapW || y < 0 || y > mapH) continue;
      g.fillStyle = c.kind === 'home' ? COLS.home : COLS.city;
      g.beginPath();
      if (c.kind === 'cap') { g.moveTo(x, y - 4); g.lineTo(x + 4, y); g.lineTo(x, y + 4); g.lineTo(x - 4, y); g.closePath(); g.fill(); }
      else if (c.kind === 'home') { g.arc(x, y, 4, 0, Math.PI * 2); g.lineWidth = 1.5; g.strokeStyle = COLS.home; g.stroke(); g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); }
      else { g.arc(x, y, 2.3, 0, Math.PI * 2); g.fill(); }
      const w = g.measureText(c.name).width;
      const at = (side) => ({ x: side === 'l' ? x - 7 - w : x + 7, y: y - 7, w, h: 14 });
      const side = [c.side, c.side === 'l' ? 'r' : 'l'].find((sd) => !clash(at(sd)));
      if (!side) continue;
      taken.push(at(side));
      g.fillStyle = c.kind === 'home' ? COLS.home : c.kind === 'cap' ? COLS.city : COLS.label;
      g.textAlign = side === 'l' ? 'right' : 'left';
      g.fillText(c.name, x + (side === 'l' ? -7 : 7), y);
    }
    g.restore();
    // The legend, top left over the North Sea.
    const lg = [[COLS.de, 'German-held'], [COLS.fr, 'French-held'], [null, 'occupied (striped)'], [COLS.front, 'the front']];
    g.textAlign = 'left';
    lg.forEach(([col, text], i) => {
      const y = 16 + i * 17;
      if (col === COLS.front) { g.fillStyle = col; g.fillRect(ox + 12, y - 1.5, 14, 3); }
      else if (col) { g.fillStyle = col; g.fillRect(ox + 12, y - 5, 14, 10); }
      else { g.strokeStyle = COLS.dim; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(ox + 12 + k * 5, y + 5); g.lineTo(ox + 17 + k * 5, y - 5); g.stroke(); } }
      g.fillStyle = COLS.label;
      g.fillText(text, ox + 34, y);
    });
    // The front strip: Reims on the left, Munich on the right, like the map.
    const sx = ox + 70;
    const sw = mapW - 140;
    const sy = mapH + 20;
    const at = sx + ((100 - front) / 100) * sw;
    g.fillStyle = COLS.de; g.fillRect(at, sy, sx + sw - at, 12);
    g.fillStyle = COLS.fr; g.fillRect(sx, sy, at - sx, 12);
    g.strokeStyle = COLS.nearLine; g.lineWidth = 1; g.strokeRect(sx + 0.5, sy + 0.5, sw, 12);
    g.fillStyle = COLS.front; g.fillRect(at - 1.5, sy - 5, 3, 22);
    const tick = (fv, name) => { if (fv == null) return; const x = sx + ((100 - fv) / 100) * sw; g.fillStyle = COLS.dim; g.fillRect(x, sy + 13, 1, 5); g.textAlign = 'center'; g.fillText(name, x, sy + 30); };
    const lm = (list, n) => list.find((l) => l.name === n)?.at;
    tick(100, 'Reims'); tick(lm(LANDMARKS.german, 'Metz'), 'Metz'); tick(50, 'the Rhine'); tick(lm(LANDMARKS.french, 'Stuttgart'), 'Stuttgart'); tick(0, 'Munich');
    g.textAlign = 'right'; g.fillStyle = COLS.label; g.fillText('GERMAN', sx - 10, sy + 6);
    g.textAlign = 'left'; g.fillText('FRENCH', sx + sw + 10, sy + 6);
  };
}

export function warMapView(game) {
  const s = game.state;
  const f = s.flags;
  const front = Math.max(0, Math.min(100, s.m.front ?? 50));
  const months = f.warStartAbs != null ? Math.max(1, Math.ceil((s.absTurn - f.warStartAbs) / 2)) : 1;
  const n = f.warFunds || 0;
  const ago = f.warFundedAt != null ? s.absTurn - f.warFundedAt : null;
  const blocks = [{ canvas: drawWarMap(game), height: 640, alt: `War map. Front ${Math.round(front)} of 100. ${frontNews(front)}` }];
  if (f.warEnd) {
    blocks.push({ head: 'THE WAR IS OVER', sub: `${months} month${months === 1 ? '' : 's'} · ${n} payment${n === 1 ? '' : 's'} toward it` });
    blocks.push({ text: f.warEnd === 'german' ? 'Germany has won it.' : f.warEnd === 'french' ? 'France has won it.' : 'There will be talks in Brussels.' });
  } else {
    blocks.push({ head: `MONTH ${months}`, sub: `Front ${Math.round(front)} / 100 · it ends at Reims (100) or Munich (0)` });
    blocks.push({ text: frontNews(front) });
    blocks.push(ago != null && ago < 4
      ? { text: `Funded: signed ${ago === 0 ? 'this turn' : `${ago} turn${ago === 1 ? '' : 's'} ago`}, good for ${4 - ago} more turn${4 - ago === 1 ? '' : 's'}. ${n} payment${n === 1 ? '' : 's'} so far. The turns come out about even, and House Beowulf holds. Orders and knights tip them.`, tone: 'up' }
      : { text: `Not funded for the next turn (${n} payment${n === 1 ? '' : 's'} so far). Unfunded, the turns lean French, and House Beowulf slips. One payment funds four turns.`, tone: 'down' });
  }
  // The council: the turn's order, the knights, her visits (features/war_council.js; PLAN §5, 139–142).
  blocks.push(...councilBlocks(game));
  return { blocks };
}
