// Zugzwang König — endings (docs/konig/PLAN.md §1, 88–94). The mechanics (mech.js endCareer) set
// flags.endBy ('ninety' | 'fail' | 'war' | 'crown') and flags.failWhy, then resolve: highest
// `priority` first, first `when` that holds. The Broken has no `when`: it's the floor.
//
// The beats read: luftHail / luftEnd / luftShutOut / luftKnowsZange (Lüft), khanWithLuft and
// klTogether / klBroken (Khan), partner, zRoute / zWithKonig, schoolExposed, warEnd / warFunds /
// venusLeft / housesFell (the war), failWhy, head, and the world rank. Subtitles are König looking
// back, first person, "I feel…": the three war ones are Soup's lines, verbatim.
import { standings } from '../../../engine/world.js';

const NINETY = { flag: 'endBy', eq: 'ninety' };
const WAR = { flag: 'endBy', eq: 'war' };

// Lüft lives at the Institute (she hailed the house: 'home', or 'crown' and knelt).
const LUFT_HOME = { all: [{ flag: 'luftHail', eq: 'house' }, { notFlag: 'luftShutOut' }] };
// Lüft is somewhere else, and still writes.
const LUFT_AWAY = { all: [{ met: 'luft' }, { not: { flag: 'luftHail', eq: 'house' } }, { notFlag: 'luftShutOut' }] };
const KHAN_HOUSE = { flag: 'khanWithLuft', eq: 'house' };
const KHAN_LUFT = { all: [{ flag: 'klTogether' }, { notFlag: 'klBroken' }] };
const CAVIAR = { flag: 'partner', eq: 'caviar' };
const VENUS = { flag: 'partner', eq: 'venus' };

// Whoever is number one in the world now, if it isn't her.
function topName(game) {
  try {
    const top = standings(game, 'world')[0];
    return top && !top.player ? top.name : null;
  } catch { return null; }
}

export const ENDINGS = [
  { id: 'konig.end.checkmated', tier: 'BAD', priority: 100, title: 'THE CHECKMATED',
    hint: 'Let your sister take the crown from you at the Krönungsrennen.',
    when: { flag: 'endBy', eq: 'crown' },
    beats: [
      'Your sister crosses the line in front of you.',
      'The Krönungsrennen is the Coronation Race, 2,400 meters on the house’s own track, and this year the crown was on it, because Lüft asked for it in front of everyone and you said yes. Now she’s won it.',
      'Two hundred squires stamped their steel soles for you when you walked out. Nobody on the Galopprennbahn makes a sound now. All you can hear is the bunting snapping on the rail, sapphire and gold.',
      '--',
      'The codex says the ring changes hands on the day, in front of the house, so it’s done in the winner’s circle with the mud still on your boots.',
      'You take off your mother’s ring.',
      'player: Take it.',
      'Lüft doesn’t move. She’s still breathing hard, looking at the ring in your hand and then up at you, waiting for you to change your mind.',
      'player: You… deserve this.',
      'luft: Thank you, Koni’.',
      'The committee kneels to her, eight heads of house in a row on the wet grass, one after another. Hedwig Geriat goes down last and slowest, and she won’t look at Lüft while she does it.',
      { if: KHAN_HOUSE, then: ['Agnes Khan is the only person in the stand still on her feet. She’s screaming a hymn at the top of her lungs with both arms in the air, crying her eyes out.'] },
      '--',
      'You leave the same night.',
      'You pack one bag: your boots, the fan, the pocket chess set. Not the trophies. They’re the house’s, and the house is hers now.',
      'There’s a car at the gate at midnight with the engine running. It’s the same gate the car took your sister out of, years ago, the day the house sent her away.',
      { if: CAVIAR, then: ['Caviar is already in the back seat with her suitcase on her knees. She doesn’t ask where you’re going. She holds your hand across the seat all the way to the autobahn.'] },
      { if: VENUS, then: ['You drive west. At four in the morning you ring Versailles from a gas station near the border, and Venus picks up on the first ring. She doesn’t ask either. She just tells you which road.'] },
      { if: { all: [{ notFlag: 'partner' }, { bond: 'linder', gte: 40 }] }, then: ['Moka Linder is at the wheel. He should be at the long table tonight with everyone else, kneeling to the new Head. He doesn’t mention it, and neither do you.'] },
      { if: { all: [{ notFlag: 'partner' }, { bond: 'linder', lt: 40 }] }, then: ['You drive yourself.'] },
      { if: { all: [{ flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'rehab' }] }, then: ['Zange is in the front seat. She asked if she could come at nine, and again at ten, and again at eleven, and you said yes all three times.'] },
      { if: { all: [{ flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'leash' }] }, then: ['Zange stands at the gate with her hands behind her back as the car goes past, and doesn’t follow it. She belongs to the house, and the house isn’t you anymore.'] },
      'There’s a light on in Lüft’s window, on the second floor. It stays on until the car turns onto the road.',
      { card: 'ENDING · THE CHECKMATED', sub: 'I feel lost. I was raised to be the house, and now she is, and I’m glad it was her.' },
    ] },

  { id: 'konig.end.kaiser', tier: 'WAR', priority: 99, title: 'THE KAISER',
    hint: 'Win the war.',
    when: { all: [WAR, { flag: 'warEnd', eq: 'german' }] },
    beats: [
      'The Bundeswehr takes Reims, and France surrenders inside the week.',
      'You read the surrender out in the long room to all eight heads of house. Heinrich Beowulf is on his feet clapping before you’ve finished the last line.',
      { if: { flag: 'warFunds', gte: 4 }, then: ['You paid for a lot of it yourself. There’s a folder in your desk with every month you signed for, and some nights you take it out and count them again.'] },
      'You were good at it. Better than anyone expected, you included. Every morning before the bells you moved the pins on the map in the study, and the line went east, a little at a time, the way you told it to.',
      '--',
      'France barely races anymore. Longchamp stays shut for two years. When it opens again, the Arc is run in front of a half-empty stand and won by a German, and nobody in Paris watches.',
      { if: { flag: 'venusLeft' }, then: ['The Royal Stables of Versailles closes its gate. Venus Paques is buried there, behind the old royal training grounds. You didn’t go.'] },
      'Germany stays angry. Every election after the war goes a little further toward whoever promises France will never get the chance again, and every one of them comes to the Institute first for a photograph in the yard and a word with you.',
      'margarethe: The Chancellor’s office called again. They’d like you on the platform on Thursday. You don’t have to say anything. Just stand there.',
      'player: Tell them Friday.',
      'They move it to Friday.',
      '--',
      'The papers call you the Kaiser. Margarethe Fritz started that, and you let it stand.',
      { if: LUFT_HOME,
        then: ['Your sister still lives two floors down. She stopped coming to board twenty in the second winter of the war, and she won’t say why, and you don’t ask.'],
        else: [{ if: LUFT_AWAY, then: ['Lüft sends one letter after the surrender. You don’t open it. It’s in the drawer with the receipts.'] }] },
      { if: { flag: 'zWithKonig' }, then: ['Zange stands one step behind your chair at every dinner, with her hands behind her back. She started all of it, on your word, and she’s never once asked you if it was worth it.'] },
      { card: 'ENDING · THE KAISER', sub: 'I feel bloodthirsty. I want more power.' },
    ] },

  { id: 'konig.end.forgiven', tier: 'WAR', priority: 98, title: 'THE FORGIVEN',
    hint: 'Save Venus at Strasbourg.',
    when: { all: [WAR, { flag: 'warEnd', eq: 'peace' }] },
    beats: [
      'The UN and the EU call the talks seven months into the war, in Brussels. Two people from the houses that started it sit at the far end of the table, away from the cameras: you and Venus Paques.',
      'She walks in slowly, the way she’s had to since Zange, and sits down next to you. She’s half the reason anyone’s here. You got her out of Strasbourg, and she’s spent every week since telling anybody in France who’ll listen that a König did that.',
      'You’re both supposed to sign and smile. Venus talks for forty minutes instead, in French and then in her thick German, about girls she knows on both sides of the Rhine, by name.',
      'Then she sits down and looks at you.',
      'You haven’t written anything down. You stand up anyway.',
      'player: I sent the girl who hurt her. Me. Nobody else in my house decided it, and nobody in hers did anything to deserve what came after. That’s all of it. End it.',
      'It doesn’t end that day. It ends three weeks later, with a paper nobody likes, in a room you aren’t invited into.',
      '--',
      'The border stays shut for a year. The papers on both sides stay ugly for longer. Strasbourg gets a memorial with the French delegation’s names on it, and nobody from the Institute is asked to come.',
      'You’re still Head of Estate. Just. The houses never forgive you for that speech, and they spend two years trying to vote you out of the chair, and you spend two years not letting them.',
      '--',
      'Venus writes every week. In the spring she comes to the Institute, slowly, up the road from the village, and sits down across from you at board twenty in the chess room.',
      'venus: Chess, this time. I can’t run yet. I can sit. Will you teach me?',
      'She’s asked you that at every race the two of you ever ran.',
      'player: …Yes.',
      'It’s the first time you’ve ever said yes to her. She cries, and laughs, and knocks the board over with her elbow, and you set it up again.',
      { if: CAVIAR, then: ['Caviar watches the lessons from the window seat with a blanket over her knees, and claps every time Venus takes a pawn.'] },
      { if: LUFT_HOME, then: ['Lüft stops in the doorway on her way past, sees who’s sitting at board twenty, and doesn’t say a thing. She’s happy for you. It’s all over her face.'] },
      { card: 'ENDING · THE FORGIVEN', sub: 'I feel sorry. There truly were more answers than violence.' },
    ] },

  { id: 'konig.end.penitent', tier: 'WAR', priority: 97, title: 'THE PENITENT',
    hint: 'Lose the war, or let the houses fall during it.',
    when: WAR,
    beats: [
      { if: { flag: 'housesFell' },
        then: [
          'The houses go first. One by one they stop paying, stop answering, stop coming to the long room, until it’s you and Heinrich Beowulf and seven empty chairs.',
          'Then Berlin makes peace over your head, and hands France the people it asks for.',
        ],
        else: [{ if: { flag: 'warEnd', eq: 'french' },
          then: [
            'The French army reaches Munich. They come up the road from the village to the Institute and don’t stop at the gate.',
            'By evening the yard is rubble and gunpowder, and the long room has no roof.',
          ],
          else: [
            'One morning you don’t get up for the bells. The next morning you don’t get up for the war either.',
            'The war goes on without you for a few weeks, and then it’s lost.',
          ] }] },
      'They arrest everyone who sat at that table. Margarethe Fritz. Konrad Müller. Ottokar Auzmuerzer, with his folders. Hedwig Geriat, who has to be carried out in her chair. You.',
      'Heinrich Beowulf doesn’t make it to the trial. Nobody tells you how.',
      'What’s left of the Königsstätten Akademi goes to the houses that never sent anyone to Strasbourg. There aren’t many. Moka Linder runs it now, from the training house, because somebody has to.',
      '--',
      'They try you in the highest court in Germany, in a long room paneled in wood, with a gallery full of reporters from both sides of the Rhine.',
      'You stand up straight, the way your mother taught you, a head taller than anyone else in the room.',
      { if: { bond: 'luft', gte: 50 }, then: ['Your sister is in the front row of the gallery, where you’d see her. You don’t look. If you look, you won’t be able to do this.'] },
      'judge: Zugzwang König. How do you plead?',
      'player: Guilty.',
      'The judge picks up his pen. The room goes quiet, and you–',
      { card: 'ENDING · THE PENITENT', sub: 'I feel chained. I could have been a better woman, I could have stopped all this.' },
    ] },

  { id: 'konig.end.cruel', tier: 'BAD', priority: 90, title: 'THE CRUEL',
    hint: 'Reach a 90% committee average with House Beowulf at 95%+, Zange on a leash, and nobody at your side.',
    when: { all: [NINETY, { meter: 'hBeowulf', gte: 95 }, { flag: 'zRoute', eq: 'leash' }, { notFlag: 'partner' }] },
    beats: [
      'The committee votes with you now. All eight houses, every time, usually before you’ve finished reading the motion out.',
      'They’re scared of you. You know it, and they know you know it, and it works better than anything your mother ever tried.',
      'Zange stands one step behind your chair at every session, in white and cream-blue silks with no crest, with her hands behind her back. She doesn’t move unless you tell her to. Everyone at the table knows what happens when you tell her to.',
      '--',
      'Heinrich Beowulf sits at your right hand. Once a month he brings you the school’s books, and you read every line.',
      'The satellite school gets a new roof that winter, and twice the intake. Once a term you go and look at the new girls yourself, the youngest ones from the orphanages, and you sign for the ones who don’t cry.',
      'At the first session after the average passes ninety, you have Hedwig Geriat kneel and kiss the ring in front of everyone. She’s the oldest head of house at the table, with bad knees, and she’s spent your whole life telling the house what blood is for.',
      'player: Lower.',
      'She goes lower. Nobody at the table says a word.',
      '--',
      { if: LUFT_HOME,
        then: [
          'Your sister still lives on the second floor. She’s the only person in the house who doesn’t stand up when you come into a room, and you let her. You’d let her do anything.',
          'She hasn’t spoken to you since the school got its new roof.',
        ],
        else: [{ if: LUFT_AWAY, then: [
          'Lüft writes once, the week the school gets its new roof. One line.',
          { if: { flag: 'luftKnowsZange' }, then: ['~ “You kept her. You kept all of them.”'], else: ['~ “Koni’. What are you doing?”'] },
          'You keep it in your breast pocket, and you never answer it.',
        ] }] },
      'Europe is yours, and so is the house. Nobody in it speaks to you unless you speak first.',
      { card: 'ENDING · THE CRUEL', sub: 'I feel strong. I kept the school that pushed my sister, and I’d keep it again. I’m the house now.' },
    ] },

  { id: 'konig.end.canon', tier: 'CANON', priority: 89, title: 'THE NEW AGE KING OF EUROPE',
    hint: 'Reach a 90% committee average after exposing the satellite school yourself, with Lüft free and on her own, and Venus not at your side.',
    when: { all: [NINETY, { flag: 'luftEnd', eq: 'canon' }, { flag: 'zRoute', eq: 'rehab' }, { flag: 'schoolExposed' }, { not: { flag: 'partner', eq: 'venus' } }] },
    beats: [
      'At the last session of the year you put one motion on the table, and you read it out yourself.',
      'player: House Beowulf is dissolved. For the satellite school, and for what that school did on the east stairs. Its duties go to House Linder.',
      'heinrich: You can’t.',
      'player: I checked. I can.',
      'It passes seven to one. Heinrich Beowulf votes against, then takes the house pin off his collar, puts it on the table in front of him, and walks out. Nobody stops him.',
      '--',
      'Moka Linder runs the guard now, and the knights, himself. He hates it. He’s very good at it.',
      'linder: For the record, Head of Estate, I am a trainer.',
      'player: Noted.',
      'The school behind the Institute has a chain on its gate. You put it there yourself.',
      { if: { flag: 'zWithKonig' }, then: ['Zange goes to the village school in the mornings with a keitai in her pocket, and answers it on the first ring, to everybody. She still puts her hands behind her back when you walk in. She’s working on it.'] },
      '--',
      'Your sister races for nobody, in plain white silks with one teal line at the collar. Every year, after the Arc, you write to her on house paper and seal it with the ring.',
      '~ “Again. Z.”',
      'She always writes back “Again,” and signs it with a little star.',
      { if: KHAN_LUFT, then: ['She lives near the sea with Agnes Khan. Every Christmas Khan sends you a blessing in enormous capitals, whether you want one or not, with a curse underneath it on anybody who ever hurts Eureka again.'] },
      { if: CAVIAR, then: ['Caviar lives on the top floor with you. She calls her parents at nine every night from your desk, and she still says sorry to the squires when she passes them on the stairs.'] },
      'The papers call you the New Age King of Europe. Margarethe Fritz swears that wasn’t her.',
      '--',
      'In the first week after the vote, a new squire stops you in the boot room. She’s eight. She asks if it’s true that blood is what makes a racer, because somebody’s grandmother told her so.',
      'player: My sister had none.',
      'You send her back out to the yard.',
      { card: 'ENDING · THE NEW AGE KING OF EUROPE', sub: 'I feel light. I cut the rot out of my house, my sister answers to nobody, and I still lead from the gate.' },
    ] },

  { id: 'konig.end.uniter', tier: 'HIGH HONOR', priority: 88, title: 'THE UNITER',
    hint: 'Meet every year’s minimum and reach a 90% committee average.',
    when: NINETY,
    beats: [
      'The ninety comes on a Thursday, in a session about the laundry budget.',
      'secretary: The average of the eight houses stands at ninety, Head of Estate.',
      'He reads it out twice. Nobody at the table believes him the first time.',
      'They’ve been trying to break you since the fax came at 03:12. The funeral, with the whole committee in black, watching you for a crack. Every session since, every race they asked for, every vote, and you didn’t buckle.',
      '--',
      'Your grandmother sends a postcard down from the headmistress’s study, the kind she sends her chess moves on. There’s no move on this one.',
      '~ “Acceptable. Z. K.”',
      'You keep it in your breast pocket for a month. It’s the nicest thing anyone in your family has ever written to you.',
      { if: LUFT_HOME,
        then: [
          'You give your sister her title back in the yard at dawn, in the frost, right after the bells, with the whole house watching.',
          'player: Kneel.',
          'Her steel soles ring on the stone when she does.',
          'player: Rise, Duchess of Königsstätten.',
          'Hedwig Geriat won’t look at her at the first session after. By the third, she’s asking Lüft what she thinks of the archive budget.',
        ],
        else: [{ if: LUFT_AWAY, then: [
          { if: { flag: 'luftHail', eq: 'tracen' },
            then: ['Lüft reads about it a week late in a Japanese paper, and sends you a postcard of Tokyo Tower with one word on the back.'],
            else: ['Lüft reads about it a week late, and sends you a postcard with one word on the back.'] },
          '~ “Show-off.”',
          'It goes in the breast pocket with the card from your grandmother.',
        ] }] },
      { if: CAVIAR, then: ['Caviar swore the oath in the yard in German, in a pure Victoria accent, and she’s said the house motto wrong ever since. These days she does it on purpose, to watch you twitch.'] },
      { if: VENUS, then: ['Venus comes for the Krönungsrennen every year and asks you, in front of the whole house, to teach her. You still say no, and she beams at you anyway.'] },
      { if: { seen: 'konig.post.linder' }, then: ['Moka Linder, Head of House Linder, still times you every morning with the brass stopwatch. He told you once, on duty, that he was proud of you, and then spent a week pretending he hadn’t.'] },
      'The house has never been stronger.',
      { if: LUFT_HOME,
        then: [{ card: 'ENDING · THE UNITER', sub: 'I feel proud. The house has never been stronger, and my sister came home to see it.' }],
        else: [{ card: 'ENDING · THE UNITER', sub: 'I feel proud. They tried everything they had to break me, and I’m still at the head of the table.' }] },
    ] },

  { id: 'konig.end.ungovernable', tier: 'MIDDLE HONOR', priority: 80, title: 'THE UNGOVERNABLE',
    hint: 'Fail the committee while you’re still World No.1, with someone at your side.',
    when: { all: [{ flag: 'endBy', eq: 'fail' }, { flag: 'failWhy', in: ['minimum', 'deadline', 'pressure'] }, { flag: 'partner' }, { rank: 'world', lte: 1 }] },
    beats: [
      'The committee has given up on you, and you’ve given up on the committee.',
      { if: { phase: 'program' },
        then: ['You post the ring back to the long room from Tokyo, in a padded envelope with no letter in it.'],
        else: [
          'You put the ring down on the table in the middle of a session, halfway through the agenda, and walk out.',
          'The codex has no word for a Head of Estate who just leaves. Hedwig Geriat spends a week in the archive looking for one.',
        ] },
      'You race under your own name now, with no crest on your silks. You still go to the front from the gate. You still win.',
      '--',
      'You live in a small town in Franconia, up in the north of Bavaria, three hours from the Institute, in an old house with a stove and a yard just long enough to run the length of in the frost.',
      { if: CAVIAR, then: [
        'Caviar lives there with you. She calls her parents in Victoria at nine every night from the kitchen, and talks about their chickens so loudly that the woman next door knows all thirteen by name.',
        'Some nights Caviar leaves her lamp on. Most nights she doesn’t need it.',
      ] },
      { if: VENUS, then: ['Venus lives there with you, most of the year. She learned her German from the neighbors, so now her accent is French and Franconian at the same time, and she thanks the baker every single morning in both.'] },
      'The papers call the two of you the top two in the world.',
      { if: CAVIAR, then: ['Caviar is a sprinter and you’re not, and you’ve never once run in the same race. She points this out in every interview, very apologetically. They print it anyway.'] },
      { if: VENUS, then: ['Venus cuts out every one of those headlines and sticks it to the fridge.'] },
      '--',
      'Back in Bavaria the eight houses are still fighting over your chair. Heinrich Beowulf wants it. So does Margarethe Fritz. So does everyone, so nobody has it.',
      'Every few months a car with house plates parks outside your gate, and somebody in a good coat knocks on the door. You let them knock.',
      { card: 'ENDING · THE UNGOVERNABLE', sub: 'I feel happy. The house can fight over the chair all it likes. I have her, and I’m still faster than all of them.' },
    ] },

  { id: 'konig.end.broken', tier: 'BAD', priority: 10, title: 'THE BROKEN',
    hint: 'Miss a year’s minimum, miss the deadline, lose the vote, drink, or break.',
    beats: [
      { if: { flag: 'failWhy', eq: 'alcohol' },
        // ── the drink: its own ending ──
        then: [
          { if: { phase: 'program' },
            then: ['You hid it badly. A bottle in your boot locker, one under the bed, one behind Caviar’s lamp, where she found it.'],
            else: ['You hid it badly. A bottle in your boot locker, one behind the clocks in the chess room, one in the drawer of your mother’s desk, where she used to keep the house seal.'] },
          'Everybody knows. The houses knew long before you thought they did.',
          { if: { flag: 'head' },
            then: ['The committee votes you out of the chair in a session you’re too drunk to run. Margarethe Fritz reads the motion out. She sounds sorry about it.'],
            else: ['The committee uses it. Your mother fights them for a month, and then they vote you out of the succession, and she has to sign it. The codex doesn’t bend for daughters. It never has.'] },
          { if: { phase: 'program' }, then: ['Linder has you on a plane to Munich before the Director can make it official.'] },
          '--',
          'You live in two rooms over the Gasthaus in the village now, two kilometers from the Institute. On clear mornings you can hear the bells from there, at half past four.',
          'You don’t race. You tried, once. Linder took one look at you behind the gate and walked you back off the track himself.',
          'He comes down every Sunday with the chess set and sits across from you, and doesn’t say one word about the bottle. You lose to him, most weeks. You never used to.',
          { if: LUFT_HOME,
            then: ['Lüft walks down from the Institute once, in the snow. You don’t open the door. She leaves a thermos of coffee on the step, black, the way you take it, and you drink it cold the next morning.'],
            else: [{ if: { all: [LUFT_AWAY, { bond: 'luft', gte: 50 }] }, then: ['Lüft calls the Gasthaus every Sunday at nine. You let it ring.'] }] },
          { card: 'ENDING · THE BROKEN', sub: 'I feel ashamed. Mother sat in that chair until it killed her, and she never needed a drink to do it.' },
        ],
        // ── everything else ──
        else: [
          { if: { flag: 'failWhy', eq: 'deadline' }, then: [
            'Late June comes and goes, and the average still isn’t ninety. The houses gave you a year and a half. They don’t give you a day more.',
            'At the next session they vote House König out of the head seat.',
          ] },
          { if: { flag: 'failWhy', eq: 'vote' }, then: [
            'The vote goes against you. The committee secretary reads the count out in the long room, and nobody at the table looks at you while he does it.',
            'House König is out of the head seat by the end of the session.',
          ] },
          { if: { flag: 'failWhy', eq: 'pressure' }, then: [
            'One morning at half past four you don’t get up. You’ve been up at half past four every morning of your life. You lie there with the fan going and you can’t make yourself move, and you don’t the next morning either.',
          ] },
          { if: { flag: 'failWhy', eq: 'minimum' }, then: [
            'In Late December the committee’s average comes in under the year’s minimum.',
          ] },
          { if: { all: [{ flag: 'failWhy', eq: 'pressure' }, { flag: 'head' }] }, then: [
            'They meet without you and vote House König out of the head seat.',
          ] },
          { if: { all: [{ flag: 'failWhy', eq: 'minimum' }, { flag: 'head' }] }, then: [
            { if: { phase: 'program' },
              then: ['They meet without you, with you still in Tokyo, and vote House König out of the head seat.'],
              else: ['At the next session they vote House König out of the head seat. You chair it. The codex says you have to.'] },
          ] },
          { if: { all: [{ flag: 'failWhy', in: ['pressure', 'minimum'] }, { notFlag: 'head' }] }, then: [
            'Your mother is still Head of Estate. She fights them for a month. Then the committee votes you out of the succession, and House König out of the head seat after her, and she has to sign it. The codex doesn’t bend for daughters. It never has.',
          ] },
          'It’s the first time since 1948 that House König hasn’t sat at the head of the table.',
          'The eight houses fight over the empty seat. Every one of them starts training its own racers, in its own yard, by its own rules, and the Institute splits into eight little schools that won’t eat in the same hall.',
          'Nobody wins it. Two years on, they’re still fighting.',
          '--',
          { if: { phase: 'post' }, then: ['You still live on the top floor. Nobody’s told you to leave. Nobody tells you anything.'] },
          { if: { rank: 'world', lte: 1 },
            then: ['You still race. You still win, mostly. The papers still put “World No.1” in front of your name, and then, after a comma, “formerly of Königsstätten.”'],
            else: [(ctx) => {
              const top = topName(ctx.game);
              return [top
                ? `You lose the races too. Not all of them. Enough. ${top} is number one in the world now, and when the papers want a quote from you, they have to explain to their readers who you were.`
                : 'You lose the races too. Not all of them. Enough. Somebody else is number one in the world now, and when the papers want a quote from you, they have to explain to their readers who you were.'];
            }] },
          { if: LUFT_HOME,
            then: ['Lüft stays at the Institute. She’s the only one of you the houses still talk to. She won’t tell you what they say.'],
            else: [{ if: { all: [LUFT_AWAY, { bond: 'luft', gte: 50 }] }, then: ['Lüft calls every Sunday. You let it ring.'] }] },
          { if: CAVIAR, then: ['Caviar stays. You don’t know why. You don’t ask, in case she thinks about it and goes.'] },
          { if: VENUS, then: ['Venus still calls from Versailles every night. You don’t know why. You don’t ask, in case she thinks about it and stops.'] },
          { if: { rank: 'world', lte: 1 },
            then: [{ card: 'ENDING · THE BROKEN', sub: 'I feel tired. I carried the house as far as I could, and it wasn’t far enough.' }],
            else: [{ card: 'ENDING · THE BROKEN', sub: 'I feel nothing. I lost the house, and then I lost the one thing I was ever any good at.' }] },
        ] },
    ] },
];
