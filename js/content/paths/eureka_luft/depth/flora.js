// Depth-pass content: Agnes Flora. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// The nicest person at Tracen. Motherly, practical, calls people "sweetheart". Gardener, florist and
// perfumer (not a cook). Keeps the greenhouse behind Dormitory B and sits up at three in the morning
// with the moonflowers. Her last race is the Hanshin Himba Stakes (late December 2003, races_real.js);
// after that she moves to her aunt's nursery in Chiba, and 2004 is letters and parcels only.
//
// Flags set here: floraToldRetire (she told you in autumn 2003), floraFarewell / greenhouseKey (the
// full goodbye, Dec 2003: you have the greenhouse key), floraMissed (you found out from a notice),
// floraSeeds (you gave her seeds and planted them together), floraKnows (you told her the truth
// about the drinking).

const LATE_2003 = { all: [{ calYear: 2003 }, { month: { gte: 9 } }] };
// Behind Dormitory B at night: Lüft still lives there, and Flora hasn't left yet.
const DORM = { all: [{ phase: 'program' }, { calYear: { lte: 2003 } }] };

export default {
  events: [
    // ───────────────────────── evenings in the greenhouse ─────────────────────────
    {
      id: 'luft.flora.eve.moonflowers', pool: 'evening:flora', once: true, priority: 2,
      title: 'MOONFLOWERS', sub: 'The greenhouse · 23:40',
      beats: [
        'Flora has two deckchairs set up in front of a trellis of tight white buds, with a thermos between them.',
        'flora: Any minute now. They’ve been thinking about it since nine.',
        'You wait. The glass ticks as it cools, and somewhere outside a sprinkler clicks off.',
        '~ Then the first bud starts to unwind, a quarter turn at a time, slow enough to watch.',
        'It makes no sound at all. You listen for one anyway.',
        'flora: There. Worth staying up for?',
        { choice: [
          { text: '“Yeah.”', do: { m: { stress: -3 } },
            then: ['She pours you the last of the tea. Five more open before either of you speaks.'] },
          { text: '“It didn’t make a sound.”', do: { m: { stress: -3, adaptation: 2 } },
            then: ['flora: No. I’ve wanted to show you that since the night you first walked in here.'] },
        ] },
        { do: { m: { fracture: -4 } } },
      ],
    },
    {
      id: 'luft.flora.eve.uncle', pool: 'evening:flora', once: true, priority: 3, when: { bond: 'flora', gte: 40 },
      title: 'THREE IN THE MORNING', sub: 'The greenhouse',
      beats: [
        'You ask her why she’s always up at three.',
        'Flora goes on potting for a while.',
        'flora: My uncle lived with us when I was small, up in Hokkaido. He used to come home about then. Loud on the stairs, then loud in the kitchen.',
        'flora: Mum put a lamp in the garden shed so I’d have somewhere to be. I’d had a plot at school, but the other girls kept pulling it up, so I brought it all home and grew it in there instead. Cress on blotting paper, beans in yoghurt pots, and then I couldn’t stop..!',
        'flora: He stopped when I was twelve. I still wake up at three. Isn’t that silly?',
        { prompt: 'She’s looking at her hands.', choice: [
          { text: 'Tell her where you learned to drink.', do: { bond: { flora: 5 }, m: { stress: -3, worth: 1 } },
            then: [
              'You tell her about Ibaraki. The sake in your grandmother’s kitchen. Nobody counted the bottles. Why would they?',
              'flora: No. Why would they.',
              'She puts a seedling in your palm and keeps her hand over yours a second longer than it needs.',
            ] },
          { text: 'Hand her the next pot.', do: { bond: { flora: 3 } },
            then: ['flora: Thank you.', 'You work until the sky goes grey.'] },
        ] },
      ],
    },
    {
      id: 'luft.flora.eve.kind', pool: 'evening:flora', once: true, priority: 2, when: { bond: 'flora', gte: 30 },
      title: 'PRICKING OUT', sub: 'The greenhouse',
      beats: [
        'Flora watches you separate seedlings for a while without saying anything.',
        'flora: You’ve got good hands for this. Patient. I say that to about two people.',
        'flora: You come in here like you’re apologising for taking up room. You’re not taking up room, sweetheart. I saved you this bench.',
        { choice: [
          { text: '“Thanks, Flora.”', req: { meter: 'worth', gte: 30 }, lockText: 'Make a joke. Quick, make a joke.',
            do: { m: { worth: 2, stress: -3 }, bond: { flora: 3 } },
            then: ['flora: You’re welcome.', 'She goes back to her tray, pleased. Your shoulders come down an inch.'] },
          { text: 'Make a joke about Khan.', do: { bond: { flora: 1 } },
            then: ['Flora laughs at the joke. She doesn’t take back a word of what she said.'] },
          { text: '“You say that to everyone.”', do: { m: { worth: -1 } },
            then: ['flora: I really don’t.', 'She sounds a little hurt. You wish you could have the sentence back.'] },
        ] },
      ],
    },
    {
      id: 'luft.flora.eve.khan', pool: 'evening:flora', once: true, priority: 2, when: { all: [{ met: 'khan' }, { bond: 'flora', gte: 20 }] },
      title: 'HOW IS SHE', sub: 'The greenhouse',
      beats: [
        'flora: How’s Khan? Really. She tells me she’s “radiant beyond mortal comprehension,” which tells me nothing.',
        { if: { rstage: 'khan', gte: 2 }, then: [
          'You go red. Flora looks at you for exactly one second and puts her trowel down.',
          'flora: Oh. Oh, Eureka.',
          'flora: She hums in the mornings now. I heard her on the stairs and thought she was ill.',
          { do: { rel: { 'flora:khan': 4 }, bond: { flora: 3 } } },
        ], else: [
          { choice: [
            { text: '“Loud. She eats, though. I make sure.”', kind: true, do: { bond: { flora: 3, khan: 2 }, rel: { 'flora:khan': 2 } },
              then: ['flora: You make sure. Listen to you.'] },
            { text: '“Ask her yourself.”', do: { bond: { flora: 1 } },
              then: ['flora: I do. She lies to me at the top of her voice. I hoped you’d be easier.'] },
            { text: '“Why do you care so much?”', do: { bond: { flora: 2 }, stats: { intelligence: 2 } },
              then: ['flora: She’s my cousin, strictly. I’ve always counted her as a little sister. All of them, really.', 'flora: I was three when she was born. They let me hold her for about four seconds.', 'flora: Somebody has to remember she was small once. Don’t tell her I said that.'] },
          ] },
        ] },
      ],
    },
    {
      id: 'luft.flora.eve.strained', pool: 'evening:flora', priority: 4, cooldown: 8, when: { stressTier: ['strained', 'breaking'] },
      title: 'THE DECKCHAIR', sub: 'The greenhouse',
      beats: [
        'Flora takes one look at you and unfolds the deckchair between the tomato plants.',
        'flora: Sit. No, lie back. I’m not asking.',
        'She puts a blanket over your knees and a sprig of something green on your chest, then goes back to her potting.',
        { random: [
          ['The tomatoes smell of August even in the dark. You count the drips in the pipes and lose count.'],
          ['flora: (very softly, to the plants) There. Now everybody’s been watered.'],
        ] },
        'You wake an hour later. She hasn’t left the bench, and someone has tucked the blanket in again.',
        { do: { m: { stress: -8, energy: 5 } } },
      ],
    },
    {
      id: 'luft.flora.eve.future', pool: 'evening:flora', once: true, priority: 5,
      when: { all: [{ calYear: 2003 }, { month: { gte: 9 } }, { month: { lte: 11 } }] },
      title: 'TWO HUNDRED AND ELEVEN', sub: 'The greenhouse · autumn',
      beats: [
        'Flora is counting pots and writing the total on the back of her hand.',
        'flora: I’m not racing next year. I meant to tell you properly, with tea, and here I am telling you with a pot in my hand.',
        'flora: The Hanshin Himba in December, and that’s me done. I’ve known since spring. I wanted one more summer out here first.',
        'flora: I scraped into this place by two marks, you know. I ran my first season in Mum’s old boots because I wouldn’t let her buy me new ones, and I won the Oka-Sho in them, and I still don’t quite believe that one..!',
        'flora: I don’t mind if nobody remembers the races. I’d like the little ones to say it was me, though. Flight, Khan. That they watched me do it and thought, well, if Flora can.',
        'flora: That’s all. That, and a greenhouse.',
        'player: Where will you go?',
        'flora: My aunt’s, in Chiba. She grows for the flower markets. Forty greenhouses and a dog who steals tomatoes.',
        { choice: [
          { text: '“You’ll be good at it.”', kind: true, do: { bond: { flora: 4 } },
            then: ['flora: I will, won’t I? I’ll be very good.', 'She writes another number on her hand, smiling at it.'] },
          { text: '“Who’s going to sit up with the moonflowers?”', do: { bond: { flora: 3 }, m: { stress: 3 } },
            then: ['flora: I’ve been trying to work that out all summer.', 'She looks at you over the pots and doesn’t finish the thought.'] },
          { text: 'Say nothing. Help her count.', do: { m: { stress: 4 } },
            then: ['You count to two hundred and eleven with her. The last forty, neither of you says the numbers out loud.'] },
        ] },
        { do: { flags: { floraToldRetire: true } }, silent: true },
      ],
    },
    {
      id: 'luft.flora.eve.repot', pool: 'evening:flora', priority: 0, cooldown: 5,
      title: 'REPOTTING', sub: 'The potting bench',
      beats: [
        { random: [
          ['Flora tips a chilli out of its pot and shows you how the roots have gone round and round, looking for a way out.', 'flora: Poor thing. It thought this was the whole world.', 'You tease the roots apart with your thumbs and settle it into something bigger.'],
          ['Forty pots of compost while Flora talks about soil. Loam, grit, leaf mould. She has strong feelings about leaf mould.', 'Somewhere around pot twenty your hands stop shaking and start working.'],
          ['flora: Gently. You’re not strangling it. Hold it like it might bite you and you’d forgive it.', 'You hold it like that. It goes in straight first time.'],
        ] },
        { do: { stats: { stamina: 3 }, m: { stress: -3 } } },
      ],
    },
    {
      id: 'luft.flora.eve.night', pool: 'evening:flora', priority: 0, cooldown: 6,
      title: 'THE GREENHOUSE', sub: 'After dark',
      beats: [
        { random: [
          ['Flora is reading a seed catalogue by torchlight and turning down corners. She turns down nearly every corner.', 'flora: Look at this one. “Black Krim.” Isn’t that a wonderful name for a tomato?'],
          ['Flora has you mist the ferns.', 'flora: Not like that. Like you’re telling them a secret.', 'You do it like that. The spray bottle is the loudest thing in the room.'],
          ['You sit on an upturned bucket sorting seeds into envelopes while Flora writes the labels. Her handwriting is round and careful. Yours isn’t, and she uses yours anyway.'],
          ['flora: Smell this.', 'A leaf crushed under your nose. Lemon first, then something like pepper.', 'flora: Lemon verbena. For when Khan’s been at the incense.'],
          ['The roof vent is propped open with a pencil, even though it’s getting cold.', 'flora: For the bees. In my first year I kept a window box and left the window open all spring so they could get in, and the dorm mother nearly had a fit..! They were very polite bees. They know the way in here now.'],
        ] },
        { do: { m: { stress: -2 } } },
      ],
    },

    // ───────────────────────── when she asks for you ─────────────────────────
    {
      id: 'luft.flora.inv.check', pool: 'invite:flora:check', priority: 1, cooldown: 6,
      title: 'CHECKING ON YOU', sub: 'The greenhouse · 21:00',
      beats: [
        'The greenhouse light is on. A second mug is already poured on the bench.',
        'flora: You came. Good. Sit down before you fall down.',
        { random: [
          ['flora: You’ve been walking round all week like you’re carrying something up a hill. Put it down in here. Nobody will steal it.'],
          ['flora: I’m not going to ask what’s wrong. I’m going to give you a job, you’ll do it badly, and you’ll feel better.', 'She gives you a job. You do it very badly.'],
          ['flora: Khan says you aren’t sleeping. She said it at a normal volume, so I knew it was serious.'],
        ] },
        { if: { stressTier: 'breaking' }, then: ['Halfway down the mug your hands start to shake. Flora takes it off you before it spills and holds your hands round the warmth instead.'] },
        { do: { m: { stress: -5 } } },
      ],
    },
    {
      id: 'luft.flora.inv.perfume', pool: 'invite:flora:perfume', once: true, when: { met: 'caviar' },
      title: 'VICTORIA AT NIGHT', sub: 'Flora’s room',
      beats: [
        'Flora’s desk is covered in brown bottles and strips of blotting paper.',
        'flora: It’s for Caviar’s mum. She told Caviar she misses how the garden smells after rain, and the post to Australia takes forever.',
        'flora: I’ve got it down to three. My nose has given up. You pick.',
        { choice: [
          { text: 'Eucalyptus and wet earth.', do: { stats: { intelligence: 2 }, rel: { 'flora:caviar': 3 }, bond: { caviar: 2 } },
            then: ['flora: That’s the one I hoped you’d pick.', 'A month later Caviar stops you in the corridor, says “sorry” twice and hugs you. Her mum wore it to church.'] },
          { text: 'Wattle. It smells like honey.', do: { stats: { intelligence: 2 }, rel: { 'flora:caviar': 2 } },
            then: ['flora: Bold. She’ll love it or be terribly polite about it.', 'She loves it. Caviar tells you twice, and apologises both times.'] },
          { text: 'Sea salt and something green.', do: { stats: { intelligence: 2 }, m: { adaptation: 2 } },
            then: ['flora: That one’s you, not her. You’re picking what you’d want.', 'She bottles a second, smaller one anyway and writes your name on the label.'] },
        ] },
      ],
    },
    {
      id: 'luft.flora.inv.bouquet', pool: 'invite:flora:bouquet', once: true, when: { met: 'khan' },
      title: 'RIBBON', sub: 'Flora’s room',
      beats: [
        'Twelve ribbons laid out on the bed. In a jug, cosmos and rosemary and something white you don’t know the name of.',
        'flora: It’s for Khan’s birthday. She’ll say the goddesses sent it, and I’ll let her.',
        'flora: Red’s loud. Gold’s louder. She likes loud. I can’t decide.',
        { choice: [
          { text: '“Gold. It’s Khan.”', do: { bond: { flora: 2 }, rivalry: { khan: 1 } },
            then: ['Khan carries the bouquet over her head twice round Dormitory B, announcing a miracle.'] },
          { text: 'Tuck in a card: “From 214.”', do: { bond: { khan: 3, flora: 2 }, rel: { 'flora:khan': 2 } },
            then: ['When Khan finds the card she goes completely silent for nine seconds. You time it.', 'Then she shouts “TWO-FOURTEEN!” and keeps shouting it, on and off, for a week.'] },
          { text: '“The plain white one. Let the flowers do the shouting.”', do: { bond: { flora: 3 }, stats: { charisma: 2 } },
            then: ['flora: Oh, that’s clever. That’s much better than mine.'] },
        ] },
      ],
    },
    {
      id: 'luft.flora.inv.tea', pool: 'invite:flora', priority: 0, cooldown: 4,
      title: 'TEA IN THE GREENHOUSE', sub: 'After dark',
      beats: [
        { random: [
          ['Flora pours mint tea from a thermos into two odd cups. Hers says WORLD’S BEST GRANDMA. She got it at a jumble sale and won’t explain any further.'],
          ['Flora shows you a seedling she’s been worried about all week. It has put out one new leaf. She’s ridiculously proud of it, and somehow so are you.'],
          ['You help Flora drag a sack of compost up from the gate. She talks all the way, low and even, about nothing much. It’s easy to listen to.'],
        ] },
        { do: { m: { stress: -3 } } },
      ],
    },

    // ───────────────────────── a gift ─────────────────────────
    {
      id: 'luft.flora.gift.seeds', pool: 'gift:flora:seeds', once: true,
      title: 'BROWN PAPER', sub: 'The greenhouse',
      beats: [
        'Flora tips the seeds into her palm and turns them over with one finger.',
        'flora: Where did you find these? No, let me guess. Kichijoji. The shop with the cat asleep in the window.',
        'flora: We’re planting them now. Don’t argue. You can’t give someone seeds and not see them go in.',
        'She has you press each one into the compost with your little finger, one knuckle deep.',
        'flora: There. Now they’re half yours.',
        { do: { flags: { floraSeeds: true } }, silent: true },
      ],
    },

    // ───────────────────────── she notices ─────────────────────────
    {
      id: 'luft.flora.noticed', trigger: 'turn', priority: 50,
      when: { all: [{ suspicion: 'flora', gte: 2 }, { met: 'flora' }, { hangover: { gte: 1 } }, DORM] },
      title: 'CHAMOMILE', sub: 'Behind Dormitory B · 01:50',
      beats: [
        'When you come back round the corner from the machine, Flora is on the bench outside the greenhouse with two mugs.',
        'One of them is for you.',
        'flora: Sit with me a minute.',
        'You sit. The can in your coat pocket is still cold against your hip.',
        { if: { seen: 'luft.flora.bottle' }, then: ['flora: I found the one in the compost, and I said I wouldn’t lecture. I’m still not going to.'] },
        'flora: I’ve seen you at the machine. Three times, I think. More, probably, on nights I wasn’t up.',
        'flora: I’m not cross. I wanted you to know someone saw. It’s lonely when nobody does.',
        { prompt: 'She’s holding out the mug.', choice: [
          { text: 'Tell her the truth.', do: { bond: { flora: 6 }, m: { stress: -4, alcohol: -4, worth: 1 }, flags: { floraKnows: true } },
            then: ['You tell her. Not all of it. More than you’ve told anyone else.', 'She doesn’t try to say anything wise. She holds on to your sleeve until the tea’s gone.'] },
          { text: '“It’s for my ears. The doctor says it helps me sleep.”', do: { lied: 'flora', bond: { flora: 2 } },
            then: ['flora: Oh. Oh, all right. I didn’t know that.', 'She believes you. She looks so relieved you want to put your head through the greenhouse glass.'] },
          { text: 'Take the mug and say nothing.', do: { bond: { flora: 3 }, m: { stress: -2 } },
            then: ['flora: That’s all right too.', 'She tells you about the frost due on Thursday as if nothing has happened. You let her.'] },
        ] },
      ],
    },
    {
      id: 'luft.flora.noticed.again', trigger: 'turn', priority: 49,
      when: { all: [{ seen: 'luft.flora.noticed' }, { suspicion: 'flora', gte: 4 }, DORM] },
      title: 'THE SAME TWO MUGS', sub: 'Behind Dormitory B',
      beats: [
        'Two mugs on the bench again.',
        { if: { lied: 'flora' }, then: [
          'flora: I asked Dr. Ono about it. I hope you don’t mind. I said it was for a friend.',
          'flora: She said no doctor would ever tell anyone that.',
          'player: Flora...',
          'flora: It’s all right. I’d have lied to me too. I lied to my mum about my uncle for two years.',
          { choice: [
            { text: 'Tell her the truth this time.', do: { bond: { flora: 4 }, m: { stress: -2, alcohol: -3 }, flags: { floraKnows: true } },
              then: ['She listens with both hands round her mug.', 'flora: Thank you, sweetheart.', 'She doesn’t let go of your sleeve for a long time.'] },
            { text: 'Lie again.', req: { not: { lied: 'flora' } }, lockText: 'She knows what your lies sound like now.' },
            { text: 'Get up and walk away.', do: { bond: { flora: -4 }, m: { stress: 4 } },
              then: ['She doesn’t call after you. In the morning there’s a jar of honey on your desk with no note.'] },
          ] },
        ], else: [
          'She doesn’t mention the machine.',
          'flora: I’ve planted chamomile by the back door. A whole bed of it, so there’s always some.',
          { if: { flag: 'floraKnows' }, then: [
            'flora: Is it worse, or the same?',
            { choice: [
              { text: '“Worse.”', req: { meter: 'worth', gte: 20 }, lockText: 'Saying it would make it true.', do: { bond: { flora: 4 }, m: { worth: 1, alcohol: -3 } },
                then: ['flora: Thank you for telling me.', 'She doesn’t say what you should do about it. She refills your mug.'] },
              { text: '“The same.”', do: { bond: { flora: 2 } },
                then: ['She nods as if she believes you. She might.'] },
            ] },
          ], else: [
            'She hands you the mug. You drink it, and she talks about the chamomile until it’s gone.',
            { do: { bond: { flora: 2 }, m: { alcohol: -2 } } },
          ] },
        ] },
      ],
    },

    // ───────────────────────── leaving (crisis, Dec 2003) ─────────────────────────
    {
      id: 'luft.flora.farewell',
      title: 'THE LAST WATERING', sub: 'The greenhouse · December 2003',
      beats: [
        { if: { status: 'solo' }, then: ['Flora’s mail says only: “Come before Sunday.” You take the train back to Tracen for the first time in months.'] },
        'The greenhouse is half empty. The long bench where the seedlings stood is bare boards now, and there’s a stack of plastic trays by the door.',
        'Flora is wrapping the moonflower trellis in newspaper.',
        'flora: Oh, good. I was going to come and find you, and then I kept finding things to wrap.',
        { if: { flag: 'floraToldRetire' }, then: [
          'You’ve known since the autumn. It helps less than you expected.',
        ], else: [
          'player: You’re leaving.',
          'flora: After New Year. One more race, the Hanshin Himba, and then I’m done, sweetheart. I’ve known since spring.',
          'flora: My aunt has a nursery out in Chiba, forty greenhouses and a dog, and she can’t lift the sacks any more.',
        ] },
        'flora: I wanted to give you something, and I couldn’t choose, so it’s two things.',
        'She puts a brass key in your hand. It’s warm from her pocket.',
        'flora: The greenhouse. Somebody has to sit up with the moonflowers. The Director says it can be you, if you want it.',
        'Then a twist of brown paper.',
        'flora: Seed from these. Plant it in May, somewhere you’ll be at night.',
        { if: { flag: 'lilyPerfume' }, then: ['flora: And if you ever smell that lily again, you write to me. Wherever I am. I meant it.'] },
        { if: { met: 'khan' }, then: ['flora: Khan’s going to be impossible about this. Let her, would you? Just for a week.'] },
        '--',
        { prompt: 'She’s waiting to see if you’ll say anything.', choice: [
          { text: 'Take the key. Say thank you.', do: { bond: { flora: 4 } },
            then: ['flora: You’re welcome. Water them at night. They sulk if you do it in the day.'] },
          { text: 'Tell her what the greenhouse did for you. All of it.', req: { meter: 'worth', gte: 35 }, lockText: 'As if you mattered to her. She’s nice to everyone.',
            do: { bond: { flora: 8 }, m: { worth: 2, stress: -6 } },
            then: [
              'You tell her about three in the morning. The trowel, your hands, all the nights you’d have gone to the machine instead.',
              'She listens to all of it with her fingers over her mouth.',
              'flora: Oh, sweetheart. You did that. All I did was leave the door open.',
            ] },
          { text: 'Help her wrap the rest.', do: { stats: { stamina: 2 }, m: { stress: -4 } },
            then: ['You wrap pots until midnight. She hums, low enough that it doesn’t hurt, and never once asks you to talk.'] },
        ] },
        { do: { flags: { floraFarewell: true, greenhouseKey: true }, m: { fracture: -6 }, diary: 'Flora gave me the key to the greenhouse. I keep putting my hand in my pocket to check it’s there.' } },
      ],
    },
    {
      id: 'luft.flora.farewell.missed',
      title: 'THE EMPTY BENCH', sub: 'The greenhouse · late December 2003',
      beats: [
        { if: { phase: 'program' },
          then: ['You go out to the greenhouse at three in the morning, the way you used to.'],
          else: ['One night in late December you take the last train back to Tracen, for no reason you’d admit to, and go round to the greenhouse at three in the morning, the way you used to.'] },
        'The door isn’t locked and the light is off. The benches are bare. Someone has swept the floor.',
        'On the potting bench, under a stone, is a notice in round handwriting. The same one is pinned up in every common room in the dorm.',
        '~ “Moving out after New Year. Thank you all for everything! Please take a plant. The moonflowers need watering at night. Love, Flora.”',
        'Most of the pots have gone. Someone took the lavender.',
        { if: { met: 'khan' }, then: [
          'khan: (from the doorway, quieter than you’ve ever heard her) She asked about you. At her party.',
          'khan: I said you were busy. You weren’t busy, were you, you sad little ghost.',
        ] },
        { if: { phase: 'program' },
          then: ['One moonflower is left on the trellis, half dead. You carry it back to Room 214 and put it on the windowsill.'],
          else: ['One moonflower is left on the trellis, half dead. You take it home on the first train, on your knees.'] },
        { do: { flags: { floraMissed: true }, m: { stress: 4, worth: -1 } } },
      ],
    },

    // ───────────────────────── 2004: letters from Chiba ─────────────────────────
    {
      id: 'luft.flora.letter.spring', trigger: 'turn', priority: 10, chance: 0.5, card: false,
      when: { all: [{ calYear: 2004 }, { month: [3, 4] }, { any: [{ flag: 'floraFarewell' }, { all: [{ flag: 'floraMissed' }, { phase: 'program' }, { met: 'khan' }] }] }] },
      title: 'A PARCEL FROM CHIBA',
      beats: [
        { if: { flag: 'floraFarewell' }, then: [
          'A parcel comes for you, done up in brown paper and garden twine.',
          'Inside: four packets of seeds, and a photograph of an enormous dog sitting in a greenhouse.',
          { do: { mail: { from: 'flora', text: [
            'Did it come? The dog is Kuri. He eats tomatoes straight off the vine and looks pleased with himself.',
            'Sweet peas against the south wall, please. Cold feet, head in the sun.',
            'Are you sleeping? You don’t have to answer that. F.',
          ] }, m: { stress: -3, worth: 1 } } },
        ], else: [
          'A postcard comes to Room 214, addressed to Khan. On the front, forty greenhouses in a row, and a dog.',
          'Khan reads it out whether you want her to or not. Three lines about tomatoes. Then, at the bottom, smaller:',
          '~ “Say hello to your roommate. I hope she’s sleeping. F.”',
          { do: { m: { stress: 2 } } },
        ] },
      ],
    },
    {
      id: 'luft.flora.letter.summer', trigger: 'turn', priority: 10, chance: 0.5, card: false,
      when: { all: [{ calYear: 2004 }, { month: [6, 7] }, { flag: 'floraFarewell' }] },
      title: 'SECOND BATCH',
      beats: [
        'A small padded envelope. Inside, wrapped in a handkerchief, a brown bottle with a handwritten label: QUIET MORNING II.',
        { if: { wins: 'G1', gte: 1 }, then: [
          { do: { mail: { from: 'flora', text: [
            'I planted a rose for your G1 out here. My aunt asked who it was for and I said a knight.',
            'The bottle’s stronger than the first. Wrist, before the gate. You know how. F.',
          ] } }, silent: true },
        ], else: [
          { do: { mail: { from: 'flora', text: [
            'Stronger than the first one. I thought you might be racing somewhere loud this year.',
            'Wrist, before the gate. You know how. F.',
          ] } }, silent: true },
        ] },
        { do: { raceMod: { noise: 0.9, label: 'Flora’s perfume on your wrist' }, m: { stress: -2 } } },
      ],
    },
  ],

  castLife: {
    flora: {
      invites: [
        { kind: 'greenhouse', text: 'A note under the door in round, careful handwriting: “Greenhouse tonight? There’s tea, and more seedlings than I have hands. F.”' },
        { kind: 'greenhouse', text: 'Flora catches you on the stairs. “I’m sitting up with the moonflowers again. Come and keep me awake?”' },
        { kind: 'perfume', when: { bond: 'flora', gte: 20 }, text: 'Flora holds up a tray of little brown bottles in the corridor. “I need a nose. Mine’s worn out. After dinner?”' },
        { kind: 'repot', text: 'A mail from Flora: “The chillies have outgrown their pots. Wear something you don’t love.”' },
        { kind: 'bouquet', when: { met: 'khan' }, text: 'Flora waves you over across the quad. “It’s a birthday tomorrow and I can’t pick a ribbon to save my life. Help me tonight?”' },
        { kind: 'tea', when: { met: 'khan' }, text: '“Khan’s up on the roof shouting at the moon,” Flora says. “Come and have tea somewhere you can’t hear her.”' },
        { kind: 'check', weight: 30, when: { stressTier: ['strained', 'breaking'] }, text: 'Flora sits down next to you at lunch, looks at your tray, then at you. “Greenhouse. Tonight. That wasn’t a question, sweetheart.”' },
        { kind: 'check', weight: 25, when: { meter: 'stress', gte: 60 }, text: 'A sprig of rosemary is tied to your door handle with garden twine. The note says: “Nine o’clock. I’ll leave the light on. F.”' },
        { kind: 'tea', when: LATE_2003, text: 'A mail from Flora: “Sorting the seed tins tonight. Easier with two. Harder to get sad about it with two.”' },
      ],
      mail: [
        { id: 'fl.moon', text: ['The moonflowers opened at 11:40 tonight. Six of them.', 'I’ll knock next time. You’d have liked it.'] },
        { id: 'fl.water', text: 'Have you drunk any water today? Real water, not tea. F.' },
        { id: 'fl.lavender', text: 'Is the lavender still under your pillow? Give it a squeeze. It wakes up again.' },
        { id: 'fl.khan', when: { met: 'khan' }, text: ['Khan was in the greenhouse at midnight singing hymns to the tomatoes.', 'They do look very blessed. Is she all right? She only does that when something’s on her mind.'] },
        { id: 'fl.flight', when: { met: 'flight' }, text: 'Flight let me into the workshop today. She made me wear goggles to look at a screw. I think that means she likes me.' },
        { id: 'fl.caviar', when: { met: 'caviar' }, text: 'Caviar asked me which flowers mean “thank you” and nothing else. Sweet peas, I said. Someone’s getting sweet peas.' },
        { id: 'fl.win', weight: 30, when: { lastRace: { won: true, recent: 1 } }, text: ['I watched it in the common room with both hands over my mouth.', 'Well done, sweetheart. Come and get your flowers. I’ve already cut them, so you have to.'] },
        { id: 'fl.g1', weight: 40, once: true, when: { lastRace: { won: true, grade: 'G1', recent: 1 } }, text: ['A G1. I had to sit down.', 'I’m planting something for it. Something that comes back every year. Pick a colour.'] },
        { id: 'fl.loss', weight: 15, when: { lastRace: { won: false, recent: 1 } }, text: 'Rotten luck today. The greenhouse is open all night if you want somewhere nobody will ask about it.' },
        { id: 'fl.stress', weight: 25, when: { stressTier: ['strained', 'breaking'] }, text: 'You looked very far away at breakfast. I’m not asking. Only saying I noticed. F.' },
        { id: 'fl.hangover', weight: 20, when: { morning: 'hungover' }, text: ['You looked very green at breakfast.', 'Ginger and honey in hot water. There’s a jar on the potting bench with your name on it.'] },
        { id: 'fl.shaking', weight: 20, when: { withdrawal: { gte: 1 } }, text: 'Your hands were shaking at lunch. Come and hold a watering can for me later. It gives them something to do. F.' },
        { id: 'fl.rain', when: { month: [6, 7] }, text: 'Rainy season. The slugs have found the lettuces. I’ve declared war, very politely.' },
        { id: 'fl.frost', when: { month: [12, 1, 2] }, text: 'Frost tonight. At home in Hokkaido this would count as a mild night. I’m going out at two to cover the beds, so if you hear someone in the garden, it’s only me.' },
        { id: 'fl.cosmos', when: { all: [{ month: [4, 5] }, { seen: 'luft.flora.garden' }] }, text: ['The cosmos you weeded round are up.', 'You did that. Just so you know.'] },
        { id: 'fl.seeds', once: true, when: { all: [{ flag: 'floraSeeds' }, { month: [5, 6, 7, 8] }] }, text: ['Your seeds came up!', 'Every single one. I’ve given them a label. Come and see.'] },
        { id: 'fl.count', when: { all: [LATE_2003, { flag: 'floraToldRetire' }] }, text: 'Counted the pots again tonight. Two hundred and eleven. I don’t know how I ended up with so many. F.' },
      ],
      goals: [
        { text: 'Keep the moonflowers alive through the winter.', when: { month: [11, 12, 1, 2] } },
        { text: 'Get Khan to eat one vegetable she hasn’t blessed first.', when: { met: 'khan' } },
        { text: 'Finish a perfume for Caviar’s mother.', when: { met: 'caviar' } },
        { text: 'Get Flight to sleep more than four hours a night.', when: { met: 'flight' } },
        { text: 'Repot everything before the rainy season.', when: { month: [4, 5] } },
        { text: 'The Hanshin Himba Stakes. Her last race.', when: { all: [{ calYear: 2003 }, { month: [10, 11, 12] }] } },
        { text: 'Find someone to keep the greenhouse.', when: LATE_2003 },
        { text: 'Keep an eye on Khan’s roommate.', when: { stressTier: ['strained', 'breaking'] } },
      ],
      lines: {
        see: {
          khan: [
            '{a} made {b} sit still long enough to eat something green.',
            '{a} sewed up the hem of {b}’s prayer robe. {b} blessed the needle.',
            '{a} and {b} spent an evening in the greenhouse. You could hear {b} from Dormitory B. You couldn’t hear {a} at all.',
          ],
          flight: [
            '{a} took {b} a thermos of soup and stayed until she’d drunk it.',
            '{a} sat in {b}’s workshop holding things while {b} soldered. {b} was almost polite.',
          ],
          caviar: [
            '{a} walked {b} back from a photo shoot the long way, round the garden.',
            '{a} asked {b} if she was sleeping. {b} said yes too quickly.',
          ],
          _: ['{a} took {b} a cutting from the greenhouse in a yoghurt pot.'],
        },
        train: ['{a} ran easy laps in the morning and weeded all afternoon.', '{a} trained, then turned up at the gym with soil still under her nails.'],
        rest: ['{a} spent her day off asleep in a deckchair between the tomatoes.', '{a} spent the day blending perfume. Dormitory B smelled of orange peel until Thursday.'],
        out: ['{a} went to the seed shop in Kichijoji and came back with far too many packets.', '{a} went into town for compost and came back with a fern nobody asked for.'],
      },
    },
  },

  giftLines: {
    flora: {
      love: [
        '{who} tips the packet into her palm and reads the name twice. “Where did you find these?”',
        '{who} holds the brown paper packet against her chest like a letter. “These are going in the good bed.”',
      ],
      like: ['{who} smiles all the way up to her eyes. “You didn’t have to. I’m glad you did.”'],
      neutral: ['{who} thanks you warmly and finds it a place on the shelf, next to the brown bottles.'],
      dislike: ['{who} takes it and says it’s lovely. She means the thought.'],
      repeat: ['{who} laughs. “Another one? You’ll spoil me.”'],
      items: {
        seeds: [
          '{who} reads the packet. “Pre-war tomatoes. Sweetheart, these are older than my grandmother.” She’s already looking round for a pot.',
          '{who} shakes the packet next to her ear and grins. “Hear that? That’s August.”',
          '{who} pockets the seeds and kisses the top of your head, quickly, the way she does with Khan. “You’re helping me plant them.”',
        ],
        flowers: [
          '{who} takes the roses and holds them a moment. “They’re beautiful.” She puts them in water straight away, and you can see her working out how many days they’ve got.',
          '{who} thanks you and means it. Then she trims the stems at an angle and tells you, very gently, that she grows these out the back by the hundred.',
        ],
        tea: ['{who} opens the tin and breathes in. “Assam. Goodness, that’s strong. I’ll cut it with mint for you.”'],
        chocolate: ['{who} eats one on the spot and puts the rest on the shelf for the girls who come by at night. “Shared chocolate counts double.”'],
        incense: ['{who} sniffs the sandalwood and smiles. “Khan will want this. Can I give her half?”'],
        mandarins: ['{who} peels one in a single long spiral and hands you half.'],
        parts: ['{who} turns the servo over, baffled and pleased. “I’ll give this to Flight. She’ll be thrilled somebody thought of her.”'],
        phonecard: ['{who} looks at the card, then at you. “This is for Caviar, isn’t it? Wrong girl, sweetheart. I’ll pass it on.”'],
        newest: ['{who} turns it over, completely lost, and thanks you anyway. “You’ll have to show me what it does.”'],
      },
    },
  },

  chatter: {
    flora: [
      'Flora has you hold the torch while she checks the underside of every leaf for aphids. She names them as she squashes them.',
      'Flora shows you how to take a rosemary cutting. “Cut below the node, strip the bottom, then leave it alone. Don’t check on it every hour. Khan checks on hers every hour.”',
      'You sit on an upturned pot while Flora blends something with bergamot in it. She asks which of two bottles smells more like rain. You’re right, apparently.',
      'Flora reads you the Latin off the seed tins. It sounds like a spell. Khan would approve.',
      'Flora tucks a sprig of mint in your pocket and sends you to bed.',
      'There’s a bee asleep on the rim of Flora’s mug. She drinks round it.',
      'Flora’s Oka-Sho trophy is holding the greenhouse door open. “It’s exactly the right weight,” she says. “I tried everything else first.”',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Flora has tied a ribbon round the greenhouse door handle. “For the {race},” she says, as if that explains it.' },
      { when: { lastRace: { won: true, graded: true, recent: 2 } }, text: 'Flora cuts you a buttonhole from the long bed. “Winners wear flowers. That’s the rule. I made it up just now.”' },
      { when: { wins: 'G1', gte: 1 }, text: 'There’s a new rose bush by the greenhouse door. The wooden tag in Flora’s handwriting has your name on it, and the date of your G1.' },
      { when: { lastRace: { won: false, recent: 2 } }, text: 'Flora doesn’t mention the {race}. She hands you a trowel and lets you dig until you’ve stopped being angry.' },
      { when: { stressTier: 'strained' }, text: 'Flora takes one look at you and sits you in the deckchair between the tomatoes. “Twenty minutes, eyes shut. I’ll wake you.” She lets you sleep an hour.' },
      { when: { stressTier: 'breaking' }, text: 'Flora finds you behind the greenhouse sitting on the ground with your knees up. She sits down next to you in her good skirt, and stays.' },
      { when: { withdrawal: { gte: 1 } }, text: 'Flora puts both her hands round yours and holds them until they stop shaking. She doesn’t ask why they were shaking.' },
      { when: { morning: 'hungover' }, text: 'Flora puts a glass of water in your hand before you’ve said hello. Then another one. She doesn’t comment on either.' },
      { when: { rstage: 'khan', gte: 2 }, text: 'Flora asks how Khan is. Then she asks how you are, with her eyebrows. You go red, and she looks delighted.' },
      { when: { met: 'khan' }, text: 'Flora asks whether Khan’s been eating. You find you know the answer, which surprises you.' },
      { when: { flag: 'floraSeeds' }, text: 'Your seeds are up in Flora’s greenhouse: a row of seedlings and a lolly-stick label that says LÜFT’S in round letters.' },
      { when: LATE_2003, text: 'Flora is labelling seed tins, slowly. A few of them she labels twice.' },
      { when: { flag: 'floraToldRetire' }, text: 'Flora shows you where the spare greenhouse key lives: under the third pot from the door. “In case,” she says.' },
    ],
  },

  crises: [
    {
      id: 'flora_leaving', cast: 'flora',
      when: { all: [{ calYear: 2003 }, { month: 12 }, { met: 'flora' }] },
      need: { bond: 'flora', gte: 40 },
      event: 'luft.flora.farewell', missed: 'luft.flora.farewell.missed', turns: 2,
    },
  ],

  diary: [
    { id: 'flora.missed', once: true, priority: 20, when: { all: [{ flag: 'floraMissed' }, { calYear: 2003 }] }, text: 'Flora left. I found out from a notice. A notice, pinned up next to the laundry rota.' },
    { id: 'flora.moonflowers', once: true, priority: 10, when: { all: [{ flag: 'greenhouseKey' }, { calYear: 2004 }, { month: [6, 7, 8] }] }, text: 'The moonflowers opened tonight. Eleven. I counted so I could tell her.' },
    { id: 'flora.told', once: true, priority: 10, when: { flag: 'floraKnows' }, text: 'I told Flora. She held on to my sleeve and didn’t say anything clever.' },
  ],

  voice: [
    { after: ['flora'], text: 'She sits up with dying chilli plants too.' },
    { after: ['flora'], when: { meter: 'alcohol', gte: 40 }, text: 'She can smell it on you. She’s being polite.' },
  ],

  dates: [],
};
