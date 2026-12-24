// The dreams (docs/khan/BRIEF.md §6 B). rites.js builds the night: a line from `open`, the three lights,
// then a story dream (pool dream:<goddess>, once, as her meter climbs) or a small one. Nights that come by
// themselves are dream:special. The words are in dreams/: darley.js, godolphin.js, byerley.js, special.js,
// and the conditions in dreams/when.js. Everything here plays inside the dream's scene: no label/goto.
import * as W from './dreams/when.js';
import * as darley from './dreams/darley.js';
import * as godolphin from './dreams/godolphin.js';
import * as byerley from './dreams/byerley.js';
import { SPECIAL } from './dreams/special.js';

const { H } = W;
const w = (when, text) => ({ when, text });

// The first line of a night with three lights to choose from.
const OPEN = [
  'It’s dark, and there’s wet grass under your feet. The three lights are a long way off, and you can get to one of them before morning.',
  'You fell asleep with your boots on, and you’ve got them on here, too. The lights are waiting.',
  'Tonight the dark smells of rain on dust. You can see all of the lights from here.',
  'You’re standing in the grass with your toothbrush in your mouth. There’s nowhere to spit. The three lights are being polite about it.',
  'You close your eyes, and you open them, and there’s the hill. They’ve each picked a different side of it.',
  'You were in the middle of another dream, something with a train in it. You climb out at the wrong stop, and there they are.',
  'There’s a path tonight. It goes a little way into the grass, and then it splits in three.',
  'You come over the hill running. You always want to run when you see them.',
  'The dark’s thick tonight, like wool. The lights look very small in it, and very clean.',
  'You’re in your nightshirt, in the wind, and it isn’t cold. It’s never cold here unless one of them wants it to be.',
  'You’re back in Emee’s ger, and it’s empty. The door flap’s open, and there are three lights out there where the goats should be.',
  'It’s the canteen, but the back wall’s gone, and it’s all grass out there. Red, blue, amber.',
  'You’re on the training track with nobody else on it. They’re at the far turn, the quarter pole and the gate.',
  'You’ve been walking for a while before you notice that you’re asleep.',
  'Somebody’s left you a lantern. It isn’t one of them, it’s only a lantern. You hold it up, and the three lights wink back at you.',
  'You’re carrying your shoes. You can’t think why. The grass is so soft tonight that it doesn’t matter.',
  'They’re closer than usual. You could throw a stone and hit one of them, not that you would.',
  'You hear them before you see them. They’re all talking at the same time, and then one of them says “Shh, she’s here.”',
  'You’re in bed. You sit up, and your room’s got no walls, and there they are at the ends of three different roads.',
  'There’s fog tonight. You’ve got a red patch in it, and a blue patch, and an amber patch, and you’ll have to guess how far.',
  'It’s a classroom with grass for a floor. There’s a long division on the blackboard. You turn your back on it, and you look for the lights.',
  'You fall asleep in the middle of a prayer, and you finish it on your feet, in the dark, with three people listening.',
  'The stars are all out, and it takes you a minute to find the right three.',
  'You’re so tired that you’d like one of them to come to you, for once. They wait for you to pick.',
  'A goat walks past you. You follow the goat for a bit. It’s got better things to do, and it leaves you at the bottom of the hill, in sight of the lights.',
  'There’s a river tonight, and stepping stones. You could cross it in three places.',
  'You wake up in the dream and somebody’s already put a coat on you. You look around to see who it was. None of them’s saying.',
  'It’s the paddock at Tokyo Racecourse, and the numbers on the board have gone out. There are three lamps lit along the rail.',
  'You land on your behind in the wet grass. You hear someone laugh, and you hear someone else tell her not to.',
  'You’ve brought them something, and you’ve forgotten what it was, and your hands are empty. They don’t seem to mind.',
  'It’s very still. You can hear your own ears move.',
  'You know the way by now. You could do it with your eyes shut, and in a manner of speaking you are.',
  'You’re late. You can tell, because the lights are low, and it’s already going gray at the edge.',
  'You’re early. They’re still lighting themselves.',

  // ── how the day went ──
  w(W.pushedToday, 'You can still hear what she called you. You walk into the dark with it, and the three lights turn up a little, like a lamp when somebody comes in.'),
  w(W.pushedToday, [H('You keep seeing {her}’s back, going away from you. You blink, and it’s only the grass, and the lights.')]),
  w({ all: [W.cruelToday, W.NOT_COLD] }, 'You don’t remember lying down. Your stomach hurts. All three of them have come halfway to meet you.'),
  w(W.cruelToday, 'There’s a taste in your mouth, and you can’t spit it out. It’s darker than it usually is. You look for a light, any of them.'),
  w(W.letHerRest, [H('You keep thinking about how {her} looked at you today. She didn’t know what to do with it. You don’t, either. The lights are where they always are.')]),
  w({ all: [W.wonToday, W.NOT_COLD] }, 'You’re still in your silks, and you’ve still got the ribbon around your neck. You hold it up so that all three of them can see it.'),
  w(W.wonToday, 'The crowd’s still going, somewhere behind you. It gets softer the further you walk, and then there’s only the grass.'),
  w(W.lostToday, 'You’ve got mud up to your eyebrows. You’d hoped that it wouldn’t come with you.'),
  w(W.calledHome, 'You’ve still got Emee’s voice in your ear. It’s about the third time you’ve told her good night, and then the line hums, and then it’s the grass that’s humming.'),
  w(W.preachedToday, 'Your throat’s raw from preaching. You open your mouth to call out to them, and it’s only a croak, but they all look up.'),
  w(W.workedToday, 'You can still smell the floor soap on your hands. You wipe them on your nightshirt before you go to anybody.'),
  w(W.prayedToday, 'You’ve got the marks of the church floor on your knees. It feels as if you never got up. You only opened your eyes, and they were there.'),
  w(W.obeyedToday, 'There’s a bit of yellow at the edge of the dark tonight. Eejee came with you as far as the grass, and now they’re going home.'),
  w({ all: [W.ignoredToday, W.NOT_COLD] }, 'You were hoping that they wouldn’t bring it up. All three lights are pointing right at you.'),
  w({ meter: 'energy', lt: 30 }, 'You crawl into the dream on your hands and knees. You’re so tired that you’re tired here, too.'),
  w({ meter: 'stress', gte: 60 }, 'Your teeth are clenched so tightly that they squeak. You’ve been clenching them since this morning. You can see the lights, but they’re shaking, or you are.'),
  w({ injured: true }, 'You don’t limp here. You forget about it for a few steps, and then you’re so happy about it that you run a circle.'),
  w(W.HERESY(45), 'It takes you a long time to find them tonight. You walk in the dark with your hands out in front of you.'),
  w(W.HERESY(45), 'The grass is dry, and it breaks when you step on it. You don’t remember it being like that. The lights are a lot further off.'),
  w(W.HERESY(70), 'Something’s walking when you walk, and it stops when you stop. You don’t turn around. You keep your eyes on the lights.'),
  w(W.HERESY(70), 'There’s hardly any light at all tonight. You have to squint to tell which one is which.'),
  w({ flag: 'oathOut' }, [H('You dreamed that {her} was running. It was a very short dream. Then it’s dark, and they’re waiting for you.')]),
  w({ flag: 'oathLost' }, 'You used to come here with so much news. You’ve got nothing to report. You walk toward them anyway.'),
  w({ all: [W.SWORN, W.hating(75)] }, [H('You go through it on the way, like a list. {her} hates how you eat. She hates how you breathe. You’re nearly there. You can’t wait to tell them.')]),
  w({ all: [W.SWORN, { flag: 'oathRank', lte: 10 }] }, 'You’ve got a newspaper under your arm, and it’s folded open at the rankings. You’d like to show it to all of them at once.'),
  w({ flag: 'trouble', gte: 40 }, 'The girls at your table all got up when you sat down today. It’s good to be here. It’s good to walk up to somebody and have them stay.'),
  w(W.IN_LOVE, 'You fell asleep smiling. You can feel it on your face, and it won’t come off, and they’re all going to see it.'),
  w(W.IN_LOVE, 'You said her name in your prayers four times tonight, and you think that somebody noticed.'),
  w(W.REFUSED, 'You look for three of them. You still do it, every time. The red one’s only a spark, right out at the edge.'),
  w(W.REFUSED, 'It’s colder here than it used to be. Two of them move over so that you can see them. The third one stays where she is, with her back to you.'),
  w(W.REFUSED, 'You used to be able to smell singed grass from here. You breathe in, and it’s only grass.'),
  w(W.REFUSED, 'There’s nobody laughing tonight. You hadn’t known that it was always the same one who laughed.'),
  w(W.REFUSED, 'You’ve brought a sweater. You need one, now. The blue one and the amber one are close by, and the red one’s so far off that you could take her for a star.'),
  w(W.REFUSED, 'It’s raining on you, and it’s dry everywhere else. You walk around in your own little shower, looking for the lights.'),
  w(W.WINTER, 'It’s snowing here. It doesn’t land on the lights. It goes around them.'),
  w(W.WINTER, 'You’ve got two blankets and your coat on the bed, and you’ve brought all of it with you. You drag it through the snow like a cape.'),
  w(W.SUMMER, 'The cicadas have followed you in. You can hardly hear yourself think, and the lights are swimming a bit in the heat.'),
  w(W.RAINS, 'It’s been raining for eleven days, and it’s raining in here. Red, blue and amber, all running down the hill in the wet.'),
  w({ flag: 'expelled' }, 'You sleep on the bench by the stove now. It makes no difference to them. They’re exactly where they were.'),
  w(W.STEPPE, 'You couldn’t say when you fell asleep. It’s the same grass, and the same dark, and the same wind. Three of the stars come down and stand on the ground.'),
  w(W.YEAR(2005), 'You don’t run to them anymore. You like the walk. You look at all of it on the way, the hill and the gate and the water.'),
  w({ all: [W.YEAR(2005), W.NOT_COLD] }, 'They’re all three looking at you when you get there. They’ve been doing that, lately.'),
];

// She doesn't go to anybody.
const STAY = [
  'You sit down where you are, and you pull up some grass. The lights stay on for you all night. You can feel them looking.',
  'You turn your back on them, and you look at the dark. There’s a lot of it.',
  'You lie down and you shut your eyes. You’re already asleep, so there’s nowhere further to go. You listen to your own breathing until it’s five.',
  'You’d like to be on your own tonight. You feel terrible about it.',
  'You tell them that you’ve got a headache. One of them asks another one what a headache is.',
  'You walk the other way for a while, to see what’s there. It’s more grass. After an hour you’re back where you started, and you haven’t turned around.',
  'You practice your long division with some pebbles. You get it right, and there’s no one to show.',
  'You stand there and you can’t decide. You look from one to the next until your neck hurts, and then the birds start.',
  'You sing something, not a hymn, only that song from the radio about the convenience store. It’s nice. You know that you’ll have to apologize for it.',
  'You sleep. You really sleep, like other people do, with nothing in it. You wake up and you’re not sure where you’ve been.',
  w(W.cruelToday, 'You don’t want any of them to tell you that you did well. You put your coat over your head until it’s morning.'),
  w(W.HERESY(50), 'You stay put. After a while one of the lights goes out, and then the next one, and you’re sitting there with your hand in front of your face, and you can’t see your hand.'),
  w(W.IN_LOVE, 'You wake yourself up. It’s the middle of the night, and she’s breathing, and you lie there and listen to that.'),
  w({ flag: 'prophecyRefused' }, 'You go and stand on the burned patch. You stay there all night, in case she comes back for something.'),
];

export const DREAM = {
  open: OPEN,
  stay: STAY,
  turned: { darley: darley.TURNED, godolphin: godolphin.TURNED, byerley: byerley.TURNED },
  ignored: { darley: darley.IGNORED, godolphin: godolphin.IGNORED, byerley: byerley.IGNORED },
  small: { darley: darley.SMALL, godolphin: godolphin.SMALL, byerley: byerley.SMALL },
};

export default {
  events: [...darley.EVENTS, ...godolphin.EVENTS, ...byerley.EVENTS, ...SPECIAL],
  hooks: { turnStart: W.snapshot },
};
