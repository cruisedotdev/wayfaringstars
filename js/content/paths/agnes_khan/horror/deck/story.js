// Ghost stories (Agnes Khan's horror; docs/khan/HORROR18.md). Darley's.
//
// Four girls are in their beds in the dark, and Khan's got the fifth one. They take turns, and when a candle's gone out there isn't anybody in that bed any more, and the others don't
// know who she means. They never say what they're called, and Khan never asks until it's too late. All that there is of them is what they say, and a lump in a blanket.
//   flash    fast, loud, runs the whole thing, and she's got a flashlight on under her covers. She's afraid of the dark
//   swear    blunt, swears, thinks that all of it's stupid. She's afraid, and she won't say so
//   polite   from an old family. She's afraid of being the last one
//   cough    shy, and she coughs. She's afraid that somebody's looking at her
// Everybody's got two stories. low is something that could be true, and high isn't, and two of them tell a low one and then the other two tell a high one. The last thing that a story
// says about the room is true, and a good while after her candle's out it's stopped being true (ui/khan/deck/story.js, story_room.js). While she's telling it nothing else happens.
//
//   a story: { girl, t: [a line, or [[who, line], …] for when the others say something, which is only there if all of them still are], or { q, a: [[button, what Khan says, what she gets back]], no } for something that she asks Khan, and it's only used in the first and the third story of a run, so the rest has to work without it. no: Khan didn't say anything }
//   mine: the things in Khan's own story. b: the button. t: what she says. see: what happens, for the version in words
//   mine.door: she's finished, and they won't let her be. The door behind her opens, and she has to say who it is. re: what she gets back. saw: the same, if she's turned around and had a look
// {n} is what they call her.
import { night, home } from '../act1.js';
import { seedOf, dice, hor, had, honest } from '../../horror_mech.js';

export const TALES = {
  // ── the ones that could be true ──
  coat: { girl: 'swear', low: true, t: () => [
    'Shut up, I’m going. At my old school there’s a coat on the last hook by the door, and everybody thinks that it’s somebody else’s.',
    'So one night it’s snowing, and this girl’s forgotten hers, so she takes it. And it’s warm. Like somebody only just took it off.',
    'She’s walking home, and she sticks her hand in the pocket. And there’s already a hand in there.',
    [['cough', 'Did she scream?'], ['swear', 'I’d have pissed myself.']],
    'It didn’t grab her. It just held on, like your mom does when you’re crossing the street.',
    'In the morning the coat’s back on its hook. And the girl’s got one glove on, and she won’t take it off.',
    'We’ve got hooks in here, too. I had a look when I came in, and there’s nothing on them. So we’re good.',
    { q: 'You didn’t bring a coat, did you, {n}?', a: [['NO', 'No.', 'Good.'], ['YES', 'Yeah.', 'Bullshit. You’re in your pajamas.']], no: 'Hello? Whatever. I’d have seen it.' }] },
  piano: { girl: 'flash', low: true, t: () => [
    'Okay okay okay, so you know the piano over there? There was a girl who practiced on it every single night, and she always got the same note wrong!',
    'And when she got it wrong she’d stop, and she’d go right back to the beginning. And then she died!',
    [['polite', 'What did she die of?'], ['flash', 'I don’t know! A truck!']],
    'And my sister still heard it! It was the middle of the night, and there was no one in here!',
    'As long as she gets it wrong, she can’t get up. But if you ever hear her get it right, you have to be out of the room before the last note!',
    'They lock the lid at nine, though. I checked it when we came in!',
    { q: 'Can you play, {n}?', a: [['YES', 'A bit.', 'Well, don’t!'], ['NO', 'No.', 'Good! Keep it that way!']], no: 'She’s thinking about it! Don’t!' }] },
  slippers: { girl: 'polite', low: true, t: () => [
    'I’ll go next, if that’s all right. When my grandmother was small there were ten children playing in our front room. Somebody’s mother counted them, and there were eleven.',
    'They knew all of the faces. There wasn’t one that they hadn’t seen before. But only ten of them had come.',
    [['flash', 'So which one was it?!']],
    'They asked each of them, is it you? And each of them said no, and they were all telling the truth.',
    'It’s good luck, as long as it stays. But that night it went home with one of the ten.',
    'So my grandmother taught me to count the shoes. I did it tonight. There are five of us, and there are five pairs of slippers by the door.',
    { q: 'Did you come in by yourself, {n}?', a: [['YES', 'Yeah.', 'Are you sure? You held the door for somebody.'], ['NO', 'No. I brought an army.', 'I only counted one of you.']], no: 'You needn’t tell us, of course.' }] },
  blankets: { girl: 'cough', low: true, t: () => [
    'Can I… can I do mine? It isn’t really a story. It’s about a blanket.',
    'My grandma had an inn, and she bought some old blankets. And the first man who slept there came downstairs at night, and he said that there were children in his room.',
    'One of them said, are you cold? And the other one said, no. Are you cold?',
    [['flash', 'Were they under the bed?!'], ['cough', 'No.']],
    'There weren’t any children. It was… it was coming out of the blanket.',
    'It belonged to two brothers. They couldn’t pay, so the landlord took it, and he put them out in the snow.',
    'And it was always warm in two places. So I feel them first now. The ones in here are okay. They’re all freezing.',
    { q: 'Are you cold, {n}?', a: [['YES', 'Kind of.', 'You can have mine in a minute.'], ['NO', 'No.', 'That’s what they said.']], no: 'Sorry. I can hear your teeth, that’s all.' }] },
  // ── the ones that can't ──
  corners: { girl: 'swear', t: () => [
    'Okay, this one’s real. My cousin went skiing with three friends, and they got stuck in a hut in the snow. If you fall asleep you freeze.',
    'So they each stood in a corner, in the dark. The first one walks along the wall to the next one and taps her on the shoulder. Then that one goes, and so on.',
    [['flash', 'Oh, that’s smart!']], [['polite', 'That’s very sensible.']], [['cough', 'Did it work?']],
    'They did it all night, and they all came home. And she’s telling us this at dinner, and my uncle goes, hang on. That doesn’t work.',
    'The first girl’s left her corner. So the last one gets there, and there’s no one to tap.',
    { q: 'It’s math. How many do you need, {n}?', a: [['FOUR', 'Four.', 'That’s what she said.'], ['FIVE', 'Five.', 'Yeah. She couldn’t work it out.']], no: 'Don’t hurt yourself.' },
    'And my cousin goes, but I got tapped all night. And then she stopped eating.',
    'This room’s got four corners, too. But I can’t hear anybody walking.'] },
  window: { girl: 'flash', t: () => [
    'Okay okay okay, so this is why I closed the curtains. The windows in here are slow!',
    [['swear', 'What the fuck is a slow window?'], ['flash', 'I’m telling you!']], [['polite', 'I beg your pardon?'], ['flash', 'I’m telling you!']], [['cough', 'Slow how?'], ['flash', 'I’m telling you!']],
    'I was brushing my teeth in front of one, and I stopped, and the one in the window didn’t!',
    'It’s only a second or two, right? But it’s worse at night. I came in once and it was totally dark, and in the window all of the lights were still on!',
    'And then last week I looked, and there were five beds in there. Last week! We only brought them in tonight!',
    'So I looked for mine. And it didn’t have any sheets on it.',
    'So I closed them! And we’re leaving them closed! Okay?',
    { q: 'You didn’t look, did you?', a: [['YES', 'I looked.', 'What was I doing?!'], ['NO', 'No.', 'Good! Don’t!']], no: 'Oh my gosh, you looked!' }] },
  doll: { girl: 'polite', t: () => [
    'I’ll go next, if that’s all right. My great-uncle bought his little sister a doll, and she slept with it every night. She was two. She died that winter.',
    'They put it back in its box, on the shelf next to her picture. It had short hair, down to the chin. By the spring it was down to the shoulders.',
    [['swear', 'Bullshit.'], ['polite', 'You’re very welcome to come and see her.']], [['flash', 'Is it real hair?!'], ['polite', 'It is now.']], [['cough', 'Why didn’t they throw it out?'], ['polite', 'It was all that they had left of her.']],
    'So we cut it, every New Year’s Eve. I’ve done it myself. It’s very soft.',
    'Three years ago I had exams, and we forgot. When we opened the door it had come out from under the lid, and it had gone all the way across the floor.',
    'It was going toward my room. She only wants to sleep next to somebody.',
    'I had a look at the shelf before you came. There are only books on it. I always check.',
    { q: 'You haven’t got any scissors, have you, {n}?', a: [['YES', 'In my desk.', 'Perhaps you should have brought them.'], ['NO', 'No.', 'No. I haven’t, either.']], no: 'Never mind. I’m sure that we won’t need them.' }] },
  ring: { girl: 'cough', t: () => [
    'There’s a… there was a game that we used to play. You sit in the middle with your eyes shut, and the others go around you, and when they stop you have to say who’s behind you.',
    [['flash', 'I love that one!']], [['swear', 'Yeah. Everybody’s played that.']], [['polite', 'We weren’t allowed to play that one.']],
    'I always got it right. The one behind me always whispered her name, so I just said it.',
    'And one day I said it, and they all got really quiet. There wasn’t anybody in our class who was called that.',
    'I kept my eyes shut, and I heard them run home. And then the floor creaked.',
    'So I never turned around. That was six years ago. When I stop walking there’s always one more step.',
    { q: 'Is there anybody behind me, {n}?', a: [['YES', 'Yeah.', 'No, there isn’t. Thanks, though.'], ['NO', 'No.', 'No. I didn’t think so.']], no: 'It’s okay. I know that there isn’t.' },
    'I haven’t heard her since you sat down. So… so maybe don’t turn around.'] },
};
const GIRLS = ['flash', 'swear', 'polite', 'cough'];
// Who tells what: two of them with a low one, and then the other two with a high one.
export function told(r) { const l = GIRLS.map((g) => [r(), g]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); return l.map((g, i) => Object.keys(TALES).find((id) => TALES[id].girl === g && !!TALES[id].low === i < 2)); }

// ───────────────────────── the rest of what they say ─────────────────────────
// Everything's by who says it, and it's only used if she's still there.
const says = (away) => ({
  name: { flash: 'The one with the flashlight', swear: 'The one who swears', polite: 'The polite one', cough: 'The one who keeps coughing', none: 'Somebody', khan: 'Khan' },
  // She opens the door.
  hall: 'Somebody’s laughing behind the door.',
  come: [['swear', 'Shit. Lights out, lights out!'], ['polite', away ? 'It’s all right. It’s only the one from the kitchen.' : 'It’s all right. It’s only the one from 214.']],
  slow: ['cough', 'Why’s she just standing there?'],
  yell: ['TELL THEM TO SHUT UP', 'Some people have to get up at five! Shut the hell up!'],
  back: ['swear', 'You’re the one who’s yelling.'],
  stay: ['flash', 'Do you want to do one? We need five! We’ve got a bed for you and everything!'],
  ask: { a: [['ONE STORY', 'Fine. One. And then you all shut up.', []], ['I’M GOING TO BED', 'No. I’m going to bed.', [['swear', 'She’s scared.'], ['khan', 'I’m not scared!']]]], no: [['swear', 'She’s scared.'], ['khan', 'I’m not scared!']] },
  rules: [['polite', 'We each tell one, and when you’ve finished your candle goes out. You’re last.'], ['flash', 'And you have to finish it! You can’t stop in the middle! That’s when it comes in!'], ['cough', 'That one’s yours. We kept it for you.']],
  // Before the second, the third and the fourth.
  next: [
    { flash: 'Okay, who’s next?!', swear: 'Who’s next? Somebody say something, it’s too damn quiet.', polite: 'Whose turn is it?', cough: 'It’s colder than it was.' },
    { flash: 'There’s so much room in here!', swear: 'Why the hell did we bring this many beds?', polite: 'I wonder why we brought so many beds.', cough: 'Why are there so many beds?' },
    { flash: 'It’s so much better with two! I’m glad that you came!', swear: 'I’m glad that you came. I’d have felt pretty fucking stupid doing this by myself.', polite: 'It was kind of you to come and keep me company. I’d have been here all by myself.', cough: 'Thanks for coming. I thought that I’d have to do this by myself.' },
  ],
  // The third one goes to sleep, and the last one doesn't want to be.
  night: { flash: 'Okay, I’m going to sleep! Wake me up for hers!', swear: 'I’m done. Wake me up if anybody dies.', polite: 'I’ll say good night, then. Thank you for having me.', cough: 'I’m really tired. Good night.' },
  called: { flash: 'My flashlight’s dead. You know you never asked us what we’re called?', swear: 'I’m not scared or anything. You never even asked us what we’re called, you know.', polite: 'I don’t like being the last one. You haven’t asked what any of us are called.', cough: 'You can look at me now, if you want. You never asked us what we’re called.' },
  name2: { a: [['WHAT’S YOUR NAME?', 'So what’s your name?', 'It’s'], ['I ONLY WANTED TO SLEEP', 'I only wanted to sleep!', 'Okay. Good night, {n}.']], no: 'Good night, {n}.' },
  // The fourth one's done, so it's Khan's turn. again: it's been a while, and it comes out of the empty bed.
  turn: { flash: 'Okay, that’s mine! It’s your turn now! You have to tell one!', swear: 'So that’s mine. It’s your turn now, and you’re not getting out of it.', polite: 'That’s mine finished. It’s your turn now, {n}. You will tell one, won’t you?', cough: 'That’s… that’s all of mine. So it’s your turn now, okay?' },
  again: { flash: 'Hey! It’s your turn!', swear: 'Come on. It’s your turn.', polite: 'It’s your turn, {n}. We’re waiting.', cough: 'It’s… it’s your turn, {n}.' },
  darley: 'It’s your turn, little lamb! Give it a good ending!',
  // What they notice, and only in between two stories.
  up: { flash: 'Where are you going?!', swear: 'Where the hell are you going?', polite: 'Do sit down again.', cough: 'Don’t… don’t walk around, okay?' },
  door: { flash: 'Don’t open it! The candles!', swear: 'You can’t leave now. It’s bad luck or some shit.', polite: 'I’d rather that you didn’t go.', cough: 'Please don’t go.' },
  curtain: { flash: 'Leave those closed!', swear: 'It’s just dark out there. Leave it.', polite: 'We agreed to keep those closed.', cough: 'Don’t open them, okay?' },
  bed: { flash: 'Hey! No looking! That’s against the rules!', swear: 'Touch my blanket and I’ll kick your teeth in.', polite: 'Good evening. Could you stand a little farther back?', cough: 'Please don’t look at me.' },
  // She asks about somebody who isn't there any more.
  where: { flash: 'Hey, where’d the one with the flashlight go?', swear: 'Hey, where’d the one who swears go?', polite: 'Hey, where’d the polite one go?', cough: 'Hey, where’d the one with the cough go?' },
  who: { flash: ['Who? There wasn’t anybody in that one! It’s a spare!', 'Stop it! It isn’t funny!'], swear: ['Who? That bed’s been like that all night. Did you hit your head?', 'Okay, it was funny the first time.'], polite: ['I’m sorry, who do you mean? We only brought that one in case somebody else came.', 'You mustn’t tease us.'], cough: ['Who? You’re… you’re kidding, right?', 'Stop it. Please.'] },
  cold: ['It’s freezing. She was just in it.', 'This one’s cold, too.', 'It’s cold all the way down.', 'This one’s cold, too.'],
  // What there is to look at. [the button, what she finds, or what Khan says about it]
  look: {
    coat: ['PUT YOUR HAND IN THE POCKET', 'There’s one glove in the pocket, and it’s warm.'], piano: ['SHUT THE LID', null, 'Nope.'], slippers: ['COUNT THE SLIPPERS'], blankets: ['FEEL THE BLANKET', 'It’s warm in two places, right next to each other.'], corners: ['LOOK AT THE FLOOR', 'They’re footprints, and they’re wet. Whoever it was had bare feet.'],
    window: ['LOOK IN THE WINDOW', 'All five of the candles are lit in there.'], doll: ['LOOK AT THE BOX'], ring: ['WALK AROUND', 'You stop, and there’s one more step behind you.'],
  },
  hair: ['There’s a box on the shelf, and there’s hair coming out from under the lid.', 'The hair’s down to the edge of the shelf now.', 'The hair’s hanging halfway down to the floor.', 'The hair’s on the floor.'], count: ['One. Two. Three. Four.', 'One. Two. Three.', 'One. Two.', 'One.'], tiny: ['Five. The last ones are tiny.', 'Four. The last ones are tiny.', 'Three. The last ones are tiny.', 'Two. The last ones are tiny.'],
  string: ['PULL THE STRING', 'It’s that stupid balloon.'], eat: ['TAKE A MANDARIN', 'You eat a mandarin. It’s just a mandarin.'],
  brothers: ['Are you cold?', 'No. Are you cold?'], then: 'And then?', bye: { flash: 'Good night, {n}!', swear: 'Night. Quit hogging the blanket.', polite: 'Good night. It was a lovely story.', cough: 'Good night. Thanks for staying.' },
  // What's happened by the time that a candle's out, and what each story leaves in the room. In 3D most of it can be seen, so hears is only what she'd hear.
  ends: ['All of the candles burn down to almost nothing, and then they come back up. Hers doesn’t, and there aren’t any sheets on her bed.', 'You look away for a second. When you look back her candle’s out, and there’s nothing on her bed but the mattress.', 'Her blanket gets flatter and flatter, and then there’s nothing under it. Her candle goes out.', 'Her candle goes out. There’s nothing on her bed but the mattress.'],
  seen: { coat: 'A coat hanger knocks against the wall. There’s a coat on the last hook by the door.', piano: 'The lid of the piano opens. One of the keys goes down, and then the next one. It gets to one note, and it stops.', slippers: 'Somebody small shuffles her feet by the door.', blankets: 'There’s a folded blanket on the end of your bed.', corners: 'Somebody’s walking along the wall with bare feet. It stops in the corner.', window: 'The curtains are open.', doll: 'There’s something on the shelf that wasn’t there before.', ring: 'A floorboard creaks right behind you.' },
  hears: { coat: 'A coat hanger knocks against the wall.', piano: 'The lid of the piano opens.', slippers: 'Somebody small shuffles her feet by the door.', blankets: 'Something’s put down on the end of your bed.', corners: 'Somebody’s walking along the wall with bare feet.', window: 'The curtains slide open.', doll: 'Something’s put down on the shelf.', ring: 'A floorboard creaks right behind you.' },
  hint: 'next line',
});

// ───────────────────────── hers ─────────────────────────
// Things that this girl's done. Every one of them has to be true in the save that's being played.
const BIG = ['G1', 'G2', 'G3', 'g1', 'g2', 'g3'];
const GAVE = {
  letters: 'Her grandmother used to write to her, and she gave all of the letters away.', photo: 'She had a photograph over her bed of her and her cousin, and she gave it away.', rosary: 'She took her rosary off, and she gave it away.',
  drum: 'Her grandmother made her a drum, and she gave it away.', labels: 'She had a label maker, and she really liked it, and she gave it away.', medal0: 'She gave one of her medals away.', medal1: 'She gave one of her medals away.',
};
export function facts(game) {
  const Hr = hor(game); const s = game.state; const won = s.career.races.filter((r) => r.place === 1); const best = won.filter((r) => BIG.includes(r.grade)).at(-1); const on = (id) => had(game, id); const given = Hr.given || []; const M = Hr.milk || { n: 0, of: 0 };
  const ran = [best ? `She was fast. She won the ${best.name} in ${best.year}.` : won.length ? `She was fast. She won a race${won.at(-1).course ? ` in ${won.at(-1).course}` : ''} in ${won.at(-1).year}.` : s.career.races.length ? 'She ran in a lot of races, and she lost them.' : null].filter(Boolean);
  const friend = given.find((id) => !GAVE[id]); const thing = given.find((id) => GAVE[id]);
  const did = [
    friend ? `There was a girl called ${game.name(friend)} who liked her, and she gave her away.` : null, thing ? GAVE[thing] : null,
    M.n ? 'She put milk out at night, and in the morning somebody had drunk it.' : M.of ? 'She was supposed to put milk out at night, and she didn’t do it.' : null,
    on('form') ? (honest(game) ? 'A lady asked her how she was, and she told her the truth.' : 'A lady asked her how she was, and she lied to her.') : null,
    Hr.broke > 1 ? 'She’d been told what the rules were, and she broke some of them.' : Hr.broke ? 'She’d been told what the rules were, and she broke one of them.' : null, on('n8') && Hr.letter ? 'She wrote a letter to her mother, and she put all of it in there.' : null,
  ].filter(Boolean);
  const saw = [
    on('n1') ? 'Somebody had left a tape for her at the end of the corridor, and she watched it.' : null, on('n5') ? 'She woke up one morning, and the school was empty.' : null, on('n6') ? 'She went to a race, and there weren’t any other girls at the start.' : null, on('n11') ? 'She went to look for the caretaker, and she only had one boot on.' : null, on('chairs') ? 'She won at musical chairs.' : null,
    on('bend') ? 'She ran around one corner for fifty-one minutes.' : null, on('milk') ? 'She went out to get milk at three in the morning, and she couldn’t find the way home.' : null, on('late') ? 'She was going to be in a race, and she couldn’t find the way out to the track.' : null, on('big') ? 'She came to a door that was too big for her, and she had to ask it to open.' : null, on('lullaby') ? 'Somebody hummed to her through the wall.' : null,
  ].filter(Boolean);
  return { ran, did, saw };
}
// She says it, and it happens.
const THINGS = {
  coat: { b: 'THE COAT CAME DOWN', t: 'And then the coat came down off its hook, and it came over to her bed. It was cold, too.', see: 'There’s nothing on the hook. The coat’s lying on your bed, right next to you.' },
  piano: { b: 'THE PIANO STARTED AGAIN', t: 'And then the girl at the piano started again. And this time she got it right.', see: 'It goes past that note, and it goes on to the end. Then the bench creaks.' },
  slippers: { b: 'THE EXTRA ONE CAME OVER', t: 'And then the extra one put her slippers on and came over. She wanted to hear it, too.', see: 'The little slippers aren’t by the door any more. They’re next to your bed, and their toes are pointing at you.' },
  blankets: { b: 'THE BLANKET ASKED HER', t: 'And then the blanket asked her if she was cold. She said no.', see: '“No. Are you cold?” It was on the end of your bed, and now it’s right next to you.' },
  corners: { b: 'THE STEPS GOT TO HER', t: 'And then whoever was walking around the room got to her corner.', see: 'The steps come along the wall, and they stop right behind you.' },
  window: { b: 'SHE LOOKED IN THE WINDOW', t: 'And then she looked in the window, and all of the candles were lit but hers.', see: 'Four of the candles are lit in there. The fifth bed’s only got a mattress on it, and it’s yours.' },
  doll: { b: 'THE HAIR GOT TO HER BED', t: 'And then the hair got to her bed. It only wanted to sleep next to somebody.', see: 'It’s come all the way across the floor and up the side of your bed, and it’s lying on the blanket next to your hand.' },
  ring: { b: 'SOMEBODY WHISPERED A NAME', t: 'And then the one behind her whispered her name, so that she could guess.', see: '“Agnes Khan.” It’s right by your ear, and she says it as if it’s hers.', say: 'Agnes Khan.' },
};
// Who's at the door. Two of them are always there, and the other two only if they're true.
function door(game) {
  const friend = (hor(game).given || []).find((id) => !GAVE[id]); const name = friend && game.name(friend);
  return {
    done: 'What do you mean, and then? That’s the end! I’m done!',
    no: [['swear', 'No, it isn’t.'], ['flash', 'You can’t stop in the middle! I told you!'], ['polite', 'You’ve left out the part with the door.']],
    opens: 'The door behind you opens.', ask: ['cough', 'Somebody opened it. Who… who was it, {n}?'], head: 'WHO WAS IT', nag: [['swear', 'Come on. Who was it?'], ['flash', 'You have to say it!']], shuts: 'The door shuts again.',
    a: [
      name ? { b: name.toUpperCase(), t: `It was ${name}. She wanted to know why she’d given her away.`, re: [['swear', 'So why did you?'], ['khan', 'I don’t know!'], ['flash', 'She says you do!']] } : null,
      had(game, 'n4') ? { b: 'THE GIRL WHO HAD HER ROOM', t: 'It was the girl who had the room before her. She wanted it back.', re: [['swear', 'She doesn’t want it back. She says you can fucking keep it.'], ['cough', 'She says that… that she opened the door, too.']] } : null,
      { b: 'HER MOM', t: 'It was… It was her mom. She wanted her to come to church.', re: [['polite', 'And did she go?'], ['khan', 'No!'], ['cough', 'She’s still waiting, {n}.']] },
      { b: 'NOBODY', t: 'Nobody! There’s nobody there!', re: [['flash', 'So why won’t you turn around?!'], ['polite', 'Don’t be rude. She can hear you.']], saw: [['flash', 'So who were you looking at?!'], ['polite', 'Don’t be rude. She can hear you.']] },
    ].filter(Boolean),
    // in words
    end: 'THAT’S THE END', see: 'The handle goes down, slowly, and then the door behind you opens. There’s light on the wall in front of you.', back: ['TURN AROUND', 'The door’s wide open, and the light’s on in the corridor. There’s nobody there.'],
  };
}
export function mine(ctx, ids = told(dice(ctx.game, 'story who'))) {
  const { game } = ctx; const r = dice(game, 'story mine'); const F = facts(game); const some = (l) => (l.length ? l.splice(Math.floor(r() * l.length), 1)[0] : null);
  const one = some([...F.did, ...F.saw]) || some(F.ran); const pick = (l) => l.map((id) => ({ id, ...THINGS[id] }));
  return {
    start: ['There was this girl in Room 214. She was small and she was loud, and she couldn’t sleep.', ...(one ? [one] : []), 'One night she heard four girls telling ghost stories, so she went to tell them to shut up. They were kind of nice. And when it was her turn there wasn’t anybody left.'],
    who: 'Who said that?', picks: [pick(ids.slice(0, 2)), pick(ids.slice(2)), [
      { id: 'blow', b: 'SHE BLEW OUT HER CANDLE', t: 'And then she got sick of it, and she blew out her candle. The end.' }, { id: 'turn', b: 'SHE TURNED AROUND', t: 'And then she turned around.' }, { id: 'sleep', b: 'SHE LAY DOWN', t: 'And then she lay down, because she had to be up at five. And they all said good night.' }]],
    ask: 'AND THEN', door: door(game),
    see: { blow: ['Your candle goes out, and it’s completely dark.', '“And then?” It’s right by your ear.'], turn: ['There are four candles on the floor behind your bed, and they’re all lit.', '“And then?”'], sleep: ['The blanket comes up to your chin all by itself.'] },
  };
}

const AFTER = {
  blow: (away) => [away ? 'You’re sitting on the bench by the stove with a candle in your hand. It’s out, and it’s still smoking.' : 'You’re sitting on your own bed with a candle in your hand. It’s out, and it’s still smoking.', 'You’ve got wax all over your fingers, so you pick it off.', 'It’s ten to four. You listen for a while, and you can’t hear anybody talking.'],
  turn: (away) => ['You wake up because you’re cold. It’s light out.', away ? 'You’re lying on the bench by the stove, where you always sleep.' : 'You’re in your room, and you’re in your own bed.', away ? 'There are four mandarin peels on the table, and one mandarin.' : 'There are four mandarin peels on your desk, and one mandarin.', 'player: They ate everything!'],
  sleep: (away) => [away ? 'You wake up on the bench by the stove, and your blanket’s been tucked in so tight that you can’t get your arms out.' : 'You wake up in your bed, and your blanket’s been tucked in so tight that you can’t get your arms out.', 'It takes you a while to get loose. You’re sweating by the end of it.', 'You used to get tucked in like that when you were five.', 'You smell your sleeve. It’s shampoo, and it isn’t yours.'],
};

export default {
  id: 'khan.hor.story', title: 'TONIGHT', sub: 'One in the morning', card: true,
  finds: { balloon: 'The balloon from the treasure hunt, up against the ceiling.', bed: 'A bed that somebody had only just been in. It was freezing.', glove: 'One glove in the pocket of a coat. It was warm.' },
  beats: (ctx) => {
    const away = home(ctx).room === 'kitchen'; const ids = told(dice(ctx.game, 'story who'));
    return [
      ...night(ctx, 'It’s your turn'),
      away ? 'There are girls talking in the card room, at the back of the church. You can hear them from the kitchen.' : 'There are girls talking in the common room. You can hear them through the floor.',
      'It’s one in the morning, and you have to be up at five to pray.',
      away ? 'There shouldn’t be any girls here. It’s only you and the priestess, and she goes to bed at nine.' : 'One of them’s telling the others something, and they keep shrieking and shushing each other.',
      'You lie there for a while and hope that they’ll get tired. Then you go and tell them to shut up.',
      { widget: 'story', spec: { seed: seedOf(ctx.game, 'story'), away, nick: away ? 'Kitchen' : '214', plan: ids.map((id) => ({ id, girl: TALES[id].girl, t: TALES[id].t(away) })), says: says(away), mine: mine(ctx, ids), bot: (q) => ({ end: ['blow', 'turn', 'sleep'][Math.floor(q() * 3)] }) }, done: (c, res) => (AFTER[res?.end] || AFTER.blow)(away) },
    ];
  },
};
