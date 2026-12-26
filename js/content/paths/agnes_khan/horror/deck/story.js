// Ghost stories (Agnes Khan's horror; docs/khan/HORROR17.md). Darley's.
//
// Five girls take turns, and Khan's the fifth. TALES has what the other four say. There are five of them to pick from, and none of them sounds like the others:
//   blunt    swears, and she's annoyed about all of it          prim     from an old house with a maid, and she's got manners
//   quick    the youngest, and she doesn't stop for breath      shy      she isn't sure that hers is a story
//   coast    a fisherman's daughter. Nothing surprises her. Hers is the one that's in the window too (ui/khan/deck/story.js), so she's there every time
// says: what Khan whispers afterwards. The fifth one's Khan's own (mine), about things that have really happened in this save, and the player finishes it.
import { night, home } from '../act1.js';
import { seedOf, dice, hor, had, honest } from '../../horror_mech.js';

export const TALES = {
  chimneys: { who: 'coast', says: 'I’m never eating a clam again.', t: [
    'We’ve got a power station at home. It’s across the bay from the school, and it’s got three chimneys.',
    'Some mornings there are four. You’d look out of the bus, and if there were four, the boats stayed in. My dad fishes, so he’d be home, and we’d get pancakes.',
    'I thought it was a chimney that they put up when it was cold.',
    'When I was nine we had fog for a week, and I walked out on the mud to dig for clams, and I got turned around. I walked right into the fourth one.',
    'It’s about as wide as this room. It’s got scales on it, and it comes straight up out of the mud. I put my hand on it, and it was warm.',
    'There were a lot of little fish lying around. I think they were the ones that it didn’t want.',
    'So I turned around, and I went back in my own footprints, and I didn’t run. My dad asked me if I’d got any clams.',
    'It only stands on the one. He says that if we ever see five, we shouldn’t bother with the bus.',
  ] },
  soup: { who: 'blunt', says: 'What kind of soup?', t: [
    'You know the vending machine behind the gym, the one that eats your money? I kicked it, and it gave me a can with no label on it.',
    'It was hot, and I was fucking freezing, so I drank it. It was soup. It was really good soup, like somebody’s mom made it.',
    'So I go back the next night and I kick it again, and I get another can. Same soup. But it’s open, and somebody’s had some.',
    'I made my roommate come and look. She puts her ear on the thing, and she goes, there’s a lady in there calling you. She said it sounded like when dinner’s ready.',
    'And I’m like, what the fuck, and I’ve got my whole arm up the flap, because I want my can.',
    'And something wiped my hand. With a napkin! It did in between my fingers and everything.',
    'I don’t use that machine now. I’m hungry all the damn time, though.',
  ] },
  baton: { who: 'blunt', says: 'Which bone was it?', t: [
    'We had a relay at my old school, four girls and one baton. I ran last, because I’m fast and the rest of them sucked.',
    'So the third girl’s coming up behind me, and I put my hand back, and I get it, and I go. And I’m thinking, damn, that was a good handover. She drops it every time.',
    'I won by a mile. And I turn around, and they’re all standing back there with the third girl. She fell over in the bend. She’s sitting on the ground, and she’s still got the baton.',
    'So I look at what I’ve got.',
    'It was about the right size. It was a bit thicker at the ends. It must’ve been in the ground for a long time, because there was dirt all the way up my arm.',
    'They gave us the medal, because it doesn’t say anything in the rules.',
    'I went back that night to get rid of it. I ran up the track, and I held it out behind me, and I’d gone maybe fifty meters when somebody took it.',
  ] },
  toilet: { who: 'blunt', says: 'I need to pee now.', t: [
    'My uncle’s dead, and he had one of those toilets that talk to you. We all slept at his house the week that he died.',
    'So it’s three in the morning, and I need to pee. I sit down, and it goes, welcome back.',
    'I’d never been there in my life. So I said, fuck you too.',
    'And I’m peeing, and it goes, you’ve lost weight. And then it goes, you are not Shigeru.',
    'I’ve never pissed so fast. I’m trying to get my shorts up, and it says, really quietly, is he still in the bath?',
    'He was. My mom thought that my aunt had called somebody, and my aunt thought that my mom had. We’d been there for two days, and we kept saying that the house smelled.',
  ] },
  place: { who: 'prim', says: 'You could’ve told them.', t: [
    'I’ll go next, if that’s all right with everyone. My family lays an extra place at dinner. It’s an old house, and we have a lot of customs, so I never asked about it.',
    'The maid would bring it soup, and then she’d take the soup away again. I was told that it was for my great-aunt, who traveled.',
    'When I was eight I had a fever, and I ate late, by myself. I sat in my great-aunt’s chair, because it was the one next to the fire.',
    'I’d already picked up the spoon when I saw that the maid was serving my own place as well.',
    'She asked my chair if it was feeling better. She cut its meat up for it.',
    'I’ve told my mother who I am, of course. She’s very polite about it. She asks me how long I’ll be staying.',
    'They come to all of my races. I can see them clapping from the track, and they’re always looking at somebody a little to the left of me.',
  ] },
  clocks: { who: 'prim', says: 'Does it hurt? When he winds him?', t: [
    'My grandfather collected clocks, and there was a man who came on Mondays to wind them, a Mr. Okabe. He wore gloves. He was always very correct.',
    'When grandfather died we stopped the clocks, because that’s what one does. But the next Monday Mr. Okabe came, and we heard him going from room to room upstairs with his key.',
    'My mother went up to tell him that he wouldn’t be needed any more.',
    'He was winding grandfather.',
    'He had the key in here, just under the ribs. He told my mother that it was a very good movement, and that they don’t make them now, and that it would be a shame to let it go.',
    'So we had grandfather until I was eleven. He was always a little slow by the weekend, but he came down to breakfast.',
    'Then there was a Monday when it snowed, and the trains weren’t running.',
  ] },
  carp: { who: 'prim', says: 'She should ask the fish.', t: [
    'There’s a pond in our garden with one carp in it, and he’s older than the house. When somebody in the family wants to get married, they’re taken down to the pond to meet him.',
    'If he comes up, it’s a good match. If he doesn’t, there’s no wedding. I realize how that sounds.',
    'My sister was engaged to a man from a bank. The carp came up at once, and he looked at him for a very long time. We were all delighted.',
    'Her husband was ill after the wedding. He drank a great deal of water, and he wanted the windows open, and this was in February.',
    'Then he was better, and he’s been charming ever since. He’s good with the children. He can’t be in a room with the cat.',
    'The carp won’t eat. He comes up when my sister goes past, and he opens and shuts his mouth at her. We’re having him looked at.',
  ] },
  tooth: { who: 'quick', says: 'A girl knocked one of mine out once. I hope that she hasn’t kept it.', t: [
    'Okay okay okay, so my little brother lost a tooth, and you’re supposed to throw it on the roof, right? So he threw it on the roof! And in the morning it was back under his pillow!',
    'So he threw it up there again, and it came back AGAIN, and he’s crying, so my dad gets the ladder, and he puts it up there himself, with tape.',
    'And in the morning there’s two! And one of them isn’t even his! It’s way too big, and it’s got a filling in it!',
    'And then there’s like five, and then there’s so many that my mom’s keeping them in an egg cup, and she lines us all up and makes us open our mouths.',
    'And we’ve all got ours! And my dad’s got his! And then my mom goes, where’s Grandpa?',
    'And he was asleep in his chair, and he was fine! He’s still fine! We have to cut everything up really small for him, that’s all!',
  ] },
  karaoke: { who: 'quick', says: 'I’d have clapped.', t: [
    'So my cousin works at a karaoke place, and it gives you a score, right? And she’s cleaning, and it’s like four in the morning, and room nine starts playing!',
    'And there’s no one in there! And it’s an old person song! And then the machine goes, ninety-eight! Ninety-eight! I’ve never had more than seventy!',
    'So she puts her head in, and she claps. Because it’s rude if you don’t! And then the next song comes on.',
    'So now she has to do it every night. She goes in at four, and she takes a tambourine. She says that they do requests!',
    'And then she had her wisdom teeth out, and they got a new guy in for the week, and he didn’t clap. He goes, this is shit, and he turned it off at the wall.',
    'And when she came back there was a new one on the list for room nine! And it’s just a man going aaaaah for three minutes!',
    'It got a hundred.',
  ] },
  hamster: { who: 'quick', says: 'She should move. Tonight.', t: [
    'My hamster died, and we buried him in a cookie tin, and I was really really sad, so my mom said that I could write him a letter. And he wrote back!',
    'And I know, I know, it was my mom! It was her pen! He said that it’s nice down there, and he said I should eat my carrots!',
    'So we wrote to each other all the time, and I’d put it on the grave, and in the morning there’d be a new one. And then I got big and I kind of forgot about it.',
    'And then at New Year’s I told my mom, that was so nice of you, the thing with the hamster. And she goes, what thing with the hamster?',
    'She only did the first one! She thought that I’d stopped!',
    'So I got all of them out, and I read them again, and they’re so sweet! He asks about school! He asks how tall I am now! He asks me which window’s mine!',
    'And the last one just says, I’m nearly at the stairs.',
  ] },
  half: { who: 'shy', says: 'Don’t answer her. Just don’t answer her.', t: [
    'Can I… can I say one that just happened? It isn’t really a story.',
    'My sister talks in her sleep. You only get her half of it, like when somebody’s on the phone.',
    'I used to lie there and do the other half. She’d say, no, it’s red, so I’d say, what color’s the door? I did it really quietly, so that she wouldn’t wake up.',
    'And after a while she started waiting for me. She’d say something, and then she’d… she’d stop, and I’d say something back, and she’d go on.',
    'And one night she said, because she’s in the other bed. And I knew what I was supposed to ask her, and I didn’t want to. So I didn’t say anything.',
    'And she waited.',
    'And then she said, no, she’s awake.',
  ] },
  belt: { who: 'shy', says: 'Take the bus.', t: [
    'I don’t know if this counts. It’s about my mom’s car.',
    'It beeps if you haven’t got your seat belt on. It can tell that there’s somebody in the seat, because of the weight. It’s only the two of us, so… so there’s nobody in the back.',
    'After my dad’s funeral it started beeping for the seat behind her. She took it to the garage, and they said that there wasn’t anything wrong with it.',
    'So one day she stopped the car, and she got out, and she did the belt up. Around nothing. And it stopped, and we drove home like that. It was kind of nice.',
    'We’ve always done it since then. He liked to sit behind her.',
    'And last winter we did up his belt, and we got in, and it started beeping for the seat next to him.',
  ] },
  chart: { who: 'shy', says: 'I stopped when I was twelve, too. Fuck.', t: [
    'You know how they do your height on the door frame, with a pencil? We’ve got one of those. There’s me, and there’s my brother.',
    'And there’s one that hasn’t got a name. It’s my dad’s writing. He said that it was from the people who had the house before us.',
    'But it’s got dates on it, and they’re… they’re my birthdays. He must have done it right after he did mine.',
    'I stopped growing when I was twelve. You can see it, I’m on there about six times in the same place.',
    'The other one didn’t stop. The last time that I went home, he’d had to get the ladder out.',
  ] },
};
const WHO = ['blunt', 'prim', 'quick', 'shy'];
// Four of them, in the order that they're told. The one with the chimneys is second, third or fourth, so that whoever's told it has had a look out of the window already.
export function told(r) {
  const some = [...WHO].sort((a, b) => a.length - b.length); const three = []; while (three.length < 3) three.push(some.splice(Math.floor(r() * some.length), 1)[0]);
  const list = three.map((w) => { const l = Object.keys(TALES).filter((id) => TALES[id].who === w); return l[Math.floor(r() * l.length)]; }); list.splice(1 + Math.floor(r() * 3), 0, 'chimneys'); return list;
}

// ───────────────────────── hers ─────────────────────────
// Things that this girl's done. Every one of them has to be true in the save that's being played.
const BIG = ['G1', 'G2', 'G3', 'g1', 'g2', 'g3'];
const GAVE = {
  letters: 'Her grandmother used to write to her, and she gave all of the letters away.', photo: 'She had a photograph over her bed of her and her cousin, and she gave it away.', rosary: 'She took her rosary off, and she gave it away.',
  drum: 'Her grandmother made her a drum, and she gave it away.', labels: 'She had a label maker, and she really liked it, and she gave it away.', medal0: 'She gave one of her medals away.', medal1: 'She gave one of her medals away.',
};
export function facts(game) {
  const H = hor(game); const s = game.state; const won = s.career.races.filter((r) => r.place === 1); const best = won.filter((r) => BIG.includes(r.grade)).at(-1); const on = (id) => had(game, id); const given = H.given || []; const M = H.milk || { n: 0, of: 0 };
  const ran = [best ? `She was fast. She won the ${best.name} in ${best.year}.` : won.length ? `She was fast. She won a race${won.at(-1).course ? ` in ${won.at(-1).course}` : ''} in ${won.at(-1).year}.` : s.career.races.length ? 'She ran in a lot of races, and she lost them.' : null].filter(Boolean);
  const friend = given.find((id) => !GAVE[id]); const thing = given.find((id) => GAVE[id]);
  const did = [
    friend ? `There was a girl called ${game.name(friend)} who liked her, and she gave her away.` : null, thing ? GAVE[thing] : null,
    M.n ? 'She put milk out at night, and in the morning somebody had drunk it.' : M.of ? 'She was supposed to put milk out at night, and she didn’t do it.' : null,
    on('form') ? (honest(game) ? 'A lady asked her how she was, and she told her the truth.' : 'A lady asked her how she was, and she lied to her.') : null,
    H.broke > 1 ? 'She’d been told what the rules were, and she broke some of them.' : H.broke ? 'She’d been told what the rules were, and she broke one of them.' : null, on('n8') && H.letter ? 'She wrote a letter to her mother, and she put all of it in there.' : null,
  ].filter(Boolean);
  const saw = [
    on('n1') ? 'Somebody had left a tape for her at the end of the corridor, and she watched it.' : null, on('n5') ? 'She woke up one morning, and the school was empty.' : null, on('n6') ? 'She went to a race, and there weren’t any other girls at the start.' : null, on('n11') ? 'She went to look for the caretaker, and she only had one boot on.' : null, on('chairs') ? 'She won at musical chairs.' : null,
    on('bend') ? 'She ran around one corner for fifty-one minutes.' : null, on('milk') ? 'She went out to get milk at three in the morning, and she couldn’t find the way home.' : null, on('late') ? 'She was going to be in a race, and she couldn’t find the way out to the track.' : null, on('big') ? 'She came to a door that was too big for her, and she had to ask it to open.' : null, on('lullaby') ? 'Somebody hummed to her through the wall.' : null,
  ].filter(Boolean);
  return { ran, did, saw };
}
export function mine(ctx) {
  const { game } = ctx; const r = dice(game, 'story mine'); const F = facts(game); const some = (l) => (l.length ? l.splice(Math.floor(r() * l.length), 1)[0] : null); const away = home(ctx).room === 'kitchen';
  const three = [some(F.ran), some(F.did), some(F.saw)]; for (let i = 0; i < 3; i++) three[i] ||= some(F.saw) || some(F.did) || null;
  return {
    start: ['There was a girl in Room 214. She was small, and she was loud, and she couldn’t sleep.', ...three.filter(Boolean),
      away ? 'One night she heard people talking in the card room, so she got up to tell them to shut up. There were four girls in there telling ghost stories, and she listened to all of them.' : 'One night she heard people talking downstairs, so she went down to tell them to shut up. There were four girls in there telling ghost stories, and she listened to all of them.',
      'Then it was her turn. She didn’t know any, so she told them about herself. And while she was doing that…'],
    picks: [
      [{ id: 'door', b: 'THE DOOR OPENED', t: '…the door opened. She asked whoever it was to come in or stay out, because it was cold.' }, { id: 'rain', b: 'IT STARTED TO RAIN', t: '…it started to rain. She’d left her good shirt on the line.' }, { id: 'turn', b: 'SOMEBODY TURNED OVER', t: '…somebody turned over. She’d thought that those beds were empty.' }],
      [{ id: 'near', b: 'THEY’D MOVED CLOSER', t: 'She looked around at the other beds, and they’d moved closer. They wanted to hear how it ended.' }, { id: 'lit', b: 'THEIR CANDLES WERE LIT', t: 'She looked around at the other beds, and their candles were lit again. They wanted to hear how it ended.' }, { id: 'more', b: 'THERE WAS ONE MORE', t: 'She looked around at the other beds, and there was one more of them. It was a small one, and it was right next to hers.' }],
      [{ id: 'blow', b: 'SHE BLEW OUT HER CANDLE', t: 'She didn’t know how it ended. So she blew out her candle, and she said good night, and she went to bed.' }, { id: 'lie', b: 'SHE LAY DOWN', t: 'She didn’t know how it ended. She was so tired that she lay down where she was, and the others let her sleep.' }, { id: 'carry', b: 'SOMEBODY CARRIED HER', t: 'She didn’t get to the end of it. She fell asleep in the middle, and somebody picked her up and carried her to bed.' }],
    ],
    ask: ['AND THEN', 'SHE LOOKED AT THE OTHER BEDS', 'HOW DOES IT END?'],
  };
}

const AFTER = {
  blow: (away) => [away ? 'You’re sitting on the bench by the stove with a candle in your hand. It’s out, and it’s still smoking.' : 'You’re sitting on your bed with a candle in your hand. It’s out, and it’s still smoking.', 'You’ve got wax all over your fingers, so you pick it off.', 'It’s ten to four. You listen for them, and you can’t hear anything, so they must have gone to bed.'],
  lie: (away) => ['You wake up because you’re cold. It’s light out.', away ? 'You’re lying on the bench by the stove, where you always sleep.' : 'You’re in your room, and you’re in your own bed.', 'There are four long scratches on the floor, from the door to where you’re lying.', 'player: Who’s going to pay for that?'],
  carry: (away) => [away ? 'You wake up on the bench by the stove, and your blanket’s been tucked in so tight that you can’t get your arms out.' : 'You wake up in your bed, and your blanket’s been tucked in so tight that you can’t get your arms out.', 'It takes you a while to get loose. You’re sweating by the end of it.', 'You used to get tucked in like that when you were five.', 'You smell your sleeve. It’s shampoo, and it isn’t yours.'],
};

export default {
  id: 'khan.hor.story', title: 'TONIGHT', sub: 'One in the morning', card: true,
  beats: (ctx) => {
    const away = home(ctx).room === 'kitchen'; const r = dice(ctx.game, 'story who');
    return [
      ...night(ctx, 'It’s your turn'),
      away ? 'There are girls talking in the card room, at the back of the church. You can hear them from the kitchen.' : 'There are girls talking in the common room. You can hear them through the floor.',
      'It’s one in the morning, and you have to be up at five to pray.',
      away ? 'There shouldn’t be any girls here. It’s only you and the priestess, and she goes to bed at nine.' : 'One of them’s telling the others something, and they keep shrieking and shushing each other.',
      'You lie there for a while and hope that they’ll get tired. Then you go and tell them to shut up.',
      { widget: 'story', spec: { seed: seedOf(ctx.game, 'story'), away, tales: told(r).map((id) => ({ id, ...TALES[id] })), mine: mine(ctx), bot: (q) => ({ end: ['blow', 'lie', 'carry'][Math.floor(q() * 3)] }) }, done: (c, res) => (AFTER[res?.end] || AFTER.blow)(away) },
    ];
  },
};
