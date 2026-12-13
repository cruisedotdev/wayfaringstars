// Name parts for generated NPC racers, per circuit. Combined as `${a} ${b}` (or single words).
// Avoid real famous horses / existing characters when adding to these lists.

export const NAME_PARTS = {
  JP: {
    a: ['Hayate', 'Shiranui', 'Akatsuki', 'Hoshizora', 'Tsukikage', 'Kagerou', 'Minazuki', 'Yozora', 'Hinode', 'Kirara',
      'Shigure', 'Asagiri', 'Yuugure', 'Hanabi', 'Kazane', 'Mizuho', 'Kogane', 'Ginga', 'Sazanami', 'Tokiwa',
      'Hotaru', 'Fubuki', 'Kaede', 'Suzuran', 'Nagisa', 'Tsubame', 'Raimei', 'Murasame', 'Oborozuki', 'Shinonome'],
    b: ['Regalia', 'Sonata', 'Ledger', 'Parade', 'Halo', 'Cadence', 'Monarch', 'Verse', 'Lantern', 'Courier',
      'Express', 'Rhapsody', 'Frontier', 'Vow', 'Signal', 'Arrow', 'Bloom', 'Waltz', 'Comet', 'Overture',
      'Sabre', 'Charter', 'Relay', 'Encore', 'Promise', 'Meridian', 'Atlas', 'Requiem', 'Pilgrim', 'Mirage'],
  },
  EU: {
    a: ['Comtesse', 'Belle', 'Lady', 'Saint', 'Princesse', 'Gräfin', 'Baroness', 'Contessa', 'Madame', 'Dame',
      'Northern', 'Harrow', 'Silver', 'Black Forest', 'Rhine', 'Alpine', 'Winter', 'Lindwurm', 'Grey', 'Iron'],
    b: ['Aurore', 'Minuit', 'Thistle', 'Marigold', 'Vespera', 'Nocturne', 'Halcyon', 'Ondine', 'Solenne', 'Rosalind',
      'Cendrine', 'Isolde', 'Morgaine', 'Vigil', 'Heather', 'Lorelei', 'Edelweiss', 'Sonnet', 'Carillon', 'Brigantine'],
  },
  US: {
    a: ['Liberty', 'Frontier', 'Bluegrass', 'Prairie', 'Lone Star', 'Sunset', 'Rodeo', 'Cotton', 'Thunder', 'Whiskey',
      'Desert', 'Golden Gate', 'Saratoga', 'Bourbon', 'Big Sky', 'Canyon', 'Dixie', 'Hudson', 'Rocky', 'Cimarron'],
    b: ['Belle', 'Queen', 'Darling', 'Rose', 'Anthem', 'Spirit', 'Mesa', 'Ballad', 'Heiress', 'Jubilee',
      'Sweetheart', 'Outlaw', 'Starlet', 'Mustang', 'Dynamo', 'Firecracker', 'Caravan', 'Lariat', 'Banjo', 'Gambit'],
  },
  OC: {
    a: ['Southern', 'Coral', 'Outback', 'Harbour', 'Wattle', 'Tasman', 'Ember', 'Kimberley', 'Ironbark', 'Murray',
      'Sapphire Coast', 'Blue Mountain', 'Red Centre', 'Pacific', 'Kauri'],
    b: ['Cross', 'Lass', 'Dancer', 'Gale', 'Crown', 'Light', 'Ridge', 'Songline', 'Current', 'Larrikin', 'Swell', 'Firetail', 'Ranger'],
  },
  AS: {
    a: ['Golden', 'Jade', 'Lucky', 'Pearl', 'Lotus', 'Silk Road', 'Monsoon', 'Harbour', 'Saffron', 'Oasis', 'Lantern', 'Celestial'],
    b: ['Fortune', 'Mirage', 'Star', 'Phoenix', 'Sultana', 'Dune', 'Empress', 'Junk', 'Peony', 'Typhoon', 'Falcon', 'Pagoda'],
  },
};

// A few house prefixes for generated scions (only used for the Great/Major houses).
export const HOUSE_SCIONS = {
  mejiro: { circuit: 'JP', prefix: 'Mejiro', b: ['Aurelie', 'Corvina', 'Tessel', 'Hollis', 'Sabine', 'Maritza', 'Odile', 'Linnea', 'Verena'] },
  agnes: { circuit: 'JP', prefix: 'Agnes', b: ['Quill', 'Lumen', 'Theorem', 'Beaker', 'Vector'] },
  claiborne: { circuit: 'US', prefix: 'Claiborne', b: ['Orchid', 'Dawn', 'Pike', 'Magnolia', 'Sterling'] },
  versailles: { circuit: 'EU', prefix: 'Reine de', b: ['Versailles', 'Trianon', 'Marly', 'Saint-Cloud'] },
  hunter_victorium: { circuit: 'OC', prefix: 'Victorium', b: ['Gold', 'Shiraz', 'Crest', 'Banner'] },
  godolphin: { circuit: 'EU', prefix: 'Blue', b: ['Dominion', 'Sovereign', 'Herald', 'Emissary'] },
};
