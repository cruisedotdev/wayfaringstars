// More of Lüft and Zange, and what happens when it's both of them.
//
// If Khan's with one and there's something with the other, the other one comes and says so, and her girlfriend
// turns up in the middle of it (khan.poly.zange, khan.poly.luft). It only happens one time. She talks her way into
// both (Charisma), or stays with the one she has. Lüft has to know about the stairs and have made up with Zange
// first (khan.zange.stairs.visit), so there's no way to both if that was hidden from her.
//
// "Both" is always the two stages (WE), and never a flag, so it's over when one of them is. Lüft and Zange can end up
// together as well (EACH_OTHER, below).
// Flag: k_poly 'yes' | 'no' (she said it wrong) | 'stay'.
//
// Hands, hugs and kisses, for both of them, and nothing more.
import { after, BOTH as WE, COUPLE } from './mech.js';

const all = (...x) => ({ all: x });
const any = (...x) => ({ any: x });
const not = (x) => ({ not: x });

const LUFT = { rstage: 'luft', gte: 3 };
const ZANGE = { rstage: 'zange', gte: 3 };
const W = { flag: 'zWithKhan' };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JAPAN = not(STEPPE);
const SWORN = { flag: 'oath', eq: 'luft' };
// She's on her feet: Khan hasn't broken her leg. (The attack is long over by the time any of this can happen.)
const FIT = not(all(SWORN, { notFlag: 'oathLost' }, { flag: 'oathOut' }));
const RACING = all(FIT, not(all(SWORN, { flag: 'oathLost' })));
const PEACE = { seen: 'khan.zange.stairs.visit' };
const BAKERY = all(JAPAN, { seen: 'khan.zange.wages' });
// It's been at least n turns since she and Khan last got closer.
const since = (id, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.bond(id).rstageAt ?? 0) >= n });
// lzAt is when Khan got them both, and then the last thing that happened between Lüft and Zange.
const sinceLz = (n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags.lzAt ?? -999) >= n });
const stampLz = { fn: (ctx) => { ctx.game.state.flags.lzAt = ctx.game.state.absTurn; } };
// Something's there: Something There, or On Your Mind and good friends.
const SPARK = (id) => all({ rstage: id, gte: 1, lte: 2 }, any({ rstage: id, gte: 2 }, { bond: id, gte: 60 }));

// ═════════════════════════ THE OTHER ONE ═════════════════════════

const TALK = [
  {
    id: 'khan.poly.zange', trigger: 'turn', group: 'kPoly', priority: 64, chance: 0.6,
    title: 'IN YOUR WAY',
    when: all(LUFT, SPARK('zange'), W, { flag: 'zLearnedNo' }, PEACE, FIT, { here: 'luft' }, { notFlag: 'k_poly' }, after(2004, 16), since('luft', 3)),
    beats: [
      { if: STEPPE,
        then: ['You’re carrying the milk back to the ger, and Zange’s standing in the middle of the path with her heels together. She doesn’t move for you.'],
        else: ['You’re walking home with the shopping, and Zange’s standing in the middle of the sidewalk with her heels together. She doesn’t move for you.'] },
      'player: Zange! You’re in my way!',
      'zange: Yes. I do it on purpose.',
      'She’s never tried to annoy you before. You put everything down.',
      'zange: When you kiss Lüft, I feel bad. Here.',
      'She puts her hand flat on her stomach.',
      'player: Are you ill? What did you eat?',
      'zange: I eat the same as you. I look for it in the dictionary. It is jealous.',
      'player: Jealous of WHOM?!',
      'zange: Of Lüft. I love you, and I want to be your girlfriend also.',
      'She says it in the voice that she uses for the price of bread, but her ears are shaking.',
      'Your heart’s going like mad. You love Lüft. You’ve also been thinking about Zange for months, and you’ve prayed for it to stop, and it hasn’t stopped.',
      'luft: Khan! Wait! Don’t say anything yet!',
      'Lüft comes running up behind her in one boot and one slipper.',
      'player: You KNEW about this?!',
      'luft: She told me this morning! I had toast in my mouth!',
      'zange: You are her girlfriend. So I tell you first. It is polite.',
      'luft: I said I’d think about it! And then you put your jacket on and left!',
      'zange: You said you think. So I let you think.',
      'Lüft’s out of breath, and she’s crying a bit, and she’s glaring at you.',
      'luft: I’m so mad at you.',
      'player: At ME?! What have I done?!',
      'luft: You look at her, dude! You do it all the time! I’m not blind!',
      'It’s true. You didn’t know that it showed, and your face goes hot.',
      'luft: And I like her! That’s what’s so shit about it! If it was some other girl, I’d have punched her by now!',
      'zange: Thank you.',
      'luft: Don’t thank me! I don’t know what to do!',
      { prompt: 'They’re both looking at you.', choice: [
        { text: '“I want to be with both of you!”', hint: 'Talk them into it. If it goes wrong, it hurts both of them.', check: { stat: 'charisma', dc: 380 },
          pass: [
            'player: I love you both!',
            'It comes out so loud that a dog starts to bark.',
            'player: Lüft, I’d cut off my own foot before I’d leave you! Zange, I think about you when I’m supposed to be praying, and I’ve been so ashamed of it! I’ve got far too much love in me for one woman! It would kill her!',
            'luft: ..It kind of would.',
            'zange: I can take half.',
            'Lüft starts to laugh, and then she’s properly crying, and she wipes her nose on her sleeve.',
            'luft: Okay. Fuck. Okay. But you don’t get to lie to me about it. And if I feel like shit, I’m going to say so, and you’re both going to listen.',
            'zange: I say it also?',
            'luft: Yeah. You, too.',
            'zange: Now I feel good.',
            'You’ve got everything that you asked for, and your knees won’t hold still.',
            'player: Zange. May I kiss you?',
            'zange: Yes. Please.',
            'You kiss her. She’s smiling so much that you mostly get teeth. Then Lüft grabs you by the collar and kisses you, too, and it’s a lot harder, because she’s still mad at you.',
            'luft: My foot’s freezing. Can we go home?',
            { do: [{ flags: { k_poly: 'yes' }, rstage: { zange: 3 }, bond: { zange: 10, luft: 6 }, m: { stress: -10 } }, stampLz] },
          ],
          fail: [
            'player: Then I shall have both of you! I am the voice of the Three Goddesses! I can have as many wives as I like!',
            'You’d meant to tell them that you love them, and this is what came out.',
            'luft: Wow.',
            'player: That isn’t what I meant!',
            'luft: No, I got it. We’re like your fucking statues.',
            'zange: Is it a yes?',
            'luft: No. It isn’t.',
            'Lüft isn’t even shouting, and that scares you.',
            'player: Zange! I only–',
            'zange: I want to go now.',
            'Lüft puts her jacket around her, and they walk off together. You love both of them, and you’ve hurt both of them.',
            { do: { flags: { k_poly: 'no' }, rstage: { zange: '=1' }, bond: { zange: -12, luft: -12 }, m: { stress: 14 }, queue: { id: 'khan.poly.sorry', in: 2 } } },
          ] },
        { text: '“I’m with Lüft.”', hint: 'You stay with Lüft. It’s over with Zange before it’s started.', do: { flags: { k_poly: 'stay' }, rstage: { zange: '=1' }, bond: { luft: 12, zange: -4 }, m: { stress: 4 } },
          then: [
            'player: I’m with Lüft. I love her, and I’m staying with her. I’m sorry, Zange.',
            'zange: Okay.',
            'She nods, and she goes on nodding. You want to hug her, and it would only make it worse.',
            'player: Are you all right?',
            'zange: No. But I wanted something, and I said it. I did not do that before.',
            'Lüft’s crying harder than she is.',
            'luft: Do you want to have dinner with us? Or is that, like, horrible?',
            'zange: It is horrible. What is for dinner?',
            'luft: Potatoes.',
            'zange: Okay.',
          ] },
      ] },
    ],
  },
  {
    // Only while she's a friend. If she's the one you're pushing, she isn't going to come and say this.
    id: 'khan.poly.luft', trigger: 'turn', group: 'kPoly', priority: 64, chance: 0.6,
    title: 'OPEN THE DOOR',
    when: all(ZANGE, SPARK('luft'), W, PEACE, JAPAN, { here: 'luft' }, { notFlag: 'luftShutOut' }, any(not(SWORN), { flag: 'oathAfter', eq: 'drop' }), { notFlag: 'k_poly' }, since('zange', 3)),
    beats: [
      'There’s a terrible banging at your door. It’s ten at night, and Zange has gone out for milk.',
      'player: Who dares?!',
      'luft: Me! Open the fucking door!',
      'It’s Lüft, in her training jacket, with her hair stuck to her face. She’s run all the way here.',
      'player: What have I done?!',
      { if: { flag: 'dormD' }, then: ['luft: You moved out!', 'player: That was ages ago!'], else: ['luft: You went to live in a church!', 'player: They threw me out of school!'] },
      'luft: I know! And I was fine! I was totally fine! And then I saw you two at the station, and you had your arm around her, and I wanted to throw up!',
      'You used to share a room with her, and you’ve never seen her this upset about something that wasn’t a race.',
      'player: Are you ill?',
      'luft: I’m jealous, you moron! I like you! I’ve liked you for ages, and I was too stupid to notice, and now you’re with her!',
      'She’s crying so hard that she has to hold on to the door frame. You used to lie awake in 214 and listen to her breathe, and you’d thought that it was only you.',
      'player: But you were always telling me to shut up!',
      'luft: Because you never shut up! And now it’s so quiet that I can’t sleep!',
      'zange: Hello, Lüft. You are crying.',
      'Zange’s right behind her with the milk. Lüft jumps so badly that she hits her head on the frame.',
      'luft: Oh, fuck. How long have you been there?',
      'zange: Since moron.',
      'luft: I’m sorry. I shouldn’t have come. You’re so nice, and I’m being such a bitch.',
      'zange: I am angry. A little bit. But you are also my friend, so it is confusing.',
      'luft: Yeah. Fair enough.',
      'You love Zange. You also loved Lüft first, and you haven’t told either of them.',
      { prompt: 'They both turn around to look at you.', choice: [
        { text: '“I want to be with both of you!”', hint: 'Talk them into it. If it goes wrong, it hurts both of them.', check: { stat: 'charisma', dc: 380 },
          pass: [
            'player: I love Zange, and I’m not leaving her! But I’ve loved you since 214, Lüft, and I was a coward about it, and I’m sick of being a coward! I want to be with both of you! I shall be good to you! If I’m not, you can hit me with the drum!',
            'luft: You can’t just have two girlfriends, Khan.',
            'player: Why not?',
            'Lüft opens her mouth, and then she shuts it again. She looks at Zange.',
            'luft: ..Can she?',
            'zange: I must think.',
            'She thinks about it for a really long time, and you don’t dare to breathe. If she says no, then it’s no, and you’ll have to live with that.',
            'zange: I like Lüft. But I do not want that you forget me.',
            'player: I could never forget you! I love you!',
            'zange: Then yes. And if it is bad later, I say it.',
            'luft: Me, too. I’ll say it really loudly.',
            'You kiss Zange, and then you kiss Lüft. Her face is soaking wet, and she gets snot all over your collar.',
            'luft: Oh, gross. Sorry.',
            'player: I shall never wash it!',
            'luft: Please wash it.',
            { do: [{ flags: { k_poly: 'yes' }, rstage: { luft: 3 }, bond: { luft: 10, zange: 6 }, m: { stress: -10 } }, stampLz] },
          ],
          fail: [
            'player: Splendid! Then I’ll have both of you! The goddesses have been very generous to me!',
            'luft: Are you serious? She’s standing right there!',
            'player: She doesn’t mind! Do you, Zange?',
            'Zange’s heels have come together, and her chin’s gone up.',
            'zange: Is it an order?',
            'You feel sick. It took you so long to teach her that she can say no to you.',
            'player: No! It isn’t an order!',
            'zange: Then no.',
            'luft: I’m going home. I’m really sorry, Zange.',
            'She doesn’t say a word to you. Zange puts the milk away, and then she gets into her bed and turns her face to the wall.',
            { do: { flags: { k_poly: 'no' }, rstage: { luft: '=1' }, bond: { luft: -12, zange: -12 }, m: { stress: 14 }, queue: { id: 'khan.poly.sorry', in: 2 } } },
          ] },
        { text: '“I’m with Zange.”', hint: 'You stay with Zange. It’s over with Lüft before it’s started.', do: { flags: { k_poly: 'stay' }, rstage: { luft: '=1' }, bond: { zange: 12, luft: -4 }, m: { stress: 4 } },
          then: [
            'player: I’m with Zange. I love her. I’m sorry, Lüft.',
            'luft: Yeah. I know. I just had to say it, or I was going to explode.',
            'You used to dream about her saying it, and now you have to send her home. It’s horrible.',
            'zange: Do you want some milk?',
            'luft: ..Yeah. Okay.',
            'She drinks it in the doorway. Then she hugs Zange really hard, and she punches you in the arm.',
            'player: OW!',
            'luft: Night, Khan.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.poly.sorry', priority: 80,
    title: 'SORRY', when: all(W, FIT, { here: 'luft' }, { flag: 'k_poly', eq: 'no' }),
    beats: [
      'Lüft and Zange have been very polite to you for a month, and it’s horrible. You’d much rather be shouted at.',
      'You find them sitting outside with a bag of chips. They stop talking when they see you.',
      'player: I’ve come to apologize!',
      'luft: Go on, then.',
      { choice: [
        { text: '“I didn’t ask you what you wanted.”', do: { bond: { luft: 9, zange: 9 }, m: { stress: -10 } }, then: [
          'player: You both told me something difficult, and I made it all about me. It was selfish, and I’m sorry.',
          'luft: Yeah. It was.',
          'zange: I was not angry about the love. I was angry about the shouting.',
          'Lüft looks at you for a bit, and then she moves over.',
          'luft: Sit down. They’re seaweed.',
        ] },
        { text: '“I’ve written a hymn about it!”', do: { bond: { luft: 5, zange: 6 }, m: { stress: -6 } }, then: [
          'player: It has nine verses!',
          'luft: Khan. Just say sorry.',
          'player: ..I’m sorry.',
          'luft: Okay.',
          'zange: Can we hear the hymn?',
          'luft: No!',
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ ALL THREE OF YOU ═════════════════════════

const TOGETHER = [
  {
    id: 'khan.poly.people', trigger: 'turn', group: 'kPoly', priority: 57,
    title: 'WHAT THE PRIESTESS SAYS', when: all(WE, FIT, JAPAN),
    beats: [
      'You’re telling the priestess about the three of you. You’re ready for a fight about it, and you’ve brought Lüft and Zange along to win it.',
      'player: There are three goddesses! So it’s holy!',
      'priestess: I haven’t said anything yet, Khan.',
      'luft: She’s been practicing that one all morning.',
      'priestess: Are you all being honest with each other?',
      'zange: Yes. On Wednesday I said that I am sad, and they listened.',
      'You’re so proud of her that you nearly shout again.',
      'priestess: Then I’m glad. Who’s doing my gutters?',
      'One of the old women has been listening from the front row with her hand behind her ear.',
      'pilgrim: Two of them! Well! Which one’s the cook?',
      'zange: I make bread.',
      'luft: I make soup.',
      'player: She does not.',
      'luft: Hey!',
      { do: { bond: { luft: 4, zange: 4, priestess: 3 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'khan.poly.emee', trigger: 'turn', group: 'kPoly', priority: 57,
    title: 'WHAT EMEE SAYS', sub: 'The ger', when: all(WE, FIT, STEPPE),
    beats: [
      'You’re going to tell your grandmother about the three of you tonight. You’ve been dreading it all week.',
      'player: Emee, I love both of them, and they both love me.',
      'She puts her bowl down. She looks at Lüft, and then she looks at Zange, and she looks at their arms for a long time.',
      'emee: Good. One can milk, and one can carry.',
      'luft: What did she say?',
      'player: She’s very happy for us!',
      'zange: She said that I carry.',
      'You burst into tears, and your grandmother gives you a clip on the ear and some more mutton.',
      { do: { bond: { luft: 4, zange: 4, emee: 4 }, m: { stress: -12 } } },
    ],
  },
  {
    id: 'khan.poly.week', trigger: 'turn', group: 'kPoly', priority: 50, chance: 0.5,
    title: 'WHO GETS TUESDAY', when: all(WE, RACING, JAPAN),
    beats: [
      'Lüft’s made a calendar, so that it’s fair. There’s an L on the Mondays and a Z on the Tuesdays, and she’s been at it for an hour.',
      'player: And where am I?!',
      'luft: It’s who you’re having dinner with, dude.',
      'zange: What is with Sunday?',
      'player: Sunday belongs to the goddesses!',
      'luft: Fine. They get you until lunch.',
      'zange: I give Lüft my Tuesday. She has a race, and she is scared.',
      'luft: I’m not scared!',
      'She is. She hasn’t eaten since yesterday, and you hadn’t noticed. Zange did.',
      'luft: ..You don’t have to do that.',
      'zange: I know. I want to.',
      { choice: [
        { text: '“You’re supposed to fight over me!”', do: { bond: { luft: 6, zange: 6 }, rel: { 'luft:zange': 8 }, m: { stress: -6 } }, then: [
          'luft: Do you want to sit next to her, Zange?',
          'zange: No, thank you. Today she is very loud.',
          'player: I can HEAR you!',
        ] },
        { text: 'Make Lüft some dinner.', do: { bond: { luft: 9, zange: 5 }, rel: { 'luft:zange': 8 }, m: { stress: -6 } }, then: [
          'You make her noodles, and you stand over her until she’s eaten them. Zange stands on the other side.',
          'luft: This is so fucking creepy.',
          'zange: Two more bites, please.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.poly.hum', trigger: 'turn', group: 'kPoly', priority: 52, chance: 0.4,
    title: 'THE WRONG SONG', when: all(WE, FIT, PEACE, any({ seen: 'khan.poly.people' }, { seen: 'khan.poly.emee' })),
    beats: [
      'The three of you are washing the dishes after dinner, and you’re all in a good mood. Zange starts to hum.',
      'It’s the old song, the one that she counts to. She doesn’t notice that she’s doing it.',
      'Lüft drops her plate.',
      'luft: Stop it! Stop! I told you! I fucking told you not to do that!',
      'She has her hands over her ears, and she’s gone white, and then she’s out of the door.',
      'zange: I forgot. I was happy, and I forgot.',
      'It’s what Lüft heard behind her on the stairs, right before she was pushed. You’d forgotten about it, too.',
      { choice: [
        { text: 'Go after Lüft.', do: { bond: { luft: 7, zange: 2 } }, then: [
          'She’s sitting on the ground outside with her head between her knees. You sit down next to her, and for a change you don’t preach.',
          'luft: I know she didn’t mean it.',
          'player: She’s crying.',
          'luft: Shit. Is she?',
          'She gets up, and she goes back in ahead of you.',
        ] },
        { text: 'Stay with Zange.', do: { bond: { zange: 7, luft: 2 } }, then: [
          'You put your arms around her. She’s still holding a wet plate, and it goes all down your back.',
          'zange: Does she go away now?',
          'player: No! She’s gone outside to be angry, and then she’ll come back!',
          'You hope that it’s true. You’re so relieved when the door opens.',
        ] },
        { text: 'Order them to make up.', eejee: 'darley', words: ['Tell them.', 'Make it stop.', 'They’ll listen to you.'], do: { bond: { luft: -2, zange: -2 }, m: { stress: 5 } }, then: [
          'player: You will forgive each other at once! I command it!',
          'luft: (from outside) Shut the fuck up, Khan!',
          'That didn’t help. You pick up the bits of the plate, and you keep your mouth shut until she comes back in.',
        ] },
      ] },
      'Lüft’s eyes are red. She picks up her towel again, and she goes and stands right next to Zange.',
      'luft: Sorry I yelled.',
      'zange: Sorry that I hum.',
      'luft: Can you do a different one? Like, anything else?',
      'zange: I know the song from the supermarket. It is about fish.',
      'luft: Yeah. Do the fish one.',
      { do: { bond: { luft: 4, zange: 4 }, rel: { 'luft:zange': 12 }, m: { stress: -6 } } },
    ],
  },
  {
    // The way to Steady for both. Lüft's own (khan.luft.steady) needs the two of you to live together.
    id: 'khan.poly.steady', trigger: 'turn', group: 'kPoly', priority: 54, chance: 0.5,
    title: 'WHISPERING', when: all(WE, FIT, { bond: 'luft', gte: 75 }, { bond: 'zange', gte: 75 }, since('luft', 4), since('zange', 4)),
    beats: [
      'Lüft and Zange have been whispering all week. They stop when you come in.',
      'player: What were you talking about?',
      'zange: Nothing. It is a secret nothing.',
      'luft: Zange!',
      'You talked them both into this, and now you lie awake and worry that they like each other better. You hate being jealous. It’s giving you the runs.',
      'On Saturday morning your drum’s gone from its nail.',
      'player: THIEVES!',
      'You run outside in your socks. The two of them are sitting against the wall, and Lüft has your drum in her lap.',
      'luft: Goddesses, Khan! You weren’t supposed to be up yet!',
      'There’s a new skin on it. The old one was split, and you’ve been playing around the hole for months, because you couldn’t pay for another one.',
      'zange: I buy the skin. Lüft did the strings. She stabbed herself a lot.',
      'Lüft hides her thumbs. She hates that drum. It’s woken her up at five for years, and she’s bled all over it to make it louder.',
      'player: I thought that you were leaving me! I thought that you’d run away together!',
      { if: COUPLE,
        then: ['luft: What? Why would we do that? You’re here, dude!', 'zange: And the rice cooker.'],
        else: ['luft: What? We only ever talk about you! It’s really fucking boring!', 'zange: I like it.'] },
      'You’re crying so hard that you can’t see them.',
      'luft: Oh my– Come here. We love you, you idiot.',
      'zange: Yes. We both do.',
      { choice: [
        { text: 'Hug them both.', do: { bond: { luft: 7, zange: 7 }, m: { stress: -14 } }, then: [
          'You get one of them in each arm, and you squeeze as hard as you can.',
          'luft: Ow! Khan! The needle!',
        ] },
        { text: 'Play it.', do: { bond: { luft: 7, zange: 7 }, m: { stress: -10, heresy: -4 } }, then: [
          'You play it with two fingers, because of Lüft’s ears. It sounds wonderful.',
          'luft: You can do it a bit louder than that.',
          'player: Can I?!',
          'luft: A BIT!',
        ] },
      ] },
      { do: { rstage: { luft: 4, zange: 4 }, rel: { 'luft:zange': 10 } } },
    ],
  },

  // ── evenings, dates and races ──
  { id: 'khan.poly.e.luft', pool: 'evening:luft', once: false, cooldown: 4, weight: 9, card: false, title: 'LÜFT AND ZANGE', when: all(WE, FIT), beats: [{ random: [
    ['After dinner Lüft falls asleep on your left shoulder, and Zange falls asleep on your right one. You’re sitting against the wall, and you need the toilet.', 'player: (whispering) Goddesses, give me strength.', 'luft: (asleep) Shut up.'],
    ['Lüft wants to do your hair, and so does Zange. You end up with one neat braid and one that looks like a rope.', 'luft: You look like two different people.', 'player: Two BEAUTIFUL people!'],
    ['Lüft’s teaching Zange how to play chess. Zange only moves the pawns.', 'luft: You’ve got other ones, you know.', 'zange: The small ones want to go.', 'Lüft lets her get one all the way across. She doesn’t let you do that. You’re furious.'],
    ['You’re fighting with Lüft about who takes the trash out. You’ve been at it for a quarter of an hour, and Zange’s come back in with her jacket on.', 'zange: I have done it already.', 'luft: ..Thanks, Zange.', 'zange: You can go on.'],
  ] }, { do: { bond: { luft: 2, zange: 2 }, m: { stress: -7 } } }] },
  { id: 'khan.poly.e.zange', pool: 'evening:zange', priority: 10, once: false, cooldown: 4, card: false, title: 'ZANGE AND LÜFT', when: all(WE, FIT), beats: [{ random: [
    ['You’re late. They’ve left your dinner on the stove, and they’ve each written you a note.', '~ “It’s cold now and that’s your fault”', '~ “The dinner is here. I am not angry. Lüft is angry”', 'You eat it standing up. It’s delicious, and they’ve both waited up for you.'],
    ['zange: Which one of us did you love first?', 'luft: Don’t answer that.', 'zange: Why?', 'luft: Because she’ll answer it.', 'You shut your mouth again. It’s really difficult.'],
    ['There’s one roll left from dinner. Zange says that she isn’t hungry, and Lüft says that she isn’t hungry, and they push it back and forth across the table.', 'You eat it.', 'luft: Khan!', 'player: You said that you weren’t hungry!'],
    ['Zange’s cold, so Lüft’s given her a jacket. Now Lüft’s cold, so you give her yours. You sit there in your shirt with your teeth knocking together, and you’re very happy.', 'zange: Khan is blue.', 'player: It’s LOVE!'],
  ] }, { do: { bond: { luft: 2, zange: 2 }, m: { stress: -7 } } }] },
  { id: 'khan.poly.date', pool: 'date', priority: 22, once: false, cooldown: 4, chance: 0.6, title: 'A DATE FOR THREE', sub: '{date}',
    when: all(WE, FIT, JAPAN, { fn: (ctx) => ['bakery', 'planetarium', 'aquarium', 'okubo', 'riverbank'].includes(ctx.date?.id) }), beats: [
      { if: { target: 'luft' },
        then: ['You’ve asked Lüft out, and she’s brought Zange.', 'luft: She was just sitting there! I felt bad!'],
        else: ['You’ve asked Zange out, and she’s brought Lüft.', 'zange: She said that she is fine. She was not fine.'] },
      { random: [
        ['An old lady on the train wants to know if the three of you are sisters.', 'zange: No. Khan is our girlfriend.', 'stranger: Both of you? Good for her!', 'Lüft gets off at the wrong stop, because she can’t bear it.'],
        ['You all squeeze into a photo booth that’s made for two people. Most of the pictures are of your ear.', 'luft: That’s the best one of you I’ve ever seen.', 'Zange cuts them up so that you’ve each got one. You’re going to be buried with yours.'],
        ['It rains on the way home, and you’ve only got one umbrella. Lüft holds it over Zange, and Zange holds it over you, and you push it back over Lüft, and you all get soaked.', 'luft: This is so stupid. Just run!'],
        ['You hold hands with both of them, and that takes up the entire sidewalk. A man has to get off his bicycle.', 'luft: Khan, let go. He can’t get past.', 'player: He can go AROUND!'],
      ] },
      { do: { bond: { luft: 3, zange: 3 }, m: { stress: -6 } } },
    ] },
  { id: 'khan.poly.race', pool: 'race:after', once: false, cooldown: 6, priority: 7, chance: 0.6, card: false, title: 'THE BANNER', sub: 'After the {race}', when: all(WE, FIT, JAPAN), beats: [
    'Lüft and Zange have made you a banner. You could see it from the gate. It says GO KHA, because they ran out of cloth.',
    { if: { lastRace: { won: true } }, then: [
      'luft: You won! You were dead last, and then you fucking won!',
      'zange: I screamed. My voice is broken now.',
      'Lüft had to stand next to the loudspeakers all afternoon to hold her end up. You kiss her on both ears, and then you do Zange’s, so that it’s fair.',
    ], else: [
      'luft: That was horrible to watch.',
      'zange: We can make another banner.',
      'player: What would it say?',
      'zange: Go more fast.',
      'You laugh so hard that you forget to be angry about it.',
    ] },
    { do: { bond: { luft: 2, zange: 2 }, m: { stress: -6 } } },
  ] },
];

// ═════════════════════════ LÜFT AND ZANGE ═════════════════════════
// They can fall for each other as well, a couple of months after Khan has them both. It goes like König and Caviar in
// Lüft's career. Khan sees it first (notice), and she pushes it, keeps them apart, or leaves it to a coin toss.
// lzFate 'together' gets there on its own (together). 'apart' stalls, and she gets one last go at it (stall). When
// they're together she can split them up with a lie (break), and she can own up to it (after).
// Flags: lzFate 'together' | 'apart', lzPushed, lzBlocked, lzTogether, lzBroken, lzAt (the turn of the last step).

const EACH_OTHER = [
  {
    id: 'khan.lz.notice', trigger: 'turn', group: 'kPoly', priority: 56, chance: 0.5,
    title: 'THEY WENT WITHOUT YOU', when: all(WE, FIT, { here: 'luft' }, { notFlag: 'lzFate' }, sinceLz(4)),
    beats: [
      { if: STEPPE,
        then: ['You’ve had the runs since Thursday, so Lüft and Zange had to go into Mörön for the flour without you. You’re wrapped in a blanket by the door when they get back.'],
        else: ['You’ve had the runs since Thursday, so Lüft and Zange had to go to the movies without you. You’re wrapped in a blanket at the window when they get back.'] },
      'They’re holding hands. They hold hands with you all the time, but you haven’t seen them do it with each other before, and your stomach turns over again.',
      'Then Lüft sees you, and she lets go so fast that she punches herself in the leg.',
      'luft: Hey! You’re up! Did you drink your water?',
      'player: You were holding hands!',
      'luft: It was dark!',
      'zange: It is four o’clock.',
      'luft: Zange!',
      'Lüft’s gone red, all the way up to her ears. You’d thought that she only did that for you.',
      'zange: Her hand was cold, so I took it. Then it was not cold, and I did not give it back.',
      { prompt: 'Lüft’s looking at her shoes.', choice: [
        { text: '“Do you like each other?”', hint: 'Push them together.', do: [{ flags: { lzFate: 'together', lzPushed: true }, bond: { luft: 5, zange: 5 }, rel: { 'luft:zange': 15 }, m: { stress: 4 } }, stampLz],
          then: [
            'luft: What? No! I mean, yeah, she’s great, she’s– I’m with you, Khan!',
            'player: You can be with me and like her! I do it all day long!',
            'zange: I like her.',
            'luft: ..You do?',
            'zange: Yes. I look at her a lot. She does not notice, so I look more.',
            'Lüft’s staring at Zange with her mouth open. You’re jealous, and it hurts, but you love both of them, and you’d have to be blind not to see it.',
            'player: Well, go on! Find out!',
            'luft: You can’t order us to have a crush, dude!',
            'player: I’m not ORDERING! I’m ENCOURAGING!',
          ] },
        { text: 'Ask them how it was.', hint: 'Leave it to them.', do: stampLz,
          then: [
            { if: STEPPE,
              then: ['zange: A camel ate Lüft’s hat.', 'luft: I loved that hat!'],
              else: ['zange: The dog died.', 'luft: I cried so hard that a little kid gave me her popcorn.'] },
            'They go and start on the dinner. You don’t say anything about the hands. You think about them a lot, though, and you can’t work out if you’re jealous or happy.',
            { random: [[{ do: { flags: { lzFate: 'together' } }, silent: true }], [{ do: { flags: { lzFate: 'apart' } }, silent: true }]] },
          ] },
        { text: '“You’re MY girlfriends!”', hint: 'Keep them apart.', do: [{ flags: { lzFate: 'apart', lzBlocked: true }, bond: { luft: -5, zange: -5 }, rel: { 'luft:zange': -10 }, m: { stress: 8 } }, stampLz],
          then: [
            'player: You’re MINE! The pair of you! You aren’t supposed to start on each other!',
            'luft: Dude. You’ve got two girlfriends.',
            'player: That’s DIFFERENT!',
            'luft: How?',
            'It isn’t, and you know that it isn’t.',
            'player: It just is!',
            'zange: Did I do a wrong thing?',
            'luft: No. You didn’t.',
            'Lüft’s glaring at you. They both put their hands in their pockets, and you feel like a pig, and you don’t take it back.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.lz.together', trigger: 'turn', group: 'kPoly', priority: 60, chance: 0.7,
    title: 'YOU CAN YELL AFTER', when: all(WE, FIT, { here: 'luft' }, { flag: 'lzFate', eq: 'together' }, { notFlag: 'lzTogether' }, any(sinceLz(4), all({ flag: 'lzPushed' }, sinceLz(1)))),
    beats: [
      'Lüft and Zange are sitting next to each other with their hands folded. They’ve made you tea. You’re scared to death.',
      'player: Who’s died?!',
      'zange: All are good. Please sit.',
      'luft: We’ve got to tell you something, and you can yell after.',
      'player: I’ll yell NOW!',
      'luft: I kissed Zange.',
      'zange: I kissed Lüft first. She was slow.',
      'luft: I was working up to it!',
      { if: { flag: 'lzPushed' },
        then: ['player: I TOLD you to find out!', 'luft: Yeah, you did. I’ve been shitting myself about it ever since.'],
        else: ['player: WHEN?!', 'luft: Like, half an hour ago. We were doing the dishes, and she had foam on her ear, and she looked really nice. We didn’t want to not tell you.'] },
      'zange: I love her. I love you, too. I checked, and it is not less.',
      'You’re jealous, and you’re so happy for them, and you’re crying into the tea.',
      'luft: Shit. Is that good crying?',
      { card: 'TOGETHER', sub: 'Eureka Lüft · Zange' },
      { do: [{ flags: { lzTogether: true }, rel: { 'luft:zange': 20 } }, stampLz], silent: true },
      { choice: [
        { text: '“I’m going to tell EVERYONE!”', do: { bond: { luft: 8, zange: 8 }, m: { stress: -9 } }, then: [
          'luft: Please don’t.',
          { if: STEPPE,
            then: ['You’re already outside.', 'player: MY GIRLFRIENDS ARE IN LOVE WITH EACH OTHER!', 'All of the goats look up. Your grandmother comes around the side of the ger with a bucket.', 'emee: I’ve got eyes, Khan. Who’s milking?'],
            else: ['You’ve already got the window open.', 'player: MY GIRLFRIENDS ARE IN LOVE WITH EACH OTHER!', 'stranger: (outside) Good for them! Go to bed!'] },
        ] },
        { text: '“Do you still want me?”', do: { bond: { luft: 10, zange: 10 }, m: { stress: -6 } }, then: [
          'It comes out tiny, and you hate how it sounds.',
          'luft: What? Khan! Of course we do!',
          'zange: You are the first person that I loved. I do not stop.',
          'luft: Come here, you idiot.',
          'They each take one of your hands, and then they take each other’s, so that it goes all the way around. Your tea gets knocked over, and they don’t let go of you to wipe it up.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.lz.stall', trigger: 'turn', group: 'kPoly', priority: 60, chance: 0.5,
    title: 'THANK YOU FOR THE SALT', when: all(WE, FIT, { here: 'luft' }, { flag: 'lzFate', eq: 'apart' }, { notFlag: 'lzTogether' }, sinceLz(4)),
    beats: [
      'Lüft’s being weird around Zange. She won’t sit next to her, and this morning she said thank you for the salt, and then she said it again, and then she went outside without her shoes on.',
      'You find her around the back with her forehead against the wall.',
      'player: What has she done to you?!',
      'luft: Nothing! She’s so nice! It’s horrible!',
      'player: Then what’s the matter?!',
      'luft: I’ve got a crush on her, okay? Don’t yell. She’ll hear you.',
      'You’ve been waiting for this since you saw them holding hands. It still hurts a bit.',
      'luft: And I can’t ask her. What if she only says yes to be polite?',
      'You know all about that one. You’ve lain awake over it yourself.',
      { if: { flag: 'lzBlocked' }, then: ['luft: And you said that she’s yours, so.'] },
      { choice: [
        { text: '“Go and tell her!”', if: { notFlag: 'lzBlocked' }, hint: 'Push them together.', do: [{ flags: { lzFate: 'together', lzPushed: true }, bond: { luft: 6 }, rel: { 'luft:zange': 10 }, m: { stress: 3 } }, stampLz],
          then: [
            'player: She can say no! I taught her how, and she’s MARVELOUS at it! If she doesn’t want you, you’ll know!',
            'luft: Wow. Thanks.',
            'player: And if she does want you, then you’ll be happy! So GO! Find out!',
            'luft: I’ve got snot on me.',
            'You wipe her nose with your sleeve, and you push her in through the door.',
          ] },
        { text: '“I was wrong. Go and tell her.”', if: { flag: 'lzBlocked' }, hint: 'Push them together.', do: [{ flags: { lzFate: 'together', lzPushed: true, lzBlocked: false }, bond: { luft: 8, zange: 3 }, rel: { 'luft:zange': 10 }, m: { stress: 2 } }, stampLz],
          then: [
            'player: I was jealous, and I said a selfish thing. She doesn’t belong to me, and you don’t, either. Go and find out!',
            'luft: ..I kind of do, though.',
            'player: Then you can kind of belong to her as well!',
            'Lüft wipes her nose on her wrist. She hugs you so hard that your back clicks, and then she goes in.',
          ] },
        { text: 'Give her a hug.', hint: 'Leave it.', do: { bond: { luft: 5 }, m: { stress: -3 } },
          then: [
            'luft: You’re not mad?',
            'player: No! A bit! I’ll get over it!',
            'You hold on to her until she’s stopped sniffing. She doesn’t tell Zange, and you don’t, either.',
          ] },
        { text: '“I don’t think she likes you like that.”', hint: 'Keep them apart.', do: { flags: { lzBlocked: true }, bond: { luft: -2 }, rel: { 'luft:zange': -15 }, m: { stress: 9 } },
          then: [
            'luft: ..Did she say that?',
            'player: No.',
            'luft: Right. Okay. Yeah, I figured.',
            'You’ve seen what Zange’s ears do when Lüft comes in, and you don’t tell her. You feel sick about it all through dinner.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.lz.towel', trigger: 'turn', group: 'kPoly', priority: 51, chance: 0.4,
    title: 'THE TOWEL', when: all(COUPLE, FIT, sinceLz(2)),
    beats: [
      'Lüft and Zange are having their first fight as girlfriends. It’s about a towel.',
      'luft: If it bugs you, just tell me! Don’t fold it at me!',
      'zange: I did not fold it at you.',
      'luft: You did the corners really hard!',
      'player: STOP! I shall be the judge!',
      'luft: No!',
      'zange: No, thank you.',
      'You’ve been in all of the fights around here up to now, and you don’t know what to do with your hands.',
      { choice: [
        { text: 'Go outside.', do: { bond: { luft: 6, zange: 6 }, rel: { 'luft:zange': 6 }, m: { stress: -5 } }, then: [
          'You stand outside and bite your sleeve. It takes them ten minutes.',
          'luft: (inside) I’m sorry about the towel.',
          'zange: (inside) I folded it at you. A little bit.',
          'luft: (inside) I knew it!',
          'They’re both laughing. You’re so proud of them that you forget to go back in.',
        ] },
        { text: 'Judge them.', do: { bond: { luft: 4, zange: 4 }, m: { stress: -7 } }, then: [
          'player: I find the TOWEL guilty!',
          'You throw it outside. It lands in a puddle.',
          'luft: Khan! That was my last clean one!',
          'zange: I washed it for one hour.',
          'They aren’t angry with each other any more, because they’re both angry with you.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.lz.break', trigger: 'turn', group: 'kPoly', priority: 51, chance: 0.4,
    title: 'THE JOKE', when: all(COUPLE, FIT, sinceLz(3)),
    beats: [
      'Lüft and Zange are laughing so hard that they can’t stand up. You only went out for five minutes.',
      'player: What’s so funny?!',
      'luft: It’s the fish song– She did the voice–',
      'zange: If I explain it, it is not funny.',
      'They start up again. You laugh along so that you won’t be left out, and it hurts your throat. You used to be the only one who could make Lüft laugh like that.',
      'Zange goes to see to the rice, and Lüft wipes her eyes and looks at you.',
      'luft: Hey. Are you okay?',
      { choice: [
        { text: '“I’m jealous!”', do: { bond: { luft: 8, zange: 8 }, m: { stress: -9 } }, then: [
          'luft: Oh. Okay. What do you need?',
          'player: I don’t KNOW!',
          'luft: Zange! Khan’s jealous!',
          'zange: I come! I bring the rice!',
          'They sit down on either side of you, and Zange does the voice. It’s the stupidest thing that you’ve heard in your life, and you laugh until you get the hiccups.',
        ] },
        { text: '“I’m FINE!”', do: { m: { stress: 7 } }, then: [
          'luft: You’re doing the smile.',
          'player: What smile?!',
          'luft: The one with all of the teeth. You can tell me later, if you want.',
          'You don’t tell her. You play your drum until it stops hurting.',
        ] },
        { text: '“She’s only nice to you because she’s sorry.”', hint: 'Split them up. It’s a lie.', do: { flags: { lzBroken: true }, rel: { 'luft:zange': -40 }, m: { stress: 14 }, queue: { id: 'khan.lz.after', in: 1 } }, then: [
          'luft: What?',
          'player: About the stairs. She still counts them at night. She’d say yes to anything that you asked her.',
          'It isn’t true. Zange’s mad about her, and you know that better than anyone.',
          'Lüft puts her hand on the back of her head, where the scar is.',
          'luft: Fuck. I’m so stupid. I thought that she actually…',
          'She doesn’t finish it. She goes out without her jacket, and you let her go.',
        ] },
      ] },
    ],
  },
  {
    // Queued by THE JOKE, a turn later.
    id: 'khan.lz.after', priority: 80,
    title: 'TWO THINGS', when: all(WE, { flag: 'lzBroken' }),
    beats: [
      'Lüft broke up with Zange on Tuesday. She was very kind about it, and now neither of them will eat.',
      'Zange’s come to find you. She’s standing with her heels together and her hands flat against her legs.',
      'zange: Lüft says that I am only sorry. I am sorry. But I also love her. It is two things.',
      'player: Yes.',
      'zange: I think I said it wrong. You speak better than me. What did I say wrong?',
      'You can’t look at her.',
      { choice: [
        { text: '“I lied to Lüft.”', hint: 'Put it right. They’ll both be furious with you.', do: [{ flags: { lzBroken: false }, rel: { 'luft:zange': 45 }, bond: { luft: -15, zange: -15 }, m: { stress: -4 } }, stampLz], then: [
          'player: You didn’t say anything wrong. I told her that, and it was a lie. I was jealous.',
          'zange: You lied about me.',
          'player: Yes.',
          'zange: That is very bad, Khan.',
          'She takes you by the sleeve, and she walks you over to Lüft, and she makes you say it again.',
          'luft: I cried about that! I gave her back her fucking hat!',
          'Lüft throws a shoe at you, and you deserve it. Then she grabs Zange and holds on to her, and the two of them don’t say a word to you until Sunday.',
        ] },
        { text: '“Nothing. You said it right.”', hint: 'Don’t tell her what you did.', do: { m: { stress: 14 } }, then: [
          'zange: Then why?',
          'player: I don’t know.',
          'zange: Okay. I think about it some more. Thank you for the help.',
          'You wait until she’s gone, and then you go outside and throw up.',
        ] },
      ] },
    ],
  },
  { id: 'khan.lz.e.luft', pool: 'evening:luft', once: false, cooldown: 4, weight: 9, card: false, title: 'LÜFT AND ZANGE', when: all(COUPLE, FIT), beats: [{ random: [
    ['Lüft’s written Zange a love letter, and she wants you to check it. It says “You’re really good.”', 'player: Is that ALL?!', 'luft: I crossed out the rest! It was embarrassing!', 'Zange reads it, and she folds it up and puts it in her shoe.', 'zange: So it does not get lost.'],
    ['You come in, and Lüft and Zange are kissing. Lüft jumps so badly that she hits her head on the shelf.', 'luft: Goddesses! Knock!', 'player: I LIVE here!', 'zange: Do you want one also?', 'You do. You get one on each cheek, and Lüft’s still rubbing her head.'],
    ['Lüft’s cold, and so is Zange, and they’ve both gotten in under your coat while you’re wearing it.', 'luft: Stop moving. You’re letting the air in.', 'player: I’m BREATHING!', 'zange: Do it less.'],
  ] }, { do: { bond: { luft: 2, zange: 2 }, m: { stress: -7 } } }] },
  { id: 'khan.lz.e.zange', pool: 'evening:zange', priority: 11, once: false, cooldown: 4, card: false, title: 'ZANGE AND LÜFT', when: all(COUPLE, FIT), beats: [{ random: [
    ['zange: Lüft says that I am pretty. Is it true?', 'player: Of COURSE it’s true! I tell you that all the time!', 'zange: Yes. But you say it to the bus also.', 'luft: She’s got you there.'],
    ['Zange’s teaching Lüft how to fold a shirt. Lüft’s looks like a dead bird.', 'zange: It is very good.', 'luft: You’re lying.', 'zange: Yes.', 'She’s only just learned how to do that. Lüft’s so proud of her that she kisses her on the forehead.'],
    ['You’ve left your socks in the door again. You used to be able to get Zange on your side.', 'luft: It’s disgusting, Khan.', 'zange: I agree with Lüft.', 'player: TRAITOR!', 'They’re holding hands under the table about it, and you’re far too happy to stay angry.'],
  ] }, { do: { bond: { luft: 2, zange: 2 }, m: { stress: -7 } } }] },
];

// ═════════════════════════ LÜFT ═════════════════════════

const WITH_LUFT = [
  {
    id: 'khan.love.l.eggs', trigger: 'turn', group: 'luftArc', priority: 51, chance: 0.5,
    title: 'TWELVE EGGS', when: all(LUFT, JAPAN, FIT, { bond: 'luft', gte: 70 }, since('luft', 3)),
    beats: [
      'Lüft’s calling you from the supermarket. She wants to know if you need eggs.',
      'player: Get twelve! Get the brown ones!',
      'luft: Okay. See you in a bit. Love you.',
      'Neither of you says anything.',
      'luft: Oh, shit.',
      'She hangs up.',
      'She’s never said that to you before, and she’s gone and said it by accident, after the eggs. You run all the way to the supermarket, and you don’t stop for the lights.',
      'player: EUREKA LÜFT! SAY IT AGAIN!',
      'All of the people in the vegetables turn around. Lüft’s trying to hide behind the cabbages.',
      'luft: No! Go away! I’m shopping!',
      { choice: [
        { text: '“Say it to my face!”', do: { bond: { luft: 9 }, rivalry: { luft: 3 }, m: { stress: -10 } }, then: [
          'luft: I love you! Okay?! I love you, and you’re sweating on the tomatoes!',
          'You’ve waited so long to hear it that you feel dizzy.',
          'player: I love you, too!',
          'luft: I know! Everybody knows! You told the bus!',
        ] },
        { text: '“I love you.”', do: { bond: { luft: 11 }, m: { stress: -12 } }, then: [
          'You don’t shout it. She comes out from behind the cabbages to check that you’re all right.',
          'luft: ..I love you, too. I wasn’t going to do it on the phone. I was going to do it properly.',
          'player: When?',
          'luft: I don’t know! Not today! I haven’t washed my hair!',
        ] },
      ] },
      'You kiss her, and she drops the eggs.',
      'stranger: You’ll have to pay for those.',
    ],
  },
  {
    id: 'khan.love.l.asked', trigger: 'turn', group: 'luftArc', priority: 49, chance: 0.35,
    title: 'IF THEY TOLD YOU TO', when: all(LUFT, FIT, { bond: 'luft', gte: 72 }, since('luft', 5), any(STEPPE, { seen: 'khan.love.l.eggs' })),
    beats: [
      'You’re sitting outside with Lüft after your evening prayers. She hasn’t said a word for ten minutes, and she’s chewing on her thumb.',
      'player: What is it?',
      'luft: If they told you to leave me, would you do it?',
      'player: Who?',
      'luft: You know who. Your goddesses.',
      'You’ve done what they’ve told you to since you were a child. Lüft’s watched you do it, and she’s scared of it.',
      { choice: [
        { text: '“No.”', do: { bond: { luft: 12 }, m: { heresy: 8, stress: -4 } }, then: [
          'It’s out before you’ve thought about it, and your hands go cold. They’ll have heard that.',
          'luft: Really?',
          'player: Really. I’d tell them to ask me for something else.',
          'Lüft puts her face in your shoulder. You can feel her crying, and you hold on to her with both arms.',
          'luft: I thought you were going to say yes.',
        ] },
        { text: '“They wouldn’t ask me that.”', do: { bond: { luft: 1 }, m: { stress: 5 } }, then: [
          'luft: That’s not what I asked you.',
          'player: They love you! I’ve told them all about you!',
          'luft: Okay, Khan.',
          'She kisses you on the cheek and goes in. You didn’t answer her, and she noticed.',
        ] },
        { text: '“Yes.”', eejee: 'byerley', words: ['Don’t lie to her.', 'Say it.', 'She asked you.'], do: { bond: { luft: -12 }, m: { heresy: -8, stress: 12 } }, then: [
          'luft: Wow. Okay.',
          'player: You asked me! I’m being honest!',
          'luft: You could’ve just fucking lied!',
          'She goes in, and she shuts the door in your face. You pray until it gets light, and you beg them not to ask you for her.',
        ] },
      ] },
    ],
  },
  { id: 'khan.love.l.cup', pool: 'social:luft', once: true, card: false, title: 'THE WAITRESS', when: all(LUFT, JAPAN, FIT), beats: [
    'You’re out for coffee with Lüft. The waitress keeps coming back to your table, and she hasn’t looked at you yet.',
    'luft: Huh. There’s a phone number on my cup.',
    'player: WHOSE?!',
    'luft: I think it’s hers.',
    'You’re so jealous that your ears are hot.',
    { choice: [
      { text: 'Eat the cup.', do: { bond: { luft: 6 }, rivalry: { luft: 2 }, m: { energy: -3, stress: -4 } }, then: [
        'It’s only paper. You eat all of it, and you look the waitress in the eye while you’re chewing.',
        'luft: There was still coffee in that!',
        'player: She is TAKEN!',
        'luft: You’re going to be so sick.',
      ] },
      { text: '“Do you like her?”', do: { bond: { luft: 7 }, m: { stress: -5 } }, then: [
        'luft: What? No. I don’t even know her.',
        'player: She’s very pretty. She has good arms.',
        'luft: I don’t want good arms. I want you, dude.',
        'player: I have EXCELLENT arms!',
        'luft: Yeah, okay. Those, too.',
      ] },
    ] },
  ] },
  { id: 'khan.love.l.carry', pool: 'social:luft', once: true, card: false, title: 'HER LEGS HAVE STOPPED', when: all(LUFT, JAPAN, RACING), beats: [
    'Lüft’s done hills all day, and her legs have stopped working two streets from home. She’s sitting on the curb.',
    'luft: Go on without me.',
    'player: Never!',
    'You put her on your back. She’s a lot heavier than she looks, and you’d sooner die than say so.',
    'luft: Am I heavy?',
    'player: You’re a feather!',
    'luft: You’re wheezing.',
    'player: I’m PRAYING!',
    'She laughs into the back of your neck, and she holds on tighter. You like it so much that you go around the block again.',
    'luft: Khan, that was our door.',
    { do: { bond: { luft: 7 }, stats: { strength: 4 }, m: { stress: -7 } } },
  ] },
  { id: 'khan.love.l.ears', pool: 'evening:luft', once: true, card: false, title: 'HER EARS', when: all(LUFT, FIT, { bond: 'luft', gte: 70 }), beats: [
    { if: STEPPE,
      then: ['The neighbor’s been around on his motorcycle again. Lüft’s lying with her head in your lap and her eyes shut, and she’s been like that since dinner.'],
      else: ['They were drilling up the road all day. Lüft’s lying with her head in your lap and her eyes shut, and she’s been like that since dinner.'] },
    'luft: You can touch them, if you want. Just don’t press.',
    'She means her ears. She doesn’t let people near them. She doesn’t even let the doctor.',
    'You break cups just by picking them up, and you’re terrified that you’ll hurt her. You do it with one finger, very slowly. After a while her shoulders come down.',
    'luft: That’s nice. Are you holding your breath?',
    'player: Yes!',
    'luft: Khan. Breathe.',
    { do: { bond: { luft: 8 }, m: { stress: -9 } } },
  ] },
  { id: 'khan.love.l.nights', pool: 'evening:luft', once: false, cooldown: 6, weight: 7, card: false, title: 'LÜFT', when: all(LUFT, FIT), beats: [{ random: [
    ['You’ve got a blister on your heel as big as an egg, and you want Lüft to see it.', 'luft: No.', 'player: It’s MAGNIFICENT!', 'luft: ..Okay, show me. Oh, that’s disgusting. Can I pop it?'],
    ['Lüft’s reading to you from her murder book. She does all of the people in the same voice, and you can’t tell who’s dead.', 'luft: The uncle.', 'player: Which one’s the uncle?', 'luft: The dead one.'],
    [{ if: { seen: 'khan.love.l.eggs' }, then: ['player: Are you asleep?', 'luft: Yes.', 'player: I love you!', 'luft: I love you, too. Shut up.'], else: ['player: Are you asleep?', 'luft: Yes.', 'player: What are you dreaming about?', 'luft: Silence.'] }],
    ['Lüft’s in a terrible mood, and she won’t say why. You sit down on the floor next to her and hold her foot, because it’s the closest part of her.', 'luft: What are you doing?', 'player: I’m being supportive!', 'luft: ..Can you do the other one?'],
  ] }, { do: { bond: { luft: 3 }, m: { stress: -6 } } }] },
];

// ═════════════════════════ ZANGE ═════════════════════════

const WITH_ZANGE = [
  {
    // She's said it already if she was the one who came to tell you (khan.poly.zange).
    id: 'khan.love.z.bag', trigger: 'turn', group: 'zLove', priority: 53, chance: 0.6,
    title: 'DO YOU WANT A BAG', sub: 'The bakery behind Fuchū station', when: all(ZANGE, BAKERY, since('zange', 3), not({ seen: 'khan.poly.zange' })),
    beats: [
      'You tell Zange that you love her all the time, and she says thank you. You’ve told yourself that you don’t mind. You mind a lot.',
      'You’re in the line at her bakery, because you like to watch her do the register. The people behind you are late for work.',
      'zange: One melon bread is 120 yen. I love you. Do you want a bag?',
      'player: ..What?',
      'zange: A bag. It is free.',
      'player: BEFORE that!',
      'zange: 120 yen.',
      'player: AFTER that!',
      'zange: Oh. I love you. I was not sure if it is the right word, so I waited. This morning I am sure.',
      'Your eyes are swimming. You’d been so scared that she only said yes to you to be polite.',
      { choice: [
        { text: 'Climb over the counter.', do: { bond: { zange: 9 }, m: { stress: -10 } }, then: [
          'You’ve got one knee in the rolls.',
          'zange: No! It is clean here!',
          'You get down again, and you kiss her across the register. The drawer pops out and hits you in the ribs.',
        ] },
        { text: '“I love you! And I DO want a bag!”', do: { bond: { zange: 10 }, m: { stress: -12 } }, then: [
          'She puts the bread in the bag for you. She’s smiling so much that she gives you back more money than you paid.',
          'player: This is too much!',
          'zange: Yes. I am very happy.',
        ] },
      ] },
      'stranger: Congratulations. Can I get two rolls, please?',
    ],
  },
  {
    id: 'khan.love.z.longer', trigger: 'turn', group: 'zLove', priority: 49, chance: 0.5,
    title: 'LONGER', when: all(ZANGE, since('zange', 2)),
    beats: [
      'You’re doing your accounts, and Zange’s been standing next to you for a while with her arms by her sides.',
      'player: What is it?',
      'zange: I want something. I practice how to say it.',
      'It took her a long time to learn that she’s allowed to say no. She’s even worse at this one.',
      'zange: I want that you hug me. If you have time.',
      'player: I have TIME!',
      'You knock the ink over getting up. You squeeze her the way that you squeeze everything.',
      'zange: Not so hard.',
      'player: Sorry!',
      'zange: Now it is good.',
      'You let go after a bit, because that’s how long a hug is.',
      'zange: Longer.',
      'She’s never asked you for more of anything before. You could cry.',
      { choice: [
        { text: '“How long?”', do: { bond: { zange: 8 }, m: { stress: -10 } }, then: [
          'zange: Until the rice is ready.',
          'The rice takes twenty minutes. Your back hurts, and your nose itches, and you don’t move.',
          'zange: Now it is ready. Thank you.',
          'player: We could make more rice!',
        ] },
        { text: 'Hug her until she lets go.', do: { bond: { zange: 8 }, m: { stress: -12 } }, then: [
          'She doesn’t let go. The rice starts to burn, and you can both smell it.',
          'zange: The rice.',
          'player: Damn the rice!',
          'zange: Okay.',
        ] },
      ] },
    ],
  },
  { id: 'khan.love.z.shop', pool: 'social:zange', priority: 10, once: true, title: 'HER GIRLFRIEND', when: all(ZANGE, JAPAN), beats: [
    'Zange needs new shoes for work, and you’ve come along to frighten the salesman.',
    'stranger: And is this your sister?',
    'zange: No. This is Khan. She is my girlfriend. She is loud, but she is nice.',
    'People have introduced you as a problem before, and as a warning. You’ve never been introduced like that, and you have to go and look at the sandals for a minute.',
    'zange: Are you crying?',
    'player: NO!',
    'zange: She is crying. It is okay.',
    'stranger: ..What size were you looking for?',
    { do: { bond: { zange: 7 }, m: { stress: -9 } } },
  ] },
  { id: 'khan.love.z.count', pool: 'evening:zange', priority: 12, once: true, title: 'COUNT ME', when: all(ZANGE, PEACE), beats: [
    'Zange’s awake. You can hear her whispering in the dark, and you know what it is. She’s counting the steps that Lüft fell down.',
    'Lüft’s forgiven her. She does it anyway.',
    'player: Count something else!',
    'zange: What?',
    'player: Me!',
    'zange: You are one.',
    'player: Then count what’s wrong with me!',
    'zange: Okay. One. You are loud. Two. You leave the socks in the door. Three. You fight with the kettle.',
    'player: The kettle started it!',
    'zange: Four. You say that the kettle started it.',
    'She gets as far as nineteen, and then she’s asleep. You’re glad that it worked. You’re also a bit offended, because you’d thought that she would run out.',
    { do: { bond: { zange: 8 }, m: { stress: -8 } } },
  ] },
  { id: 'khan.love.z.nose', pool: 'evening:zange', priority: 12, once: true, title: 'STAND STILL', when: all(ZANGE, { bond: 'zange', gte: 65 }), beats: [
    'zange: I want to try something. Stand still.',
    'You stand still. It’s very difficult for you.',
    'She shuts her eyes, and she kisses you on the nose.',
    'zange: I missed.',
    'player: Then try again!',
    'She tries again, and this time she gets it right. It’s always been you who kissed her first, and you’d been worrying about that.',
    'zange: Now you can move.',
    'player: I don’t want to!',
    { do: { bond: { zange: 7 }, m: { stress: -9 } } },
  ] },
  { id: 'khan.love.z.nights', pool: 'evening:zange', priority: 6, once: false, cooldown: 4, title: 'ZANGE', when: ZANGE, beats: [{ random: [
    ['Zange’s sewing a button back onto your sleeve while you’re still in it.', 'zange: Do not stand up.', 'player: Why not?', 'zange: I sewed you to the blanket.'],
    ['zange: What do you think about?', 'player: You! And the end of the world!', 'zange: Which one first?', 'player: ..You.', 'It’s true, and you hadn’t known it until she asked.'],
    ['Zange falls asleep while you’re telling her about hell. She has hold of your sleeve. You finish the story, because it would be a waste.'],
    ['You’ve had a horrible day, and you tell her all about it at the top of your voice. She listens to all of it, and then she thinks.', 'zange: Do I hit somebody?', 'player: No!', 'zange: Okay. Then I make tea.'],
  ] }, { do: { bond: { zange: 3 }, m: { stress: -7 } } }] },
];

// ═════════════════════════ WORDS FOR THEIR LIVES ═════════════════════════

const castLife = {
  luft: {
    mail: [
      { id: 'kl_love5', text: 'I can’t sleep. Tell me something really boring', when: all(LUFT, JAPAN), cooldown: 20 },
      { id: 'kl_love6', text: ['Did you tell the bus driver about us', 'He just waved at me'], when: all(LUFT, JAPAN, FIT), once: true },
      { id: 'kl_love7', text: 'I love you. Buy toilet paper', when: all(LUFT, JAPAN, { seen: 'khan.love.l.eggs' }), cooldown: 24 },
      { id: 'kl_we1', text: 'Zange’s asleep on my arm and I need to pee. What do I do', when: all(WE, JAPAN, FIT), once: true, weight: 25 },
      { id: 'kl_we2', text: 'Your turn to get dinner. We both want curry. Don’t bring fish again', when: all(WE, JAPAN, FIT), cooldown: 20, weight: 18 },
      { id: 'kl_we3', text: ['Did you tell Zange she could have my jacket', 'It looks better on her. I’m so annoyed'], when: all(WE, JAPAN, FIT), once: true, weight: 20 },
      { id: 'kl_lz1', text: ['What do I get Zange for her birthday', 'Don’t say a drum'], when: all(COUPLE, JAPAN, FIT, { month: [12, 1] }), once: true, weight: 25 },
      { id: 'kl_lz2', text: 'Zange kissed me before her shift and now my shoes are on the wrong feet. Can you bring me my other ones', when: all(COUPLE, BAKERY, FIT), once: true, weight: 22 },
      { id: 'kl_lz3', text: 'Is Zange eating? Don’t tell her I asked', when: all(WE, JAPAN, FIT, { flag: 'lzBroken' }), cooldown: 12, weight: 25 },
    ],
  },
  zange: {
    mail: [
      { id: 'khz_love4', text: ['did you eat', 'please say what. last time you say yes and it was a candy'], when: all(ZANGE, JAPAN), cooldown: 20, weight: 14 },
      { id: 'khz_love5', text: 'I tell the baker you are my girlfriend. he say he knows. he say the street knows', when: all(ZANGE, BAKERY), once: true, weight: 20 },
      { id: 'khz_we1', text: 'Lüft is sad. she say she is not sad. come home please', when: all(WE, JAPAN, FIT), cooldown: 24, weight: 18 },
      { id: 'khz_we2', text: 'We buy you a present. I can not say what. do you like hats', when: all(WE, JAPAN, FIT), once: true, weight: 25 },
      { id: 'khz_lz1', text: 'I need a nice name for Lüft. she said no to potato. do you have another', when: all(COUPLE, JAPAN, FIT), once: true, weight: 25 },
      { id: 'khz_lz2', text: 'did Lüft ask about me. it is okay if no', when: all(WE, JAPAN, FIT, { flag: 'lzBroken' }), cooldown: 12, weight: 25 },
    ],
  },
};

const chatter = {
  luft: [
    { when: LUFT, text: 'You tell Lüft that she’s beautiful. “I’ve got food poisoning,” she says. You tell her again, and she throws up.' },
    { when: all(LUFT, JAPAN, FIT), text: 'Lüft tries to teach you how to whisper. A woman across the street tells you both to keep it down.' },
    { when: all(COUPLE, FIT), text: 'Lüft talks about Zange for twenty minutes, and then she says sorry. You tell her to go on. You’re waiting for your turn.' },
    { when: all(WE, FIT, { flag: 'lzBroken' }), text: 'Lüft asks you if Zange’s sleeping all right. You tell her to ask Zange. She says that she can’t.' },
    { when: all(WE, FIT, not(COUPLE)), text: 'You ask Lüft if she minds about Zange. “Sometimes,” she says. “I minded on Friday. Then she cut my hair, and I forgot.” You tell her that you’re glad she said so, and you mean it.' },
    { when: all(WE, JAPAN, FIT), text: 'Lüft and Zange have a bet about how long you can go without shouting. You don’t know about it until you’ve shouted, and Zange has to pay her 500 yen.' },
  ],
  zange: [
    { when: ZANGE, text: 'You hold hands with Zange until it’s time for dinner, and then you try to eat with the hands that you’ve got left. It takes hours.' },
    { when: ZANGE, text: 'Zange asks you what you’d like for dinner. You ask her what she’d like. She says noodles straight away, and she looks so surprised at herself that you have noodles twice.' },
    { when: all(COUPLE, FIT), text: 'You ask Zange which one of you is her favorite. “Today it is Lüft,” she says. “She gave me her egg.” The next morning you give her two eggs.' },
    { when: all(WE, FIT), text: 'Zange tells you what she likes about Lüft. She’s made a list, and it’s a good one. You’re a bit jealous of it, so she makes you one, too.' },
  ],
};

const diary = [
  { id: 'kh.p.both', once: true, priority: 13, when: WE, tone: 'warm', text: 'They have both said yes. BOTH! I have thanked all three of the goddesses, and I have said sorry to them for the noise. Flowers, ¥2,400. I am going to need a second job.' },
  { id: 'kh.p.no', once: true, priority: 13, when: { flag: 'k_poly', eq: 'no' }, tone: 'flat', text: 'I opened my big mouth, and I hurt both of them. I have washed it out. Soap, ¥110.' },
  { id: 'kh.p.stay', once: true, priority: 13, when: { flag: 'k_poly', eq: 'stay' }, tone: 'flat', text: 'I had to say no to somebody that I love today. I did it quickly. I do not think that it helped.' },
  { id: 'kh.p.days', cooldown: 16, priority: 4, when: WE, tone: 'warm', text: ['I have two girlfriends, and I have four cold feet in my lap.', 'They ganged up on me today and made me go to the dentist. ¥3,800. I have never been so loved.'] },
  { id: 'kh.lz.yes', once: true, priority: 13, when: COUPLE, tone: 'warm', text: 'Lüft and Zange are in love with each other as well. I cried so much that I have a headache. Cake, ¥1,500. I let them have the strawberries.' },
  { id: 'kh.lz.lie', once: true, priority: 14, when: all(WE, { flag: 'lzBroken' }), tone: 'dark', text: 'I told a lie about Zange, and it worked. I have not written down what it was. The goddesses already know.' },
];

export default { events: [...TALK, ...TOGETHER, ...EACH_OTHER, ...WITH_LUFT, ...WITH_ZANGE], castLife, chatter, diary };
