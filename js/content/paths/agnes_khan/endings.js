// Agnes Khan's endings (docs/khan/PLAN.md §1; APPROVED_PLAN §11). mech.js endChecks, war_mech.js finish and
// horror_mech.js finish set flags.endBy, warEnd and horrorEnd, and the first `when` that holds, by
// priority, wins. Offerance has no `when`: it's the floor, whether she's still fighting on the last night,
// ran out of time, or had somebody waiting at home.
//
// Under each card, one line from each goddess in her own colour. Under Clairvoyance there are none, and the
// narration is hers again: "I", for the first time since the prologue.
import { GOD, partnerOf, BOTH, COUPLE } from './mech.js';
import { called } from './horror/door.js';
import { standings } from '../../../engine/world.js';

const by = (v) => ({ flag: 'endBy', eq: v });
const three = (darley, godolphin, byerley) => [
  { text: darley, tint: GOD.darley.color },
  { text: godolphin, tint: GOD.godolphin.color },
  { text: byerley, tint: GOD.byerley.color },
];
const her = (ctx) => ctx.game.name(ctx.game.state.flags.oath);
const second = (ctx) => { try { return standings(ctx.game, 'world').find((x) => x.name !== her(ctx))?.name || 'Zugzwang König'; } catch { return 'Zugzwang König'; } };
const TOGETHER = { any: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] };
const oath = (id) => ({ flag: 'oath', eq: id });
const partner = (ctx) => (partnerOf(ctx.game) === 'zange' ? 'Zange' : 'Lüft');
// Whoever she's with: one of them, both of them, or both of them when those two are together as well.
const mine = (one, both, couple = both) => ({ if: COUPLE, then: couple, else: [{ if: BOTH, then: both, else: [{ if: TOGETHER, then: one }] }] });
const GONE = (id) => ({ flag: `judge_${id}`, in: ['prison', 'exile', 'death'] });
const STEPPE = { flag: 'kHome', eq: 'steppe' };
// She and Lüft still have the one room, 214.
const ROOMMATES = { all: [{ notFlag: 'dormD' }, { notFlag: 'expelled' }, { not: { flag: 'kHome', in: ['church', 'steppe'] } }] };

// ── Clairvoyance ──
// She turned around in the church, and knows what her mother's last breath was for.
const TRUTH = { fn: (ctx) => !!ctx.game.state.kh?.hor?.truth };
// Whoever came to the door is in the chair by the hospital bed when she wakes up, and asks her what her mother
// asked her. chair: how she's sleeping, and that question. after: what she says when she's heard it all.
const CHAIR = {
  luft: {
    chair: ['Lüft was asleep in the chair with her boots up on my blanket. She had my coat on, and her mouth was open.', 'luft: Huh? Oh. Oh, shit, hi. Does anything hurt?'],
    after: ['She got up onto the bed in her wet boots and put both her arms around me, tube and all.', 'luft: You were six, dude.', 'We stayed like that until my nose had run all down her neck.', 'luft: Have you eaten? No. Course you haven’t. Hang on.', 'She came back with two curry breads, and with a nurse who was telling her that you can’t bring those in here. I ate both of them.'],
  },
  zange: {
    chair: ['Zange was asleep with her cheek on the edge of my mattress. She was holding on to the tube with both hands, so that it wouldn’t pull on me.', 'zange: Khan? You wake up! It is hurt somewhere?'],
    after: ['zange: I am sorry that your mother is dead.', 'I’d never let anybody say that to me. I’d always told them that she was with the goddesses, and they’d said that was nice.', 'zange: Did you eat? I have bread. It is from two days, but I keep it in my coat, so it is warm.', 'I ate it. She watched my mouth to see if I liked it.'],
  },
  flight: {
    chair: ['Flight was asleep in the chair with a screwdriver in her hand. She’d taken one of the wheels off my bed, and it was in her lap.', 'flight: Forty-nine hours! You have been asleep for FORTY-NINE HOURS! Are you hurt? Where? Point at it!'],
    after: ['Flight had gone completely white.', 'flight: There were three trucks! There was one of you, and you were six, and you were in a BOX! How is that your fault? Show me! Show me your working!', 'I couldn’t.', 'flight: No! Because there isn’t any!', 'She blew her nose on my sheet, and she asked me if I’d eaten, and she told me not to answer that. She went downstairs to get me a rice ball out of the machine. She fixed the machine while she was there, so she came back with eleven.'],
  },
  flora: {
    chair: ['Flora was asleep in the chair with a big pot on her knees and both her arms around it.', 'flora: Oh! Oh, you’re awake! Hi! Are you hurt, hon? Does anything hurt?'],
    after: ['flora: Oh, Khan. You were so little.', 'She climbed into the bed and held on to me until I’d finished, and then she went on holding me. One of the machines started beeping at us, and she told it to shush.', 'flora: Have you eaten? There’s soup. It’s cold, and I think I did the salt twice.', 'She had. I drank it out of the pot.'],
  },
  caviar: {
    chair: ['Caviar was asleep in the chair with a lamp in her lap. It had ducks on the shade. She’d plugged it in, and it was on, and it was the middle of the day.', 'caviar: Khan!! You’re awake!! Are you hurt??'],
    after: ['caviar: But it WASN’T your fault!! She can’t say that!!', 'player: She was my mother.', 'caviar: Well, she was WRONG!!', 'She clapped both hands over her mouth. Then she took them away again.', 'caviar: I’m sorry. She was, though.', 'I was twenty years old, and that had never crossed my mind.', 'caviar: Have you eaten anything?? They’ve got jelly here!', 'It was green. I had mine, and then I had hers.'],
  },
  reddesire: {
    chair: ['Red Desire was asleep in the chair, sitting up straight with her hands folded. She was snoring.', 'reddesire: Dearest Khan! You have come back to us! Are you hurt?'],
    after: ['She’d taken her headband off, and she was folding it up on her knee, smaller and smaller.', 'reddesire: I should like to tell you that it was a trial.', 'player: Was it?', 'reddesire: No. I think that some men did it, Khan.', 'She blew her nose. Then she asked me if I’d eaten, and she took a pudding out from under the chair. She’d been keeping it for me for two days, and she said that THAT was a trial.', 'I ate it with the wrong end of the spoon, because my hands were shaking.'],
  },
  counselor: {
    chair: ['Ms. Sakuma was in the chair with her coat over her pajamas and her knitting in her lap. She’d sat there for two nights with her bad hip.', 'counselor: There you are. Does it hurt anywhere?'],
    after: ['She’d stopped knitting. She got up, which took her two tries, and she held my head against her cardigan and didn’t say anything for a long time.', 'counselor: Thank you for telling me. I bet you’re hungry, aren’t you?', 'There was a machine down the hall, and all that it had in it was corn soup. We had three cans each.'],
  },
};
// If she's with both of them, the other one's there, too.
const OTHER = {
  luft: 'Zange was on the other side of the bed, asleep on her knees, with her cheek on the mattress.',
  zange: 'Lüft was on the other side of the bed, asleep in the chair, with my coat on and her mouth open.',
};
const chair = (id) => ({ if: { flag: 'cameFor', eq: id }, then: [
  '--',
  CHAIR[id].chair[0],
  ...(OTHER[id] ? [{ if: BOTH, then: [OTHER[id], { if: COUPLE, then: [id === 'luft' ? 'They were holding hands across my legs.' : 'Her hand was in Zange’s hair.'] }] }] : []),
  ...CHAIR[id].chair.slice(1),
  { if: TRUTH, then: ['That’s what my mother asked me, behind the church, with the last breath she had. I’d missed it that time.'],
    else: ['I opened my mouth to say that the goddesses had me in their keeping, and I couldn’t say it. I told her what happened to me instead.'] },
  { if: { flag: 'toldRaid', eq: id }, then: ['She’d heard some of it already. She let me say it again.'] },
  { if: TRUTH, then: [
    'player: Three trucks came, and they burned the church down with everybody in it, and I was at home in a box with my fingers in my ears! And I went and found her, and she said that it was my fault. I’ve told myself that every day since I was six. And then she asked me if I was hurt! She was lying in the snow, and I was telling her that I’d come to church with her tomorrow, and she used the last of it up on that, and I was TALKING! I didn’t hear her! I wasn’t hurt! I didn’t have a mark on me, and I could’ve told her! I could’ve said no, Mom, I’m not hurt!',
  ], else: [
    'player: Three trucks came, and they put a bar across the church door, and they burned it down with everybody in it! My mother was in there. I was at home, because I’d told her that church was boring. My father put me in a box, and then he went outside, and they shot him, and I had my fingers in my ears. And I went and found her, and she said that it was my fault, and I believed her! I’ve believed it every single day! I was SIX!',
  ] },
  ...CHAIR[id].after,
] });

// Somebody told the school about her (horror/form.js). If she's the one who came to the door as well, she says so
// herself. If it was somebody else, Khan finds it out from the card on some flowers.
const TOLD = {
  luft: ['luft: It was me who told that counselor. I went in there to yell at her, and I ended up crying on her carpet.', 'player: For two hours.', 'luft: Who the fuck told you that?!'],
  zange: ['zange: I tell the school lady about you. You say to me, never tell anybody. And I tell.', 'player: I’m glad that you did.', 'zange: I did not listen to you!', 'She thought about it, and then she got so happy that she had to hold on to the bed.'],
  flight: ['flight: I REPORTED you! I went to the counselor and I filled in the form! I wrote on the back of it, too, because there wasn’t enough room on the front!', 'player: It was you?', 'flight: Yes! And I’d do it again! I’d do it every day of the week!', 'Then she put her head down on my knees and cried until the blanket was wet.'],
  flora: ['flora: I did something, and you can be mad at me. I went to the counselor. I told her everything.', 'player: I said that I’d pray for your teeth to fall out.', 'She went around all of them with her tongue.', 'flora: They’re fine! You didn’t mean it!'],
  caviar: ['caviar: It was me! I told on you! I knocked on the counselor’s door, and I ran away, and then I felt bad, so I went back and I knocked again!', 'player: You cried for two hours.', 'caviar: I was so scared that you’d hate me! Do you hate me?', 'I told her that I didn’t. She made me say it three times.'],
  reddesire: ['reddesire: I must confess something to you. I went to the school, and I told a woman there that you were ill.', 'player: You informed on me!', 'reddesire: I did. I prayed about it for a week first. Nobody answered me, so I took the bus.'],
};
const told = (ctx) => {
  const id = ctx.game.state.kh?.hor?.told; if (!id) return []; const came = ctx.game.state.flags.cameFor;
  if (id === came) return TOLD[id] || [];
  const who = id === 'trainer' ? 'Hisame-sama' : id === 'priestess' ? 'the priestess in Fuchū' : called(ctx.game, id);
  return [
    came === 'counselor' ? 'I asked her who’d told her about me. She said that she’d promised.' : 'Ms. Sakuma came to see me on the Thursday, with half a cheesecake. I asked her who’d told her about me, and she said that she’d promised.',
    'Then she looked at the flowers next to my bed, and she went on looking at them until I read the card.',
    `They were from ${who}. She’d written “Please don’t be angry with me” on it, and then she’d crossed it out, and then she’d written it again.`,
  ];
};

// How she feels about you, when she's the best in the world.
const herBond = (test) => ({ fn: (ctx) => { const g = ctx.game; const id = g.state.flags.oath; return !!id && test(g.bond(id)); } });
const LOVED = herBond((b) => (b.rstage ?? 0) >= 3 || b.bond >= 60);
const RESPECTED = herBond((b) => (b.rstage ?? 0) < 3 && b.bond >= 28 && b.bond < 60);
const feels = (loved, respected, hated) => ({ if: LOVED, then: loved, else: [{ if: RESPECTED, then: respected, else: hated }] });

// What each of them says into the microphone, and what happens when you go to find her.
const FIRST = {
  luft: {
    mic: feels(
      ['luft: My trainer, Hisame. My sister, sort of, because I got to beat her. And Khan. She prays for me every morning at five o’clock, and I’ve asked her to stop, and she won’t.', 'luft: She thinks it was the goddesses. I think it was her. Hi, Khan. Go to bed.'],
      ['luft: There’s a girl I used to share a room with, and she wouldn’t leave me the hell alone. I hated it.', 'She scratches the back of her neck.', 'luft: I’d be about fortieth without it. I don’t know what you’re meant to do with that.'],
      ['luft: Agnes Khan. You can write that down. She made me so miserable that I couldn’t sit still for two years, so I ran.', 'reporter: So you’re grateful to her?', 'luft: No.']),
    after: feels(
      [{ if: ROOMMATES, then: ['She’s home by eleven. She throws her bag down and she lies flat on her back on the floor, and you lie down on top of her.'], else: ['She comes and finds you at eleven. She throws her bag down and she lies flat on her back on the floor, and you lie down on top of her.'] }, 'luft: You’re crushing me, dude.', 'player: You are the greatest Umamusume who has ever lived!', 'luft: Yeah. I know. You’re still crushing me.', { if: BOTH, then: ['Zange’s bought her a melon bread, and she’s stuck a candle in it.', 'zange: The shop had no candle with a one. So it is a normal candle.'] }, { if: COUPLE, then: ['Lüft bursts into tears and kisses Zange, and there’s wax on all three of you.', 'Her hands are shaking. They’ve been shaking since about March. She’s put one of them in your hair so that you won’t see, and Zange’s holding on to the other one.'], else: ['Her hands are shaking. They’ve been shaking since about March. She’s put them in your hair so that you won’t see.'] }],
      ['You go and find her behind the stand. She’s sitting on a crate with her shoes off.', 'luft: So that’s it? You’re done with me?', 'player: You are finished. You are perfect.', 'luft: Cool.', { if: ROOMMATES, then: ['She holds out her hand, and you shake it. Neither of you can think of anything else to say, and you’ve lived together for three years.'], else: ['She holds out her hand, and you shake it. Neither of you can think of anything else to say, and you used to share a room.'] }],
      ['You go and find her behind the stand. She’s sitting on a crate with cotton in both her ears.', 'luft: Is it over? Is that it? Do I get to stop now?', 'player: Yes. You’ve done it. You are perfect.', 'She puts her face down on her knees. She cries the way that kids do, with her mouth open, and there’s spit and snot running down her wrists.', 'You stand there and wait for her to be happy.']),
  },
  flight: {
    mic: feels(
      ['flight: I wish to thank my sisters. And my cousin Khan, who is a menace, and who was right!', 'She goes red all the way up to her ears.', 'flight: Do not tell her that I said so. Is this live? Fuck!'],
      ['flight: I was provoked. Daily. By an expert.', 'reporter: Is that a good thing?', 'flight: I am first in the world. You may draw your own conclusions, I suppose.'],
      ['flight: Agnes Khan told me every day for two years that nobody would ever stay for me. So I went in front of them all.', 'She looks at the trophy.', 'flight: There is nobody up here.']),
    after: feels(
      ['She finds you before you can find her. She’s carrying the cup under one arm like a bag of rice.', 'flight: You will come to dinner. I’m not asking you. Flora made far too much of it.', 'You go. You sit down with the family, and nobody says a word about the last two years, and Flight gives you her carrots.'],
      ['She’s in the workshop, in her silks, soldering something.', 'flight: You may go. I have no further use for it.', 'player: For what?', 'flight: For whatever it was that you were doing!', 'She doesn’t look up. You notice that she’s taken the wings down off the wall.'],
      ['The workshop’s locked. Her wings are in the bin outside, all three pairs of them, and she’s stamped on them.', 'You knock for a while. You can hear her in there. She isn’t doing anything. She’s only sitting in the dark.', 'player: Flight! You did it! You are the first in the world!', 'flight: Go away, Khan.', 'player: But you WON!', 'flight: Everyone goes away. It’s your turn.']),
  },
  flora: {
    mic: feels(
      ['flora: Oh, gosh. My sisters! And the greenhouse, and Trainer-san. And my little cousin, Khan. She was awful to me!', 'She laughs, and she wipes her eyes with her sleeve.', 'flora: She was, though! And I’m up here, so.'],
      ['flora: I’d already stopped, you know? I’d put my shoes away. And somebody wouldn’t let me.', 'She thinks about it for a bit.', 'flora: I’d like to say that I’m grateful. Give me a year or so.'],
      ['flora: I’d like to thank my family.', 'She’s smiling, and she stops smiling.', 'flora: Not all of it.']),
    after: feels(
      ['She’s got mud up to her waist, and she hugs you anyway, and you get mud all down your good del.', 'flora: You horrible girl. I’m so tired! Can I stop now?', 'player: You may stop.', 'flora: Oh, good.', 'She goes to sleep in the taxi with her head on your shoulder. She’s got a gray hair now. You didn’t think that people got those from running.'],
      ['She’s in the greenhouse. There’s nothing in it any more. She gave the plants away one by one, because she didn’t have the time to water them.', 'flora: I missed the peonies.', 'player: You are the best in the world!', 'flora: Mhm. They only do it for a week.'],
      ['She’s in the greenhouse with the lights off. It’s been empty for so long that it doesn’t smell of anything.', 'flora: I used to feel sorry for you. Did you know that? I used to lie awake.', 'player: And now you are first!', 'flora: And now I don’t feel anything about you at all, Khan. I didn’t know I could do that. Could you close the door when you go?']),
  },
  caviar: {
    mic: feels(
      ['caviar: Um! My parents! Hi, Mum! Hi, Dad! And König, for the fan. And Khan!', 'caviar: She was really horrible, and then I got really fast! It’s okay! We’re okay now!'],
      ['caviar: I’m a sprinter. I was. I didn’t know that I could do twenty-four hundred meters.', 'caviar: I kind of wish I still didn’t.'],
      ['The flash goes off, and she puts her arm up over her face.', 'caviar: I was happy. I ran twelve hundred meters, and I was happy.', 'reporter: And now?', 'caviar: Can you please stop looking at me?']),
    after: feels(
      ['She’s got both legs in a bucket of ice, and she’s on the phone. She holds it out to you.', 'caviar: My mum wants to know if you’re the one with the drum!', 'You talk to her mother for eleven minutes. She thanks you for looking after her girl.', 'You look at the ice. It’s gone pink.'],
      ['She’s got both legs in a bucket of ice.', 'caviar: The doctor says that I can’t go back to sprinting. The muscle’s all different now.', 'player: Sprinting is for children. You’re the greatest in the world.', 'caviar: Yeah. I just thought I’d get to do it once more.'],
      ['She’s moved the lamp in front of the door so that nobody can open it.', 'You talk to her through the gap. You tell her that it’s finished, and that she’s perfect, and that you’ll never do it to her again.', 'caviar: Okay.', 'player: Are you not happy?!', 'caviar: I rang them at nine, and I couldn’t think of anything to say.']),
  },
};
const each = (part) => ['luft', 'flight', 'flora', 'caviar'].map((id) => ({ if: oath(id), then: [FIRST[id][part]] }));

export const ENDINGS = [
  // ═════════════════════════ at once ═════════════════════════
  { id: 'khan.end.vessel', tier: 'GRAY', priority: 120, title: 'VESSEL',
    hint: 'Your rival reaches the top without you.',
    when: by('vessel'),
    beats: [
      'You’re lying on the floor by the door when it stops.',
      'All of it stops. The lights go out from under the door, and nobody’s knocking, and nobody’s asking you for anything.',
      'player: Hello?',
      (ctx) => `There’s a newspaper on the step in the morning. It’s got her on the front of it. ${her(ctx)}, first in the world.`,
      'You didn’t see it. You don’t know what the race was, or what the weather was like. You find out that it happened eleven days ago.',
      '--',
      'player: Was that me? Did I do that?',
      'Nobody answers. You did it. You must have. You remember her face when she was crying, so you must’ve been there for some of it.',
      'player: Please. I’ll be good. I’ll listen this time.',
      'They’ve got what they wanted out of you, and they’ve gone home.',
      '--',
      'You go back to eating. You go back to washing. People tell you how much better you look.',
      'You still wake up at five. You kneel down and you open your mouth, and you wait, and it’s like holding a phone to your ear after they’ve hung up.',
      mine([(ctx) => `${partner(ctx)} comes and gets you off the floor most mornings. She doesn’t say anything, and she’s always got a blanket with her.`],
        ['Lüft and Zange come and get you off the floor most mornings. They take an arm each. They don’t say anything, and they’ve always got a blanket with them.'],
        ['Lüft and Zange come and get you off the floor most mornings. They don’t say anything, and they’ve always got a blanket with them. Afterwards you can hear them through the wall. One of them’s crying, and the other one’s telling her that you ate some rice yesterday.']),
      'eejee: ...',
      'It’s very faint. It might only be the streetlight.',
      { card: 'ENDING · VESSEL', sub: '', lines: three('You did your part, little lamb. Off you go.', 'She won’t remember us as kind. That’s all right.', 'Emptied, rinsed and put away. As it should be.') },
    ] },

  { id: 'khan.end.vanity', tier: 'GRAY', priority: 119, title: 'VANITY',
    hint: 'Become World No.1 yourself.',
    when: by('vanity'),
    beats: [
      'You come from last. You always come from last.',
      'You go around all of them in the straight, on the outside, with your bad knee screaming, and there’s nobody left in front of you. There’s only the grass, and it’s the best thing that you’ve ever felt in your life.',
      'You’re laughing when you go over the line. You’ve got both arms up. Eighty thousand people are shouting, and it’s your name that they’re shouting, and you want them to do it again.',
      { text: 'WORLD No.1 · AGNES KHAN', style: 'sys' },
      'player: ME! It’s ME! Look at me! LOOK!',
      'You kiss the turf. You pick Hisame-sama up off the ground and spin her around, and she lets you.',
      '--',
      'It’s three hours before you remember.',
      'You were supposed to make somebody else great. It was the one thing that you were for. They told you so when you were six years old.',
      'player: I can explain!',
      'eejee: ...',
      'They’re by the window, and they’re so dim that you can see the curtain through them.',
      'player: I only wanted to know what it was like!',
      '--',
      'You wash. You braid your hair, you put on your good del, and you lie down with your hands folded.',
      'You wait for the red one, and the blue one, and the amber one.',
      'It’s only sleep. You dream about missing a train.',
      mine([(ctx) => `In the morning ${partner(ctx)} asks you why you’re crying, and you tell her that it’s because you’re so happy. It’s about half true.`],
        ['In the morning Lüft and Zange ask you why you’re crying, and you tell them that it’s because you’re so happy. It’s about half true.'],
        ['In the morning Lüft and Zange ask you why you’re crying, and you tell them that it’s because you’re so happy. It’s about half true. They look at each other over the top of your head, and they each take one of your hands.']),
      'The cup’s very big. You can see your entire face in it.',
      { card: 'ENDING · VANITY', sub: '', lines: three('You looked so happy, lamb. We couldn’t watch.', 'I’d have forgiven you anything else.', 'You ran well. You weren’t asked to.') },
    ] },

  { id: 'khan.end.canon', tier: 'CANON', priority: 110, title: 'KHANATE OF THE GODDESSES',
    hint: 'Push the one you swore to the goddesses to World No.1.',
    when: by('canon'),
    beats: [
      'The world rankings come out on a Wednesday. You’ve been up since three, on your knees in front of a fax machine.',
      'It comes through one line at a time.',
      (ctx) => ({ text: `1 · ${her(ctx)}`, style: 'sys' }),
      (ctx) => ({ text: `2 · ${second(ctx)}`, style: 'sys' }),
      'You read it four times. You put your finger under her name and read it out loud.',
      'player: I’ve done it. I have DONE it! LOOK at her!',
      'eejee: ..!',
      'They’re so bright that you can see the bones in your hand.',
      '--',
      'You watch her on the television. They’ve put a microphone in front of her, and somebody asks her who she’d like to thank.',
      ...each('mic'),
      'She said your name. She said it in front of the entire world.',
      { if: LOVED, then: ['You scream so loudly that the lights come on across the road.'], else: ['It doesn’t matter how she said it. You were never supposed to be loved for this. You knew that going in, and you did it anyway, and it worked.'] },
      '--',
      { if: STEPPE, then: ['It takes you two days to get to Tokyo.'] },
      ...each('after'),
      '--',
      'They’re all three of them there that night. They don’t make you choose.',
      'darley: There she is! Look at what you did, little lamb! Look at her go!',
      'godolphin: You must be so tired.',
      'byerley: Task complete, greenhorn. Stand easy.',
      'You’re so happy that you can’t speak. You kneel there in the dark with the three of them all around you, and you think about how it’s all been worth it. You go through it, everyone that it cost, one name after another, to check.',
      'You get to the end of the list and you start again.',
      'player: What do I do now?',
      'Nobody says anything. It wasn’t something that they’d thought about.',
      'eejee: ..?',
      'They want to know if you’ve eaten.',
      { card: 'ENDING · KHANATE OF THE GODDESSES', sub: '', lines: three('The whole world’s looking up again! You did that, lamb!', 'She couldn’t have done it without you. I hope that one day she’ll say so gently.', 'You were hated, and you held. I’ve known generals who couldn’t.') },
    ] },

  // ═════════════════════════ the Holy War ═════════════════════════
  { id: 'khan.end.war.won', tier: 'BAD', priority: 105, title: 'THE ARIUN BAILDAN DAGUULAGCH',
    hint: 'Win the Holy War.',
    when: { flag: 'warEnd', eq: 'won' },
    beats: [
      'The last one to fall is a small house in the south of somewhere. You weren’t there for it. They tell you about it at breakfast.',
      'They’ve got a name for you now. It’s on the coins. It means the one who leads the holy war, and nobody’s called you Khan in months.',
      'You’ve got a stone room with a window, up on the hill over where your village was. They’ve built it back. They’ve built it forty times bigger, in white stone, and it’s got a gold roof. From up here you can see people walking toward it all the way out to the edge of the plain.',
      'There are nine hundred thousand of them. They’ve been walking since the spring, and they sleep in the snow.',
      '--',
      'A little girl gets brought up to you every morning so that you can bless her. It’s a different one each time. This one’s about six.',
      'player: What’s your name?',
      'She tells you. It’s your name. Everybody’s calling them that.',
      'player: Where’s your mother?',
      'She looks at the man who brought her in. He shakes his head at her very slightly, and she says that her mother’s with the goddesses.',
      'player: Did she go in a fire?',
      'The little girl says yes.',
      'You put your hand on her head. It’s what they brought her here for.',
      '--',
      'Nobody races any more. You can’t remember what day it was that they stopped.',
      { if: { flag: 'judge_luft', eq: 'converted' }, then: ['Lüft stands behind your chair in a white robe. She agrees with everything that you say. You had a fight with her in your head this morning, both sides of it, because you missed it so much.'] },
      { if: { flag: 'judge_zange', eq: 'converted' }, then: [{ if: { flag: 'zLearnedNo' }, then: ['Zange sits on the step by your feet and does whatever she’s told to. She learned the word no once. You were so proud of her for it.'], else: ['Zange sits on the step by your feet and does whatever she’s told to. She decided something by herself once, and she opened a door. She hasn’t done it since.'] }] },
      { if: { all: [COUPLE, { flag: 'judge_luft', eq: 'converted' }, { flag: 'judge_zange', eq: 'converted' }] }, then: ['They used to hold hands when they thought that you weren’t looking. You look all the time now, and they don’t do it.'] },
      { if: { all: [BOTH, { flag: 'judge_luft', eq: 'converted' }, GONE('zange')] }, then: ['She hasn’t asked you where Zange is. You keep on waiting for her to.'] },
      { if: { all: [BOTH, { flag: 'judge_zange', eq: 'converted' }, GONE('luft')] }, then: ['She puts a cup out for Lüft in the evenings. In the morning she washes it and puts it back.'] },
      { if: { flag: 'war_konig', eq: 'kneel' }, then: ['König came back over the mountains with her sixty-one squires, because there wasn’t anywhere else left to take them. She kneels in the front row at the noon prayer. You can always find her. She’s the only one who does it with her back straight.'] },
      { if: { flag: 'war_konig', eq: 'dead' }, then: ['König’s boots are in a glass case by the front gate. People spit on the glass on their way in. Somebody wipes it clean every night, and you’ve never asked who.'] },
      { if: { flag: 'judge_luft', in: ['prison', 'exile', 'death'] }, then: ['You have the same dream every week now. It’s Room 214, and there’s somebody’s suitcase on the bed, and you wait and wait and nobody comes in.'] },
      'player: Is it finished?',
      'You ask the red one. She’s the only one who still comes.',
      'darley: Finished? Oh, little lamb. They’ve only just learned how to kneel!',
      'You see all of it, then, every bit of it from here to the end, and it’s got your face on it.',
      'You could tell them to stop. You open the window, and you say it out loud, and nine hundred thousand people say it back to you like it’s a prayer.',
      { card: 'ENDING · THE ARIUN BAILDAN DAGUULAGCH', sub: '', lines: three('She led them all home! Every last one! Isn’t she marvelous?', 'I asked for them to be loved. I don’t know who told her this.', 'I’ve seen armies like it. They don’t stop. That’s the trouble with them.') },
    ] },

  { id: 'khan.end.war.martyr', tier: 'BAD', priority: 104, title: 'MARTYRDOM',
    hint: 'Take one risk too many in the Holy War.',
    when: { flag: 'warEnd', eq: 'martyr' },
    beats: [
      'You knew that it was today. You’d seen it, and you had soup for lunch anyway.',
      'There’s a square, and a stage with a white cloth on it, and forty thousand people. You’ve stood in front of a lot of squares. You’re in the middle of a sentence about mothers.',
      'There’s a woman in the third row. She isn’t shouting. She’s got a photograph pinned on her coat, and it’s of a girl of about fifteen, in a school uniform, with ears.',
      'You see her hand come up. You’ve got a good second and a half, and you ran two thousand meters in under two minutes once. You could move.',
      'eejee: ..!',
      'eejee: ..!',
      'You finish the sentence.',
      '--',
      'It’s like being kicked. You sit down on the white cloth, and it’s warm, and then all of the cloth is warm.',
      'player: Oh.',
      'You try to say the next line. It’s a good line. It comes out of your mouth red.',
      'They’re climbing up onto the stage. They aren’t climbing up to help you. They’re putting their sleeves in it.',
      { if: { any: [{ flag: 'judge_luft', eq: 'converted' }, { all: [{ rstage: 'luft', gte: 3 }, { notFlag: 'judge_luft' }] }] }, then: ['Somebody’s got you by the face. It’s Lüft. She’s saying your name, the real one, over and over, and she isn’t praying. She’s only saying it.'] },
      { if: { all: [{ rstage: 'zange', gte: 3 }, { flag: 'zWithKhan' }, { not: GONE('zange') }] }, then: ['Zange has both of her hands on the place where it’s coming out, and she’s pushing down as hard as she can. She wants to know if she’s doing it right.'] },
      'You look for the three lights. It’s the middle of the day, so you can’t tell.',
      '--',
      'They catch the woman. You never find out what they did to her, and it’s in all of the hymns.',
      'By the end of the month there are twice as many of them. It’s easier for everyone without you there. You used to forget your words, and you were short, and now you’re never wrong.',
      'There’s a tooth that’s meant to be yours in a gold box in Marseille. There’s one in Lima, too, and eleven in Tokyo.',
      { card: 'ENDING · MARTYRDOM', sub: '', lines: three('She didn’t even duck! Did you see her?', 'She was nineteen.', 'One falls, and ten step up into the gap. She knew that. I taught it to her.') },
    ] },

  { id: 'khan.end.war.asan', tier: 'BAD', priority: 103, title: 'THE BAILDAN DAGUULAGCH ASAN',
    hint: 'Run out of time in the Holy War.',
    when: { flag: 'warEnd', eq: 'asan' },
    beats: [
      'They’re very polite about it. Six of them come, with their hats in their hands.',
      'They tell you that the goddesses gave you until the end of the year, and it’s the end of the year. They tell you that nobody’s angry with you.',
      'player: I am the one who leads it! It’s ME! They told me so!',
      'One of them, a girl that you taught to read, says that they’ve had a new dream.',
      'In the dream it’s somebody else.',
      '--',
      'You get a room. It’s got a bed and a radiator and a window, and it’s over a shop that sells radios. A man comes up on Mondays with bread, and he calls you asan. It means the one who used to be.',
      'There’s a loudspeaker on the corner. They’re preaching out of it at noon, and again at six. It’s your words. It’s your actual words, from the church in Fuchū, that you said to nine old women and a stove.',
      'They’ve got one of them wrong. You’d said that somebody has to be hated so that somebody else can be great. They’ve got it down as everybody.',
      'You open the window and lean out.',
      'player: SOMEBODY! It’s SOMEBODY, you stupid bastards! I said ONE!',
      'Two of them look up. One of them makes the sign, and they hurry on, and you can see that they’re trying not to laugh.',
      '--',
      { if: { flag: 'judge_luft', in: ['prison', 'exile'] }, then: ['You write to Lüft. You’re the one who sent her away, so you know the address. The letters come back in a bundle at the end of every month with the string still on them.'] },
      { if: { all: [BOTH, { flag: 'judge_luft', in: ['prison', 'exile'] }, { flag: 'judge_zange', eq: 'exile' }] }, then: ['You write to Zange, too. The last that you heard, she was still at the airport, reading the board, so that’s where you send them.'] },
      { if: { all: [COUPLE, { flag: 'judge_luft', eq: 'exile' }, { flag: 'judge_zange', eq: 'exile' }] }, then: ['In the spring there’s a postcard in with your letters. It has seals on it. Lüft and Zange have both signed it, and they haven’t written anything else. Zange picked one, then. You sleep with it under your pillow.'] },
      { if: { all: [BOTH, { flag: 'judge_zange', eq: 'converted' }, GONE('luft')] }, then: ['Zange stayed with them. You see her on the corner sometimes, handing out the leaflets. She waves at you, and then she looks behind you, to see if Lüft’s there.'] },
      { if: { flag: 'judge_luft', eq: 'converted' }, then: ['Lüft came up to see you once. She stood in the door in her white robe with the same look on her face as the rest of them. You’d put that look there. You asked her to swear at you, and she said that she’d pray for you.'] },
      'You still kneel down every night, and you still fold your hands.',
      'eejee: ..?',
      'They’re the only one who came with you.',
      'It’s six o’clock. You close the window, and you can still hear it.',
      { card: 'ENDING · THE BAILDAN DAGUULAGCH ASAN', sub: '', lines: three('It was meant to be her, you know. It really was. Oh well!', 'Somebody ought to visit her.', 'Late is late.') },
    ] },

  // ═════════════════════════ the horror ═════════════════════════
  { id: 'khan.end.clairvoyance', tier: 'GOOD', priority: 101, title: 'CLAIRVOYANCE',
    hint: 'Be reached, on the last night, by somebody real.',
    when: { flag: 'horrorEnd', eq: 'clairvoyance' },
    beats: [
      { fx: 'horror', on: false },
      { fx: 'tab' },
      { fx: 'dawn', secs: 5 },
      'I slept for two days.',
      'I woke up in a hospital in Fuchū with a tube in my arm, and it was noon, and it was so quiet that I thought I’d gone deaf.',
      { fx: 'snd', name: 'cart' },
      'Then a cart went past in the corridor with a bad wheel on it.',
      'I asked for them. I asked for all four of them, out loud, by their names. There was a crack in the ceiling, and a fly.',
      ...Object.keys(CHAIR).map(chair),
      told,
      '--',
      'It took a long time. I don’t want to tell it like it was a door that I walked through.',
      'There’s a doctor. Her name’s on the badge and I got it wrong for a month, and she never minded. There are two pills, a white one in the morning and half of a yellow one at night. They made me fat and slow, and I screamed at her about it, and she wrote it down and changed the dose.',
      // What she said to the last door (horror/strange.js).
      (ctx) => (ctx.game.state.kh?.hor?.said ? [
        'doctor: Did you know that something was wrong?',
        'player: I said it once. I was talking to a door.',
        'doctor: What did you say to it?',
        'player: That I was losing my mind.',
        'It was a lot easier to say it to the door.',
      ] : []),
      'She didn’t tell me that they weren’t real. She asked me what they’d wanted. I talked for three hours, and at the end of it she asked me what I’d wanted, and I couldn’t think of one thing.',
      'It was February before I had an answer for her. I wanted a mandarin.',
      '--',
      'I told her about the yellow one last.',
      'doctor: And what did that one want?',
      'player: They wanted to know if I’d eaten. They wanted to know if I was hurt. They wanted me to put my boots on, because it was nearly dark.',
      'doctor: What else?',
      'player: Nothing else. That was the other three.',
      'She asked me how you spell Eejee. I spelled it for her, and she wrote it down, and she asked me if it means anything where I come from.',
      'player: It means Mom.',
      { if: TRUTH, then: ['I’d known that since the church. I’d never had to say it to somebody with a pen in her hand.'],
        else: ['I heard it when I said it. I’d been shouting for my mom since I was six years old, in front of everybody I’d ever met, and I’d told them all that the goddesses sent her.'] },
      'doctor: Mine rings me up every Sunday. She asks me the same three things.',
      'I laughed so hard that they sent a nurse in.',
      '--',
      'I’ve told the ones that I hurt. I wrote to every one of them. I didn’t say it was the goddesses.',
      { if: { flag: 'oath', eq: 'luft' }, then: ['Lüft’s was the hardest one to write. I threw away nine of them.'] },
      { if: { flag: 'oath', eq: 'flight' }, then: ['Flight sent mine back with the spelling corrected. She’d put a stamp in it, so that I could write her another one.'] },
      { if: { flag: 'oath', eq: 'flora' }, then: [{ if: { flag: 'cameFor', eq: 'flora' },
        then: ['Flora read hers standing up in her kitchen. Then she sat me down and told me what it had been like, from the beginning, and she didn’t leave anything out to be nice to me. I’d asked her not to.'],
        else: ['Flora didn’t write back for a year. Then she sent me a cutting off something in a wet paper towel, and it’s next to my bed, and it’s doing all right.'] }] },
      { if: { flag: 'oath', eq: 'caviar' }, then: [{ if: { flag: 'cameFor', eq: 'caviar' },
        then: ['Caviar read hers in front of me. She cried, and I cried, and then she said that she’d been scared of her own corridor for years, and that she’d been wanting to tell me that. She was still scared of it. That was fair.'],
        else: ['Caviar rang me. She cried, and I cried, and then she said that she wasn’t ready to talk to me yet and hung up. That was fair.'] }] },
      'Rosebud never answered. She doesn’t have to.',
      '--',
      { if: BOTH, then: [
        'I live with Lüft and Zange. It’s two rooms over the bakery where Zange works, and everything I own smells like bread. Lüft writes at the kitchen table, and she swears at it.',
        'zange: Today a lady say to me, do you want to work on Sunday. And I say no!',
        'player: And then what happened?',
        'zange: She say okay!',
        'luft: Fuck yeah, Zange! Khan, have you had your pill?',
        'I had. I’d had lunch, too. Lüft checked the sink for the bowl, and Zange checked my face, and then they each kissed me on the top of the head.',
        { if: COUPLE, then: ['They kissed each other while they were up there, and I told them that I could feel it.'] },
      ] },
      { if: { all: [{ rstage: 'luft', gte: 3 }, { not: BOTH }] }, then: [
        'I live with Lüft. It’s two rooms over a bakery and everything I own smells like bread. She writes at the kitchen table, and she swears at it.',
        'luft: You’re staring at me again.',
        'player: I’m allowed!',
        'luft: Yeah, you are. Have you had your pill?',
        'I had. I’d had lunch, too. She checked the sink for the bowl, and then she kissed me on the top of the head and went back to swearing.',
      ] },
      { if: { all: [{ rstage: 'zange', gte: 3 }, { not: BOTH }] }, then: [
        'I live with Zange. We’ve got one room and two cups. She’s got a job at a bakery, where they’re nice to her, and she comes home with flour in her eyebrows.',
        'zange: Today a lady say to me, do you want to work on Sunday. And I say no!',
        'player: And then what happened?',
        'zange: She say okay!',
        'She was so happy about it that she had to sit down.',
      ] },
      { if: { not: TOGETHER }, then: [
        'I live with Emee. It’s the same ger and the same stove, and most of the goats are new. She doesn’t ask me about it. She puts a bowl in front of me and she sits there until it’s empty.',
        { if: { flag: 'cameFor' }, then: [(ctx) => `${called(ctx.game, ctx.game.state.flags.cameFor)} comes out in the summers. She’s the one who came to the door. She’s terrible with the goats.`] },
      ] },
      '--',
      'I went to the village in the spring. I’d never been back. It’s only grass. There’s a gatepost.',
      'Emee came with me. We sat down against the gatepost, and I told her what my mother said to me.',
      { if: { flag: 'pro_emee', eq: 'no' }, then: ['She’d asked me that once, when I was six, and I’d told her that she didn’t say anything.'] },
      { if: { flag: 'pro_emee', eq: 'lie' }, then: ['She’d asked me that once, when I was six, and I’d made something up.'] },
      { if: { flag: 'pro_emee', eq: 'silent' }, then: ['She’d asked me that once, when I was six, and I’d looked at my soup.'] },
      { if: TRUTH, then: [
        'player: She said that it was my fault. And then she asked me if I was hurt.',
        'Emee nodded for a while.',
        'emee: That sounds like her.',
      ], else: [
        'player: She said that it was my fault.',
        'Emee thought about that for a while.',
        'emee: She fell off a goat and broke her arm. She was nine. She told me that was my fault, too.',
      ] },
      'player: Did you know who Eejee was?',
      'emee: You were looking at my wall and calling it Mom. Yes.',
      'player: You told me to tell them to shut the door!',
      'emee: It was open.',
      '--',
      'Emee waited with the van. I’d brought milk with me, just milk, and I poured it out where the church used to be. I said thank you for the legs.',
      'player: I’ve eaten. I had bread and two eggs. I’m not hurt.',
      'I had my boots on, and I’d done them up properly. It wasn’t dark. It was the middle of the afternoon, and you could see all the way to the hills.',
      'player: I said that I’d come with you tomorrow. I’m sorry I’m late.',
      'I sat down in the grass where the benches used to be, and I stayed for as long as church takes. It’s still boring. I stayed until the end.',
      '--',
      'I can’t remember her face. I’ve tried, and it’s gone. I had it for all of those years, and I looked right at it, and now I don’t.',
      'I can remember her voice, though. She’s telling me to put my boots on, because it’s nearly dark.',
      'I still wake up at five. I make tea, and I sit outside with it, and I listen, and there’s nobody there but me.',
      { fx: 'snd', name: 'eggs' },
      { card: 'ENDING · CLAIRVOYANCE', sub: 'I’m hungry. I think I’ll make some eggs.' },
    ] },

  { id: 'khan.end.psychosis', tier: 'BAD', priority: 100, title: 'PSYCHOSIS',
    hint: 'Give in to them.',
    when: { flag: 'horrorEnd', eq: 'psychosis' },
    beats: [
      'We’ve got you.',
      'You can put it all down now. Your name’s heavy, so put that down first.',
      { fx: 'dark', on: false },
      '--',
      'There’s a girl who walks along the Kōshū road in the mornings with no shoes on. The truckers know her. She’ll be on the hard shoulder with her hand up, giving a blessing to every car, and her feet are black.',
      'She was at Matsumoto in the spring. She was in Niigata in July, on the breakwater, telling the gulls about the rapture. People give her money, and she leaves it in a neat row on the wall.',
      'She smiles all the time. She’s got a lovely smile. It’s ours.',
      '--',
      'At Tracen they tell it to the first-years after lights out. There was a girl in 214 who prayed so hard that somebody answered her. If your tap’s dripping at night, don’t get up.',
      'The Agnes family has a book with everybody’s name in it. There’s a page that’s been cut out very close to the spine. They’ve told the aunts that there was a flood.',
      { if: BOTH, then: [
        'There are two girls who follow you. One of them’s German, and she used to put up posters. The other one has a pale jacket. They stay about forty meters back, because you run if they come any closer. They leave bread on the walls where you’ve been, and at night, when you’re asleep, they come up and put a coat on you. We let them.',
        { if: COUPLE, then: ['They hold hands the entire time. The German one cries, and the other one counts our steps for her until she’s stopped.'] },
      ] },
      { if: { all: [{ rstage: 'luft', gte: 3 }, { not: BOTH }] }, then: ['There’s a German girl who puts up posters. She’s done every station on the Chūō Line. It’s a bad photograph, because you never would hold still for one. She saw you in October, across four lanes, and she screamed your name until she lost her voice. We waved.'] },
      { if: { all: [{ rstage: 'zange', gte: 3 }, { not: BOTH }] }, then: ['There’s a girl in a pale jacket who follows you. She stays about forty meters back. She leaves bread on the walls where you’ve been, and at night, when you’re asleep, she comes up and puts a coat on you. We let her.'] },
      { if: { not: TOGETHER }, then: ['Your cousins looked for you until the summer. Flora still leaves a light on.'] },
      '--',
      'You’re in here with us somewhere. We hear you sometimes. You’re very small, and you’re in the box by the door, and you’re being quiet, just like you were told to.',
      'eejee: ..?',
      'eejee: ..?',
      'There’s nobody to answer that one any more. It just goes on.',
      { card: 'ENDING · PSYCHOSIS', sub: '', lines: three('Doesn’t she look well on us?', 'She isn’t frightened now. That’s what I wanted. I did want that.', 'She held out for fifteen nights. She’d have made an officer.') },
    ] },

  // ═════════════════════════ Late December 2005 ═════════════════════════
  { id: 'khan.end.godolphin', tier: 'GRAY', priority: 90, title: 'GODOLPHIN’S CHOSEN',
    hint: 'Be closest to the Second Goddess by the end of 2005, with somebody at your side.',
    when: { all: [by('deadline'), { meter: 'gGodolphin', gte: 95 }, TOGETHER] },
    beats: [
      'It’s the last night of the year that they gave you, and nobody’s the first in the world who was supposed to be.',
      'You go to sleep sick with it. You’ve got your speech ready. You’re going to tell them that they can have whatever they like.',
      'The sea’s flat tonight. She’s sitting in it up to her waist with a cat asleep on her shoulder, and she’s holding her arms out.',
      'player: I failed. I’m sorry. I’m so sorry, I had four years and I failed it!',
      'godolphin: Shh. Come here to me.',
      'She holds you. She smells like salt. You cry all down the front of her.',
      'godolphin: You’ve been doing it with your fists, dear. That’s all. It’s all right. We’ve got time, you and I.',
      '--',
      'She fixes it a little at a time. It’s every night, and it’s always while you’re asleep.',
      'You feel it when you wake up, like a tooth that somebody’s been moving. You’ll reach for a thing you used to be angry about, and there’s a smooth place there. You’ve stopped shouting. You can’t remember the words to one of the songs.',
      'eejee: ...',
      'They’re being very quiet about it.',
      '--',
      { if: BOTH, then: [
        'You bring Lüft and Zange their coffee in the mornings now, and you put it down without a sound. You run in between them, and you tell them both that they’re doing well.',
        'luft: You’re so nice lately. It’s freaking me out, dude.',
        'zange: You are not loud now.',
        'player: Do you not like it?',
        'They look at each other.',
        'luft: No, it’s good. I like it. Do you still… Never mind. Yell at us about something, would you?',
        'You try to. You open your mouth, and you can’t think of anything that’s wrong with them.',
        'zange: Loud was also nice.',
        { if: COUPLE, then: ['They sit up together after you’ve gone to bed. You can hear them whispering, and it’s about you, and one of them’s crying. You used to get so jealous when they whispered. You feel around for it, and it’s smooth there, too.'] },
      ] },
      { if: { all: [{ rstage: 'luft', gte: 3 }, { not: BOTH }] }, then: [
        'You bring Lüft her coffee in the mornings now, and you put it down without a sound. You run beside her instead of behind her. You tell her that she’s doing well, and she’s got faster since the spring.',
        'luft: You’re so nice lately. It’s freaking me out, dude.',
        'player: Do you not like it?',
        'She looks at you for a while.',
        'luft: No, it’s good. I like it. Do you still… Never mind. Yell at me about something, would you?',
        'You try to. You open your mouth, and you can’t think of anything that’s wrong with her.',
      ] },
      { if: { all: [{ rstage: 'zange', gte: 3 }, { not: BOTH }] }, then: [
        'You run with Zange in the mornings. You hold her wrist and you count for her, very softly, and she’s getting so fast.',
        'zange: You are not loud now.',
        'player: Is that better?',
        'zange: It is nice.',
        'She thinks it over for the entire next lap.',
        'zange: Loud was also nice.',
      ] },
      { if: BOTH, then: ['You’re going to love them both all the way to the top. It might take ten years. You’ve never felt so calm.'], else: ['You’re going to love her all the way to the top. It might take ten years. You’ve never felt so calm.'] },
      'You go to bed early. You can’t wait to find out who you’ll be in the morning.',
      { card: 'ENDING · GODOLPHIN’S CHOSEN', sub: '', lines: three('Aw. I liked her noisy.', 'There. Isn’t that softer? We’ll do the rest of it tomorrow.', 'You’ve filed the edge off a good knife, sister.') },
    ] },

  { id: 'khan.end.byerley', tier: 'GRAY', priority: 89, title: 'BYERLEY’S CHOSEN',
    hint: 'Be closest to the Third Goddess by the end of 2005.',
    when: { all: [by('deadline'), { meter: 'gByerley', gte: 95 }] },
    beats: [
      'It’s the last night of the year that they gave you, and you report for it standing up.',
      'She’s walking up and down in front of you with her hands behind her back. The ground’s hard and red and it goes on forever.',
      'byerley: Your objective?',
      'player: Failed.',
      'byerley: Your excuse?',
      'player: I have none.',
      'She stops. She looks at you for a long time with the scarred eye, and you think that she might be about to say something kind.',
      'byerley: Then there’s only you. You’ll do it yourself. You’ll carry it on your own back until it’s done, or until there’s no back. Is that understood?',
      'player: Yes!',
      'byerley: It’ll be worse than the fire, greenhorn. I won’t lie to you.',
      'eejee: ..!',
      'eejee: ..!',
      'Eejee says that it’s true. You’ve never seen them shake like that.',
      '--',
      'You’re on the first train north. There’s a place past the end of the line in Hokkaido with a hill, a hut and a post.',
      'You run the hill in the dark. When your knee goes you run it on the other one. You carry stones up and you carry them down again. You sleep on the boards for four hours. You’ve cut your hair off, because it kept freezing to the wall.',
      'By February you’ve lost two toenails and a tooth, and you’ve stopped noticing the cold. You’ve started to notice when it isn’t there.',
      mine([(ctx) => `${partner(ctx)} came up as far as the last station. You could see her from the hill, sitting on the bench in her coat. She came every day for a week. On the seventh day you did four more laps, so that you wouldn’t have to look.`],
        ['Lüft and Zange came up as far as the last station. You could see them from the hill, sitting on the bench in their coats. They came every day for a week. On the seventh day you did four more laps, so that you wouldn’t have to look.'],
        ['Lüft and Zange came up as far as the last station. You could see them from the hill, sitting on the bench with one blanket around the two of them, and they’d left room for you in it. They came every day for a week. On the seventh day you did four more laps, so that you wouldn’t have to look.']),
      { if: { not: TOGETHER }, then: ['A letter gets through in March. It’s from Red Desire, and she’s sent you socks. You burn the letter for the heat. You keep the socks on for one night, and then you give them back to the hill.'] },
      '--',
      'Some people have started leaving food at the bottom. They stand there with their hats off and watch you go up. You don’t know what they’ve been told.',
      'You don’t eat the food. You run past them with your mouth open and your eyes shut, and you’re nineteen years old, and you look like something that’s been dug up.',
      'byerley: Again.',
      'You go again.',
      { card: 'ENDING · BYERLEY’S CHOSEN', sub: '', lines: three('Can’t she come in now? She’s blue.', 'You promised me that you’d let her sleep.', 'She hasn’t asked to stop. When she asks, I’ll stop.') },
    ] },

  { id: 'khan.end.offerance', tier: 'BAD', priority: 10, title: 'OFFERANCE',
    hint: 'Reach the end of 2005 with nothing to give them.',
    beats: [
      { fx: 'tab' },
      { if: { flag: 'horrorEnd', eq: 'offerance' }, then: [
        'You held the door for fifteen nights, and when it gets light on the last day of the year they’re still there.',
        'You’re so tired. You’d thought that if you held on for long enough, then somebody would come and tell you that you’d won.',
      ], else: [
        'It’s the last day of the year that they gave you.',
        { if: { flag: 'oathLost' }, then: [{ if: { flag: 'oathBroken', gte: 2 }, then: [(ctx) => `${her(ctx)} doesn’t run any more. You did that. You had one thing to do, and you broke it.`], else: [(ctx) => `You let ${her(ctx)} go. You had one thing to do, and you gave it up.`] }], else: [{ if: { flag: 'oath' }, then: [(ctx) => `${her(ctx)} is number ${ctx.game.state.flags.oathRank || 40} in the world. You swore to them that she’d be first. You’ve checked it four times today.`] }] },
        'Four years, and there’s nothing in your hands.',
      ] },
      'eejee: ...',
      'player: Say something.',
      'eejee: ...',
      'They’re furious with you, and they’re right. You’re furious, too.',
      '--',
      { if: STEPPE, then: ['You told your grandmother that you’d left something in Japan. She packed you two days of food for the train and the plane.', mine([(ctx) => `${partner(ctx)} came with you. You’ve got a room by the station for the week, with a hot plate in it.`], ['Lüft and Zange came with you. You’ve got a room by the station for the week, with a hot plate in it.']), '--'] },
      'The church in Fuchū closes at nine. You know where the priestess keeps the key, because you’re the one who labeled the hook.',
      'The stove’s nearly out. You sweep the floor. You straighten the nine chairs. You wash the bowl and dry it and put it back, and you beat the rug and lay it flat again.',
      'You’ve got nothing left to give them that’s worth anything. You’ve thought about it very carefully, the way that you think about everything, and you’ve found one thing.',
      'You kneel down on the rug.',
      { if: TOGETHER, then: [
        { if: { rstage: 'luft', gte: 3 }, then: ['Your keitai buzzes. It’s Lüft.', '~ “Where are you? I made that soup you like, it’s kind of burned. Hurry up”'] },
        { if: { rstage: 'zange', gte: 3 }, then: ['Your keitai buzzes. It’s Zange.', '~ “I am at home and you are not at home. I wait with the dinner. I do not eat first”'] },
        { if: BOTH, then: ['You read them both twice.'], else: ['You read it twice.'] },
        'You turn the phone over on its face, and you’re careful to put it where it won’t get dirty.',
      ] },
      'player: It’s all that I’ve got. Please. Please take it.',
      'eejee: ..!',
      'eejee: ..!',
      'It’s the loudest that they’ve ever been. You think that it means yes.',
      '--',
      { if: BOTH, then: [
        'Lüft and Zange find you. They’d walked the entire way with the soup in a pot, because it was cold out and they thought that you’d forgotten your scarf.',
        'Lüft doesn’t scream. She sits down on the floor next to you and she starts to tell you about her day. Zange takes your hand and asks you to get up. She asks you very nicely, and she waits, and then she asks again.',
        { if: COUPLE, then: ['They’ve each got one of your hands, and they’ve got hold of each other’s, so that it goes all the way around. They’re still like that when the priestess comes in.'], else: ['They have to lift them both away from you in the morning.'] },
      ] },
      { if: { all: [{ rstage: 'luft', gte: 3 }, { not: BOTH }] }, then: ['Lüft finds you. She’d walked the entire way with the soup in a pot, because it was cold out and she thought that you’d forgotten your scarf.', 'She doesn’t scream. She sits down on the floor next to you and she starts to tell you about her day. They have to lift her away from you in the morning.'] },
      { if: { all: [{ rstage: 'zange', gte: 3 }, { not: { rstage: 'luft', gte: 3 } }] }, then: ['Zange finds you. She takes your hand and asks you to get up. She asks you very nicely, and she waits, and then she asks again. She’s still asking when the priestess comes in.'] },
      { if: { not: TOGETHER }, then: ['The priestess finds you at six, when she comes in to light the stove. She never opened the church again.'] },
      'Your grandmother didn’t have a telephone, and the road out to her was snowed shut. It took nine days for somebody to get out there and tell her. She’d had a bowl out for you.',
      'The rug had to be burned.',
      'They never took it. You ought to know that. It was never on the list. Nobody up there had asked you for it.',
      { card: 'ENDING · OFFERANCE', sub: '', lines: three('No. No, no, no. Little lamb? Get up.', 'I didn’t ask for that. Which one of you asked her for that?', '…') },
    ] },
];
