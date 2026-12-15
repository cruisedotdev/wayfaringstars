// Depth-pass content: Black Caviar. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// Timid and friendly to everyone; phones her parents in Victoria every night; frightened of being
// famous. König's roommate. Apologises a lot, so vary where the "sorry"s land. Her invitations are
// shy and her mail is polite and warm.
//
// Her Japan schedule (cast.js): 2002 Centaur Stakes (G3), Sprinters Stakes (G1), CBC Sho (G2);
// 2003 Takamatsunomiya Kinen, Yasuda Kinen, Sprinters Stakes, Mile Championship (all G1);
// 2004 Takamatsunomiya Kinen, Sprinters Stakes. She retires after 2004 and goes home, unless she and
// König got together (konig_caviar.js sets kcTogether): then she hails the Akademi and races out of
// Bavaria, and Lüft only sees her there if she hailed the house too.
//
// Nobody in NOTICE_TABLE is Caviar, so her suspicion grows from hungover visits and from scenes
// here where she smells it on you.
//
// Flags set here: caviarFameHelped, caviarFameMissed, caviarKnows (you told her the truth about drinking).
// Her room (with König) is two doors down from 214, on the same corridor of Dorm B.

function caviarRace(ctx, won) {
  return (ctx.game.state.lastCastResults || []).find((r) => r.id === 'caviar' && (won == null || (r.place === 1) === won)) || null;
}
function nth(n) {
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (sx[(v - 20) % 10] || sx[v] || sx[0]);
}

// Dorm scenes need the Program: after it she's home in Australia (or in Bavaria with König), and an
// expelled Lüft lives in Fuchu.
const DORM = { phase: 'program' };
const STAYING = { all: [{ flag: 'kcTogether' }, { notFlag: 'kcBroken' }] };
// Her Japan years (she can still be around after 2004 now, in Bavaria if König kept her).
const JP_YEARS = { calYear: { lte: 2004 } };
const SMELLS = { any: [{ hangover: { gte: 1 } }, { meter: 'alcohol', gte: 50 }] };

const EVENTS = [
  // ═════════════════════════ EVENINGS (her room) ═════════════════════════
  {
    id: 'luft.caviar.eve.photos', pool: 'evening:caviar', once: true, priority: 2, when: JP_YEARS,
    title: 'THE ALBUM', sub: 'Caviar’s side of the room', card: false,
    beats: [
      'Caviar’s mum sent her a photo album from Victoria, and Caviar’s been waiting all day to show somebody.',
      'Her dad at a barbecue, squinting. Her lola, her mum’s mum, at a birthday table with all the aunts and uncles from her mum’s side. Eleven chickens, each with its name underneath in her mum’s handwriting.',
      'caviar: Do you have photos? Of your family? Sorry. You don’t have to.',
      'player: Not really. My grandmother answers the phone on the second ring, though. Every time.',
      'caviar: She must sit right next to it.',
      'caviar: You’re really brave, you know. With your ears and everything, coming all this way on your own! I cried at Melbourne airport, and Mum was standing right there.',
      { prompt: 'She means it.', choice: [
        { text: 'Thank her.', req: { meter: 'worth', gte: 30 }, lockText: 'Brave. She has no idea what you are. …No.', do: { bond: { caviar: 3 }, m: { worth: 1 } },
          then: ['player: …Thanks, Caviar.', 'She goes so pink and so pleased that you have to look at the chickens for a while, because nobody’s been that happy with you in a long time.'] },
        { text: 'Change the subject. Ask about the dog in the corner of every photo.',
          then: ['caviar: Oh! That’s Biscuit! She’s fourteen and completely deaf, and she’s the happiest dog in the whole state.', 'caviar: She’d love it here. Oh… S-sorry. That came out wrong.', 'player: No, it didn’t. I’d swap with her some days.'] },
        { text: '“I’m not brave. I’m drunk half the time.”', if: { meter: 'alcohol', gte: 40 }, do: { suspicion: { caviar: 2 }, m: { worth: -1 } },
          then: ['Caviar laughs, because it has to be a joke.', 'Then she sees your face, and stops, and shuts the album.', 'caviar: That’s not funny. Sorry. It’s not, though.'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.eve.dark', pool: 'evening:caviar', once: true, priority: 1,
    when: { all: [{ bond: 'caviar', gte: 25 }, DORM] },
    title: 'EVERY LAMP', sub: 'Caviar’s room', card: false,
    beats: [
      { if: { all: [{ flag: 'motherDead' }, { programYear: 2 }, { turn: { lte: 14 } }] },
        then: ['König flew to Bavaria this morning for your stepmother’s funeral.'],
        else: ['König is away tonight on house business. She didn’t say what kind.'] },
      'Caviar’s sitting up in bed with every lamp in the room switched on, her pink one, König’s, the big light, and a flashlight in her lap.',
      'caviar: I know. It’s so stupid! I’m nearly a grown-up, and I’m scared of our wardrobe.',
      'player: Dude. Khan says goodnight to three wooden goddesses every night. You’re fine.',
      'caviar: It’s not really the wardrobe. When I was seven there was a bushfire two farms over, and the power went, and Dad was out all night with the neighbors. I could smell it, and I couldn’t see anything. I just lay there. Nothing’s even on fire here!',
      'caviar: König always leaves her lamp on till I’m asleep. She doesn’t know I know it’s on purpose.',
      { prompt: 'The flashlight’s shaking a bit.', choice: [
        { text: 'Stay until she falls asleep.', kind: true, do: { bond: { caviar: 3 }, m: { energy: -4 } },
          then: ['It takes an hour. You sit on König’s bed, which she’d hate, while Caviar talks about nothing, a cousin in Geelong, a cake that went wrong, until the words come further and further apart and stop.', 'When you go, you switch off everything but König’s lamp.'] },
        { text: 'Lend her Khan’s hand drum. “Hit it if anything moves.”', do: { bond: { caviar: 2 } },
          then: ['caviar: I’d wake up the whole dorm!', 'player: Yeah, that’s the idea. Then I come running.', 'She giggles, finally. In the morning she’s asleep sitting up with the drum on her chest and every lamp still on.'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.eve.anzac', pool: 'evening:caviar', once: true, priority: 1, when: DORM,
    title: 'GOLDEN SYRUP', sub: 'The dorm kitchen', card: false,
    beats: [
      'Caviar’s baking in the dorm kitchen: Anzac biscuits, from her mum’s recipe on the back of a race card.',
      '~ Anzac biscuits are Australian oat cookies, made with golden syrup.',
      'caviar: They were for soldiers. Now they’re for whoever’s around! And they have to be chewy. Flora says crunchy. I still like her. She’s just wrong.',
      'player: Okay..?',
      'She gives you three, still too hot to hold.',
      { if: SMELLS, then: [
        'She leans in with a fourth and stops halfway. Her nose wrinkles, only slightly.',
        'caviar: Oh. You’ve been... Never mind. Sorry.',
        'player: Been what?',
        { do: { suspicion: { caviar: 1 } }, silent: true },
      ] },
      'caviar: Take some to Khan! I put six on König’s desk. She said no thank you, and three are gone already, and she knows I count them!',
      { do: { m: { energy: 4, stress: -2 } } },
    ],
  },
  {
    id: 'luft.caviar.eve.letter', pool: 'evening:caviar', once: true, priority: 1,
    title: 'BALLARAT', sub: 'Caviar’s desk', card: false,
    beats: [
      'Caviar got fan mail from home. It’s open on her desk, and she’s sitting as far away from it as she can.',
      'caviar: It’s from a girl in Ballarat. She’s nine. She’s got my picture on her wall, and she says goodnight to it.',
      'caviar: What if I lose? I don’t want to be on anybody’s wall! I want to be on Mum’s fridge. That’s the only wall.',
      { prompt: 'What do you do?', choice: [
        { text: 'Help her write back.', check: { stat: 'charisma', dc: 300 },
          pass: [
            'Between you, you write a page about the chickens and how much the gates scare her. There’s nothing in it about winning.',
            'caviar: She’ll think I’m boring.',
            'player: She’s nine, dude. She’ll want the chickens’ names.',
            'caviar: Should I do drawings? I’m doing drawings.',
            { do: { bond: { caviar: 4 }, stats: { charisma: 4 }, castStress: { caviar: -10 } } },
          ],
          fail: [
            'Every draft sounds fake. Caviar tears up the fourth and puts the letter in a drawer.',
            { do: { bond: { caviar: 2 } } },
          ] },
        { text: '“You don’t have to answer it.”', kind: true, do: { bond: { caviar: 2 } },
          then: ['caviar: Really?', 'player: Really. She’s nine. She’ll forget she sent it.', 'caviar: She won’t. I wouldn’t have.', 'She puts it in the drawer. By the time you’re at the door she’s taken it out again and is looking for a pen.'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.eve.sister', pool: 'evening:caviar', once: true, priority: 1,
    when: { all: [{ bond: 'caviar', gte: 30 }, JP_YEARS] },
    title: 'WHEN SHE WAS LITTLE', sub: 'Caviar’s room', card: false,
    beats: [
      'caviar: Can I ask you something? What was König like? When she was small?',
      'caviar: Sorry. Was she ever small..?',
      { prompt: 'What do you tell her?', choice: [
        { text: 'Tell her about the hospital.', do: { rel: { 'caviar:konig': 5 }, bond: { caviar: 2, konig: 1 } },
          then: [
            'player: When I was in the hospital, she came at night. At home we all wear boots with steel in the soles, so you hear us coming three rooms off. She’d leave hers in the corridor so the steel wouldn’t hurt my ears. Nobody had ever seen her take them off.',
            'Caviar is quiet for a while.',
            'caviar: She does that here. When she thinks I’m asleep. I hear her come in in her socks.',
          ] },
        { text: 'Tell her König was taller than the instructors at eleven.', do: { bond: { caviar: 2 } },
          then: ['caviar: That’s a height! Tell me a story! Did she cry? Did she have a teddy?', 'player: …She had a chess clock. She timed her own breakfast with it.', 'caviar: That’s the saddest thing I’ve ever heard! I’m going to be so nice to her tomorrow.'] },
        { text: '“I don’t want to talk about König.”',
          then: ['caviar: Oh! Of course. Sorry.', 'She tells you about the chickens instead, at speed.'] },
      ] },
    ],
  },

  // ═════════════════════════ INVITATIONS (she asked) ═════════════════════════
  {
    id: 'luft.caviar.inv.timtam', pool: 'invite:caviar:snack', once: true,
    title: 'TIM TAMS', sub: 'Caviar’s room', card: false,
    beats: [
      'Caviar’s mum sent Tim Tams, and Caviar has the packet and two mugs of Milo ready on her desk.',
      '~ Tim Tams are Australian chocolate biscuits. Milo is a chocolate malt drink.',
      'caviar: You bite off both ends. Then you use it as a straw and suck the Milo up through it. Then you have to eat it really fast, or–',
      'It collapses all over your chin. Caviar laughs so hard she snorts, then apologizes for snorting.',
      'player: It’s up my nose, dude.',
      'caviar: Do another one! I’m getting Khan!',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.caviar.inv.phone', pool: 'invite:caviar:phone', once: true, when: JP_YEARS,
    title: 'VICTORIA, AGAIN', sub: 'The lobby payphone', card: false,
    beats: [
      'Caviar puts a phone card in the lobby payphone, dials home, and hands you the receiver before you can back out.',
      'It’s her dad this time. He wants to know how Japanese turf compares, and he listens to the whole answer.',
      'Then he asks whether your family gets to watch you race.',
      { prompt: 'He waits for an answer.', choice: [
        { text: 'Tell him your grandparents are in Ibaraki, and they don’t really watch.', do: { m: { worth: 1 }, bond: { caviar: 2 } },
          then: ['The line goes quiet for a second.', '“Well,” he says. “We will, then. Cav can tell us which one’s you.”'] },
        { text: 'Hand the phone back.',
          then: ['Caviar takes it and talks for both of you.'] },
      ] },
      'caviar: He does that! He adopts people, and he means it. He gets it from his mum. Anyone who knocks on her door gets coffee.',
    ],
  },
  {
    id: 'luft.caviar.inv.hide', pool: 'invite:caviar:hide', cooldown: 12, when: DORM,
    title: 'BETWEEN THE BEDS', sub: 'Room 214', card: false,
    beats: [
      'Caviar sits on the floor of Room 214 between the beds, where nobody can see her from the window.',
      { if: { met: 'khan' }, then: [
        'khan: A refugee! Welcome, my trembling little marsupial! The goddesses hide anyone who asks, and nobody alive asks more politely than you! Whoever comes to this door after you, I’ll break their fingers in it and give the blood to the goddesses.',
        'Khan says it at about half her usual volume, and she means all of it. Caviar goes pale.',
        { do: { rel: { 'khan:caviar': 3 } }, silent: true },
      ] },
      'caviar: Thank you. Sorry. I’ll be quiet.',
      'player: You’re on my sock.',
      'caviar: I know. I’m not moving, though.',
      'Down the corridor a reporter who got past the front desk goes from door to door, asking for her. Nobody answers.',
      { do: { castStress: { caviar: -15 }, castMood: { caviar: 1 } }, silent: true },
    ],
  },
  {
    id: 'luft.caviar.inv.dinner', pool: 'invite:caviar:dinner', once: true, when: { all: [{ met: 'manowar' }, DORM] },
    title: 'THE CORNER TABLE', sub: 'The cafeteria', card: false,
    beats: [
      'You eat with Caviar at the corner table. Halfway through, Man O’ War spots you.',
      'manowar: CAVIAR! Miss Unbeaten herself! Get over here, and bring Bavaria!',
      { if: { trait: 'hyperacusis' }, then: ['!! Man O’ War shouts from halfway across the cafeteria.'] },
      'The whole cafeteria turns around. Caviar sinks behind her tray until only her ears show.',
      { prompt: 'What do you do?', choice: [
        { text: 'Go over, and take Caviar with you.', do: { rel: { 'caviar:manowar': 4 }, bond: { manowar: 2 }, castStress: { caviar: 5 } },
          then: ['manowar: So what’s it like, never losing? Literally never? It’s gotta be sick.', 'caviar: It isn’t anything. You run, and then people want things off you. Can I finish my curry?', 'Man O’ War decides it’s a bit, and loves it.'] },
        { text: 'Wave, and stay where you are.', do: { bond: { caviar: 2 } },
          then: ['Man O’ War shrugs and finds somebody else to shout at. Caviar breathes out.', 'caviar: I like her! I just like her better from over here.'] },
        { text: '“She’s eating, Man O’ War.”', do: { bond: { caviar: 3 }, rivalry: { manowar: 2 } },
          then: ['manowar: Ooh, okay, bodyguard! Who the hell made you her mom?', 'Caviar stares at you with her mouth open.', 'caviar: (whispering) Nobody says that to Man O’ War!'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.inv.stars', pool: 'invite:caviar:stars', once: true, when: JP_YEARS,
    title: 'THE WRONG SKY', sub: 'The dorm roof', card: false,
    beats: [
      'Caviar wants to look at the stars. She’s brought a blanket up to the roof of Dormitory B.',
      'caviar: The Southern Cross is down there, under the horizon. You can’t see it from Japan.',
      '~ The Southern Cross is the constellation on Australia’s flag.',
      'She points at the roof tiles, roughly toward Australia.',
      'player: That’s the roof, dude.',
      'caviar: I know! Mum and Dad can see it right now. Probably. If it’s clear.',
      { prompt: 'She keeps pointing.', choice: [
        { text: 'Point at the roof too.', do: { bond: { caviar: 3 } },
          then: ['The two of you sit pointing at the tiles until your arms ache, and you can tell from her face it’s the nicest thing anyone’s done for her in Japan.'] },
        { text: 'Ask what it looks like.', do: { bond: { caviar: 2 }, m: { stress: -2 } },
          then: ['caviar: Four big stars and a little one. It’s a bit crooked. Give me your hand.', 'She draws it on your palm with one finger, then forgets where the little star goes and has to start again.'] },
      ] },
    ],
  },

  // ═════════════════════════ HER OWN TURNS ═════════════════════════
  // The first race she ever loses (the caviar_beaten crisis below, so it only ever means the first).
  // She's unbeaten until then, and it's a relief.
  {
    id: 'luft.caviar.beaten', priority: 15,
    title: 'BEATEN', sub: 'Room 214',
    beats: [
      (ctx) => {
        const r = caviarRace(ctx, false);
        return [r ? `Caviar finished ${nth(r.place)} in the ${r.race}. It’s the first race she’s ever lost, anywhere.` : 'Caviar lost at the weekend. It’s the first race she’s ever lost, anywhere.'];
      },
      'The papers call it a shock. That night she knocks on your door, and she’s smiling.',
      'caviar: Is it awful that I’m a bit relieved? Don’t answer. It’s awful.',
      'caviar: Nobody was waiting by the gate after. Nobody! I walked straight to the bus and ate a curry bun at the back, and nobody looked at me once. I haven’t done that since I was twelve!',
      { prompt: 'She’s waiting to be told off.', choice: [
        { text: 'Tell her it isn’t awful.', kind: true, do: { bond: { caviar: 3 } },
          then: ['player: It’s not awful. You lost a race. You didn’t run anybody over.', 'caviar: Okay. Okay. Thank you.', 'She phones home straight afterwards and tells them before the papers can.'] },
        { text: 'Ask if she lost on purpose.',
          then: ['caviar: No! No.', 'caviar: ...I don’t think so.', 'caviar: I ran as hard as I could. I just didn’t mind, after. Is that the same thing?'] },
      ] },
      { do: { castStress: { caviar: -20 }, castMood: { caviar: 2 } }, silent: true },
    ],
  },

  // ═════════════════════════ HER CRISIS: fame ═════════════════════════
  {
    id: 'luft.caviar.fame', priority: 30,
    title: 'DIAL TONE', sub: 'The lobby, 23:00',
    beats: [
      (ctx) => {
        const r = caviarRace(ctx, true);
        return [`Caviar won the ${r ? r.race : 'race'} on Sunday. By Tuesday her face is on a poster in Fuchū station, three meters high.`];
      },
      'There are reporters in the lobby. Someone has started a fan club, and it has its own fax number.',
      '--',
      { if: { trait: 'silence' },
        then: ['At eleven Khan shakes you awake and drags you to the top of the stairs. Down in the lobby the light is on in the phone booth, and someone is crouched inside it.'],
        else: [
          'At eleven at night you hear a dial tone.',
          'It’s a floor down and faint, and it doesn’t stop, because nobody’s dialing, and once you’ve heard it you can’t stop hearing it.',
        ] },
      'You find her in the lobby phone booth with the door shut. She’s crouched below the glass with the receiver against her ear.',
      'caviar: (through the glass) Sorry. I’m not calling anyone. It’s the only door downstairs that shuts.',
      'caviar: They know my face now. A man on the train knew my name. He wanted to shake my hand, and I let him, and I didn’t want to, and I said thank you! Why did I say thank you?',
      'caviar: Are you in your socks? The floor’s freezing!',
      'player: I’m fine. Keep going.',
      'caviar: There’s a girl with a camera out front every morning. She’s really nice. I hate her.',
      { if: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }, then: [
        'Across the lobby König has planted herself in the front doorway with her arms folded. Nobody comes through it.',
      ] },
      { prompt: 'What do you do?', choice: [
        { text: 'Sit on the floor outside the booth and wait.', kind: true, do: { bond: { caviar: 4 } },
          then: [
            'You sit with your back against the glass. It’s twenty minutes, maybe more, before the door opens a crack.',
            'caviar: You can come in. It’s a bit small.',
            'It is. You fit, just.',
          ] },
        { text: 'Squeeze in, put your phone card in the slot and dial Victoria for her.', if: { has: 'phonecard' }, do: { inv: { phonecard: -1 }, bond: { caviar: 6 } },
          then: [
            'She says the number from memory, crying.',
            'It’s past midnight in Victoria, and her mum picks up on the second ring.',
            'You wait outside while they talk. Thirty-one minutes.',
          ] },
        { text: 'Tell her she could lose one. On purpose.', do: { castStress: { caviar: -5 } },
          then: [
            'caviar: I couldn’t.',
            'player: You could. Nobody puts the girl who came fifth on a poster.',
            'She actually thinks about it.',
            'caviar: No. Mum would know. And the girl who won would find out I let her. I’d never do that to somebody!',
          ] },
      ] },
      'caviar: You go out there every week, with your ears and everything. How do you do it?',
      { prompt: 'She really wants to know.', choice: [
        { text: 'Tell her the truth: you’re scared every time.', req: { meter: 'worth', gte: 35 }, lockText: 'She needs you to be fine. So be fine.', do: { bond: { caviar: 4 }, m: { worth: 2 } },
          then: [
            'player: I’m scared every time. The gate and the horn and all of it. Sometimes I throw up first. I go anyway.',
            'caviar: Every time?',
            'player: Every single time.',
            'She wipes her face on her sleeve and nods.',
          ] },
        { text: '“I drink.”', if: { meter: 'alcohol', gte: 40 }, do: { suspicion: { caviar: 2 }, m: { worth: -1 } },
          then: ['It’s out before you can stop it.', 'Caviar looks at you through the glass and doesn’t say anything at all, and you watch it scare her worse than the man on the train did.'] },
        { text: '“You get used to it.”',
          then: ['caviar: Okay.', 'She doesn’t believe you, but she takes it.'] },
      ] },
      '--',
      'She goes back upstairs at one, when the lobby’s empty. At the foot of the stairs she turns around.',
      'caviar: Thank you. Sorry. Thank you.',
      { do: { castStress: { caviar: -25 }, castMood: { caviar: 1 }, flags: { caviarFameHelped: true } }, silent: true },
    ],
  },
  {
    id: 'luft.caviar.fame.missed', priority: 30,
    title: 'SECONDHAND', sub: 'Breakfast, two weeks late',
    beats: [
      'You hear about it at breakfast, from Khan, two weeks after the rest of the dorm.',
      'player: Wait, what?',
      'khan: You didn’t hear? Goddesses! The night after her win, our timid little wallaby shut herself in the lobby phone booth and held the receiver for hours! She didn’t dial a single soul. I’ve asked the goddesses to rot the eyes of every photographer in Fuchū.',
      'khan: And your sister sat on the floor outside it until four. Not one word, all night! What a stubborn, silent creature!',
      { if: { trait: 'silence' },
        then: ['You were upstairs, asleep. You wouldn’t have heard a thing.'],
        else: ['You were upstairs. If you’d been listening, you’d have heard the dial tone, and you feel sick that you didn’t.'] },
      'Caviar passes your table with her tray and gives you a little wave.',
      'caviar: Morning! I’m fine! Really. Sorry.',
      { do: { m: { stress: 4, worth: -1, fracture: 5 }, flags: { caviarFameMissed: true } } },
    ],
  },

  // ═════════════════════════ SHE NOTICES (suspicion) ═════════════════════════
  {
    id: 'luft.caviar.drink', trigger: 'turn', priority: 20,
    when: { all: [{ suspicion: 'caviar', gte: 2 }, { met: 'caviar' }, DORM] },
    title: 'WHAT SHE WROTE DOWN', sub: 'Room 214 · late',
    beats: [
      'A knock so soft you nearly miss it. Caviar, in pajamas, holding a bottle of water and an index card.',
      'caviar: Can I come in? I wrote it down. So I wouldn’t chicken out.',
      'She reads it off the card. Her voice shakes on every line, but she gets to the end.',
      'caviar: “I’ve seen you at the machine behind Dorm B. More than once. You smell like it in the mornings, and you think nobody notices. I notice. I’m not telling you off. I’m scared.”',
      'caviar: That’s all it says. I didn’t know how to finish it.',
      { prompt: 'She’s holding the card in both hands.', choice: [
        { text: 'Tell her the truth. It makes the noise stop.', do: { bond: { caviar: 6 }, m: { worth: 1, stress: -2 }, flags: { caviarKnows: true } },
          then: [
            'player: It makes it quiet. Everything’s so loud, all the time. Two cans and it all goes soft, like somebody threw a blanket over the whole world. That’s all it does.',
            'Caviar sits down on the edge of Khan’s bed.',
            'caviar: Okay.',
            'caviar: I won’t tell anyone. But I’m going to keep asking. Sorry. I am.',
          ] },
        { text: 'Lie. It was one can, once, after a race.', if: { not: { lied: 'caviar' } }, do: { lied: 'caviar', suspicion: { caviar: -2 }, m: { worth: -2 }, bond: { caviar: 1 } },
          then: [
            'player: One can. After the race. Once.',
            'The relief goes all the way across her face.',
            'caviar: Oh, thank the goddesses! I’m so stupid. Sorry for asking.',
            'She apologizes three more times on the way out. You lie awake until four, hating yourself.',
          ] },
        { text: '“It’s none of your business, Caviar.”', do: { bond: { caviar: -6 }, m: { stress: 4 }, castStress: { caviar: 10 } },
          then: [
            'She flinches.',
            'caviar: You’re right. Sorry.',
            'caviar: I’m still scared, though. You can’t make me stop.',
            'In the morning the bottle of water is on the floor outside your door, and you feel awful.',
          ] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.drink2', trigger: 'turn', priority: 20,
    when: { all: [{ lied: 'caviar' }, { suspicion: 'caviar', gte: 2 }, { seen: 'luft.caviar.drink' }, DORM] },
    title: 'THE RECYCLING', sub: 'Room 214',
    beats: [
      'Caviar doesn’t knock this time. She’s just there when you open the door.',
      'caviar: You said it was one.',
      'caviar: I do the recycling for our floor. I always have. Khan doesn’t drink. König doesn’t drink. I counted.',
      'caviar: I’m not cross. I just believed you.',
      { prompt: 'She doesn’t look away.', choice: [
        { text: 'Lie again.', req: { not: { lied: 'caviar' } }, lockText: 'She won’t believe it twice. She shouldn’t have the first time.' },
        { text: 'Tell her the truth this time.', do: { bond: { caviar: 4 }, m: { worth: 1 }, flags: { caviarKnows: true } },
          then: [
            'player: …Fuck. Most nights. It makes the noise stop.',
            'caviar: Okay.',
            'caviar: Thank you for telling me. I mean it. Don’t lie to me again, though. I’ll know.',
          ] },
        { text: 'Say nothing. Close the door.', do: { bond: { caviar: -8 }, m: { worth: -2, stress: 5 }, castMood: { caviar: -1 } },
          then: ['You close it gently.', 'Through the door you can hear her standing there. It’s a while before she goes.'] },
      ] },
    ],
  },
];

const CHATTER = [
  'Caviar teaches you Five Hundred, the card game her family plays every Christmas, and lets you win. When you call her on it she apologizes, then wins the next four hands without blinking.',
  'Caviar does her stretches in your room because it’s the quietest one on the floor. “Can I come back tomorrow? You can say no!”',
  'Caviar says König tried to teach her chess. “The kings aren’t allowed to stand next to each other. There has to be one square between them, always. Isn’t that sad? Then I asked why the little Umamusume gets to jump over everybody, and she went back to playing against herself.”',
  'Caviar takes her tea weak, with three spoons of honey. König watches her make it and looks pained.',
  'Caviar shows you her phone card album. She keeps every used card for the picture on it.',
  'Caviar sniffs König’s coffee tin and goes quiet. It smells of home, of her dad roasting beans in a pan on Sundays to make buna, coffee the Ethiopian way.',
  { when: { trait: 'hyperacusis' }, text: 'Caviar asks how your ears are today, one to ten, and writes the number in a little notebook she keeps for it.' },
  'Caviar asks you if it’s rude to bring her own Vegemite to the cafeteria, then argues both sides with herself for ten minutes.',
  { when: { lastRace: { won: true, recent: 2 } }, text: 'Caviar watched your race on the common-room TV. “I screamed,” she whispers. “Sorry. Khan screamed louder, so nobody heard me.”' },
  { when: { lastRace: { won: true, grade: 'G1', recent: 2 } }, text: 'Caviar has your {race} result taped inside her locker door, next to a photo of her parents. She goes red when she sees you see it.' },
  { when: { wins: 'G1', gte: 1 }, text: 'Caviar asks what it’s like when they put your face in the paper. Before you can answer: “Never mind. Don’t tell me.”' },
  { when: { lastRace: { placeGte: 4, recent: 2 } }, text: 'Caviar doesn’t mention the race. She gives you half her lunch and talks about chickens until you laugh.' },
  { when: { castRace: { id: 'caviar', won: true } }, text: 'Caviar won at the weekend. She spent most of Sunday hiding from the phone in the laundry room.' },
  { when: { castRace: { id: 'caviar', won: false } }, text: 'Caviar lost at the weekend. She seems relieved, then guilty about it, and goes to phone home.' },
  { when: { castRace: { id: 'konig', won: true, grade: 'G1' } }, text: 'Caviar says König came back from her G1 and went straight to bed with the trophy on the floor. “I put it on her desk. She moved it back.”' },
  { when: { stressTier: ['strained', 'breaking'] }, text: 'Caviar sits with you and doesn’t ask anything. After a while she leans on your shoulder and pretends it’s an accident.' },
  { when: { hangover: { gte: 1 } }, text: 'Caviar sniffs, once, and pretends she didn’t. She talks a bit faster after that.' },
  { when: { rel: 'caviar:konig', gte: 60 }, text: 'Caviar says König let her pick the radio station last night. “She hated it. She didn’t turn it off.”' },
  { when: { all: [{ flag: 'motherDead' }, JP_YEARS] }, text: 'Caviar tells you König has started leaving the light on all night. “I don’t think it’s for me anymore.”' },
  { when: { flag: 'caviarFameHelped' }, text: 'Caviar makes her calls home with the booth door open now. When she sees you on the stairs she holds up the receiver so her mum can say hello.' },
  { when: { flag: 'caviarKnows' }, text: 'Caviar doesn’t ask about the drinking today. She just looks at your face for a while.' },
  { when: { all: [{ calYear: 2004 }, { month: { gte: 9 } }, { notFlag: 'kcTogether' }] }, text: 'Caviar is counting the weeks until she goes home, and she feels terrible about counting.' },
];

export default {
  events: EVENTS,
  castLife: {
    caviar: {
      // Shy. She gives you every chance to say no.
      invites: [
        { text: 'A note under your door in tiny round handwriting: “Are you free tonight? It’s fine if you’re not!! Sorry. C.”', kind: 'visit' },
        { text: 'Your keitai: “Hi it’s Caviar!! Mum sent Tim Tams. Do you want some? Sorry for mailing so late.”', kind: 'snack' },
        { text: 'Caviar is hovering outside your door without knocking. When you open it she jumps. “Oh! Hi. Do you want to get dinner? You can say no.”', kind: 'dinner', when: DORM },
        { text: 'Caviar, at your door with two phone cards: “Mum and Dad want to say hi to you again. Only if you want!”', kind: 'phone', when: { all: [{ bond: 'caviar', gte: 25 }, JP_YEARS] } },
        { text: 'Caviar asks, very quietly, if she can sit in your room tonight. “Ours is fine. I just. Is that weird?”', kind: 'hide', when: { all: [{ castStress: 'caviar', gte: 30 }, DORM] } },
        { text: 'Your keitai: “Are you awake? You can see stars from the roof tonight. Not mine. But stars.”', kind: 'stars', when: { all: [{ bond: 'caviar', gte: 30 }, JP_YEARS] } },
      ],
      mail: [
        { id: 'c_eat', text: ['Hi! Did you eat today?', 'Sorry. Just checking!'] },
        { id: 'c_luck', text: ['Good luck this week!!', 'Sorry, is that too much? Good luck though.'], when: { registered: true }, cooldown: 8 },
        { id: 'c_won', text: ['YOU WON!!! I watched in the common room!', 'I’m proud of you!'], when: { lastRace: { won: true, recent: 2 } }, cooldown: 6, weight: 25 },
        { id: 'c_lost', text: ['I saw the race.', 'You were really good in the middle bit. Sorry. That’s all I wanted to say.'], when: { lastRace: { placeGte: 4, recent: 2 } }, cooldown: 8, weight: 15 },
        { id: 'c_mum', text: ['Mum says hello!', 'She also says wear a jumper. She means it nicely.'], cooldown: 16 },
        { id: 'c_light', text: 'Your sister left the light on again. Please don’t tell her I told you.', when: { bond: 'caviar', gte: 35 }, once: true },
        { id: 'c_saw', text: ['I heard you come in really late last night. Our door was open, sorry.', 'I won’t say anything.', 'Are you okay?'], when: { all: [{ suspicion: 'caviar', gte: 1 }, { hangover: { gte: 1 } }] }, once: true, weight: 20 },
        { id: 'c_tired', text: ['Are you okay? You looked really tired at lunch.', 'You don’t have to answer! Sorry.'], when: { stressTier: ['strained', 'breaking'] }, cooldown: 10 },
        { id: 'c_reporter', text: ['There’s a reporter in the lobby.', 'Can you please talk to them for me?'], when: { castRace: { id: 'caviar', won: true } }, weight: 30 },
        { id: 'c_snow', text: ['It’s snowing here and it’s summer at home.', 'You should visit with me!'], when: { month: [1, 2] }, cooldown: 24 },
        { id: 'c_konig', text: ['König won!!', 'She won’t tell anyone so I’m telling you.'], when: { castRace: { id: 'konig', won: true, grade: 'G1' } }, cooldown: 8, weight: 20 },
        { id: 'c_ears', text: ['How are your ears today? One to ten.', 'Dad asked me to ask.'], when: { trait: 'hyperacusis' }, cooldown: 20 },
        { id: 'c_home', text: ['Seven more months.', 'Then I can visit you!! And. Your sister! Yaaay!'], when: { all: [{ calYear: 2004 }, { month: 5 }, { notFlag: 'kcTogether' }] }, once: true },
        { id: 'c_knows', text: ['Did you drink today?', 'You don’t have to answer. I’m just asking like I said I would.'], when: { flag: 'caviarKnows' }, cooldown: 10 },
      ],
      goals: [
        { text: 'Call home every night, race nights too.' },
        { text: 'Get through an interview calmly.' },
        { text: 'Keep her face out of the magazines.' },
        { text: 'Find a way to the track that doesn’t go past the reporters.' },
        { text: 'Post Mum a photo where she isn’t hiding behind somebody.' },
        { text: 'Win the Sprinters Stakes without anyone making a fuss.', when: { all: [{ month: [9, 10] }, { calYear: { lte: 2004 } }] } },
        { text: 'Win the Takamatsunomiya Kinen, the big spring sprint near Nagoya.', when: { all: [{ calYear: { gte: 2003, lte: 2004 } }, { month: [2, 3] }] } },
        { text: 'Make König laugh. Once.', when: { rel: 'caviar:konig', gte: 50 } },
        { text: 'Learn all the words to one of Khan’s hymns.', when: { rel: 'khan:caviar', gte: 20 } },
        { text: 'Go home.', when: { all: [{ calYear: 2004 }, { month: { gte: 10 } }, { notFlag: 'kcTogether' }] } },
        { text: 'Find out whether Bavaria has chickens.', when: { all: [STAYING, { calYear: 2004 }] } },
      ],
      lines: {
        see: {
          konig: [
            '{a} and {b} ate dinner in their room. {a} did the talking, and {b} let her.',
            '{a} talked {b} into watching a film. {b} watched all two hours of it standing up with her arms folded.',
            '{a} fell asleep at her desk. {b} put a blanket over her and turned the lamp down. Not off.',
          ],
          flora: [
            '{a} helped {b} repot the moonflowers and got soil on everything.',
            '{b} made {a} a perfume that smells of eucalyptus. {a} cried a bit, and apologized for crying.',
          ],
          khan: [
            '{b} taught {a} a hymn. {a} hums it on the stairs now.',
            '{b} blessed {a}’s racing shoes at full volume. {a} thanked her at a much lower one.',
          ],
          manowar: [
            '{b} dragged {a} to the middle table. {a} lasted ten minutes before she went and hid in the bathroom.',
            '{b} tried to give {a} a makeover. {a} came back wearing a cap.',
          ],
          flight: ['{a} held a ladder for {b} for an hour and never once asked what it was for.'],
          _: ['{a} spent an evening with {b} and apologized for nothing at least four times.'],
        },
        train: [
          '{a} ran sprints in the rain, then apologized to the groundskeeper for the mud.',
          '{a} trained at six in the morning, before the photographers are up.',
        ],
        rest: ['{a} spent most of the night on the lobby payphone to Victoria.', '{a} slept in, and felt guilty about it all day.'],
        out: [
          '{a} went into town in a cap and sunglasses and got recognized anyway.',
          '{a} went to the post office with a parcel for home. Choosing the stamps took her an hour.',
        ],
      },
    },
  },
  giftLines: {
    caviar: {
      love: ['Caviar goes very quiet, then very pink. “You didn’t have to.”'],
      like: ['Caviar says thank you three times, and once more at the door.'],
      neutral: ['Caviar thanks you very politely, and then asks, also very politely, what it’s for.'],
      dislike: ['Caviar smiles very hard. “Thank you!”'],
      repeat: ['“Oh! Another one!” Caviar is delighted all over again.'],
      items: {
        phonecard: [
          'Caviar holds the phone card in both hands. “That’s fifty minutes. That’s Mum and Dad on Sunday.” She hugs you before she remembers she’s shy.',
          'Caviar turns the phone card over to see the picture, a red bridge in the snow. “That’s going in the album! Sorry. Thank you. Is it rude if I go and call them right now? I’m going right now.”',
          'That night you hear her laughing at the lobby payphone downstairs. It goes on for most of the fifty minutes.',
        ],
        chocolate: ['Caviar eats one and makes you have two. “Dad would love these. Is it okay if I post him one?”'],
        mandarins: ['Caviar peels a mandarin and passes you the segments one at a time while she talks.'],
        flowers: ['Caviar puts the flowers in a jam jar on the windowsill and takes a photo of them for her mum.'],
        tea: ['Caviar reads the tin twice. “Is it strong? I’ll have it with honey. Lots of honey. Thank you!”'],
        incense: ['Caviar sniffs the packet. “Khan’s room smells like this.” She seems to mean it kindly.'],
        parts: ['Caviar turns the little servo motor over and over. “Should I give it to Flight for you? She’ll pretend she doesn’t want it.”'],
        seeds: ['“Mum grows tomatoes,” Caviar says, and puts the seeds in an envelope to post home.'],
        newest: ['Caviar says it’s lovely and asks you to show her how it works. Twice.'],
      },
    },
  },
  chatter: { caviar: CHATTER },
  crises: [
    // Her first defeat, whenever it comes. A crisis fires once, so this can only ever be the first.
    {
      id: 'caviar_beaten', cast: 'caviar', turns: 0, castEffect: { stress: -10, mood: 1 },
      when: { all: [{ castRace: { id: 'caviar', won: false } }, DORM] },
      need: { bond: 'caviar', gte: 20 },
      event: 'luft.caviar.beaten',
      missedMail: { from: 'caviar', text: ['I lost!', 'Sorry. I don’t know why I’m telling you that.', 'I feel sort of light?'] },
    },
    // After a big win she panics about being famous. Her G1/G2s: Sprinters Stakes, CBC Sho (2002),
    // Takamatsunomiya Kinen, Yasuda Kinen, Mile Championship (2003), and so on.
    {
      id: 'caviar_fame', cast: 'caviar',
      when: { all: [{ castRace: { id: 'caviar', won: true, grade: ['G1', 'G2'] } }, DORM] },
      need: { bond: 'caviar', gte: 30 },
      event: 'luft.caviar.fame', missed: 'luft.caviar.fame.missed', turns: 2,
    },
  ],
  diary: [],
  voice: [
    { text: 'She’d be this nice to a lamppost.', after: ['caviar'] },
    { text: 'She talks to her parents every night. Nobody will even tell you where your mother is.', after: ['caviar'] },
    { text: 'Give it a month. She’ll work out what you are.', after: ['caviar'], when: { meter: 'alcohol', gte: 40 } },
  ],
  dates: [],
};
