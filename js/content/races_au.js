// AU-specific races sprinkled into the real calendar. `au: true` marks them in the UI.
// Same shape as races_real.js. International ones (intl: true) are post-stage only.

export const AU_RACES = [
  {
    id: 'wayfarer-juvenile-stakes', name: 'Wayfarer Juvenile Stakes', grade: 'G3', month: 10, half: 'late',
    course: 'Nakayama', surface: 'turf', distance: 1800, ages: '2yo', au: true,
    note: 'AU race. Founded with the Star Exchange Program to give its youngest entrants a graded race of their own.',
  },
  {
    id: 'star-exchange-cup', name: 'Star Exchange Cup', grade: 'G2', month: 9, half: 'early',
    course: 'Nakayama', surface: 'turf', distance: 2000, ages: '3yo+', au: true,
    note: 'AU race. The exchange students against Tracen’s own, and the Program’s big day of the year.',
  },
  {
    id: 'eclipse-memorial', marquee: true, name: 'Eclipse Memorial', grade: 'G1', month: 10, half: 'early',
    course: 'Tokyo', surface: 'turf', distance: 2400, ages: '3yo+', au: true,
    note: 'AU race. Honors Tracen’s founder. “Eclipse first, the rest nowhere.”',
  },
  {
    id: 'konigsstatten-kronungsrennen', marquee: true, theme: 'konig', name: 'Königsstätten Krönungsrennen', grade: 'G1', month: 9, half: 'late',
    country: 'Germany', course: 'Galopprennbahn Königsstätten', surface: 'turf', distance: 2400, ages: '3yo+', intl: true, au: true,
    note: 'AU race. The Coronation Race, run on the house track Königsstätten funded in 1966.',
  },
];
