// Things money buys. Engine: js/engine/economy.js.
//   kind: 'upgrade' (owned for good) | 'service' (used on the spot) | 'gift' (goes in your bag)
//   req: condition to show it at all. effect: what an upgrade/service does (read by the engine).

export const ITEMS = {
  earplugs: {
    name: 'Custom earplugs', price: 80000, kind: 'upgrade', req: { trait: 'hyperacusis' },
    desc: 'Halves noise stress from training. Loud dates cost less stress, and Adaptation still rises. 12% less noise in races.',
  },
  panels: {
    name: 'Soundproof panels', price: 250000, kind: 'upgrade',
    desc: 'Rest lowers 25% more stress. Fewer “Slept badly” mornings.',
  },
  shoes: {
    name: 'Handmade racing shoes', price: 400000, kind: 'upgrade',
    desc: 'Speed +2.5% and Strength +1.5% in every race.',
  },
  physio: {
    name: 'Private physio session', price: 30000, kind: 'service',
    desc: 'Energy +25. An injury heals one turn sooner. Doesn’t use your turn.',
  },
  phonecard: { name: 'International phone card', price: 5000, kind: 'gift', desc: 'Fifty minutes of calls abroad. Someone you know calls home to Australia every night.' },
  seeds: { name: 'Heirloom seed packets', price: 3000, kind: 'gift', desc: 'Old varieties from a seed shop in Kichijoji.' },
  parts: { name: 'Surplus aircraft parts', price: 12000, kind: 'gift', desc: 'A servo, a carbon spar and a bag of rivets.' },
  incense: { name: 'Temple incense', price: 2500, kind: 'gift', desc: 'Sandalwood sticks from the temple shop.' },
  mandarins: { name: 'A bag of mandarins', price: 1500, kind: 'gift', desc: 'Ten mandarins in a red net.' },
  tea: { name: 'Loose-leaf Assam', price: 4000, kind: 'gift', desc: 'A tin of strong black tea.' },
  chess: { name: 'A book of endgame studies', price: 3000, kind: 'gift', desc: 'Two hundred chess endgames where only one move wins. Secondhand.' },
  flowers: { name: 'A florist’s bouquet', price: 6000, kind: 'gift', desc: 'Roses and baby’s breath in cellophane.' },
  chocolate: { name: 'Good chocolate', price: 3500, kind: 'gift', desc: 'A small box from a chocolate shop in Ginza.', req: { month: [1, 2, 3, 12] } },
  newest: { name: 'Something new', price: 9000, kind: 'gift', rotating: true, desc: 'This month’s craze. It changes every month.' },
};

// "Something new" rotates every month (Man O' War has to have the newest thing).
export const NEWEST = [
  { id: 'gba_sp', name: 'A Game Boy Advance in this season’s color' },
  { id: 'camera_phone', name: 'A camera-phone strap and case set' },
  { id: 'tapioca', name: 'Tapioca tea from the new stand' },
  { id: 'purikura', name: 'A purikura sticker album' },
  { id: 'minidisc', name: 'A MiniDisc of this week’s chart' },
  { id: 'platforms', name: 'Platform sandals' },
  { id: 'tamagotchi', name: 'A new-model virtual pet' },
  { id: 'disposable', name: 'A waterproof disposable camera' },
  { id: 'glitter', name: 'Glitter nail art kit' },
  { id: 'scooter', name: 'A folding kick scooter' },
  { id: 'dvd', name: 'A region-free DVD of a movie not out here yet' },
  { id: 'mangamag', name: 'This week’s manga anthology, the day it came out' },
];

// Gift preferences. Tiers: love, like, dislike; anything else is neutral.
//   repeatBored: the same item twice is a 'repeat' (bond loss).  special: item → event id played instead.
export const GIFT_PREFS = {
  khan: { love: ['incense', 'mandarins'], like: ['chocolate', 'tea'], dislike: ['flowers'] },
  flora: { love: ['seeds'], like: ['tea', 'chocolate'], dislike: ['flowers'] },
  flight: { love: ['parts'], like: ['newest', 'chocolate'], dislike: ['flowers', 'incense'] },
  manowar: { love: ['newest'], like: ['chocolate', 'flowers'], dislike: ['tea', 'seeds'], repeatBored: true },
  konig: { love: ['chess'], like: ['tea', 'chocolate'], dislike: ['newest', 'flowers'], special: { chess: 'luft.gift.konig.chess' } },
  caviar: { love: ['phonecard'], like: ['chocolate', 'mandarins', 'flowers'], dislike: [] },
  linder: { love: [], like: ['tea', 'chess'], dislike: ['flowers', 'newest'] },
  trainer: { love: [], like: ['tea', 'mandarins'], dislike: ['flowers'] },
};

// Bond change per tier. Gifts are a little weaker than the plan's socializing, on purpose.
export const GIFT_BOND = { love: 8, like: 5, neutral: 2, dislike: -3, repeat: -4 };

// Default reaction lines when a cast member has none of her own (content can add GIFT_LINES).
export const GIFT_LINES_DEFAULT = {
  love: ['{who} goes quiet, then very pleased. She keeps turning it over in her hands.'],
  like: ['{who} thanks you, and means it.'],
  neutral: ['{who} says thanks and puts it aside.'],
  dislike: ['{who} looks at it, then at you. “Oh. Thanks.”'],
  repeat: ['{who} holds it up. “You already gave me one of these.”'],
};

// Sending money home to the grandparents in Ibaraki.
export const SEND_HOME = [
  { amount: 30000, standing: 1, stress: -2, m: { worth: 1 } },
  { amount: 100000, standing: 2, stress: -4, m: { worth: 2 } },
  { amount: 300000, standing: 4, stress: -6, m: { worth: 3 } },
];
