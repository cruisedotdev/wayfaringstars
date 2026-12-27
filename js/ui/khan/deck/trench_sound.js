// The trench's own recordings (assets/horror/trench18.mp3, and docs/khan/research/trench.md for what they're of). All of them are CC0.
import { snd } from '../snd.js';

snd.add({
  trin: { file: 'trench18', v: 0.9, takes: [[0.1, 3.7], [4.3, 3.72], [8.52, 3.7]] },
  trover: { file: 'trench18', v: 0.6, takes: [[12.72, 2.574], [15.793, 2.574], [18.867, 2.574]] },
  trblast: { file: 'trench18', v: 1.0, takes: [[21.941, 4.2], [26.641, 4.2], [31.341, 4.2]] },
  trblastfar: { file: 'trench18', v: 0.7, takes: [[36.041, 4.6], [41.141, 2.3], [43.94, 2.4]] },
  trdirt: { file: 'trench18', v: 0.6, takes: [[46.84, 1.9], [49.24, 1.9], [51.64, 1.9]] },
  trgate: { file: 'trench18', v: 0.95, takes: [[54.04, 3.2]] },
  trpop: { file: 'trench18', v: 0.8, takes: [[57.74, 1.6], [59.84, 1.6]] },
  trhiss: { file: 'trench18', v: 0.5, takes: [[61.94, 3.5]], loop: [61.96, 65.42] },
  trdig: { file: 'trench18', v: 0.8, takes: [[66.04, 0.6], [67.14, 0.75], [68.39, 0.7], [69.59, 0.65], [70.74, 0.65]] },
  trscrape: { file: 'trench18', v: 0.7, takes: [[71.89, 1.3], [73.69, 1.0]] },
  trknock: { file: 'trench18', v: 1.0, takes: [[75.19, 1.62]] },
  trthud: { file: 'trench18', v: 0.95, takes: [[77.31, 0.82]] },
  trgong: { file: 'trench18', v: 0.75, takes: [[78.63, 2.4], [81.53, 2.4]] },
  trbreath: { file: 'trench18', v: 0.7, takes: [[84.43, 9.7]], loop: [84.45, 94.11] },
  trguns: { file: 'trench18', v: 0.8, takes: [[94.731, 24.0]], loop: [94.751, 118.711] },
  trlark: { file: 'trench18', v: 0.5, takes: [[119.331, 16.7]], loop: [119.351, 136.011] },
  trkettle: { file: 'trench18', v: 0.6, takes: [[136.631, 14.5]] },
  trboil: { file: 'trench18', v: 0.4, takes: [[151.63, 8.0]], loop: [151.65, 159.61] },
  trbuzz: { file: 'trench18', v: 0.5, takes: [[160.23, 8.0]], loop: [160.25, 168.21] },
  trrun: { file: 'trench18', v: 0.6, takes: [[168.83, 2.323]] },
  trboard: { file: 'trench18', v: 0.75, takes: [[171.653, 0.5], [172.653, 0.5], [173.653, 0.5], [174.653, 0.5], [175.653, 0.5], [176.653, 0.5], [177.653, 0.5], [178.653, 0.5], [179.653, 0.5], [180.653, 0.5]], step: true },
  trmud: { file: 'trench18', v: 0.75, takes: [[181.653, 0.62], [182.773, 0.62], [183.893, 0.62], [185.013, 0.62], [186.133, 0.62], [187.253, 0.62], [188.373, 0.62], [189.493, 0.62], [190.613, 0.62], [191.733, 0.62], [192.853, 0.62], [193.973, 0.62]], step: true },
  trgrass: { file: 'trench18', v: 0.6, takes: [[195.093, 0.45], [196.043, 0.45], [196.993, 0.45], [197.943, 0.45], [198.893, 0.45], [199.843, 0.45], [200.793, 0.45], [201.743, 0.45]], step: true },
});
