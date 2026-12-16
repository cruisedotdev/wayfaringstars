// Canon afterstories: proposals for the author to mark (G / E / R / blank) in CANON_AFTERSTORIES.docx.
// Build: NODE_PATH=<dir with docx installed> node docs/canon/build_docx.mjs
// IDs are stable: the author's marks come back keyed by them.
//
// Draft line syntax (same as the game's beats):
//   'name: text'  a spoken line      '~ TEXT'  a headline, sign or quoted text
//   '!! text'     noise QTE caption  anything else is narration
//
// Surfaces:
//   PAPER   the racing paper (a news item like news.farm: no title card, fires once)
//   TV      the common-room TV
//   GOSSIP  overheard at Tracen (cafeteria, corridor, track rail)
//   LETTER  a letter, keitai mail or postcard
//   SCENE   a short run-in scene; Lüft is there
//   RACE    on a race day, in or around one of Lüft's races
//   BIGGER  a larger idea: a small recurring NPC, a world racer, a mechanic

export const SURFACES = {
  PAPER: 'The racing paper',
  TV: 'Common-room TV',
  GOSSIP: 'Overheard at Tracen',
  LETTER: 'Letter or mail',
  SCENE: 'Short scene',
  RACE: 'Race day',
  BIGGER: 'Bigger idea',
};

export const GROUPS = [
  // ═══════════════════════════════ PART 1: the five you asked for ═══════════════════════════════
  {
    part: 'Part 1. The five you asked for',
    intro: 'These five get the most proposals, and each has at least one idea for a bigger role (marked BIGGER).',
    chars: [
      {
        name: 'Tokai Teio',
        now: 'President of the Tracen student council. Older than any student at the academy: she stayed on after Symboli Rudolf left, to finish what Rudolf started. She co-wrote the proposal for the Star Exchange (WS) Program.',
        basis: 'Canon: cheerful and cocky, calls herself the invincible Teio, worships Symboli Rudolf, loves honey drinks, broke her legs three times and came back to win the 1993 Arima Kinen after a year off. Famous for her bouncy “Teio Step.”',
        items: [
          { id: 'TT-1', title: 'The welcome speech', surface: 'SCENE', when: 'Program, January 2002 (the first week). Always fires: it opens her thread.',
            idea: 'Teio speaks after the Director at the WS welcome and says she wrote half of the Program.',
            draft: [
              'After the Director, the student council president gets up. Tokai Teio. Everyone in the hall knows the name, even you.',
              'She’s older than anyone else in a Tracen tracksuit. She stayed on after her old president left, and nobody has made her go.',
              'teio: Hi! Welcome! I wrote half of the paper that got you all here, so if you fail, I look stupid.',
              'teio: So don’t fail. Okay? Okay! Yay!',
              'She hops down off the stage instead of using the steps, and winces when she lands.',
            ] },
          { id: 'TT-2', title: 'Why she hasn’t graduated', surface: 'GOSSIP', when: 'Program, any year.',
            idea: 'Two girls argue about how old Teio is and why she won’t leave.',
            draft: [
              '~ “She’s twenty-two. My sister was in her year.”',
              '~ “No way. She’s staying till the Program works. She told the board she’d chain herself to the gate.”',
              '~ “That’s the same thing!”',
            ] },
          { id: 'TT-3', title: 'The east stairs', surface: 'SCENE', when: 'Program or post, a winter month (December to February), after the stairs in the prologue.',
            idea: 'Teio takes the east stairwell slowly, one hand on the rail, in the cold. Her legs. Lüft knows something about stairs.',
            draft: [
              'Tokai Teio is halfway up the east stairwell, one hand on the rail, taking it a step at a time.',
              'teio: Don’t wait for me. Cold days, my legs are old ladies.',
              'player: I’m not in a hurry.',
              'teio: Liar. Nobody likes stairs. You especially, huh?',
              'She doesn’t say how she knows. You walk up the twenty-six steps beside her anyway, at her speed.',
            ],
            note: 'Needs a light touch: Teio may have read Lüft’s file as the Program’s co-author. You decide how much she knows.' },
          { id: 'TT-4', title: 'Honey drink', surface: 'SCENE', when: 'Program, after a loss.',
            idea: 'Teio buys Lüft a honey drink from the vending machine after a bad race. Small stress relief.',
            draft: [
              'The vending machine by the gym sells a honey lemon drink that’s always sold out. Tokai Teio buys the last two.',
              'teio: Here. You looked like you lost.',
              'player: I did lose.',
              'teio: Yeah, I watched. Drink it. Honey fixes like, forty percent of things.',
            ] },
          { id: 'TT-5', title: 'Ten years since the Arima', surface: 'TV', when: 'Program, late December 2003.',
            idea: 'TV reruns Teio’s 1993 Arima Kinen comeback. She’s in the common room watching it with everyone, pretending not to cry.',
            draft: [
              'The TV in the common room is showing the 1993 Arima Kinen. Ten years ago this week, Tokai Teio came back from a year off with a broken leg and won it.',
              'Teio is on the back row with her arms crossed, telling the first-years what happens next. Then she stops talking for the last 200 meters.',
              '~ “Are you crying, President?”',
              'teio: No!',
            ] },
          { id: 'TT-6', title: 'Hands it over', surface: 'PAPER', when: 'Post, spring 2005.',
            idea: 'With the first intake through, Teio finally graduates and hands the presidency to Kitasan Black, who has idolized her since she was small.',
            draft: [
              '~ TRACEN STUDENT COUNCIL: TOKAI TEIO STEPS DOWN',
              'She leaves the post to Kitasan Black, a third-year who once got Teio’s autograph on a festival fan and still has it.',
              'Asked what she’ll do now, Teio said: “Sleep!”',
            ] },
          { id: 'TT-B', title: 'Student council review', surface: 'BIGGER', when: 'Program, once a year (late November).',
            idea: 'Teio becomes a small recurring NPC: once a year she calls Seat 7 to the student council office to go over the year. What she says depends on how Lüft is doing (on track, failing, in trouble with drink or debt if anyone has caught it). She’s the Program’s co-author, so a failing seat is her failure too. Could give a small Honor or Willpower boost when the review goes well.',
            draft: [
              'The student council office has a kotatsu in the corner, and the president is under it.',
              'teio: Seat 7! Sit. I have your numbers.',
              'teio: Okay, so. Not bad. Not great. Rudolf would say something smart here. I’m gonna say: more wins, please.',
            ] },
        ],
      },
      {
        name: 'Jungle Pocket',
        now: 'A Tracen trainer with a small team on the inner track. Loud. Still sore that people say her 2001 Japan Cup was the end of T.M. Opera O and not the start of her.',
        basis: 'Canon: wild, brash, sharp-tongued, wants to be the strongest, idolizes Fuji Kiseki (and calms down around her), rival and friend to Agnes Tachyon. Real 2001 Derby and Japan Cup winner; she beat Opera O in that Japan Cup.',
        items: [
          { id: 'JP-1', title: 'The next lane', surface: 'SCENE', when: 'Program, training. Any year.',
            idea: 'Jungle Pocket’s team is on the next lane, and she yells. A noise QTE. She sees Lüft flinch and drops her voice, badly.',
            draft: [
              'Jungle Pocket’s team is doing starts on the next lane.',
              '!! Jungle Pocket’s yell hits your ears.',
              'She sees you with your hand over your ear and jogs over.',
              'jungle: Shit, sorry! Hisame said you’re, uh. Ears. Right.',
              'jungle: (much too quietly) I’ll yell at them with my hands, kay?',
            ] },
          { id: 'JP-2', title: 'Get off my rail', surface: 'SCENE', when: 'Program, training. Needs AT-1 not to have fired yet, or after it; either works.',
            idea: 'Agnes Tachyon sits on Pocket’s rail with a clipboard and tells her she’s doing it wrong.',
            draft: [
              'Agnes Tachyon is leaning on the rail by Jungle Pocket’s team, cane hooked over the top bar, writing on a clipboard.',
              'jungle: Get off my rail, Tachyon!',
              'tachyon: It’s the academy’s rail. Your second girl is overstriding, Pokke~! You should fix that.',
              'jungle: I KNOW.',
              'jungle: …How much is she overstriding?',
            ] },
          { id: 'JP-3', title: 'The Japan Cup, still', surface: 'PAPER', when: 'Program, late November (Japan Cup week), any year.',
            idea: 'Pocket and Opera O, still sniping in the paper over the 2001 Japan Cup.',
            draft: [
              '~ OPERA O: “I DON’T REMEMBER THE 2001 JAPAN CUP”',
              'Asked about Jungle Pocket, who beat her in it, T.M. Opera O said she did not remember the race and would not be taking questions about it.',
              'Jungle Pocket, reached at Tracen: “I’ve got the tape. I’ll mail it to her.”',
            ] },
          { id: 'JP-4', title: 'Fuji walks by', surface: 'GOSSIP', when: 'Program, any year. Needs FK-1 or any Fuji Kiseki item first, or stands alone.',
            idea: 'The whole track notices Pocket go quiet and polite when Fuji Kiseki passes.',
            draft: [
              '~ “Watch. Watch Pocket when Fuji goes by.”',
              'Fuji Kiseki walks past the rail and waves. Jungle Pocket straightens up, waves back with her whole arm, and says “Good afternoon!” like a first-year.',
              '~ “Every time.”',
            ] },
          { id: 'JP-B', title: 'Pocket wants your start', surface: 'BIGGER', when: 'Post, if Lüft hailed Tracen.',
            idea: 'Pocket asks Lüft to coach her team’s starts (the breath-out trick from the post scenes). A small chain: she becomes Lüft’s loud colleague at Tracen after the Program. Could be a “work” option that pays a little and raises Charisma.',
            draft: [
              'jungle: You! Seat 7! Your breaks are stupid good. Teach my girls.',
              'player: Why me?',
              'jungle: Because if I teach them, they come out yelling. I want them to come out like you. Quiet. Fast. Pissed off.',
            ] },
        ],
      },
      {
        name: 'Bitter Glasse',
        now: 'A new Tracen trainer, rebuilding Team Zenith, the team her own trainer Riko Kashimoto ran when she was acting Director. Zenith trains every runner on her own written plan, apart from the others. Glasse does it the same way, only louder.',
        basis: 'Canon (Unity Cup scenario): fiery, competitive, loves a challenge and hard training, didn’t care what anyone thought of her, softened over the story and became Zenith’s advisor. Riko Kashimoto: strict, knowledgeable, wrote a detailed plan for every runner and trained them apart, never together; physically weak herself. Little Cocon was her teammate.',
        items: [
          { id: 'BG-1', title: 'Zenith is back', surface: 'GOSSIP', when: 'Program, 2002.',
            idea: 'A new sign goes up on an old team room. People who remember Zenith don’t like it.',
            draft: [
              'Somebody has screwed a new sign onto the old storeroom by the indoor track: TEAM ZENITH.',
              '~ “Zenith? That was Kashimoto’s team. They never even trained together.”',
              '~ “Bitter Glasse was on it. Now she’s the trainer.”',
              '~ “Oh, goddesses. She’s going to make everyone cry.”',
            ] },
          { id: 'BG-2', title: 'Glasse wants to race you', surface: 'SCENE', when: 'Program, training, year 1 or 2.',
            idea: 'Glasse sees Lüft’s splits and races her herself, 400 meters, trainer against student. A Strength or Speed check.',
            draft: [
              'Bitter Glasse wants to race you.',
              'glasse: Four hundred! You and me. I saw your last split and I don’t believe it!',
              'player: You’re a trainer.',
              'glasse: I’m twenty-four. I’m not dead, okay?! Winner buys me dinner!',
              'player: Huh? If you win, you buy yourself dinner, and if I win, I buy you dinner?',
              'glasse: Yeah! You get it!',
              'Glasse cheers, excitedly. She’s quite immature for a prestigious trainer.',
            ],
            note: 'Win: she writes Lüft a one-page plan (small training bonus for a month). Lose: she writes one anyway, and it’s meaner.' },
          { id: 'BG-3', title: 'Sundays', surface: 'GOSSIP', when: 'Program, any year.',
            idea: 'Glasse takes the week’s binders to Riko Kashimoto every Sunday. What happened to Riko is your call (see the questions at the end).',
            draft: [
              '~ “Glasse takes the train out to Kashimoto’s every Sunday. With the binders.”',
              '~ “Kashimoto still reads them?”',
              '~ “Marks them in red. Glasse says she’s never gotten one back clean.”',
            ] },
          { id: 'BG-4', title: 'Hisame doesn’t like it', surface: 'SCENE', when: 'Program, after BG-1.',
            idea: 'Hisame on Zenith’s methods. Shows Hisame’s view of runners as people.',
            draft: [
              'Zenith’s runners are on the far track, one per lane, nobody talking.',
              'trainer: They don’t even warm up together. Look at them.',
              'player: They’re fast.',
              'trainer: Yeah. So’s a train, kid. Go do your strides.',
            ] },
          { id: 'BG-B', title: 'A seat on Zenith', surface: 'BIGGER', when: 'Post, if Lüft hails Tracen or nobody.',
            idea: 'Zenith offers Lüft a place. Joining gives her a written plan (a steady training bonus) but locks out training with friends: Zenith runners train alone. Hisame (or Lüft’s friends) can object. Little Cocon makes the pitch (LC-B).',
            draft: [
              'glasse: You train with your friends. That’s why you’re not first.',
              'glasse: Come to Zenith. You get a plan, every day, written down. You run it alone.',
              'player: And if I don’t want to run alone?',
              'glasse: Then you don’t want to win that bad. That’s fine. Most people don’t.',
            ] },
        ],
      },
      {
        name: 'Little Cocon',
        now: 'Team Zenith’s assistant. She does the money and the press: sponsors, forms, interviews, photos. She keeps Glasse fed.',
        basis: 'Canon (Unity Cup scenario): cool, stoic, sharp and foul-mouthed, hates compromise and group activities, compassionate underneath. Loves fashion. Acts like a strict mom to her trainer and cheers her smallest efforts.',
        items: [
          { id: 'LC-1', title: 'Flyers', surface: 'SCENE', when: 'Program, after BG-1.',
            idea: 'Cocon is handing out Zenith flyers outside the cafeteria, and she’s not nice about it.',
            draft: [
              'Little Cocon is handing out flyers outside the cafeteria. Nobody wants one.',
              'cocon: You. The German. You got a sponsor?',
              'player: No.',
              'cocon: Fuck. Okay. Take a flyer anyway, you’re making the line look longer.',
            ] },
          { id: 'LC-2', title: 'Forty calls', surface: 'GOSSIP', when: 'Program, 2003.',
            idea: 'Cocon got Zenith a sponsor by phoning forty companies from the office phone.',
            draft: [
              '~ “Cocon got Zenith a shoe sponsor. She called like, forty companies off the office phone.”',
              '~ “Forty?”',
              '~ “Thirty-nine said no. She called one of them back and yelled at him.”',
              '~ “Yeesh.”',
            ] },
          { id: 'LC-3', title: 'Your collar', surface: 'SCENE', when: 'Program, before an interview or a big race.',
            idea: 'Cocon tells Lüft the red tracksuit is a crime, then fixes her collar for the cameras.',
            draft: [
              'cocon: Stop. Your collar’s inside out. In front of the cameras. Goddesses.',
              'She fixes it without asking, then tucks your hair behind your ear for you.',
              'cocon: The tracksuit’s still a crime. Not your fault. Go.',
            ] },
          { id: 'LC-4', title: 'Eat', surface: 'GOSSIP', when: 'Program, any year.',
            idea: 'Reversed (author’s note): Cocon isn’t eating, and Glasse tells her to, while stealing food off Cocon’s tray.',
            draft: [
              'glasse: Cocon. Eat your rice.',
              'cocon: Not hungry. I have the sponsor forms.',
              'glasse: You had one granola bar at six. I saw. Eat.',
              'Glasse’s chopsticks wander over to Cocon’s tray and take a piece of her karaage.',
              'cocon: Are you eating my lunch while you tell me to eat my lunch?',
              'glasse: I’m helping!',
            ],
            note: 'Rewritten from your note. Check the new lines.' },
          { id: 'LC-5', title: 'The statement', surface: 'SCENE', when: 'Program or post, debt ¥100,000 or more. She has to see it: a statement falls out of Lüft’s bag.',
            idea: 'Cocon sees a debt statement and does the math out loud. She offers to sort out a payment plan: interest stops growing for a few months if Lüft lets her handle it.',
            draft: [
              'A window envelope falls out of your bag. Little Cocon picks it up before you can.',
              'cocon: Five percent a month? Who the fuck signs for five percent a month?',
              'player: Give it back.',
              'cocon: Shut up, I’m doing math. …Okay. Give me your stipend slips every month and don’t go to that floor again. I’ll make it smaller.',
            ],
            note: 'Ties to Dream Journey: the debt is hers. If Lüft has the gray suit’s card (DJ-2), Cocon sees the compass and goes quiet, because she knows what it means.' },
          { id: 'LC-B', title: 'The pitch', surface: 'BIGGER', when: 'Post, with BG-B.',
            idea: 'Cocon pitches Zenith to Lüft: sponsorship money (a monthly income bump) if she joins, and Cocon handles her press, so interviews stop costing Stress.',
            draft: [
              'cocon: Here’s the deal. You join, I get you a sponsor, the sponsor pays for your shoes and half your rent.',
              'cocon: And you never talk to a reporter again. I talk to them. You stand there and look tragic. You’re good at that.',
            ] },
        ],
      },
      {
        name: 'Dream Journey',
        now: 'A high-ranking boss in the Umakuza, the world’s yakuza. A former Arima Kinen and Takarazuka Kinen winner who now runs the money and the “expeditions”: moving people, cash and goods abroad. The man in the gray suit who lends at the betting hall works for her.',
        basis: 'Canon: polite, composed, precise, the model student; plans trips and expeditions for others; very small but very strong; real 2009 Arima Kinen and Takarazuka Kinen winner. Older sister of Orfevre, and devoted to her. Her English tagline says you never see into the depths of her eyes.',
        items: [
          { id: 'DJ-1', title: 'A travel agency', surface: 'PAPER', when: 'Program, any year.',
            idea: 'The police raid a Shinjuku travel agency and charge nobody. Its director is a former Arima Kinen winner.',
            draft: [
              '~ POLICE SEARCH SHINJUKU TRAVEL AGENCY',
              'Officers spent nine hours at the offices of Journey Travel on Tuesday. No one was charged.',
              'The agency’s director, Dream Journey, a former Arima Kinen winner, thanked the officers for their thoroughness and gave no other comment publicly.',
            ],
            note: 'The year of her Arima win needs to fit the AU. Her real one is 2009, after the game’s era. I’d just say “a former Arima Kinen winner” unless you want a year.' },
          { id: 'DJ-2', title: 'The card', surface: 'SCENE', when: 'After taking the gray suit’s money (flag loanShark), the next time Lüft looks in her wallet.',
            idea: 'The gray suit’s business card has a small gold compass stamped in one corner. It shows up again later.',
            draft: [
              'The gray suit’s business card is still in your wallet. You never looked at it properly.',
              'There’s a small gold compass stamped in the corner, so small you have to tilt the card to see it.',
            ] },
          { id: 'DJ-3', title: 'The woman on the bench', surface: 'SCENE', when: 'After Lüft refuses or breaks the fix (flags fixDefied or a refusal), with debt ¥200,000 or more.',
            idea: 'The gray suit doesn’t come this time. A very small, very polite woman in a vest is waiting instead. She knows Lüft’s schedule better than Hisame does. She offers a plan for the debt. It’s the kindest scene in the debt chain and the scariest.',
            draft: [
              'The man in the gray suit isn’t on the bench by your bag. A woman is: small, a head shorter than you, in a pressed vest, with a leather planner on her knee.',
              'journey: Good evening, Ms. Lüft. My name is Dream Journey. I plan things.',
              'journey: You have a race in eleven days, a training block on Thursdays, a call home on Sunday nights. And a balance.',
              'player: What do you want?',
              'journey: Nothing unpleasant. My colleague was clumsy with you. I’ve made a plan instead.',
              'She tears out a page. It’s your debt, broken into months, in very neat handwriting.',
            ],
            note: 'Choices: take her plan (interest stops, a flat monthly payment, but she owns the plan and can ask a favor later); refuse (she nods and leaves, and the statements keep coming); tell someone (Hisame, Fenomeno, Cocon). The “favor” could be one courier trip, an “expedition,” in the post phase.' },
          { id: 'DJ-4', title: 'Her race', surface: 'RACE', when: 'Arima Kinen day, any year Lüft runs it, after DJ-3.',
            idea: 'Lüft sees Dream Journey in a private box at Nakayama, watching the race she won years ago. She raises a glass.',
            draft: [
              'Up in the private boxes over the finish line, behind the glass, a small woman in a vest raises a glass of something at you.',
              'Dream Journey won this race once. She’s here every year, and there’s a posse of tattoo’d men, women, and Umamusume alike guarding her. Eerie.',
            ] },
          { id: 'DJ-5', title: 'Thermos', surface: 'PAPER', when: 'Program or post, after DJ-1. Pairs with Fenomeno.',
            idea: 'Officer Fenomeno has been parked outside Journey Travel for three nights. Dream Journey sends a thermos out to her car. Fenomeno pours it in the gutter.',
            draft: [
              '~ “SHE POURED IT OUT”',
              'The paper’s gossip column says Officer Fenomeno has spent three nights parked outside Journey Travel in Shinjuku.',
              'On the third night the agency’s director sent a thermos of hot tea out to the car. Fenomeno thanked her, in writing, the next morning, and poured it in the gutter in front of the office window.',
            ] },
          { id: 'DJ-6', title: 'October', surface: 'GOSSIP', when: 'Program, October, any year. Needs OR-1.',
            idea: 'Dream Journey flies to Paris every October for her sister Orfevre’s Arc. A girl whose family runs a bar near the betting hall tells it.',
            draft: [
              '~ “The Journey woman closes up every October and flies to Paris for her little sister’s race.”',
              '~ “That’s sweet.”',
              '~ “My dad says it’s the only week of the year nobody gets their legs broken in Shinjuku.”',
            ] },
          { id: 'DJ-B', title: 'The expedition', surface: 'BIGGER', when: 'Post, if Lüft took DJ-3’s plan.',
            idea: 'Dream Journey calls in the favor: carry a sealed case on a flight to Hong Kong or Dubai, next to Lüft’s own race abroad. A real dark branch: do it (debt cleared, Honor and Worth drop, a flag that can come back), refuse (debt doubles, the “uncle” visits get worse), or turn it in to Fenomeno (debt stays, the Umakuza thread ends with an arrest in the paper, and Lüft has to testify). Could feed a bad ending.',
            draft: [
              'journey: You fly to Hong Kong on the ninth for your race. You’ll carry one more bag. It’s small. You won’t open it.',
              'journey: After that your balance is zero. I keep my plans, Ms. Lüft. Everyone says so.',
            ] },
        ],
      },
    ],
  },

  // ═══════════════════════════════ PART 2: already in the game, more for them ═══════════════════════════════
  {
    part: 'Part 2. The ones already in the game',
    intro: 'These already cameo (listed under each). The new tidbits add to them without changing what’s there.',
    chars: [
      {
        name: 'The Director (Yayoi Akikawa)',
        now: 'Already in the game: found Lüft at the gate at 02:14, gave her Seat 7, says “Aha!” and “dearie,” writes in green felt-tip, has choir on Tuesdays, checks the gate every night.',
        basis: 'Canon: tiny, decisive, opens a paper fan with a word written on it, a cat sits on her hat, puts her own money and name behind the academy.',
        items: [
          { id: 'DA-1', title: 'Her own money', surface: 'GOSSIP', when: 'Program, 2002.',
            idea: 'Rumor: the Director put her family’s money up to keep the Program running. Stakes for Tracen, plainly.',
            draft: [
              '~ “The board only paid for half the Program. The Director paid the rest.”',
              '~ “With what?”',
              '~ “Her family’s money. My mom says she sold a house in Kamakura.”',
              'You think about the ¥30,000 that turns up in your account every month.',
            ] },
          { id: 'DA-2', title: 'The fan', surface: 'SCENE', when: 'Program, any assembly.',
            idea: 'At assembly the Director snaps open a paper fan with one word brushed on it. Different word each time.',
            draft: [
              'The Director snaps open her paper fan at assembly. One word, brushed on in black: PERSEVERE.',
              'director: Aha! Good morning! That’s the word today. Take it with you!',
            ],
            note: 'Could repeat with different words (WELCOME, RECOVER, BRAVO, BUDGET).' },
          { id: 'DA-3', title: 'The cat', surface: 'SCENE', when: 'Program, a visit to her office.',
            idea: 'A cat sleeps on the Director’s hat on the coat stand. She doesn’t explain it.',
            draft: [
              'There’s a white cat asleep on the Director’s hat, up on the coat stand.',
              'player: Is that your cat?',
              'director: Heavens, no! It’s the academy’s cat, dearie. It just likes my hat.',
            ] },
        ],
      },
      {
        name: 'Tazuna',
        now: 'Already in the game: the Director’s assistant (“Tazuna will have my head!”).',
        basis: 'Canon: green suit and cap, kind, quietly runs everything, nobody knows much about her past; fans have long suspected she was once a runner.',
        items: [
          { id: 'TZ-1', title: 'A stamp', surface: 'SCENE', when: 'Program, 2002, early.',
            idea: 'Lüft’s stipend form is missing a stamp. She doesn’t have a hanko, the name seal everyone in Japan signs with. Tazuna had one made for her.',
            draft: [
              'Tazuna catches you in the corridor with a form.',
              'tazuna: Your stipend form needs your seal, Ms. Lüft. Your hanko. You don’t have one, do you?',
              'player: My what?',
              'She opens her hand. A little wooden stamp with your name carved into it in katakana: ルフト.',
              'tazuna: I had one made. Press it there. Thank you!',
            ] },
          { id: 'TZ-2', title: 'In heels', surface: 'GOSSIP', when: 'Program, any year.',
            idea: 'Tazuna caught a runaway first-year at the gate. On foot. In heels.',
            draft: [
              '~ “A first-year tried to run off after lights out. Tazuna caught her at the gate.”',
              '~ “In the car?”',
              '~ “On foot. In her work shoes. She wasn’t even breathing hard.”',
              '~ “…Was Tazuna a runner?”',
              '~ “Nobody knows.”',
            ] },
        ],
      },
      {
        name: 'T.M. Opera O',
        now: 'Already in the game: “the Late Era,” races about once a year (her Japan Cup feud is JP-3 under Jungle Pocket), world No. 4 after the Program, her private academy hasn’t debuted anyone (news.opera), and she speaks to Lüft in a summit race.',
        basis: 'Canon: theatrical, calls herself the overlord and the world’s star, laughs “Ha-ha-ha!”, sings. Meisho Doto finished second to her again and again and worships her. Real 2000 season unbeaten; beaten by Jungle Pocket in the 2001 Japan Cup.',
        items: [
          { id: 'OP-1', title: 'Head instructor', surface: 'PAPER', when: 'Program, 2002.',
            idea: 'Meisho Doto is the head instructor at Opera O’s academy.',
            draft: [
              '~ OPERA O ACADEMY NAMES HEAD INSTRUCTOR',
              'Meisho Doto, who finished second to T.M. Opera O five times, will run the academy’s training. She told the paper she was “not worthy” four times in a short interview.',
            ] },
          { id: 'OP-2', title: 'The overture', surface: 'PAPER', when: 'Post, 2005 or later. Needs news.opera.',
            idea: 'Opera O’s academy finally debuts a runner. She finishes ninth. Opera O calls it the overture.',
            draft: [
              '~ OPERA O ACADEMY: FIRST DEBUT AT LAST',
              'The academy’s first runner finished ninth of twelve in a maiden race at Hanshin on Sunday.',
              'T.M. Opera O called it “the overture” and spoke to the press for forty minutes.',
            ] },
        ],
      },
      {
        name: 'Vodka and Daiwa Scarlet',
        now: 'Already in the game: acclaimed around the world, retired, married, keep a small farm (news.farm).',
        basis: 'Canon: Vodka wants to be cool, loves motorcycles, gets flustered by romance. Scarlet must be number one at everything, keeps up a perfect-student front, burns underneath. Lifelong rivals.',
        items: [
          { id: 'VS-1', title: 'Up the road', surface: 'LETTER', when: 'Program, a letter from Ibaraki (home:letter).',
            idea: 'Their farm is in Ibaraki, near Lüft’s grandparents. Grandmother writes about the two new neighbors.',
            draft: [
              '~ “The two runners from the television bought the Saito farm past the shrine. The tall one rides a motorcycle to the shop every morning and bows to everybody. The red-haired one asked your grandfather how deep to plant onions, and then argued with him about it.”',
              '~ “Your grandfather says she was right.”',
            ] },
          { id: 'VS-2', title: 'Onions', surface: 'LETTER', when: 'After VS-1, a parcel from home.',
            idea: 'A box of onions from the famous farm. Small Stress relief.',
            draft: [
              'A box from Ibaraki, full of onions.',
              '~ “From the girls’ farm. The red one says they are the best onions in the prefecture. She asked us to tell you that.”',
            ] },
          { id: 'VS-3', title: 'The best of the decade', surface: 'PAPER', when: 'Program, 2004.',
            idea: 'Asked to name the best runner of the decade, Scarlet names herself, then Vodka, then herself again.',
            draft: [
              '~ “THE BEST OF THE DECADE?” WE ASKED THE GREATS',
              'Daiwa Scarlet named herself. Asked again, she named Vodka, then took it back, then named herself.',
              'Vodka named Daiwa Scarlet, and then would not answer anything else.',
            ] },
          { id: 'VS-4', title: 'One more time', surface: 'TV', when: 'Post, 2006 or later.',
            idea: 'An exhibition match at Tokyo, just the two of them. Scarlet by a nose. Vodka says it was a head.',
            draft: [
              'The TV has Vodka and Daiwa Scarlet at Tokyo Racecourse, an exhibition, 2,000 meters, just the two of them.',
              'itsuki: Scarlet by a nose!',
              'yuki: Vodka is saying it was a head. She’s… she’s still saying it.',
            ] },
        ],
      },
      {
        name: 'Biwa Hayahide',
        now: 'Already in the game: retired, an acclaimed model (Caviar mentions her one cover).',
        basis: 'Canon: logical and analytical, explains everything with numbers, sensitive about the size of her hair (people say her head is big). Narita Brian’s older sister. Real 1993 Kikka Shō, 1994 Tennō Shō (Spring) and Takarazuka Kinen.',
        items: [
          { id: 'BH-1', title: 'The billboard', surface: 'SCENE', when: 'Program, a trip into Shinjuku.',
            idea: 'Biwa on a shampoo billboard at Shinjuku station. She hates it.',
            draft: [
              'There’s a billboard over the south exit at Shinjuku: Biwa Hayahide, three stories tall, for a shampoo. VOLUME YOU CAN TRUST.',
              'She said on the radio last month that she hates that ad. You can kind of tell from her face. And forehead. Massive forehead.',
            ] },
          { id: 'BH-2', title: 'The math', surface: 'PAPER', when: 'Program, any year.',
            idea: 'Asked why she models, Biwa says she ran the numbers.',
            draft: [
              '~ BIWA HAYAHIDE: “I RAN THE NUMBERS”',
              'Asked why a three-time G1 winner models for magazines, she said one cover pays more than a G2, and nobody kicks dirt in your face.',
            ] },
          { id: 'BH-3', title: 'The shoot', surface: 'LETTER', when: 'Program, Man O’ War met, year 2 or 3.',
            idea: 'Man O’ War gets a magazine shoot with Biwa and texts about it.',
            draft: [
              '~ “dude i did a shoot w BIWA HAYAHIDE”',
              '~ “her hair is FLASHY ASF”',
              '~ “she said my posture was statistically average. i think she was flirting?? ouu shii”',
            ] },
        ],
      },
      {
        name: 'Fenomeno',
        now: 'Already in the game: two-time Tennō Shō winner, now a police officer; directs traffic outside Tokyo Racecourse (news.fenomeno), and works the kōban where Lüft can hand over the photographer.',
        basis: 'Canon: a strong sense of justice and sharp, frightening eyes; on the discipline committee; wants to be a role model for kids; very good at calligraphy and writing thank-you letters. Friends with Orfevre, who teases her.',
        items: [
          { id: 'FN-1', title: 'Please drink water', surface: 'SCENE', when: 'Program or post, a drinking night out that goes badly (passed out or lost), in Fuchū.',
            idea: 'Fenomeno finds Lüft drunk on the curb and walks her to the Tracen gate. The next day a letter comes in perfect calligraphy. She saw it, so she knows.',
            draft: [
              'Someone is shaking your shoulder. A police officer, crouched on the curb next to you, with eyes you can feel.',
              'fenomeno: Up. Can you walk? I’m taking you to your gate.',
              'She doesn’t ask your name. She already knows it.',
              'The next afternoon there’s a letter in your mailbox, brushed in beautiful calligraphy.',
              '~ “Thank you for walking with me last night. Please drink water. Fenomeno.”',
            ] },
          { id: 'FN-2', title: 'Road safety', surface: 'PAPER', when: 'Program, any year.',
            idea: 'Fenomeno gives a road-safety talk at a Fuchū elementary school. The kids ask about her tail.',
            draft: [
              'Officer Fenomeno gave the road-safety talk at Fuchū Third Elementary this week. The children asked mostly about her tail, which is very thick, and whether she could still run.',
              'She ran once around the playground for them.',
            ] },
          { id: 'FN-3', title: 'A statement', surface: 'SCENE', when: 'After Lüft tells Hisame about the fix offer (money.js, “tell Hisame everything”).',
            idea: 'Fenomeno comes to Tracen to take Lüft’s statement about the gray suit. She asks about a compass on a card.',
            draft: [
              'fenomeno: Did he give you a business card? Did it have a little gold compass on it?',
              'player: …Yes.',
              'She writes that down very carefully.',
            ] },
        ],
      },
      {
        name: 'Gentildonna',
        now: 'Already in the game: retired from racing “for fun,” the way she quit chess at twelve; took up fencing (news.gentildonna).',
        basis: 'Canon: stoic, aristocratic, a believer in strength and merit, particular about fashion and detail; respects anyone who proves themselves. Your AU: quits things once they’re easy, like Bobby Fischer.',
        items: [
          { id: 'GD-1', title: 'Fencing champion', surface: 'PAPER', when: 'Program, 2003. Needs news.gentildonna.',
            idea: 'She wins the national fencing title in her first season and quits fencing.',
            draft: [
              '~ GENTILDONNA WINS NATIONAL ÉPÉE TITLE',
              'It was her first season. She has already withdrawn from next year’s championship and taken up rock climbing.',
            ] },
          { id: 'GD-2', title: 'Back to chess', surface: 'PAPER', when: 'Program, 2004, or post.',
            idea: 'Gentildonna enters a chess open “to see if it’s still easy.” She loses to an old man in round four and announces she’s staying in chess. König notices.',
            draft: [
              '~ GENTILDONNA LOSES AT CHESS, IS DELIGHTED',
              'She lost in the fourth round of the Tokyo Open to a seventy-one-year-old retired postman. She said it was the best afternoon she’d had in years, and that she’s staying in chess.',
            ] },
          { id: 'GD-B', title: 'König plays her', surface: 'BIGGER', when: 'After GD-2, König met.',
            idea: 'König wants to watch a chess tournament (plain premise). Gentildonna is there. The two play a game in the café afterward while Lüft watches. Who wins can depend on König’s state that year. A chess scene for König, which you asked for more of.',
            draft: [
              'König wants to watch a chess tournament.',
              'konig: Gentildonna is playing. She retired from racing because it bored her.',
              'player: Does chess bore her?',
              'konig: Not yet. I would like to see her face when it does.',
            ] },
        ],
      },
      {
        name: 'Venus Paques',
        now: 'Already in the game: world No. 2, Royal Stables of Versailles, the happiest and humblest runner in Europe; wants König to teach her.',
        basis: 'Yours. Joyful, humble, speaks German to Lüft with a thick French accent.',
        items: [
          { id: 'VP-1', title: 'The purse', surface: 'PAPER', when: 'Program, October, after an Arc she wins.',
            idea: 'Venus gives her Arc prize money to the children’s hospital in Versailles and forgets to tell anybody.',
            draft: [
              '~ VENUS PAQUES GIVES ARC PURSE TO HOSPITAL',
              'The children’s hospital in Versailles announced the gift. Venus Paques had not mentioned it. Asked about it, she said she forgot, and then asked the reporter how her day was.',
            ] },
          { id: 'VP-2', title: 'Japanese', surface: 'TV', when: 'Program, November 2003 (Japan Cup).',
            idea: 'Venus is learning Japanese for the Japan Cup and says “itadakimasu” to everything.',
            draft: [
              'Venus Paques arrives at Narita for the Japan Cup and answers every question in the arrivals hall with “Itadakimasu!”, which is what you say before you eat.',
              'She looks so happy about it that nobody corrects her.',
            ] },
        ],
      },
    ],
  },

  // ═══════════════════════════════ PART 3: more of the canon cast ═══════════════════════════════
  {
    part: 'Part 3. More of the canon cast',
    intro: 'Short tidbits for the rest of the cast, grouped by where they are now. Most are one paper item or one bit of gossip. Your AU notes come first; where you hadn’t placed someone, the placement is my proposal.',
    chars: [
      // Tracen people
      {
        name: 'Symboli Rudolf',
        now: 'Proposal: left the student council presidency to Teio and now sits on the racing authority’s board. She backed the Program there.',
        basis: 'Canon: “the Emperor,” seven G1s, dignified and serious, tells terrible puns that make Air Groove suffer.',
        items: [
          { id: 'SR-1', title: 'The press conference', surface: 'TV', when: 'Program, 2002.',
            idea: 'Rudolf defends the Program’s budget on TV and makes a pun. Nobody laughs. Air Groove, next to her, puts her head in her hands.',
            draft: [
              'The news has Symboli Rudolf at a racing authority press conference, defending the Star Exchange Program’s budget.',
              '~ “It will pay off in the long run. Two thousand four hundred meters, at least.”',
              'Nobody in the room laughs. Air Groove, next to her, puts her face in her hands.',
            ] },
          { id: 'SR-2', title: 'A box of letters', surface: 'GOSSIP', when: 'Program, needs TT-1.',
            idea: 'Teio keeps every letter Rudolf sends her in a shoebox in the council office.',
            draft: [
              '~ “There’s a shoebox in the council office with every letter Rudolf ever sent Teio. She reads them when she thinks nobody’s in there.”',
            ] },
        ],
      },
      {
        name: 'Air Groove',
        now: 'Proposal: Rudolf’s old vice president, now the racing authority’s auditor. She thinks the Program costs too much.',
        basis: 'Canon: “the Empress,” strict, proud, does everything properly; long-suffering about Rudolf’s jokes.',
        items: [
          { id: 'AG-1', title: 'An expensive experiment', surface: 'PAPER', when: 'Program, 2003.',
            idea: 'Air Groove asks for the Program’s accounts. Stakes for the Program, plainly.',
            draft: [
              '~ AUDITOR CALLS STAR EXCHANGE “AN EXPENSIVE EXPERIMENT”',
              'Air Groove, for the racing authority, has asked Tracen for three years of accounts. “If they win, I will say so,” she said. “If they don’t, I will also say so.”',
            ] },
          { id: 'AG-2', title: 'She says so', surface: 'PAPER', when: 'Post, 2005, with or after the Wayfaring Stars article.',
            idea: 'Air Groove admits the Program worked, in one sentence.',
            draft: [
              'In a short statement, the racing authority’s auditor said the Star Exchange Program had “met its targets.” Asked to say more, Air Groove said: “It worked. I said I would say so. I have.”',
            ] },
        ],
      },
      {
        name: 'Sakura Bakushin O',
        now: 'Your AU: the “Sprint Queen” and student council vice president.',
        basis: 'Canon: very loud, yells “Bakushin!”, obsessed with being a model class rep, thinks every distance is a sprint. Real two-time Sprinters Stakes winner.',
        items: [
          { id: 'SB-1', title: 'Bakushin', surface: 'SCENE', when: 'Program, any year.',
            idea: 'Bakushin O sprints down the corridor yelling. A noise QTE. Later she comes back with earplugs from the infirmary, because a vice president looks after everyone.',
            draft: [
              'Sakura Bakushin O comes down the dormitory corridor at a full sprint.',
              '!! Bakushin O’s yell hits your ears.',
              'An hour later there’s a knock. She’s at your door with a little paper bag from the infirmary.',
              'bakushin: Earplugs! The vice president looks after every student! I’m very sorry! I’ll be quieter! Bakushin to a greater tomorrow, colleague Lüft!',
            ] },
          { id: 'SB-2', title: 'A sprint', surface: 'PAPER', when: 'Program, spring (Tennō Shō, Spring).',
            idea: 'The Sprint Queen enters the 3,200-meter Tennō Shō and calls it a sprint.',
            draft: [
              '~ SPRINT QUEEN ENTERS TENNŌ SHŌ',
              'Sakura Bakushin O will run 3,200 meters at Kyoto on Sunday. She told reporters it is “a sprint, if you go fast enough.”',
            ],
            note: 'A follow-up item could give the result (she leads for 2,400 meters, finishes 14th).' },
        ],
      },
      {
        name: 'Fuji Kiseki',
        now: 'Your AU: a Tracen trainer. Proposal: also still a dorm leader.',
        basis: 'Canon: gentle, princely, does magic tricks, everyone’s favorite senior; unbeaten but retired before her Derby with an injury. Jungle Pocket’s hero.',
        items: [
          { id: 'FK-1', title: 'A coin', surface: 'SCENE', when: 'Program, after a loss.',
            idea: 'Fuji Kiseki finds Lüft on the steps after a race and does a coin trick. She goes to pull it from Lüft’s ear and stops: she knows about the ears.',
            draft: [
              'Fuji Kiseki sits down on the step next to you without asking.',
              'fuji: Want to see something dumb?',
              'She rolls a ¥100 coin over her knuckles and reaches for your ear, then stops halfway.',
              'fuji: Ah. Sorry. Not the ears. …It’s in your pocket, then.',
              'You check your pocket. The coin’s there.',
              'The hell?',
              'That was pretty cool.',
            ] },
        ],
      },
      {
        name: 'Ikuno Dictus',
        now: 'Your AU: a Tracen trainer.',
        basis: 'Canon: careful, glasses, plans everything, looks after others; raced fifty-one times, “the Iron Woman.”',
        items: [
          { id: 'ID-1', title: 'A schedule', surface: 'SCENE', when: 'Program, Stress 70 or more.',
            idea: 'Ikuno notices Lüft looks wrecked and hands her a printed rest schedule. Small Stress drop.',
            draft: [
              'Ikuno Dictus stops you on the way off the track and pushes her glasses up.',
              'ikuno: You’ve run every day for nineteen days. I counted. Here.',
              'It’s a printed week with two whole days marked REST, and a note at the bottom: Eat breakfast.',
              'player: You’re not my trainer.',
              'ikuno: No. I raced fifty-one times, though. Eat breakfast.',
            ] },
        ],
      },
      {
        name: 'Agnes Tachyon',
        now: 'Your AU: disabled, never found the runner who could break her limit, visits Tracen as a resident trainer and bugs Jungle Pocket.',
        basis: 'Canon: a mad scientist in a lab coat with sleeves past her hands, runs experiments on everyone, obsessed with the limits of Umamusume speed; real 2001 Satsuki Shō winner who retired right after.',
        items: [
          { id: 'AT-1', title: 'She wants your ears', surface: 'SCENE', when: 'Program, after Lüft has seen Dr. Ono.',
            idea: 'Tachyon has heard about Lüft’s hyperacusis and wants to test her hearing. Lüft can agree. It’s not a cure; Tachyon wants data.',
            draft: [
              'Agnes Tachyon wants to test your hearing.',
              'tachyon: Dr. Ono won’t show me your file, so I’ll make my own~! Fifteen minutes. Tops.',
              'player: Why?',
              'tachyon: Because you hear things nobody else can, and it makes you slower. I want to know why… haha. Maybe you’re the limit I’ve been looking for, Loofa~',
              'tachyon: …Ah… ‘Loofa’ rings horribly in comparison to ‘Pokke’. Have you seen her around? I need a test subject.',
            ],
            note: 'Agree: Adaptation up a little, Stress up. Refuse: she asks again next year.' },
          { id: 'AT-2', title: 'Sisters?', surface: 'SCENE', when: 'Program, Flora’s bond 15+.',
            idea: 'Your old Flora lore says Tachyon is the youngest Agnes sister. If that still holds, Flora mentions her. If not, skip this one (see the questions).',
            draft: [
              'flora: Tachyon was by the track again today. She’s my little sister, sweetheart. Did you know?',
              'flora: She doesn’t call.',
            ] },
        ],
      },
      {
        name: 'Manhattan Cafe',
        now: 'Your AU: disappeared off the grid.',
        basis: 'Canon: quiet, loves coffee and the dark, has an invisible “friend” only she can see. Real 2001 Arima Kinen and 2002 Tennō Shō (Spring) winner; finished 13th in the 2002 Arc, was injured, and retired.',
        items: [
          { id: 'MC-1', title: 'Thirteenth', surface: 'PAPER', when: 'Program, October 2002.',
            idea: 'Manhattan Cafe finishes 13th in the Arc and doesn’t fly home with the team.',
            draft: [
              'Manhattan Cafe finished thirteenth in the Arc and did not fly home with the Japanese team. Her trainer would say only that she is “traveling.”',
            ] },
          { id: 'MC-2', title: 'Where is she?', surface: 'PAPER', when: 'Program, 2003 or 2004.',
            idea: 'The paper prints reader sightings. None of them agree.',
            draft: [
              '~ WHERE IS MANHATTAN CAFE?',
              'Readers have written in: a mountain hut in Nagano, a night bus in Kyūshū, a café in Lisbon. The paper could confirm none of them.',
            ] },
          { id: 'MC-3', title: 'The quiet café', surface: 'BIGGER', when: 'Program or post, an outing (outing:quiet).',
            idea: 'Lüft finds a tiny café in a Fuchū backstreet: no music, no bell on the door, run by a quiet woman who pours two cups for herself and leaves one untouched. It’s the quietest room Lüft has found in Japan, so it lowers Stress more than other outings. Whether it’s Manhattan Cafe is never said; there’s a 2001 Arima Kinen photo on the wall, face to the wall. Could become a regular outing spot.',
            draft: [
              'There’s no bell on the café door and no music inside. Your ears stop hurting for the first time all day.',
              'The woman behind the counter pours two cups of coffee. She slides one to you. The other she puts at the empty stool beside you, and nobody drinks it.',
              'There’s a framed photo on the wall, turned to face the wall.',
              'Her hair is a perfect black, and she reminds you of Khan, the way she seems to stare into nothing and talk to someone that isn’t there.',
              '‘M’, she calls herself. You can tell she’d rather not have a full name, nor have anyone know who she really is, or was.',
              'You find her quite the nice individual, with how little she talks.',
            ] },
        ],
      },
      {
        name: 'Air Shakur',
        now: 'Your AU: won the 2000 Triple Crown because Agnes Flight was born late; retired and became an R&B rapper. Already in the game: Flight’s framed front page and the konbini single.',
        basis: 'Canon: cool, logical, trusts numbers, talks in rhythm.',
        items: [
          { id: 'AS-1', title: 'Number four', surface: 'PAPER', when: 'Program, 2003.',
            idea: 'Shakur’s album hits number four on the charts. One track is about the girl born a year late.',
            draft: [
              'Air Shakur’s first album, TRIPLE, went in at number four on the charts this week. The single that won’t leave the konbini radio is track two.',
              'Track nine is called “TDC”, an homage to one of her childhood friends.',
            ] },
          { id: 'AS-2', title: 'Born Late', surface: 'SCENE', when: 'After AS-1, Flight’s bond 15+.',
            idea: 'Flight has heard track nine.',
            draft: [
              'flight: Track nine is about me.',
              'player: She said it isn’t about anybody.',
              'flight: It rhymes “Agnes” with “sadness.” Who else is it about?',
            ] },
        ],
      },
      {
        name: 'Oguri Cap and Tamamo Cross',
        now: 'Your AU: Oguri retired with most of her generation (news.era). Proposal for Tamamo: an okonomiyaki stall in Osaka, and Oguri is her best customer.',
        basis: 'Canon: Oguri is from Kasamatsu, gentle and a little naive, and eats enormous amounts. Tamamo Cross, “the White Lightning,” is small and from Osaka, and always the one telling Oguri off.',
        items: [
          { id: 'OG-1', title: 'The challenge bowl', surface: 'SCENE', when: 'Program, an outing near Tokyo Racecourse.',
            idea: 'A ramen shop by the racecourse still has Oguri’s photo on the wall.',
            draft: [
              'The ramen shop by Tokyo Racecourse has a photo on the wall: Oguri Cap, with four empty challenge bowls, three kilos each.',
              'The owner sees you looking.',
              '~ “That damned gray haired girl. Same sitting. Then she asked for rice! Ashen Beast? Pah! Ravenous beast, really.”',
            ] },
          { id: 'OG-2', title: 'Osaka', surface: 'PAPER', when: 'Program, any year.',
            idea: 'Tamamo’s stall and Oguri’s visits.',
            draft: [
              'Tamamo Cross’s okonomiyaki stall in Osaka has a sign: ONE PER CUSTOMER (OGURI: THREE).',
            ] },
        ],
      },
      {
        name: 'Super Creek',
        now: 'Proposal: teaches at a nursery school in Kyoto.',
        basis: 'Canon: motherly to everyone, loves to spoil people. Real Kikka Shō and two Tennō Shō.',
        items: [
          { id: 'SC-1', title: 'Nursery school', surface: 'PAPER', when: 'Program, any year.',
            idea: 'One line in a “where are they now” piece.',
            draft: ['Super Creek, winner of the Kikka Shō and two Tennō Shō, teaches the three-year-olds at a nursery school in Kyoto. The parents say the children won’t go home! She has won multiple caregiving awards, and has released a book on parenting, grossing sales nationwide.'] },
        ],
      },
      {
        name: 'Winning Ticket and Narita Taishin',
        now: 'Your AU: both live quietly off their winnings.',
        basis: 'Canon: Ticket is loud and cries at everything. Taishin is small, prickly, and plays video games.',
        items: [
          { id: 'WT-1', title: 'Crying in the stands', surface: 'TV', when: 'Program, Derby day (late May), any year.',
            idea: 'Japan Racing Live’s crowd shot finds Winning Ticket crying in the stands at the Derby. Again.',
            draft: [
              'yuki: And there’s Winning Ticket in the crowd! The 1993 Derby winner! She’s crying!',
              'itsuki: She cries every year, Yuki.',
              'yuki: Every year!',
            ] },
          { id: 'NT-1', title: 'Third', surface: 'PAPER', when: 'Program, any year.',
            idea: 'Taishin places third in an arcade fighting-game tournament in Shinjuku.',
            draft: ['Narita Taishin, 1993 Satsuki Shō winner, placed third at an arcade fighting-game tournament in Shinjuku. She told the organizers the machine was broken.'] },
        ],
      },
      {
        name: 'Narita Brian',
        now: 'Proposal: retired, still comes to Tracen’s track after midnight to run alone. Biwa Hayahide’s younger sister.',
        basis: 'Canon: a lone wolf, intense, few words, hates vegetables. Real 1994 Triple Crown.',
        items: [
          { id: 'NB-1', title: 'You too?', surface: 'SCENE', when: 'Program, a night Lüft can’t sleep and walks the grounds.',
            idea: 'Lüft finds Brian running alone on the dark track. Two people who can’t sleep. Almost no words.',
            draft: [
              'Someone is running on the outer track in the dark. No lights. Just footsteps, very even.',
              'She pulls up at the rail near you. Narita Brian. The old Vice President. The Triple Crown girl from the trophy cabinet. She doesn’t have the Tracen uniform, but by the looks of it, the keys dangling out her pants seem to indicate she still has the privilege of full access, and maybe more.',
              'brian: You too?',
              'player: Yeah.',
              'She nods and goes back out. You stay and count her laps until you lose track.',
            ] },
        ],
      },
      // The 1998 generation
      {
        name: 'Special Week and Silence Suzuka',
        now: 'Proposal: Special Week is back home in Hokkaido working her mothers’ farm. Silence Suzuka races in America, from the front, and Spe flies over to watch once a year.',
        basis: 'Canon: Spe is earnest, eats a lot, has two mothers and dreamed of being Japan’s best. Suzuka is quiet and only wants to run in front, seeing the scenery nobody else sees.',
        items: [
          { id: 'SW-1', title: 'From the front', surface: 'PAPER', when: 'Program, any year.',
            idea: 'Suzuka wins again in California, leading all the way. Special Week was in the crowd.',
            draft: ['Silence Suzuka won again in California on Saturday, leading from the gate to the line. Special Week flew over from Hokkaido to watch and was seen crying into a hot dog.'] },
          { id: 'SW-2', title: 'Idol', surface: 'LETTER', when: 'After SW-1, Man O’ War met.',
            idea: 'Man O’ War (American, explosive) admits Suzuka is her idol.',
            draft: ['~ “suzuka is lowk my idol”', '~ “dont tell anyone”', '~ “ESPECIALLY cavi”'] },
        ],
      },
      {
        name: 'El Condor Pasa and Grass Wonder',
        now: 'Proposal: El is a masked pro wrestler in Mexico City. Grass teaches naginata (the long-bladed staff) at a dojo in Kyoto and flies out for El’s big matches.',
        basis: 'Canon: El is loud, wears a luchador mask, and finished second in the 1999 Arc. Grass is American-born, loves traditional Japan, gentle and frightening when angry. Best friends.',
        items: [
          { id: 'EC-1', title: 'Debut', surface: 'PAPER', when: 'Program, any year.',
            idea: 'El’s wrestling debut. Grass at ringside.',
            draft: ['El Condor Pasa, second in the 1999 Arc, made her debut as a masked wrestler in Mexico City under the name El Condor Pasa. Grass Wonder has marked herself as a high donator to her traveling expenses, and other financial needs.'] },
        ],
      },
      {
        name: 'Seiun Sky',
        now: 'Proposal: runs a bait shop in Chiba that’s open “whenever.”',
        basis: 'Canon: lazy, sly, loves fishing and naps. Real 1998 Satsuki Shō and Kikka Shō.',
        items: [
          { id: 'SK-1', title: 'Open whenever', surface: 'PAPER', when: 'Program, any year.',
            idea: 'One line.',
            draft: ['Seiun Sky, two-time Classic winner, runs a bait-and-tackle shop in Chiba. The sign on the door says OPEN WHENEVER.'] },
        ],
      },
      {
        name: 'King Halo',
        now: 'Proposal: took over her mother’s fashion house and launched a line of racing silks.',
        basis: 'Canon: a proud heiress, “first-class,” lost a lot before her one G1, the 2000 Takamatsunomiya Kinen.',
        items: [
          { id: 'KH-1', title: 'First-class silks', surface: 'PAPER', when: 'Program, 2003.',
            idea: 'King Halo launches a silks line. Little Cocon wants it.',
            draft: ['~ KING HALO LAUNCHES SILKS LINE: “FIRST-CLASS ONLY”', 'Prices were not published.'],
            note: 'Link: Cocon could wear it in a later scene, or mention saving up for it.' },
        ],
      },
      // The early 90s
      {
        name: 'Mejiro McQueen',
        now: 'Proposal: head of the Mejiro family now, very proper, secretly a Hanshin Tigers fan.',
        basis: 'Canon: an heiress, loves sweets and baseball (the Hanshin Tigers). Real two-time Tennō Shō (Spring).',
        items: [
          { id: 'MQ-1', title: 'Dōtonbori', surface: 'TV', when: 'Program, September 2003 (the Tigers really won the pennant on September 15, 2003).',
            idea: 'The news shows Tigers fans jumping into the Dōtonbori River in Osaka. One of them looks a lot like Mejiro McQueen. The family denies it.',
            draft: [
              'The news shows Osaka: the Hanshin Tigers have won the pennant, and fans are jumping off a bridge into the Dōtonbori River.',
              'One of them, in a Tigers jersey, climbing up the bank, looks a lot like Mejiro McQueen.',
              'The next morning the Mejiro family issues a statement that it was not.',
            ] },
        ],
      },
      {
        name: 'Rice Shower',
        now: 'Proposal: writes picture books. Her first, about a blue rose, won a children’s prize.',
        basis: 'Canon: shy, called a villain for beating favorites, loves picture books, wants to be someone’s blue rose (in her book, blue roses bring happiness).',
        items: [
          { id: 'RS-1', title: 'The blue rose', surface: 'SCENE', when: 'Program, Flora’s bond 10+, in her greenhouse.',
            idea: 'Flora (a gardener) has Rice Shower’s picture book on her shelf. Blue roses don’t exist. It’s her favorite.',
            draft: [
              'There’s a picture book on Flora’s potting bench, swollen from the damp: THE BLUE ROSE, by Rice Shower.',
              'flora: Blue roses don’t exist, you know. People have tried for a hundred years.',
              'flora: It’s my favorite book.',
            ] },
        ],
      },
      {
        name: 'Nice Nature',
        now: 'Proposal: works behind the bar at her family’s snack bar in a Fuchū shopping street.',
        basis: 'Canon: “always third” (real third in three straight Arima Kinen, 1991 to 1993), self-deprecating, kind, the neighborhood’s favorite; her family really does run a bar in a shopping street.',
        items: [
          { id: 'NN-1', title: 'Water', surface: 'SCENE', when: 'Program, a drink at a bar (drink:bar), in a Tracen tracksuit.',
            idea: 'The woman behind the bar is Nice Nature. She sees the tracksuit and slides over water instead. Lüft can push back.',
            draft: [
              'The woman behind the bar is younger than the place. You know the face from somewhere: third in three Arima Kinens in a row.',
              'She looks at your red tracksuit and puts a glass of water down instead of what you asked for.',
              'nature: Tracen? Yeah. Water first.',
              'player: I’m paying.',
              'nature: Everybody’s paying, sweetie. Water first. You don’t want to become third rate like me.',
            ],
            note: 'She saw the tracksuit, not the drinking: this doesn’t tell anyone at Tracen. Could come back as a regular bar with its own rules.' },
        ],
      },
      {
        name: 'Matikanefukukitaru',
        now: 'Proposal: a fortune-teller with a folding table outside Fuchū station.',
        basis: 'Canon: superstitious, does fortunes and charms, very unlucky and very cheerful. Real 1997 Kikka Shō.',
        items: [
          { id: 'MF-1', title: 'East', surface: 'SCENE', when: 'Program, an outing to town.',
            idea: 'Fukukitaru reads Lüft’s fortune. Her unlucky direction is east. The east stairwell. If Khan is with her, Khan calls it heresy.',
            draft: [
              'Matikanefukukitaru wants to read your fortune. ¥500.',
              'fuku: Hmm. Hmmmm. Your unlucky direction this year is… east! Avoid the east! Strongly!',
              'You think about the east stairwell.',
              { if: 'Khan is with Lüft', then: 'khan: Heresy! Fortunes come from the three goddesses and from nothing else, you filthy little card-dealer!' },
              'fuku: Th-that’s ¥500 for the fortune!',
            ] },
        ],
      },
      {
        name: 'Maruzensky',
        now: 'Proposal: retired, drives a red supercar, and gives Tracen girls rides home if she finds them out late.',
        basis: 'Canon: big-sister energy, unbeaten, talks in old 80s slang, loves her red sports car.',
        items: [
          { id: 'MZ-1', title: 'A ride', surface: 'SCENE', when: 'Program, a late night out, walking back.',
            idea: 'Maruzensky pulls up and offers a ride. She sees Lüft wince at the engine and turns the radio off and drives slowly.',
            draft: [
              'A red sports car pulls up next to you, very loud. You flinch.',
              'The driver sees it, and the engine drops to almost nothing.',
              'maruzensky: Tracen, right? Get in, hon. It’s way past curfew. I’ll go slow. Radio off. Totally chill.',
            ] },
        ],
      },
      {
        name: 'Haru Urara',
        now: 'Real 2003–04 news fits the era exactly: Haru Urara kept losing at Kōchi and the whole country fell in love with her.',
        basis: 'Canon: cheerful, never stops trying, never wins. Real: lost every one of her 113 races; in 2004 her 100th race drew a crowd of about 13,000 at Kōchi, and people bought her tickets as traffic-safety charms, because a ticket on her “won’t hit,” and a car won’t hit you.',
        items: [
          { id: 'HU-1', title: 'The girl who never wins', surface: 'PAPER', when: 'Program, summer 2003.',
            idea: 'The paper picks up Haru Urara’s story. The country adopts her.',
            draft: [
              '~ 80 RACES, 0 WINS, AND SHE’S SMILING',
              'Haru Urara runs at Kōchi, on the island of Shikoku. She has never won. She says she’ll win the next one! Yay!',
            ] },
          { id: 'HU-2', title: 'A charm', surface: 'SCENE', when: 'Program, 2003–04, at the off-track betting hall.',
            idea: 'Everyone at the betting hall is buying a ¥100 ticket on Haru Urara to keep, not to cash. Lüft can buy one. It never pays, and it’s the one bet that does her no harm.',
            draft: [
              'There’s a line at the windows for one race at Kōchi. Everybody’s buying ¥100 on Haru Urara, a girl who has never won.',
              '~ “It’s a charm. A ticket on her won’t hit. So cars won’t hit you either.”',
              { choice: ['Buy one. Keep it in your wallet.', 'Don’t.'] },
            ],
            note: 'Buying it sets a small flag. It could turn up later, in her wallet in a bad scene, or when she quits gambling.' },
          { id: 'HU-3', title: 'Thirteen thousand', surface: 'TV', when: 'Program, March 2004.',
            idea: 'Her 100th race. 13,000 people at Kōchi. She loses. Caviar watches it with Lüft: Caviar is unbeaten and scared of being popular, and here’s a girl everyone loves who has never won.',
            draft: [
              'The common-room TV has Haru Urara’s hundredth race, from Kōchi. Thirteen thousand people came to watch her lose.',
              'She loses. She waves to all of them.',
              'caviar: They love her so much.',
              'caviar: She’s never won anything, and they love her. That’s… that’s nice. That’s really nice.',
            ] },
        ],
      },
      // Younger, and the ones racing now
      {
        name: 'Kitasan Black and Satono Diamond',
        now: 'Proposal: current Tracen first-years (2002), best friends. Kitasan idolizes Teio and becomes president after her (TT-6).',
        basis: 'Canon: Kitasan is loud, helpful, a festival kid who sings enka and worships Tokai Teio. Diamond is the polite daughter of the Satono family, out to break its jinx of never winning a G1.',
        items: [
          { id: 'KB-1', title: 'An autograph', surface: 'SCENE', when: 'Program, after Lüft’s first graded win.',
            idea: 'Two first-years want an autograph. Kitasan is too loud. Diamond shushes her because she’s heard about the ears.',
            draft: [
              'Two first-years want your autograph.',
              'kitasan: WE SAW YOUR RACE!',
              'Your ears pin back. The other girl grabs her friend’s sleeve.',
              'diamond: Kita-chan! Her ears. Quietly.',
              'kitasan: (whispering, which is still loud) We saw your race.',
            ] },
        ],
      },
      {
        name: 'Agnes Digital',
        now: 'Proposal: retired after winning on turf, dirt and abroad, now draws comics about other runners and sells them at Comiket, the big fan-comic market in Tokyo.',
        basis: 'Canon: a huge fan of other Umamusume, overwhelmed by them, runs anywhere on anything. Real winner on turf and dirt, in Japan and Hong Kong (2001 Hong Kong Cup).',
        items: [
          { id: 'AD-1', title: 'Comiket', surface: 'SCENE', when: 'Program, August or December (Comiket), Man O’ War met. Better once König and Caviar have both been met.',
            idea: 'Man O’ War drags Lüft to Comiket. Agnes Digital’s table has a comic about König and Caviar. König × Caviar is your canon pair, and nobody told them.',
            draft: [
              'Man O’ War wants to go to Comiket.',
              'Agnes Digital’s table is at the end of a row, and the comic on top of the pile has König and Caviar on the cover, holding hands.',
              'digital: Ah! Ah! You’re her SISTER! Do you, um. Do you think it’s accurate?',
              'player: They’re not together.',
              'digital: Yet! Guehehe…',
            ],
            note: 'Choices: buy one, buy one for each of them, or buy the whole pile so nobody sees it. Could feed the König × Caviar flags. Also: is Digital Agnes blood like Khan, Flight and Flora? (questions).' },
        ],
      },
      {
        name: 'Eishin Flash',
        now: 'Proposal: went home to Germany after Tracen and runs a bakery in Munich that opens at exactly six.',
        basis: 'Canon: German-Japanese, punctual to the second, lives by a schedule, likes making sweets. Friends with Fenomeno.',
        items: [
          { id: 'EF-1', title: 'Six o’clock', surface: 'SCENE', when: 'Post, Lüft hailed the house (Bavaria), a trip into Munich.',
            idea: 'Lüft finds a bakery in Munich run by a Tracen graduate. She asks Lüft about Japan in German, and about Fenomeno.',
            draft: [
              'The bakery on the corner opens at six. Not five to six. The woman behind the counter turns the sign at six exactly, looking at her watch.',
              'flash: Guten Morgen. You’re the Duchess. You were at Tracen.',
              'player: You too?',
              'flash: Five years. Tell me, is Fenomeno still directing traffic? She writes me every month. Her letters are very beautiful.',
            ] },
        ],
      },
      {
        name: 'Fine Motion',
        now: 'Proposal: still racing in 2002, then home to Ireland. A royal of some kind, with bodyguards.',
        basis: 'Canon: an Irish princess at Tracen, followed by bodyguards, loves ramen. Real 2001 Shūka Shō and Queen Elizabeth II Cup.',
        items: [
          { id: 'FM-1', title: 'Ramen', surface: 'GOSSIP', when: 'Program, 2002.',
            idea: 'Fine Motion eats in the cafeteria with four bodyguards standing around the table.',
            draft: [
              'Fine Motion is in the cafeteria, eating ramen. Four men in dark suits stand around her table, facing out.',
              '~ “They’re with her every day.”',
              '~ “Even in the bath?”',
              '~ “Don’t.”',
            ] },
        ],
      },
      {
        name: 'Orfevre',
        now: 'Proposal: Dream Journey’s younger sister. Races in France for the money her sister moves there. Second in the Arc to Venus Paques in 2002 and 2003 (in real life she was second in the Arc twice).',
        basis: 'Canon: domineering, regal, demanding, a little lonely, teases Fenomeno. Her sister makes her tea and does her hair.',
        items: [
          { id: 'OR-1', title: 'Second again', surface: 'PAPER', when: 'Program, October 2002 and 2003, alongside the Arc results.',
            idea: 'Orfevre is second to Venus Paques in the Arc. Venus runs to hug her, and Orfevre shoves her off.',
            draft: [
              'Orfevre, Japan’s runner in France, was second in the Arc for the second year running. Venus Paques ran back to hug her after the line. Orfevre shoved her away.',
            ] },
          { id: 'OR-2', title: 'Postcards', surface: 'GOSSIP', when: 'After OR-1 and FN-1 or FN-2.',
            idea: 'Orfevre sends Officer Fenomeno a postcard from Paris every month to annoy her. Fenomeno answers every one in calligraphy.',
            draft: [
              '~ “Orfevre sends Fenomeno a postcard every month. Just to annoy her. It always says ‘Still free!’”',
              '~ “Does Fenomeno answer?”',
              '~ “Every single one. Brush and ink.”',
            ] },
          { id: 'OR-B', title: 'In the world', surface: 'BIGGER', when: 'World sim.',
            idea: 'Add Orfevre to the world as a European racer (like Venus Paques), second-tier in Europe, scripted second in the 2002 and 2003 Arcs. Lüft could meet her in Europe after the Program. Her link to Dream Journey makes her a way into the Umakuza story from the racing side.' },
        ],
      },
      {
        name: 'The runners racing right now (2002–2004)',
        now: 'Real winners from the game’s own years. They’re in Umamusume too, and they could be in Lüft’s fields as Tracen students.',
        basis: 'Real results: Tanino Gimlet won the 2002 Derby. Symboli Kris S won the Tennō Shō (Autumn) and Arima Kinen in 2002 and 2003. Neo Universe won the 2003 Satsuki Shō and Derby. Still in Love won the 2003 Triple Tiara. Zenno Rob Roy won the 2004 Tennō Shō (Autumn), Japan Cup and Arima Kinen. Canon: Kris S is silent and mission-driven (“Victory is my mission”), born overseas; Zenno Rob Roy is a library-committee bookworm who wants to be the hero of a story; Still in Love is quiet, sensible, and loves sweets; Tanino Gimlet is strong and cool and kicks down fences.',
        items: [
          { id: 'RN-1', title: 'Results pages', surface: 'PAPER', when: 'Program, after each of those races, if Lüft didn’t run it.',
            idea: 'Short result items with the real winners.',
            draft: [
              'Tanino Gimlet wins the Derby, then kicks the inside rail on the way back.',
              'Symboli Kris S wins the Arima Kinen. Asked how she feels, she says: “Mission complete.”',
              'Still in Love takes the Shūka Shō and the Triple Tiara. She celebrated with a cake.',
            ] },
          { id: 'RN-2', title: 'The hero', surface: 'SCENE', when: 'Program, the library (outing:quiet), 2003 or 2004.',
            idea: 'Zenno Rob Roy is on the library desk and recommends Lüft a book. Later, if she wins the autumn triple in 2004, the paper quotes her.',
            draft: [
              'Zenno Rob Roy is on the library desk, reading with her ears pinned flat. She’s at a good part.',
              'robroy: Oh! Sorry. Checking out? …Have you read this one? A girl from nowhere becomes a hero. You should read it.',
              'player: I don’t really read.',
              'robroy: You should read it anyway.',
            ] },
          { id: 'RN-B', title: 'In the fields', surface: 'BIGGER', when: 'World sim.',
            idea: 'Add these five as world racers with their real races scripted (WORLD_SCRIPT, which only applies if Lüft isn’t in the race, so she can beat them). Lüft would race real canon names in the big Japanese races.' },
        ],
      },
    ],
  },
];

export const QUESTIONS = [
  'Riko Kashimoto: what happened to her? Options: retired and ill at home (Glasse visits on Sundays, BG-3); moved up to the racing authority; went abroad. Or something worse.',
  'Team Zenith: the Japanese game calls it “First.” Zenith is the English name. I used Zenith.',
  'Agnes Tachyon: your old Flora lore has her as the youngest Agnes sister (Flora, Flight, Tachyon). Is that still true? If so, AT-2 goes in. Also, “disabled”: I wrote a cane. Tell me if you see it differently.',
  'Agnes Digital: is she Agnes blood too (the intellectual line Khan, Flight and Flora come from)?',
  'Dream Journey’s Arima Kinen: her real win is 2009, after the game’s years. I’d say “a former Arima Kinen winner” and leave the year out.',
  'The Umakuza: does it have a name for itself, a crest, a color? I used a small gold compass on the cards, because Dream Journey plans journeys.',
  'Kitasan Black as the next president (TT-6): fine, or someone else?',
  'Current racers (the 2002–04 group): put them in Lüft’s fields as world racers (bigger), or keep them to news items only?',
];
