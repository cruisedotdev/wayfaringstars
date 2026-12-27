// What there is to read in the aquarium (tank.js), and there isn't much: two labels, a log on a clipboard and the tag on a bag. The version in words reads the same ones out.
// t: the top line. sub: the Latin. rows: the rest. foot: the strip along the bottom.
const NOW = 'FEEDING TIME  NOW';
export const SIGN = {
  deep: { t: 'OCEAN SUNFISH', sub: 'Mola mola', rows: ['She’s as heavy as a small car.', 'She needs a lot of space, and she hasn’t got it here.'], foot: NOW },
  log: { t: 'FEEDING LOG', sub: 'Khan, A.', rows: ['MON  two mandarins', 'TUE  nothing', 'WED  nothing, she says it’s for a goddess', 'THU  a bowl of milk, and she only looked at it', 'FRI  one mandarin, after dark', 'SAT  nothing', 'SUN  try again'] },
  bag: { t: 'KHAN, A.', rows: ['It’s a school bag, and it’s black, and one of the buckles is missing.', 'That’s your handwriting. You’ve never had a bag like this one.'] },
  her: { t: 'AGNES KHAN', sub: 'Agna clamans', rows: ['EATS  Mandarins, and only when nobody’s looking.', 'COMES FROM  The steppe, a day’s walk south of Mörön.', 'KEPT ALONE  There were others in with her, and they had to be moved.'], foot: NOW },
};
