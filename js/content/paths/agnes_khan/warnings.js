// Heresy's three warnings (docs/khan/PLAN.md 5, 6): 40, 65 and 85, once each, before the horror at 100.
// Each says plainly that they're angry and what brings it down, and each gives her a way to do it now.
const LIVE = { all: [{ not: { phase: 'pre' } }, { notFlag: 'war' }, { notFlag: 'horror' }] };
const at = (n) => ({ all: [LIVE, { meter: 'heresy', gte: n }] });
// Where she sleeps: the dormitory, unless she's been expelled or has gone to live somewhere else.
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const CHURCH = { any: [{ flag: 'kHome', eq: 'church' }, { flag: 'expelled' }] };
const home = ({ steppe, church, dorm }) => ({ if: STEPPE, then: steppe, else: [{ if: CHURCH, then: church, else: dorm }] });

export default {
  events: [
    {
      id: 'khan.warn.1', trigger: 'turn', priority: 88, when: at(40), title: 'THE SHELF', sub: 'Five in the morning', kind: 'dream',
      beats: [
        'You get up at five to pray, and the three statues have got their backs to you.',
        'You turn them around. You say good morning to them, and you light the incense, and it goes out. You light it again.',
        'player: Is it something that I’ve done?',
        'eejee: ...',
        'It’s something that you’ve done. They’ve been asking you for things, and you’ve been walking straight past them.',
        '~ Pray at church, keep a vigil, or do what Eejee asks, and Heresy goes down. Ignoring them, drinking and gambling push it up.',
        { prompt: 'The incense has gone out again.', choice: [
          { text: 'Stay on your knees until it catches.', hint: 'Heresy down · Energy down', do: { m: { heresy: -8, energy: -12 } }, then: [
            'It takes two hours. You miss breakfast, and your feet go blue. Then it catches, and it smells like it’s supposed to, and you’re so relieved that you laugh out loud.',
          ] },
          { text: 'You’re late. Go.', then: [
            'You’ve got to be out running by six. You tell them that you’ll make it up to them.',
            'When you look back from the door you can’t tell which way they’re facing.',
          ] },
        ] },
      ],
    },
    {
      id: 'khan.warn.2', trigger: 'turn', priority: 89, when: at(65), title: 'THE BOWL', sub: 'Night', kind: 'dream',
      beats: [
        'The milk’s gone bad. You only put it out this morning.',
        'It’s gone black in the bowl, with a skin on it, and there’s something under the skin that keeps on moving and then stopping when you look.',
        'You pour it out. You scrub the bowl until your fingers split, and you fill it again, and you stand there and watch it go gray from the middle.',
        'player: Eejee! Make them stop it!',
        'eejee: ...',
        { if: STEPPE, then: ['They aren’t on your left side. They’re up by the smoke hole, where they never go, and the light’s gone a bit greener than it should be.'], else: ['They aren’t on your left side. They’re over in the corner by the ceiling, where they never go, and the light’s gone a bit greener than it should be.'] },
        'They’re really angry with you now. It’s the kind of angry where they’ve stopped talking about it.',
        { prompt: 'It isn’t too late.', choice: [
          { text: 'Fast until they forgive you.', hint: 'Heresy down · Energy and stress worse', do: { m: { heresy: -12, energy: -22, stress: 6 } }, then: [
            home({
              steppe: ['You don’t eat until Thursday. You nearly go over at the well, and Emee grabs you by the arm, and you tell her that you’ve eaten.'],
              church: ['You don’t eat until Thursday. You nearly go over on the church steps, and one of the old women grabs you by the arm, and you tell her to take her hands off you.'],
              dorm: ['You don’t eat until Thursday. You nearly go over in the showers, and somebody grabs you by the arm, and you tell her to take her hands off you.'],
            }),
            'On Thursday night the milk’s still white.',
          ] },
          { text: 'Beg them. Out loud.', hint: 'Heresy down a little', do: { m: { heresy: -5 } }, then: [
            home({
              steppe: ['You beg. You use every name that you’ve got for them. The dogs start up outside, and you beg quieter.'],
              church: ['You beg. You use every name that you’ve got for them. The woman across the alley bangs on her window, and you beg quieter.'],
              dorm: ['You beg. You use every name that you’ve got for them. The girl in the next room bangs on the wall, and you beg quieter.'],
            }),
            'The light goes yellow again. It doesn’t come any closer.',
          ] },
          { text: 'Go to sleep.', then: [
            'You turn over and face the wall.',
            'You can hear it. It’s a very small sound, like somebody’s licking a plate.',
          ] },
        ] },
      ],
    },
    {
      id: 'khan.warn.3', trigger: 'turn', priority: 90, when: at(85), title: 'A PARCEL', sub: 'It has your name on it', kind: 'dream',
      beats: [
        'There’s a videotape outside your door. There’s no stamp on it, and nobody saw who left it.',
        'It’s got a white label, and somebody’s typed on the label very neatly.',
        { text: 'NOT YET', style: 'sys' },
        home({
          steppe: ['Emee hasn’t got a television, so you take it into Mörön on the van. There’s one in the back of the wool shop, and the boy leaves you the key.'],
          church: ['You take it into the kitchen, where the priestess keeps a small television for the weather.'],
          dorm: ['You take it down to the television.'],
        }),
        'You put it in, and you sit on the floor in front of it with your arms around your knees.',
        'It’s got a girl on it, sitting on a floor, from behind. She’s watching a television.',
        'She puts her hand up and scratches her neck. You put your hand up and scratch your neck.',
        'eejee: ..!',
        'eejee: ..!',
        'They want you to turn it off. They’ve never been frightened before, and you didn’t know that they could be.',
        { fx: 'hum', on: false, secs: 0.4 },
        'On the screen, the door behind the girl is starting to open.',
        '~ This is the last warning. At 100 Heresy there’s no way back to the life you’ve got. Pray, keep a vigil, and do what Eejee asks.',
        { prompt: 'Turn it off.', choice: [
          { text: 'Pull the plug out and run.', hint: 'Heresy down · Energy down', do: { m: { heresy: -15, energy: -25 } }, then: [
            home({
              steppe: ['You run out of town in your socks until you get to a pile of stones with a blue scarf tied on it. You’re still holding the plug.', 'You sit with your back against the stones until it’s light. Nobody comes after you.'],
              church: ['You run to the statues. You’re still holding the plug when you get to them.', 'You stay on the floor in front of them until it’s light. Nobody comes in after you.'],
              dorm: ['You run to the church in your nightclothes, and you’re still holding the plug when you get to the door.', 'You stay on the floor of the church until it’s light. Nobody comes in after you.'],
            }),
          ] },
          { text: 'Turn around and look at the door.', hint: 'Heresy up', do: { m: { heresy: 5 } }, then: [
            'You turn around. The door’s shut.',
            'You turn back to the screen, and the door’s shut in there too, and the girl’s gone.',
          ] },
        ] },
      ],
    },
  ],
};
