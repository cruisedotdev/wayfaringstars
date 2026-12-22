# How to write like the author: a study for Wayfaring Stars

**Who this is for.** You, the author, so you can see what was noticed and change anything that's wrong. And every AI pass after this one: read the whole file before writing a single line of game text. It replaces "run it through the humanizer and hope."

**Where it came from.** The plan in `docs/study/sources/plan.txt` (Dec 13, 2026), five pieces of your own writing, the design outline, your hand edits inside the game, and your own chat messages. It was checked by writing test excerpts and grading them until they matched (section 14).

**The priority ladder, in your words:**

> My Dialogue > My Style of Writing > Humanizer Results > Current

When two rules fight, the one higher on that ladder wins. When this file and the humanizer disagree, this file wins. When this file and something you write later disagree, you win.

---

## Contents

1. The corpus
2. The numbers: you vs. the current game
3. Your five registers, and where each one goes in the game
4. Narration: how your sentences are built
5. Explaining things and grounding scenes (complaint #1)
6. Dialogue (complaint #2, the big one). Start with 6.0, the blind test
7. How real people talk: research
8. Character voice sheets
9. First person: diary, the inner voice, lockText
10. Small surfaces: buttons, choices, mail, news, recaps, commentary
11. Punctuation and mechanics fingerprint
12. What not to do: the AI tells, with before/after from the game
13. Two registers in *Of Expatriation*: which one is the model
14. Calibration log: test excerpts and grades
15. Knobs you can turn
16. The one-page checklist
17. Round two: your DOCX edits and three new complaints (read this first)

Appendix A. The full research brief on real conversation

---

## 1. The corpus

| Piece | Words | What it is | What it shows best |
|---|---|---|---|
| *Of Expatriation & The Empirical* | ~11,000 | Third-person past. Lüft, Host, Khan, König; the Satsuki, noise therapy, the Tokyo Yūshun, the envoys, the airport, Baden. Opens with a mythic narrator. | Scene structure, race writing, comfort scenes, callbacks, Khan's original voice, Lüft's voice, how you end things. |
| *Fanfiction* (Biwa × Fenomeno, Glasse × Cocon) | ~3,300 | Third-person past, two romance scenes. | Long participial sentences, exposition dumps, narrator asides, a petty argument that turns tender, romance and fluff. |
| *Agnes Flora entry* | ~1,250 | First-person confessional lore entry. | Inner monologue, diary voice, "..!", circling thoughts, small sincere endings. |
| *Zugzwang König profile* (jaeger japon) | ~1,150 | Mock Tracen database page. | König's looks, hobbies, quirks, and her one in-character quote. Lore register. |
| *Königsstätten Bayern wiki* | ~1,100 | Mock encyclopedia article. | House history, formal pastiche register, the knighthood system, names. |
| *uma musume, wayfaring stars!* (outline) | ~2,000 | Your design notes. | Your casual planning voice, Man O' War's planned monologue, the cast's arcs. |
| Your edits in the game | a few dozen lines | Lines you rewrote by hand (Khan's arrival, the Director, "dude" asides, Hisame's "Cool."). | Your voice *inside* the game's second-person format. |
| Your chat messages + `plan.txt` | ~3,500 | How you talk. | Real speech: "Sick.", "Nuh uh.", "a shit ton of placeholders", "all that jazz", "Cheers." |

Everything below is taken from these. Quotes are yours unless marked otherwise.

---

## 2. The numbers: you vs. the current game

Counted by script over the text above and over all ~126,000 words of player-facing strings in the game.

| Measure | Your narration (*Expatriation* / *Fanfiction*) | Current game narration |
|---|---|---|
| Average sentence length | **20.6 / 27.1 words** | **9.6 words** |
| Median sentence length | 16 / 26 | 7 |
| Sentences of 35+ words | **20% / 24%** | **1%** |
| Sentences of 5 words or fewer | 17% / 1% | 34% |
| Commas per 100 words | 8.5 / 7.2 | 3.9 |
| "-ly" adverbs per 1,000 words | 8.5 / 20.5 | 3.6 |
| "upon" + "towards" per 10,000 words | ~25 | ~0.4 |
| Em dashes | **0** | 0 |
| Ellipsis character (…) | constant | rare (uses "..." instead) |

| Measure | Your dialogue (*Expatriation*) | Current game dialogue |
|---|---|---|
| Median words per line | 7 | 7 |
| Lines of 1–3 words | **33%** | 27% |
| Lines of 31+ words | **7%** | **0%** |

**What the numbers say.**

1. **The game's narration is clipped. Yours is generous.** You build long sentences out of commas and stacked actions, then break them with a short punch when it matters. The game cut everything into 7-word sentences: "Footsteps." "White." "He says most things that way." That clipped, wry minimalism is a house style AI falls into, and it's the opposite of how you write.
2. **Your dialogue is bimodal; the game's is flat.** A third of your lines are one to three words ("Perhaps?" "Sit." "Yeah. So?"), and then every so often somebody talks for 40 words without stopping. The game's lines sit in a tidy middle band. It never has the long, breathless, run-on speech that you give people when they finally say what's in them.
3. **You use adverbs and "upon/towards".** The game scrubbed both. Put them back, in moderation.
4. **You don't use em dashes. Ever.** Keep it that way.

**But you also asked for brevity.** "Briefness is also key. Conciseness." So the target isn't 27-word sentences in every beat. The target is: **fewer clicks, fuller lines.** Where the game spends five clipped beats on one moment, use one or two beats that read like you, with commas, a real verb chain and a concrete detail, and keep the one-word punches for the moments that earn them ("No." / "No!" / "No, no, no.").

**Don't overcorrect into all-long.** Calibration round 2 (section 14) turned every narration line into a 40-word chain, and the judges caught it at once: uniformly long is the same tell as uniformly short. Your own game edits mix them: "She is the tallest girl in the room. It gets quiet real fast. Her soles cross the boards in three steps." A good scene has roughly **one long chain for every two or three plain lines**, and the occasional blunt three-word line ("You already hate it.").

---

## 3. Your five registers, and where each one goes in the game

You write in five distinct voices. Knowing which one a surface needs is half the job.

**A. Casual talk.** Your chat messages, `plan.txt`, the outline. Lowercase starts, "lol", "dude", "ik", swearing as seasoning ("juicy fucking backstory", "a shit ton of placeholders", "for goddesses' sake"), self-deprecation ("all this dumb jazz"), quick verdicts ("Sick.", "Nuh uh.", "Cool."), and a friendly sign-off ("Cheers.", "Best of luck.", "Thank you! :)").
→ **Use for:** teenagers' dialogue, keitai mail, Man O' War, Lüft when she's not guarded, the narrator's occasional aside.

**B. First-person confessional.** The Flora entry. Earnest, circling, admits contradictions, ends on a small want.
→ **Use for:** the diary, the inner voice, lockText, letters.

**C. Third-person narrative.** *Expatriation* and *Fanfiction*. Long participial sentences, explicit backstory, physical comedy, hyperbolic similes, exclamations in the narration, and scenes that end on a joke.
→ **Use for:** all scene narration, converted to the game's second-person present (see 4.10).

**D. Lore pastiche.** The wiki and the König profile. Formal, over-dressed on purpose: "hath they shove in the effort", "a near-mythic reputation", "patterizingly unnerving silence". Long lists, dates and titles.
→ **Use for:** house descriptions, trait descriptions, the CONDITION and BONDS screens' bios, news items, title cards.

**E. The mythic narrator.** The opening of *Expatriation*: inverted, archaic, grand ("A blessing, is the skin of the young lady, and the ears that sprout from the top of her head...") that suddenly turns chatty and talks to the reader ("Crowners? / Of course you'd ask." "I paid little attention to my Mythology unit in history, friend.").
→ **Use for:** the start screen, chapter title cards, the finale, the few places the game talks about Umamusume as a world. Use it rarely so it stays special.

---

## 4. Narration: how your sentences are built

### 4.1 The long sentence: action, then a pile of what came with it

Your signature sentence starts with a participle or a "with", piles up what's happening around the action, and puts the main verb late:

> "Shaking her head no while carefully refolding the scarf she had wore to return it back into an elegant state, previously matted and scrunched by the butt of the gun she used pressing into her shoulder, Hayahide lifted her lips to respond lowly,"

> "She wasted no time, latching off of Hayahide's arm with a small 'hmph.' sound, slipping a few coins from her pocket and into the old man's awaiting palm before Biwa could utter another word, the metallic clink of them settling firm into his hand sealing the challenge."

> "Host slipped off the top of the uniform tracksuit the academy gave her, throwing it upon her bed as she wore a simple logo tee underneath, the gray color of such pairing well with the red and white pattern she had on her tracksuit joggers."

The pattern: **main action + ", -ing ..." + ", -ing ..." + ", the [thing] [doing something]."** A chain of physical actions joined by commas, each one adding a concrete object (coins, palm, clink).

**In the game**, one of these per scene is plenty, and it should carry a real action, not mood. Example, second person:

> You slide the laptop off your legs and onto the blanket, the fans still whirring, turning the screen away from the slit of sun coming in through the blinds till the stream stops buffering.

### 4.2 The punch after the pile

After a long one, you hit with something short. Often a fragment, often blunt:

> "...as Lüft would close the laptop and slide it off her legs to the right of the bed. ... before said roommate burst into a fit of despair."

> "It had been 3 years."

> "Tomorrow, she'd see König. / … / Damn, she'd see König."

> "Hunger…"

Short sentences are for **turns**: a realization, a shock, a joke landing. Not for every beat.

### 4.3 "With" absolutes

You use "with + noun + -ing/-ed" constantly to hang a detail off a sentence:

> "reeling behind the door **with her eyes still piercing through the gap**"
> "and held out a steady hand, **with the sun fully risen behind her like a halo**"
> "Host loudly refused, **with extra disdain erupting from a rather irritated Lüft**."
> "**with the royal crest stitched in silver at the chest**"

Use it to attach a physical detail without starting a new beat.

### 4.4 The comma lead-in to dialogue

A very personal habit: a narration line that ends in a comma and hands off to the next line of speech.

> "Hayahide lifted her lips to respond lowly,"
> "She murmured back, shamefully,"
> "Lüft would mutter in response,"
> "and demanded,"
> "and in German, in the old dialect of their childhood, she said,"

In the game this maps neatly onto a narration beat followed by a speech beat:

```
'Khan leans in close enough that her hat brim bumps your forehead, and whispers, at what she thinks is a whisper,',
'khan: You look awful.',
```

Use it for a line that needs a setup (a whisper, a change of tone, a language switch). Don't use it every time.

### 4.5 "Would" for single actions

You often narrate a one-off action with "would":

> "Lüft would mutter in response," "Host would continue, now in a whisper." "Host would visibly panic for a few seconds" "as Lüft would close the laptop"

It gives the narration a storyteller's drift. In second-person present it mostly turns into plain present tense, but it's fine now and then in a flashback or a montage: "Your father would sit halfway between his wife and the seat your mother would have taken."

### 4.6 Epithets

You rename characters by a trait instead of repeating the name:

> "the purple haired girl", "the blonde girl", "the white haired girl", "the brown haired girl", "the vampiric girl", "the obnoxious girl", "the expatriated girl", "the discipline officer", "the graceful and ever-calculating analyst", "the lingering home invader at the moment", "the so called 'trainer-eyed' girl"

And you alternate first and family names (Biwa / Hayahide). In the game: "the tall girl in white" for König at a distance, "the zealot" or "your roommate" for Khan, "the Australian" for Caviar, "the American" for Man O' War. Once or twice a scene. It's how your narrator keeps a character in view without repeating her name four times.

### 4.7 Similes: big, homely, a bit much

Your similes go for scale or for animals, and they're allowed to be funny:

> "her eyes wider than the Sahara"
> "It was like a reactor's blaring alarm, warning of doomsday if it wasn't tended to quickly."
> "Like a bonfire, her competitive streaks reared their head rather quickly."
> "shaking like a wet dog" · "She went after them like a dog off a chain." · "her tail wagging like a dog's"
> "They ate the ground, mauled it, and chewed through the dirt like a bulldozer."
> "Like a child seeing candy, she giggled softly, almost like a madman"
> "Host hit her like a cannonball."
> "a stream of tears flew off her face like a mountain's riverscape winding each curve of her skin"
> "a pair of comets fused at the tail"

**Rule:** one or two per scene, sized up (Sahara, reactor, bulldozer, cannonball), or animal (dog, puppet, stray animal). Banned because they're cute and small: a radiator that knocks "like somebody wants to be let in", sitting down "like she's apologizing to the chair", a bag held "like a trophy", steam "curling". Also banned: comic precision ("by about a millimeter") and counted inventories ("Two beds, two desks, one window..."). Never the quiet, delicate, "poetic" AI simile ("like a held breath", "like a secret"). If it's tiny and pretty, it isn't yours. If it's big and a little ridiculous, it is.

### 4.8 Diction: reach for the fancy word, then drop a slang one

You mix vocabulary from two shelves in the same paragraph:

- **High shelf:** parlaying, coronal axis, surmount, hemogenic intake, fumigating heat, configure, procure, consolidation, patterizingly, catharsis, acclimated, hypothesis, deducer, ascertain, decorum.
- **Low shelf:** dirtbag, unruly self, stupid self-announcement, damn ready to sleep, real fast, fuck shit up, Wowzers, dude, bigheaded, "Baden-Baden-Bullshit".
- **Old-fashioned glue:** upon, towards, whilst, amongst, hath, alas, nonetheless, "as of April", "said roommate".

So a sentence can go: "Host would eye her roommate's expression for anything to comment on, before said roommate burst into a fit of despair." Or: "She was a people person in the sense of humor, but not comfort."

**Rule:** narration gets one high-shelf word and one low-shelf word in the same stretch now and then. "Upon" and "towards" are allowed and welcome. Don't use the AI stock words in section 12 (tapestry, testament, delve, etc.); your fancy words are technical or Latinate, not inspirational.

### 4.9 The narrator talks

Your narrator isn't invisible. It comments, jokes, asks the reader questions and answers them:

> "Where on Earth would one capture a skilled experience with weaponry in Japan..? And, as a Senior High student, nonetheless."
> "It was a tale older than time!"
> "Oh, and the taste. / Sure, to us, blood may taste like hot iron filings in liquid form, but to Glasse?"
> "Alas, Glasse was right"
> "Once a racer, always a racer"
> "Crowners? / Of course you'd ask."
> "She couldn't have said it, yeah."
> "damn ready to sleep already"
> "and to be honest, dude, some of it did." (your edit, in the game)
> "It gets quiet real fast." (your edit, in the game)

**Rule:** the narrator may say "dude", "yeah", "damn", "honestly", "real fast", may exclaim, and may ask a question. **About one aside per scene, at most.** Two in a row turns the narrator into a stand-up comic ("which you already know is going to be a problem", "You don't know that yet.", "somehow also has the only..." all in one scene was too many). Not every scene, but the game should feel like *somebody* is telling it. The current game narrator is a neutral camera; yours has a personality: a bit nosy, amused, on Lüft's side.

### 4.10 Converting to second-person present

The game speaks to the player as "you" in present tense. Keep that. Convert your third-person past like this:

| Yours | In the game |
|---|---|
| "She cursed under her breath, turning the screen away further from the small slits of sun..." | "You curse under your breath, turning the screen away from the little slits of sun coming through the blinds..." |
| "Lüft did not so much return to the dorm as force herself there." | "You don't so much walk back to the dorm as drag yourself there." |
| "Lüft would mutter in response," | "You mutter," |
| "the white haired girl groaning in expectation of what was to come" | "and you groan, because you know exactly what's coming" |

Things your third person does that the second person must keep: epithets for *other* people, the narrator's asides, and the physical comedy that happens *to you* ("hugged hard enough that Lüft croaked" → "she hugs you hard enough that you croak").

### 4.11 Sound lines

You let a noise or a feeling stand alone as its own paragraph:

> "…!" · "Hunger…" · "Hrkk…" · "…Where does Khan train?"

In the game this is a beat by itself: `'Hrkk…'` or `'…!'`. They're good for surprise and for comedy. The `!!` noise quicktime captions are a different thing (section 10).

### 4.12 Repetition and callbacks

You repeat on purpose:

> "It had been 3 years since this incident... / It had been 3 years."
> "Tomorrow, there would be a gate... / Tomorrow, she'd see if she'd win... / Tomorrow, she'd see König."
> "Sister. / Sister, sister, sister."
> "No. / No! / No, no, no."

And you plant a line early and pay it off late, sometimes more than once:

> "A fear is only a muscle you haven't trained yet." (Khan, then Lüft at the gate, then Lüft to König at Baden.)
> "You haven't even skinned your knee." → "Well. She'd bitten through her lip instead."
> "Five in the morning." (Host, Lüft, Host, Lüft.)
> "Du läufst wieder." (twice, the second time with König's voice breaking.)

You also **bookend**: *Expatriation* opens and closes on the same laptop, the same buffering stream, the same "Lüft?" / "Yeah?" / "Are you still on your bed?", with everything around it changed.

**Rule for the game:** every major arc (Khan, König, the stairs, Linder, the drink) needs at least one line that comes back. When a scene repeats a line from months earlier, the player should feel it.

### 4.13 Time skips and montage

You compress time with a summary paragraph that counts:

> "The weeks that followed unspooled monotonously. On the third morning, Khan turned the speaker up two notches instead of one... On the sixth, she removed the left muff... On the ninth, they swapped the bicycle speaker for the academy's own loudspeakers..."

> "The earmuffs went lower on her list of needs. First a single ear, then a tied-back strip of cloth, then nothing but the pair resting around her neck..."

And bad days get their own list: "There were bad days. There was one in the third week when a thunderclap split the sky... There was the afternoon a first-year stumbled..."

**In the game:** monthly recaps, the diary, and "time passes" beats can use this counting rhythm. It's a very you way to say that progress is slow and specific.

### 4.14 How you build a scene

Across *Expatriation* and *Fanfiction* your scenes follow the same shape:

1. **Open in the middle**, with a line of dialogue or a sound. ("How unfortunate! I'm so sorry, miss." · "…!" · "Welcome back to Japan's URA live!")
2. **Stop and explain.** One paragraph: when, where, who, and the backstory you need. ("It was late into August, nearly dipping into September, with the Koenji Dance Festival..." · "Eureka Lüft is not from Japan, and she is no ordinary Umamusume either.")
3. **Back to the moment.** The exchange plays out, messy and physical.
4. **Something breaks.** Tears, a yell, a thrown pillow, a fall in the grass.
5. **The quiet after.** Usually on a bed, often touching: a hand in hair, fingers laced, a forehead on a shoulder.
6. **End small and funny or blunt.** ("How lewd! We must cut this out of the show." / "Oh, fuck you, Host." · "How the hell did they let you in here?" · "Hah." / "Hm?" / "Danke schön.")

**In the game**, a short evening scene uses steps 1, 3 and 6. A story scene uses all six. The current game skips step 2 almost everywhere, which is why things feel unexplained, and ends on a wry narrator line instead of on a character, which is why it feels written by AI.

---

## 5. Explaining things and grounding scenes

> "The story feels rather unexplained on certain parts, and is left to inference. Details like what Khan makes you eat (what was it, buul?) aren't explained, and stuff like that no matter how miniscule will come off as lazy since we didnt tell you what you're talking about or doing."

### 5.1 You explain. Plainly. Every time.

Look at how you introduce anything the reader might not know:

> "contracting chronically severe hyperacusis; a neurological disease that makes sound transmitted into the brain process at extremely high sensitivity. While it sounds like a superpower at first, any noise above talking volume, like a door slamming, registers as a painful sound to process. This includes, say, the roaring crowd of a racecourse, the blare of the horns..."

> "In Umamusume racing, there are four standardly recognized racing styles. Pacing, which is to stay in the middle-front of the majority of racers, exerting around 80% of your energy the entire race, spending your last 20% in the final spurt..."

> "Like other racecourses around the world, the Funabashi Nakayama Racecourse was an oval, long track covering a 700 meter straight along the long ends of the oval, and 300 meters per curve..."

> "Glasse, having been known as a rather big glutton for noodles and any quick stop-shop restaurant foods alike..."

> "Crowners? / Of course you'd ask. / Completing graded races in consecutive order, or in repetition, or simply attaining publicity & fame, may award you a crowned epithet..."

Your method: **name it, say what it is, say what it does to someone, give an example with "like" or "say,".** You're never embarrassed to stop and teach. That's the opposite of the current game, which drops "buuz", "danshukai", "keitai", "the Wall", "the oath", "the Akademi" and expects the player to know.

### 5.2 The rule, made brief

You also want brevity, so here's the compressed version of your method:

- **First mention of anything foreign, technical, or invented gets a plain gloss in the same beat**, as an appositive or a short following clause. Keep it to a dozen words.
  - Bad (current): "Khan has a bag of buuz from Shin-Ōkubo, still warm, and a great many opinions about how you eat them."
  - Good: "Khan has a paper bag of buuz from Shin-Ōkubo, Mongolian dumplings stuffed with mutton and onion, still hot enough to fog up the bag."
- **Later mentions use the plain name.** Don't re-explain buuz every time.
- **Glosses sound like the narrator, not a dictionary,** and they sit where they don't interrupt anything: never between a line and its reply, and never explaining the next three lines before they happen. "Buuz, if you didn't know, are…", "Breaking your maiden is winning your first race, basically." Better still, fold the gloss into a line that's already there ("a curry bun from the konbini, the convenience store across the street").
- **Glosses go in narration, not in a character's mouth.** Nobody who lives in Japan says "the konbini, the convenience store across the street". Put the gloss in a narration clause or a short quiet `~` line right after the word comes up: `~ The konbini is the convenience store across the street, open all night, where half the dorm buys dinner.` Characters only explain things to each other when one of them really wouldn't know (Lüft asking what a buuz is).
- **If a character says it, another character can ask.** "player: What's a buuz?" / "khan: Heathen." is both an explanation hook and a joke. Then the narration or Khan answers it.
- **Say what's happening.** If Lüft is drinking, the line says what she drinks, where, and how much. If she trains, say what drill. If someone gives her something, say what it is. "She hands you something" is lazy; "She hands you a can of Pocari Sweat, the blue one, already opened" is you.
- **Mechanics are explained in the world's words.** "The Wall" gets one line the first time it comes up: "The Wall is the squires' punishment: you run the length of the estate's back wall, there and back, until a knight says stop."

### 5.3 The glossary: things the game currently leaves unexplained

Every pass must gloss these at first mention (and each scene that can be someone's first contact with it). Suggested glosses, in plain words:

| Term | Gloss |
|---|---|
| buuz | Mongolian steamed dumplings, mutton and onion inside, with hot broth that squirts if you bite wrong |
| milk tea (Khan's) | suutei tsai, Mongolian milk tea, salted, not sweet |
| the three goddesses | the deities who, by Umamusume belief, gave runners their legs; Khan prays to them out loud |
| Eejee | a spirit Khan says speaks to her when the faith takes over; nobody else can see or hear it (it/they) |
| keitai | a flip phone; everyone in Japan has one; mail = text messages |
| konbini | a convenience store, open all night |
| danshukai | a Japanese sobriety group, like AA: folding chairs, tea, people saying their names |
| the oath | the vow both sisters swore as squires to Spießkönig, binding them to the house's code |
| squire / knight | Königsstätten ranks: a squire trains under a senior racer; a knight has a G1 win and the house's approval |
| the Wall | squires' punishment run along the estate's back wall until a knight says stop |
| the Akademi | the house's training school in Bavaria (Königsstätten Bayern Institute for Raceumas) |
| honor | the house's measure of your standing; the game's honor meter |
| the Star Exchange / WS Program | Tracen's program to bring foreign stars in for three years; you have to win to stay |
| hailing | at graduation, declaring which house you'll race for |
| hyperacusis | a hearing disorder where normal sounds register as painful; Lüft's, since the stairs |
| G1 / G2 / G3, maiden | race grades; a "maiden" is a runner with no wins yet, so "breaking your maiden" is your first win |
| Raceumas | the house's word for Umamusume racers |
| the gate / the horn | the starting gate and the blare above it; the worst sound in Lüft's life |
| furlong | 200 meters (prefer meters, like you do; say "the last 200 meters" over "the last furlong") |
| -san / -sama / -chan | Japanese honorifics; no gloss needed, but use them the way you do (Hisame-sama from Khan, Hayahide-san) |

### 5.4 Grounding: things, numbers, bodies

You put **objects** and **numbers** in every scene:

> laptop fans whirring against the blanket · the stream buffering · "angling the screen to about 45 degrees" · the two-pronged metal fork bolted into the stand · nine pellets · "having begun her rest at around 9:00 PM" · earmuffs "the kind sold in the hardware aisle for people who worked near jackhammers, the foam peeling slightly at the seam" · stickers matching her journals and laptop · a stopwatch on a cord of wooden beads with three crosses · a battered speaker "the kind you'd clip to a bicycle" · "a precise ten degrees" · "all five foot ten of her" · a shoebox of cream-colored envelopes · a trophy "dented slightly where Host had dropped it"

And **bodies doing things**: ears pinned flat, ears twitching and rising "an inch from the bottom of their despair", a tail swinging once, knees darkening in the dew, a lip bitten through, fingers laced and a thumb tracing circles on a wrist, a forehead on a shoulder.

**Rule:** every scene names at least one specific object and, where it fits, a number. Umamusume bodies (ears, tail) do the emoting more than adjectives do. Ears are your best tool: Lüft's ears fold, pin, twitch, rise.

### 5.5 Backstory: put it on the table

You deliver backstory in a block, upfront and explicit: the Biwa × Fenomeno paragraph tells us when they started dating, how (over text, embarrassingly), what their ritual is, who teases them about it. The Lüft paragraph tells us her family, the house rules, the accident, the diagnosis, the exile, the ban on König, and "It had been 3 years."

**In the game:** when a scene depends on something the player might not remember, spend one beat restating it plainly. "It's been eight months since König last said a word to you, at the ceremony, in that corridor." Don't make the player infer it from a vague "Since then."

---

## 6. Dialogue

> "Dialogue, my biggest complaint. The flow of conversations is horrible, and badly reflects how real ones go... Not all conversations are deep. Alot of them are dumb, and have no meaning, and that's the best fucking part about being human. These characters are also teenagers. The only truly mature focal character is Konig, who has been drilled to act like an adult."

### 6.0 Read this first: what a blind judge caught

After four graded rounds, three fresh judges, one per round, each got your writing with four of your dialogue passages cut out, then nine dialogue-only snippets: your four, plus five imitations written from this study. They had to say which were yours.

| Blind round | Your passages, judged "author" | Imitations, judged "author" | What gave the imitations away |
|---|---|---|---|
| 1 | 65–88% (avg 80) | 6–12% (avg 9) | short turns, subtext, deadpan echo jokes, no real slips |
| 2 | 70–90% (avg 81) | 6–12% (avg 8) | overcorrected: 50–70 word speeches as one run-on sentence; names dropped mid-line; callbacks |
| 3 (fairest: the judge never saw the story the passages came from) | 62–91% (avg 78) | 12–20% (avg 15) | stock idioms instead of your homemade phrasings; scenes ending on food; too few "..!", stammers and swears |

**Honest result: a careful judge can still tell the imitations from you.** The gap narrowed each round, and the reasons are now specific enough to write down (below). The graded rounds (14.1) cleared the voice for the rewrite; these blind rounds show what's left between "sounds like you" and "is you". Their reasons are the most useful thing in this whole file, because they're exactly what the rest of the study, and the research in section 7, pushed too far:

1. **Your characters make speeches, out of short sentences.** Every one of your passages has at least one speech of 30+ words, up to 75. Clauses pile up and repeat ("this year's" four times in four lines; "If she sees me fuck shit up again, I'll never be able to see her face again"). The imitations never went past about 26 words, and half their lines were four words or fewer. **Short turns are seasoning, not the engine.** In any scene with real feeling, someone talks for a while.
   **But the speech is long, not the sentences.** A second blind round overcorrected, writing 50–70 word speeches as one breathless run-on sentence, and the judge caught it at once. Your spoken sentences average about 6 words, and the longest in your corpus is about 38. Your long speeches are a string of short ones: "Not a stroll! A gift! And to waste a gift is to insult the one who gave it. Don't you think?" / "What would you like me to say, benefactor? That you're brave? You know that already, you just don't believe it." Run-ons belong to panicky or excited moments, one per scene at most.
2. **Your characters say what they feel, out loud, at length, often with an exclamation mark.** "I will care no less or no more about you than I already do!" "You know how much I need my energy tomorrow." The imitations used subtext and minimalism ("Okay. Give it here." / "It's lemon." / "I hate lemon."), which is the polished, literary register. Don't leave it to inference: that's complaint #1 again, inside dialogue.
3. **Your theatrical characters reach for big words and phrasings, and sometimes miss.** "Forgive my vain." "Your ails will dissipate!" "I, the generous woman I am myself." "Ill lies spoken from a liar!" "What an epithet it is." "You are a defined racer." That's how Khan, the Director, Itsuki and Yuki, and anyone grand talks: not polished, but trying to be. The imitations had no wobble at all, only quirks placed for rhythm. See 6.0.1 for how far to take this.
4. **Your humor is broad and earnest and comes from character.** "Hang me upside-down on the school roof." "What a predictable little creature!" It is almost never a setup and punchline, or a deadpan echo chain ("In the bathtub." / "The button part." / "It's resting."), or a joke built around a prop (melon bread, a rice cooker, nail polish). Those are the imitator's engine.
5. **Your scenes end on an earnest or practical line, or an exclamation.** "Get up. Again." "I'd rather one of us be in good shape at the minimum." "We're about to start." Not a warm closer, a cute button, or a sideways fade-out.
6. **Your stammers are letter-stammers.** "I-I", "N-No", "W-What", "c-can't", "O-Ofcourse". En-dash restarts ("the– the button part") are fine, but they're the minority.
7. **Imitator habits the second blind round caught:**
   - Repetition with the listener's name dropped in mid-line ("seven, Lüft, from a standing start"; "a grain of rice, a grain of rice, Lüft"; "every single day, Glasse"). You never do this.
   - Counted gags ("you've sighed eleven times"), lists of three, and "Okay." / "Okay?" / "Okay." beats.
   - Endings that call back to something earlier in the scene (the pickles, the vending machines, the pudding).
   - Roughness only on the surface: tics and mild idiom slips, never a sentence that actually goes wrong.
8. **Homemade phrasings, not stock idioms (the last tell standing).** You almost never reach for a ready-made idiom. You build your own, concrete and a little overbuilt: "We oughta' fix up your hypocrisy with duct tape and glue!" "I'd be sent into a whirl by you." "Idle upon your mattress." "Eyes wider than the Sahara." "She'd often say the world would 'explode if my voice was even a decibel higher from a bigger body.'" "A people person in the sense of humor, but not comfort." "Hang me upside-down on the school roof." The imitations kept writing "by the scruff of the neck", "like a freight train", "a long second". **Rule: when a stock phrase comes to mind, make one up instead.** It should be concrete, a bit too big, and slightly odd.
9. **Don't end scenes on food.** The imitations ended on ramen, melon bread, toast, noodles and pudding again and again. It's a cozy-closer habit, not yours. (A scene *about* a food gift can end on the gift, as long as somebody's line says what it means.)
10. **Density of your marks.** Per 1,000 words of dialogue, your passages have about 50 exclamation marks, 10 "…", 2 "..!" or "..?", 1–2 letter-stammers and 3 swears. The round-3 imitations had 42 "!", 3 "…", 1 "..!", no stammers and no swears. Use the marks at your rate, not less.
11. **Khan keeps her "little" put-downs and her creative adjectives even when she's earnest:** "What a predictable little creature!", "Oh, what a ferocious little temper", "your little book club", "your little muffs".
12. **Khan is adjective-rich and exclamatory even when it's serious.** She doesn't go terse and quiet in a hard scene. She gets louder, sillier and more sincere at the same time.

**So where the research (section 7) and your dialogue disagree, your dialogue wins.** The research is right about *flow*: who talks when, questions dropped, mishearings, interruptions, the carwash move, how dumb most talk is, era slang. Your dialogue sets the *content* of the turns: long when it matters, feelings said out loud, grand words that wobble, broad jokes.

#### 6.0.1 How much wobble to let in

Real errors in your text come in two kinds:
- **Typos and spelling** ("Ofcourse", "Funabushi", "Sit where.?"). Never put these in the game on purpose.
- **Speech wobble.** A slightly wrong grand word ("one-all fix", "ails"), a garbled self-important clause ("I, the generous woman I am myself"), a run-on that loses its grammar, a tense slip mid-ramble, a word repeated without noticing. This is your voice, and real people talk this way too (study 7.3: perfect grammar is an AI tell). Default: theatrical characters (Khan, the Director, Itsuki & Yuki, Man O' War when she's bragging) get about one misfired grand word or garbled clause per long speech. Teen run-ons can lose their grammar. König never wobbles, because she was drilled not to. Narration stays clean apart from your odd elevated word choices ("with extra disdain erupting from a rather irritated Lüft"). This is knob 13 in section 15.

### 6.1 What your dialogue does

Read the Host / Lüft scenes and the Glasse / Cocon fight back to back and the same moves keep coming up.

**Echoes.** People repeat the last word back as a question:
> "You? Concerned?" / "Perhaps!" / "Perhaps?" / "I need not to elaborate, benefactor."
> "Sit." / "Sit..? Sit where.?" / "My lap." / "W-What?"
> "Five in the morning." / "Five in the morning."

**One-word and two-word turns.** "Yeah?" "Host." "Don't." "Mm." "Say something." "Ah. I see." "Mhm…" "Hah." "Hm?"

**Dodges.** People don't answer the question they were asked:
> "You never watch these, Lüft." / "So? I can't start out of the blue?"
> "Nervous?" / "Yeah. So…? I'm terrified."
> "I think it's five in the morning." (answering Khan's whole sermon)

**Stammers and cut-offs.** "O-Ofcourse not, Hayahide-san! I just thought that-" · "W-What?" · "I-I've got my needs too" · "N-No! I.. I had enough" · "I c-can't" · "You're gonna–" · "Truly, Yuki. I h–"

**Self-correction mid-line.** "Just… really needed it. Need… not– not want! I promise." · "Or– is it today? What time is it?"

**The "..!" and "..?" endings.** "You're gonna wake everyone up..!" · "I wouldn't blame you for being intrigued, either..!" · "'Really', what..?" · "Sit..?" These are softer than "!" or "?": a nervous push, a mumbled question.

**Petty escalation.** The Glasse / Cocon fight is about blood, but in the middle it veers into "Are you calling me untidy?" / "Not at all, Coco'!" That's the most real thing in it: people argue about the wrong thing.

**Interruptions.** "Host." / "Let me finish!" · "Thought that you'd outperform me? I've been visiting this festival for years!"

**Teasing that's affection.** "I'd like to see you try, dear." · "You Germans are so posh." · "How lewd! We must cut this out of the show." / "Oh, fuck you, Host." · "I hate you." / "You do not! Ill lies spoken from a liar!"

**The long burst.** When something finally matters, you give a character a run-on, breathless, exclamation-studded paragraph, with no tidy structure:
> "If you quit tomorrow, I, the generous woman I am myself, will walk to the training lot with you at five in the morning, tell Khan you're done, and I will fight her to the death over it if she argues. And then we'll come home, and I'll shut up, and we'll watch the Yūshun on your little laptop together, and I will care no less or no more about you than I already do!"
> "I finally understand it! You're not fighting me. Nobody is. You're fighting for you. You have your own goal! Your honor, was it? I want you to gain that. You're a monster on the damned track, nobody can compare. But I won't let you gain it easily..." (Man O' War, planned)
> "I'm quitting. I'm telling Khan tomorrow. I can't, Host. I was on the ground screaming like some… like some animal. What happens when it's sixteen girls and a real gate and fifty thousand people? I'll shatter..."

Notice the self-interruption ("like some… like some animal"), the "and... and... and" chaining, and how the speech doesn't land on a quotable line. It just runs out.

**Swearing at the peaks.** "Three hundred meters of that fucking crowd and I'd be on the dirt with my hands over my head. The fucking blare of the gates alone will shatter me." · "Eurgh, Glasse, where the fuck are you?!" · "Oh, fuck you, Host." · "By the damned goddesses, Glasse" · "How the hell did they let you in here?" Swearing comes when someone is scared, furious, or so fond of someone that only an insult will do.

**Comfort is clumsy.** Host is "a people person in the sense of humor, but not comfort." Her first move is a joke ("Stupid is a word I reserve for folks who skip breakfast, benefactor..!"), then a tissue "as if presenting a medal". Real comfort in your writing is physical (a hug, a hand in hair, fingers laced) and practical (I'll walk you there, I'll fight her, we'll watch the race). It's never therapy-speak.

**Speech tags and actions mid-dialogue.** You often split a line with an action: "'Now, I'm a deducer, as I said. And I deduce this.' She crossed her legs on the mattress, back straight, a miniature detective with a miniature top hat." In the game that's a narration beat between two speech beats.

**Banter that goes nowhere.** The commentators:
> "What an epithet it is." / "Truly, Yuki. I h–"
> "Itsuki-san, I hear she talks to herself." / "Yuki. Don't."
> "Umamusume, Itsuki-san. Aren't they beautiful?"

None of this moves the plot. It's people being people at work. The game needs much more of it.

### 6.2 Teenagers

Everyone except König, Linder, Spießkönig, the Director, Hisame, the grandparents and the envoys is a teenager. Teenagers in your writing:

- Say "dude", "yeah", "so?", "whatever", "oh my god", "seriously", "wait", "okay but", "I mean", "like" (a little).
- Say dumb things on purpose and laugh at them.
- Complain about the hour ("That's inhumane, dude."), food, the dorm, the teachers, being tired.
- Don't explain their feelings. They say "I'm fine" and then cry, or say "I hate you" and mean the opposite.
- Change the subject when it gets heavy, often to food.
- Make fun of each other constantly, and that's how they say they care.
- Get embarrassed, not eloquent: stammer, go red, hide under a blanket ("kneeling in a fetal position on the floor, her back towards the bedframe with the blanket partially over her hair").
- Talk over each other and don't listen.

Era check: the game is 2002–2004. "Dude", "sick", "whatever", "as if", "totally", "my bad", "no way", "pwned" (internet), "lol" in mail. Not "lowkey", "no cap", "slay", "rizz", "it's giving", "vibe check", "mid", "bestie", "unalive". See section 7 for the full list.

### 6.3 König is the exception, and she isn't really one

König has been drilled to act like an adult, so she speaks in short, complete, controlled sentences. But your one in-character König quote shows the teenager under the drill:

> "Is this required? What if I don't say anything? A quote seems stupid. I'm not sharing any information about how I race. That'd be stupid."

That's suspicious, a little petulant, repetitive ("stupid" twice), all short questions and refusals. And her letters: two words ("Schreib mir."), then four pages with "a detailed complaint about the food in the Bayern dining hall and a drawing, in the margin, of a very small, very grim old woman." So König's rule: **adult on the surface, seventeen underneath, and the seventeen leaks out in petty complaints, refusals and doodles.** Never wise. Never aphoristic. She's bad at feelings, not good at saying them obliquely.

### 6.4 Dumb conversations

You asked for this directly. Every major character should have conversations about nothing:

- Whether the konbini egg sandwich is better than the cafeteria one.
- Who used the last of the hot water.
- Khan arguing that a pigeon is a messenger of the Second Goddess, and Lüft saying it's a pigeon.
- Man O' War ranking every girl's hair in the cafeteria.
- Flight explaining a carburetor nobody asked about, then getting mad nobody's listening.
- Caviar asking whether it's rude to bring her own Vegemite to the cafeteria.
- König and Caviar disagreeing about whether the fan should be on in winter (König can't sleep without one, from your profile).

Rules for a dumb conversation:
1. It starts mid-thought, as if we walked in on it.
2. Nobody wins.
3. It ends because something interrupts it or someone leaves, not because it reached a point.
4. It's allowed to have no effect on any stat.
5. Somebody says "what?" at least once because they weren't listening.

### 6.5 Shape of an exchange in the game

The current game's exchanges look like this (from the aquarium date):
```
'khan: Rude. Like you, the first week.',
'player: I'm still rude.',
'khan: To other people.',
```
Three balanced lines, each a little zinger, ending on the cleverest one. That's a sitcom tag. Real people would go:
```
'khan: Rude!',
'khan: That shark is rude. It looked right at me.',
'player: It's a shark, dude. It doesn't know you.',
'khan: Everyone knows me.',
'player: ...Okay.',
'Khan presses her whole face to the glass to stare it down. It swims off. She counts it as a win.',
```
Messier, more lines, one of them pointless ("...Okay."), and the ending is an action, not a quip.

**Rules for the shape:**
- Not every line answers the last one.
- Somebody gets the last word *wrong*, or nobody gets it.
- Mix line lengths: 1–3 words, 4–10 words, and once a scene, maybe, a run-on of 25+.
- No more than one line per exchange that sounds like it was written to be quoted.
- End on an action, an interruption, or a dumb line. Not on a zinger, not on a moral.
- **The "button" test:** read the last line of the scene alone. If it would work as a punchline or a caption on a poster, cut it and end on the line before. Most scenes are better ending one click early. At most one scene in a sitting gets to end on a joke.
- **No setup-and-payoff inside three lines.** If line 1 plants a word and line 3 flips it ("A baby would burn its mouth too." / "Mongolian babies don't."), that's a sketch, not a conversation. Let the other person not answer, or answer something else.
- **No symbolic-object endings.** A bottle cap left on her side of the board, a seal on the desk "for the rest of the year", moonflowers that need someone to sit up with them: objects planted early so they can mean something at the end are the polished register's favorite trick. End on a plain action, or have a character say the thing outright ("She puts her boots on, says “Thursday,” and leaves").
- **No wry tail-clauses.** The most common tell left after three rounds: a narration sentence that does its job and then adds a little comment at the end ("…roughly in the direction of your window", "…which is somehow worse", "…like you've won something"). Cut the tail.
- **No loops.** Dialogue that circles back to its own first line to land a point ("You don't trip on stairs you counted") is a written move. Let her ramble on to something else instead ("You told me at dinner and Mother told you not to count at the table").
- **No mirrors.** "You're my problem and I'm yours." "Rude. Like you, the first week." Balanced, quotable lines are the strongest AI tell there is.

---

## 7. How real people talk: research

**Precedence:** this section describes real conversation. Your own dialogue (section 6) outranks it. Take *flow* from here and the *content of the turns* from you (6.0).

*From a research pass over real, recorded conversation (the Santa Barbara Corpus of Spoken American English, real teen and roommate conversations), 2003 instant-message logs, 2002 Tokyo keitai-mail diaries, mid-2000s text messages, London teen speech, a 2025 study comparing AI-written conversation with real phone calls, and screenwriters known for natural dialogue. The full brief, with every source and URL, is Appendix A. Every quote below is from a real transcript unless it's marked as a film.*

### 7.1 The numbers

- **Real turns are tiny.** Median 4–6 words. A third to half of all turns are three words or fewer. In a kitchen conversation between four college roommates, 13% of turns are nothing but "Mhm", "Mm", "Yeah", "Oh".
- **AI turns are long.** In the 2025 study, AI-simulated conversations had turns 11% to 590% longer than real ones. One model started 77% of its turns with "oh". Real people said "okay" in 83% of goodbyes; the AIs almost never did. The AIs agreed with each other more and more as the talk went on; real people agree *less* over time.
- **Laughter mostly isn't about jokes.** Only 10–20% of laughs follow anything joke-like. People laugh at "Where have you been?" and through their own sentences.
- **People mishear constantly.** Someone says "huh?" or "what?" or "about what?" roughly once every 1.4 minutes, in every language studied.
- **2002 Tokyo keitai mail:** one teenage couple sent 34–56 messages a day; the messages were things like "I'm walking up the hill now", "I'm tired", "I guess I'll take a bath now". Students expected a reply within about 30 minutes.

This matches your own dialogue (33% of your lines are 1–3 words) and is the opposite of the current game.

### 7.2 What real talk does, with real examples

**Questions hit a wall, and nobody minds.**
> KENDRA: What'd you do Sabrina? / SABRINA: Nothing. … I left the phone in my bedroom last night, and so I'm grounded from the phone.
> FRANK: You've visited with Ron, and you'll also see him on the weekend. / MELISSA: So what.

**People answer a different question.**
> SCOTT: How was work? / KAREN: I'm so tired. / SCOTT: Tired. / KAREN: It was– It was okay, I left my bag there.
> DANA: What'd you have for dinner? / KELLY: Oh yeah it's a good flour. (She's still on the sugar bowl from two turns ago.)

**The carwash move.** In the middle of a mother's lecture about lying ("once you lie, once you lie, you lose complete trust"), her daughter says "Are they having a carwash?" and *the mother answers it*, then goes back to the lecture. Later: "Mm. Hot out." Meanwhile the other sister says "Mom I'm starting the dishwasher" three times and nobody ever acknowledges it. **Use this in every serious scene: one irrelevant line from the room, answered, and then back to it.**

**Talk about nothing is most of talk.** Ten minutes of four roommates: sister's bread → cute cutting board → is your sister homesick → "I miss my house" → bugs → who used to live on our floor → "I'm so exhausted" → "I gotta pee so bad" → the rude uncle at dinner → "Your grandma called" → class times → construction noise → "We need a saw." / "We need a saw."

**Echoes.** "I miss my house." / "Yeah. I miss my house." · "We need a saw." / "We need a saw." · "That was a joke. That was a joke."

**Self-repair, restarts.** "Oh was there free ice cre– Did you see anybody?" · "That's what was making your car not stop. Not start." · "You have it. I mean I have it." One restart in an emotional line is enough, placed where she changes her mind about how much to admit.

**Trailing off.** "I don't know, he was just, kind of a jerk." / "Your grandma called." · "Kind of miss her and everything." The feeling goes into "and everything".

**Mishearing.** "Do you remember the program about hunter virus" / "About what virus?" · "You know that oil light in your car" / "I had an oil leak?" / "The oil light." / "Oh."

**Teasing is how friends show love.** Teases target someone who's overdoing it (complaining, boasting), and the target usually answers po-faced, as if it were serious: "That's actually very good lettering sir." / "I know." A group jumps on a tiny slip and repeats it until it's dead ("Jennifer, you're agreeing with yourself." / "I totally agree with me.").

**Arguments go in circles and get petty.** Evidence nobody checks ("if I spent the night I would've took a shower"), old grievances ("Yeah, another lie. Remember?" / "That was a long time ago."), and side remarks that keep going ("I'm hungry." "Back hurts."). Concessions come slowly and grudgingly; the attacks don't hedge at all.

**Comfort is short and practical.** "Yeah. That's hard man." Then a question about the work schedule. An 11-year-old's whole comfort speech to his sick mom: "Poor Mom." An IM in 2003: "awww…;-( / i'm sorry / if it makes you feel any better, i'm being held captive by two of Julie's papers." Advice gets rejected. People step out of a sad topic sideways, often into something cheerful that doesn't fit.

**Flirting is insults and laughing.**
> JEFF: I'll wash her feet with my mouth. / JILL: Aw honey, how are you. / JEFF: after a ten mile run. / JILL: Ew. / JEFF: I would. / JILL: Ew. / JEFF: I would. / JILL: Ew.
> JENNIFER: Smart ass. (kiss) Smart ass. … I'm gonna whip your butt.

A teenage couple's whole recording is algebra and the dog; the affection is all in the laughing. Nobody makes declarations. (Khan × Lüft should sound like this far more often than like a love letter.)

**Adults with teens.** Requests dressed as favors ("You know what you could do, that would be just really helpful?" / "Say it."). Repeating a fact as an argument ("Melissa, it's nine o'clock." / "It's nine o'clock in the evening."). Kids' mock surrender ("Okay, I retract all my arguing. I totally agree. Now can I stay up here?" / "No."). Hisame and the Director should talk to Lüft like this sometimes.

**Teens deflect with the literal truth.** (Film, *Eighth Grade*.) "What was in there?" / "Nothing, really. Um… Just sort of my hopes and dreams." / "Right. And you're burning them?" / "Yeah." The real feeling gets said as a throwaway, plainly, and then dropped. Use it now and then for Lüft. Most of your characters confess outright (6.0).

**Stories are told badly.** They start in the middle, back up, get co-told, repeat the punchline, end on "anyway" or "So it was pretty wild." / "Uhuh." / "I have to pee."

### 7.3 What AI dialogue does that real people don't

| AI does | Real people do |
|---|---|
| Every line answers the last. | Threads cross; questions get dropped or answered two turns late. |
| Long, complete turns. | 4–6 words median; a third to half under four words. (Your characters still make speeches when it matters: 6.0.) |
| Names feelings precisely, in therapy words. | Feelings leak out as complaints about something nearby ("This is stupid.", "Kind of miss her and everything"). (Your characters do say feelings out loud, plainly and at length: 6.0. They just never use therapy words.) |
| Quips, aphorisms, zingers. | Dumb, situational jokes; the laugh comes from the relationship. |
| Balanced sentences, triplets, "it's not X, it's Y". | Run-ons glued with "and then", fragments, restarts. |
| Every exchange has a point. | Twenty minutes about bread, cups and a saw. |
| Nobody mishears. | "What?" every minute and a half. |
| Perfect grammar. | "I would've took a shower." "Me and Kendra got in another fight." |
| Fillers sprinkled evenly, or none. | Fillers cluster at hard moments and belong to particular people. |
| The scene sums itself up at the end. | Scenes end on logistics or the body: "Okay." "Be right back." "I have to pee." |
| Therapy-speak. | "That's hard man." Then a practical question. |
| Characters mirror each other more and more. | Real people align less over time; they half-agree, ignore, disagree. |
| Teens always have the perfect comeback. | "So what." "That was a long time ago." "I didn't." |
| Characters explain shared history to each other. | "The one with the weird laugh." Friends point at what they both know. |
| Openings with "hi, how are you". | Friends start in the middle of something. |
| Flirting by declaration and eloquent compliment. | "Ew." "Smart ass." Laughing at each other. |
| Laughter only after jokes. | Laughter after nothing, and through your own sentence. |
| Tidy, equal turns. | One person holds the floor; another drifts off to load the dishwasher. |
| Emotional topics wrap up. | Trouble-talk dribbles off sideways into logistics. |
| No repetition. | "Ew." "I would." "Ew." |
| Everyone has the same rhythm. | One girl says "like" every third word; another answers "… Late." |

### 7.4 Era check: 2002–2004

**Fine for the period:** like, totally, so + adjective, "so not hungry", awesome, sweet, psyched, sucks, cute, weirdo, jerk, "bugs me", "kills me", cracking up, hang out, "or whatever", "and stuff", "and everything", dude, sketchy, bling, "google it" (2002), lol / brb / ttyl / omg in mail, :) ;-) emoticons, kaomoji `(>_<)` `( ; _ ; )` `(^o^)` `(^_^)v` in keitai mail, noob, pwned (gamers). "That's hot" only from late 2003. "Fetch" only from April 2004, and only as a joke.

**Anachronistic, never use:** rizz, no cap, lowkey/highkey, slay, it's giving, sus, bae, on fleek, YOLO, selfie, FOMO, ghosting, stan (verb), salty, extra, basic, lit, shook, spill the tea, throw shade, woke, adulting, "I can't even", "I'm dead", deadass, bruh, vibe check, simp, yeet, the ick, situationship, main character, rent free, understood the assignment, touch grass, delulu, mid, bussin, goated, ate, periodt, unalive, slide into DMs, group chat, podcast, YouTube, smartphone, app, Facebook, MySpace, "KY" (kūki yomenai, 2007). Avoid as risky: "lol" said out loud, "Awkward." as a one-word line, "epic fail", "facepalm", "FTW", "orz".

**Keitai etiquette (Japan, 2002):** mail for small things all day ("in the bath now"), reply within about half an hour, apologize for slow replies, calls for the long late-night talks. Sentences split across several sends. Goodbyes that take seven messages.

### 7.5 Putting it on the page, one click at a time

1. **One click is one breath.** Break a long speech over two or three clicks from the same speaker rather than one block. A click is a pause; use it like one.
2. **A messiness budget per scene:** one or two messy features (a dropped question, a mishearing, a side remark from the room). Keep the rest readable.
3. **Fillers are seasoning:** at most one per line, and give them to the right person (Man O' War's "like", Caviar's "sorry", nobody's "um" every line).
4. **The carwash move** in every serious scene (7.2).
5. **In dumb conversations, the point goes in the tangent, or nowhere.** Nobody in *Hills Like White Elephants* ever names the operation. (In scenes with feeling, your characters say it outright: 6.0.)
6. **Silence is a click.** "…" alone, or a small action ("She pours the tea.").
7. **Interruptions:** end the line with `–` and start the next speaker mid-thought.
8. **Mishearings are cheap and loved:** "What?" / the repeat / a different answer. Three clicks, no plot cost. (Doubly good for a girl with hyperacusis who wears earplugs.)
9. **End on logistics or the body:** "Okay." "Be right back." "I have to pee." Never on a summary.
10. **The speaker label is the tag.** No emotional adverbs in stage directions unless your own style calls for one (it does sometimes: "she murmured back, shamefully").
11. **Read it aloud:** would a fifteen-year-old say this to a friend, or only to a teacher?
12. **Keep the spine readable.** However much it wanders, the player always knows who's talking and what the scene's one real thing is, even if nobody says it.
13. **Literal deflection**, once in a while. Your characters usually confess, loudly (6.0), so a flat literal dodge stands out when it comes.

**Where your writing and the research meet:** your Glasse / Cocon fight is the petty, circular argument ("Are you calling me untidy?"); your Host comfort is the joke-first, practical comfort; your "Perhaps!" / "Perhaps?" is the echo; your "Yuki. Don't." is the dumb banter at work. The research doesn't change your voice. It confirms the parts of it the current game threw away.

---

## 8. Character voice sheets

For each: what you've written or told me, how they sound, sample lines in your voice, and what to avoid.

### Eureka Lüft (the player)

**From you:** exiled Duchess, hyperacusis since the stairs (about fourteen, going by *Expatriation*'s "three years"; the game never states her age, so don't either), cut from the family register, loves her sister, depressed, drinks, low self-worth, enemies-to-lovers with Khan. In *Expatriation*: blunt, short, sarcastic, says "dude", swears when scared, breaks down hard, and when it counts carries "the cold, regal gaze of a woman descended from a century of monarchs."

**How she sounds:**
- Short and flat by default. "Yeah?" "So?" "Cool." "I think it's five in the morning." "That's inhumane, dude." "I hate you."
- Sarcasm as armor. She answers a sermon with a fact.
- Swears casually when annoyed ("dude, what the hell") and hard when scared ("that fucking crowd").
- When she breaks, she runs on: "I can't, Host. I was on the ground screaming like some… like some animal."
- In German with König, in "the old dialect of their childhood". Keep German short and gloss it right after: "Du läufst wieder." / You're running again.
- Rarely, regal: a short, cold, formal line when someone from the house is in front of her. "No, thank you. Please tell… my mother… I'm grateful for her… generosity."

**Sample lines:**
- `player: Dude. It's five in the morning.`
- `player: I'm not crying. Shut up.`
- `player: Yeah, no. I'm good.`
- `player: Can you not.`
- `player: Wait, what?`
- `player: I don't want to talk about it. I'm going to bed. I'm going to bed and you're going to let me.`

**Avoid:** wry one-liners that sound like a novelist ("For the lorry?"). She's funny, but her jokes are blunt, not clever. **And don't let her disappear:** she's the player, so in most scenes she gets at least one line back, even if it's "Okay..?" or "Mostly." A scene where everyone talks at her and she says nothing makes the punchlines one-way.

### Agnes Khan

**From you:** roommate, Agnes blood (intellectuals), raised in Mongolia, loud zealot of the three goddesses, purposely annoying, pushes her beliefs, doesn't care about winning, makes runners hate her so they win; a tad nicer than first drafted: she never wants Lüft hurt. "Descriptive and creative in her choice of adjective." Eejee is spiritual, and she only mentions it at the height of her frenzy. In *Expatriation* she's the dawn trainer with a stopwatch on a cord of wooden beads with three crosses, and her lines are the source of her voice.

**Her actual lines (yours):**
- "Eureka Lüft! I've waited three years to see you run, did you know that?"
- "Not a stroll! A gift! And to waste a gift is to insult the one who gave it. Don't you think?"
- "A fear is only a muscle you haven't trained yet."
- "And when you want to stop, you'll tell me, and I'll tell you no."
- "It's too late, Lüft! I'll drag you back here if I have to tomorrow!"
- "How cruel, my dear."
- "You can't, yet! Oh goddesses, forgive my vain, but you've blessed me with a racer with potential brimming out of her pores!"
- "Running till you bleed is as natural as breathing, Lüft. You haven't even skinned your knee. Get up. Again."
- "Good, good, don't think, let the legs speak, they know more than you do, my dear."
- In the game (your edits): "There you are. Eejee said you'd be late. What a predictable little creature!" · "Nothing, cutie!" · "So polite! So courteous. You deserve the raw potential I see brimming in your veins." · "You smell like you've been sleeping in some shit, though. Wash up, please!"

**How she sounds:**
- Exclamation-heavy, theatrical, warm underneath. Calls Lüft "my dear", "cutie", "duchess", plus a fresh adjective-noun pair when she's on a roll ("my gloomy little duchess", "you predictable little creature").
- Vary the adjectives: sometimes one, sometimes two, rarely three. Never the same pair twice.
- Faith as an everyday reflex ("goddesses", "heathen", "blessed", "forgive me"), Eejee only when she's lit up.
- She lectures in aphorisms but they're *hers*, not the narrator's, and she's allowed to be wrong.
- She's funny because she means it.
- When she's actually worried, her *voice* drops (a soft "Hm…?", a whisper for your ears), but her *words* don't shrink. She still talks in long, adjective-rich, sincere bursts, just quietly ("Hm…? Ah…! Eejee says you made it two hundred meters past the part where she expected you to quit. Do you hear that? Past it."). Quiet, yes. Terse, never (6.0).

**Sample lines:**
- `khan: Up! Up, up, up! The goddesses don't wait for lazy little Germans!`
- `khan: Heathen.`
- `khan: You look like a wet sock, my dear. A sad, wrung-out sock.`
- `khan: ...Are you okay? Actually okay?`

**Avoid:** a triad of adjectives in every line; making her wise; Eejee in casual scenes; Khan knowing things she hasn't seen (she only knows Lüft drinks once she sees, smells or catches it).

### Zugzwang König

**From you:** very tall (186.2 cm), white hair to the upper back with long bangs over her eyes, dark gray sclera and creamy white irises, a mole low on her right cheek, spiky fanged teeth. Front runner. Chess, coffee roasting, wrestling, orchestras with brass and percussion. Hates light shoes; can't sleep without a fan or background noise; an extensive wake-up and sleep routine she hates interrupted; oddly insensitive ears from wearing caps; swishes her tail out of rhythm to distract runners. Believes perfection is reachable by anyone who puts in the effort; calculates everything; proud of small accomplishments; affection rare. Younger, she's more verbal and commanding. Bad at feelings. With Caviar, dense: does romantic things without noticing.

**How she sounds:**
- Short declaratives. Orders. Questions that are really refusals.
- Petty when caught off guard ("That'd be stupid.").
- Chess vocabulary for life, unironically: tempo, zugzwang, sacrifice, "a bad trade".
- Talks about the house as rules, never as feelings.
- German for anything that matters to Lüft. Two-word letters.
- When feeling leaks, it's a crack, not a speech: "the corner of König's mouth gave, only a little".

**Sample lines:**
- `konig: No.`
- `konig: Is this required?`
- `konig: Your left heel is lazy. It was lazy at twelve.`
- `konig: Caviar left the fan off. I didn't sleep. It's fine. It isn't fine.`
- `konig: I'm not here. You didn't see me.`

**Avoid:** tea, poetic restraint, wise lines, saying "I love you" outright, anything warm said directly.

### Black Caviar

**From you:** König's roommate, Australian, Hunter Victorium, unbeaten, timid, very friendly, values her parents highly, scared of being popular, wants to leave racing (retires after the Program unless she and König end up together); helps König see herself as more than a body built to race.

**How she sounds:** apologetic, warm, rambling when nervous, Australian without parody ("heaps", "reckon", "arvo", "no worries", "mum", "mate" only when she forgets herself). Calls home every night. Over-thanks people. Gets flustered by König and has no idea why.

**Sample lines:**
- `caviar: Sorry! Sorry. Was that your chair? It was your chair.`
- `caviar: Mum says hi. I told her about you. Is that weird? That's weird. Sorry.`
- `caviar: She folded my jumper. Why would she fold my jumper?`

**Avoid:** making her a doormat; she's kind, not spineless. She can say no, quietly.

### Man O' War

**From you:** "Atom Bomb #3". Three G1s in the US, cocky, explosive, the popular girl (like Obey Your Master), always chasing new things and dropping you if you're boring. Arc: learns to value other racers. Your planned monologue is her voice at full volume.

**How she sounds:** loud, fast, American, dramatic, swears for fun ("Sorry, who the fuck are you?" is yours). Calls people by place names ("Bavaria"). Stacks short exclamations. Ranks things. Says "oh my god" and "literally". Gets bored mid-sentence.

**Sample lines:**
- `manowar: Oh, it is ON, Bavaria.`
- `manowar: Okay, okay, okay, wait. Wait. Listen. No, listen.`
- `manowar: That's so boring. Why are you so boring today? You were fun on Tuesday.`

**Avoid:** villainy. She's a show-off, not mean.

### Agnes Flight

**From you:** egotistical recluse, Agnes blood, aircraft and inventing, dorm half workshop, abrasive in a tsundere way, scared of pushing people away; outshone by sisters Tachyon and Flora. In the outline she storms out on Tachyon's advice, taking it as teasing.

**How she sounds:** snappy, technical, defensive, then sorry about it. Jargon she doesn't explain until someone asks, then over-explains. "It's not for you." / "...You can hold it. Don't drop it." Keitai mail: sends three messages, then "nvm".

**Sample lines:**
- `flight: Don't touch that. Or that. That one you can touch. No, not like that.`
- `flight: I wasn't waiting for you. I was waiting near you.`

**Avoid:** making her cute-tsundere anime parody ("b-baka"). She's prickly because she's scared.

### Agnes Flora

**From you:** the nicest of the cast, older-sister/motherly, gardener not cook, floristry and perfumery. The Flora entry is her inner voice: gleeful outside, stressed inside, "..!", "Hell,", "honestly", bees through the window, her mother's ragged boots, "the eldest and the fastest", "Just the trophy of their admiration. My own, too." Class rep.

**How she sounds:** warm, a bit breathless, "sweetheart" or "hon", "..!", over-shares about plants, worries about her sisters out loud, and the odd unexpected "Hell," that shows the stress.

**Sample lines:**
- `flora: Oh! You're up..! Sit, sit. Mind the trowel.`
- `flora: Hell, I don't know. I'm just the one with the watering can.`

**Avoid:** cooking, saintliness. She's tired, and she lets that show to Lüft.

### Spießkönig

Strict but kind, warm in a way that pushes. Head of Estate; died of a heart attack (wiki); mother of both girls' squireship. Speaks in instructions and praise in the same breath: "Better. You are both better than you were on Monday. That isn't good enough yet, and I'm proud of you. Again." Keep that kind of line; it's already close to you.

### Moka Linder

In *Expatriation*: "a dark-haired man who looked around twenty-five, clutched a leather folio to his chest like a shield", "looked like he was trying to hold back the joy of meeting some sort of celebrity", "Congratulations," a little too quickly. In the game: König's trainer, of the Linder training house, shows almost nothing, logically caring, owes Lüft. **Note:** your *Expatriation* Linder is a bit starstruck and nervous; the game's is stone-faced. Blend: stone-faced on duty, and the nervous kid shows when he's alone with Lüft. (Knob in section 15.)

### The Director (placeholder, yours to keep or rename)

Your edits: "Aha!", "dearie", "Ms. Germany", "Well, Ms. Germany, you'd better win!" Small woman in a long coat, cheery, a konbini bag in hand at 2 a.m. Keep exactly that. She talks fast, praises loudly, and is sharper than she lets on.

### Hisame (trainer, placeholder)

Your edit: "Yeah, cool. Meet with me weekly." Dry, tired, practical, stopwatch on a string. Short lines, no speeches, says "kid" maybe. Funny by being unimpressed.

### The commentators: Itsuki-san and Yuki

Yours, from *Expatriation*: the URA broadcast pair. "Welcome back to Japan's URA live!" "Absolutely, Yuki!" "Truly!" "What a 'G1'." "That's Europe for you, Itsuki-san." "Yuki. Don't." Recommended: bring them into the game as the voice of race commentary and TV scenes (see Phase 2 notes). They banter, they get things wrong, they're excited.

### Venus Paques

From you: not egotistical; super happy, ecstatic to be where she is, one of the most humble racers alive, has asked König to be her master several times; her joy is why König dislikes her. Sounds: delighted, generous, French, compliments everyone including the girl who just beat her. "Again! Again, please!"

### Lüft's grandparents (Ibaraki)

Maternal side, Japanese. Grandfather answers the phone with "Yes" and hands it to grandmother (an existing game detail that already sounds like you; keep it). Short, practical, loving in food and chores, not words.

---

## 9. First person: diary, the inner voice, lockText

Model: the Flora entry.

- **Circle the thought.** "What do I make of that? Where do I start? I've tried thinking so hard about it, but it all circles back to..."
- **Admit the contradiction in the same breath.** "I like it! I like being there for them! It's so stressful sometimes, though."
- **Lists of "I have to".** "But I have to run! I have to seek out fame, I have to aspire for knowledge, I have to look like a model student for them!"
- **One concrete memory carries the feeling.** The boots, the bracket, "holding onto that greasy metal".
- **Numbers.** "how miniscule 1 win felt next to Tachyon's 4, or Flight's 3."
- **"..!" and "Hell," and "honestly".**
- **End on a small want.** "Just the trophy of their admiration. My own, too."

**Lüft's diary** is Flora's voice gone darker and more tired. Shorter entries (the game shows one per turn), but the same honesty: "Ran the 1600 in 1:36.4. Hisame said nothing, which is good. Khan said a lot, which is normal. I had two cans after. Just two. I'm writing it down so it's true."

**The inner voice** (`voice:` / `???`) is Lüft talking to herself, and it's mean. Second person *to herself*: "You'll lose. You always do. Go to bed." It cuts in after someone's line. Short. It shouldn't sound like a poet; it should sound like a tired seventeen-year-old's worst thought.

**lockText** (shown when a choice is locked by worth/stress/depression) is her talking herself out of it in the moment: "Say thank you. Come on. ...No." (Already close.) Rule: first person or self-addressed "you", under 12 words, ends with the refusal.

---

## 10. Small surfaces

### Buttons and menu labels
Plain, short, a little personality where it doesn't cost clarity. Verbs first. Your voice would make a button say "Go to bed" not "Rest", "See someone" not "Socialize", "Hit the track" maybe, but keep it obvious. The quieter the UI, the louder the scenes feel. Never be cute on a button the player presses 300 times.

### Choice text
Choices are Lüft's words or actions. Write them as she'd think them, not as a menu: "Tell her to shut up." not "Respond with hostility." Quoted choices are what she says aloud; keep them in her voice ("“Dude. Shut up.”").

### Keitai mail
How people text in 2002–2004 on a flip phone: short, lowercase sometimes, typos, emoticons like `^^`, `:)`, `;_;`, `(^_^)v`, no emoji pictures except Khan's absurd overuse (that's an existing joke; keep it). Flight sends three, then "nvm". König sends one word. Man O' War SHOUTS. Caviar apologizes for texting.

### News items and title cards
Lore register (D). A little formal, a little over-dressed, dates and race names correct. The news is where canon runners cameo.

### Monthly recaps
The counting montage (4.13). "Three wins, two of them ugly. Khan woke you at five on eleven mornings out of fourteen."

### Race commentary
Itsuki-san and Yuki. Short, excited, banter, stats wrong sometimes, "Absolutely!", "Truly!". Interleave their lines with Lüft's head the way *Expatriation* does.

### `!!` noise captions
Per your rule: one calm line naming the sound and where it lands. "Khan's yell hits your ears." No caps, no swearing, no "!" or "?". This is the one place to stay plain.

---

## 11. Punctuation and mechanics fingerprint

- **No em dashes.** None. Use commas, periods, or "…".
- **En dash only for a cut-off word:** "You're gonna–", "Truly, Yuki. I h–". In game strings, `–` at the end of a line means she got cut off.
- **Ellipsis is the single character "…"**, used for trailing off, hesitation, and as a beat by itself ("…"). Not three periods.
- **"..!" and "..?"** are yours: a soft push or a mumbled question. Use them in dialogue and diary, a few per scene at most. Never in narration (except a narrator aside question, like "Where on Earth would one capture a skilled experience with weaponry in Japan..?").
- **Exclamation marks are fine**, in dialogue and in narration asides. Khan, Flora and Man O' War use plenty. König almost never.
- **Stammers** with a hyphen: "W-What?", "I-I've". Use for embarrassment, not for every nervous line.
- **Semicolons:** almost never. You used one, to define hyperacusis.
- **ALL CAPS:** sparingly, for real yelling (Man O' War, Khan at full volume). Not for whole sentences every time.
- **American spelling.** You write "color", "favorite", "meter", "gray". The game currently uses British ("favourite", "metres", "colour", "grey", "moulded", "centre"). Switch to American.
- **Numbers:** you mix numerals and words freely ("3 years", "two weeks", "300 meters"). In dialogue, write numbers how people say them; in narration, numerals for measurements and race distances (2,400 meters), words for small counts.
- **Quotes inside narration:** you use single quotes for a term or a sound: 'scheduled intimacy', 'hmph.', 'trainer-eyed', 'family-blood'. Keep that for terms; it's a nice tic.
- **Don't copy typos.** "Ofcourse", "alot", "seperate", "she had wore", "concur" for "conquer" are slips, not style. Write them correctly.

### 11.1 World rules that keep breaking

Found during calibration (section 14). Every pass gets these wrong at least once:

- **There are no horses in this world; there are Umamusume.** "Horses? / I paid little attention to my Mythology unit in history, friend." Your ruling (Dec 14): "Umamusume as a word and a concept as a whole needs to replace EVERY mention of the word horse." So never write "horse", "horse-eared", "horse-girl" or "like a horse". Wherever the real world would have a horse, this world has an Umamusume: the goddess statues, the chess knight, the felt hanging in a Mongolian restaurant, the zodiac year 2002, a chocolate figure. Runners have ears and tails; that's just people.
- **Swear by the goddesses.** "Goddesses," "Oh goddesses," "by the damned goddesses," "for goddesses' sake" (you said that one yourself). Not "Oh my god" or "Jesus".
- **"Umamusume" is the world's word (your ruling, Dec 14).** Use it where the text means the kind of people (the About page, statues, myths, anything that would have been a horse). "Runner" is still the word for someone in a race, and the game still avoids "URA". Use "runner(s)" in narration, "Raceumas" for the house's formal word (from your wiki), "Umas" sparingly in speech (your profile uses it). The race broadcast is **Japan Racing Live**, with Itsuki-san and Yuki.
- **Vary the reaction.** "Your ears go flat" twice in two scenes is a template. Ears pin back, you flinch, your teeth ache, you put a hand over one ear, you lose the thread of what she's saying, the noise sits in your head for a minute after.
- **Vary Khan's pet names.** "My dear" three times in a sitting is a template too. Rotate: my dear, cutie, duchess, heathen, you suspicious little German, my gloomy one, nothing at all.
- **Hyperacusis shows every time something is loud.** A slammed tray, a drum, a door, a crowd, a horn: Lüft's ears go flat, she winces, her teeth hurt, something. If a scene has a loud thing and no reaction, it's broken. (The calm `!!` caption is the big version; ears and flinches are the small version.)
- **Khan is never cruel on purpose.** She's loud and annoying on purpose, but she doesn't hurt Lüft's ears to make a point. If she makes a noise and sees Lüft flinch, she stops.
- **Distances as numerals:** 2,000 meters, 1600, 3200m in splits.
- **Random variants stand alone.** A scene with `{ random: [...] }` variants can show any one of them first, so each variant explains its own nouns (buuz, the cook, Shin-Ōkubo).
- **Stage directions once.** If König whispers the whole scene, say so once in narration ("She whispers the whole time, quieter than you've ever heard her talk") instead of tagging ten lines "(whispering)".
- **Hyperacusis sounds like a superpower at first, but it's pain.** Hearing a heartbeat or a whisper through a wall is fine only if it bothers her. It's never a handy trick for overhearing things.
- **Eejee only at the height of Khan's craze.** Not a casual plot device, and never a way for anyone to learn something they couldn't know.
- **Nobody knows about the drinking until they see it, smell it or catch her.** No goddess hints, no lucky timing that only makes sense if somebody knew.
- **Commentators say "position," not "gate."** "Position 3, Zugzwang König."
- **Named terms in single quotes:** 'temple gold', 'trainer-eyed', the 'G2'.
- **Check the continuity sheet** (`docs/rewrite/CONTINUITY.md`) before stating any fact: dorms, rooms, ages, who knows what, and when.
- **Imitate the moves, don't paste the lines.** "What do I make of that? Where do I start?" belongs to Flora. Lüft can circle her thoughts, in her own words.

---

## 12. What not to do: the AI tells, with before/after from the game

These are the things that make the current text read as written by AI, even after the humanizer. Each comes with a real line from the game and how it should go instead.

**1. The wry narrator closer.** A short, dry, clever line that ends a scene by commenting on it.
- Current: "Your father says it like an apology. He says most things that way."
- Current: "Everything is loud, so you wear them all the time."
- Current: "She shushes him back with enormous dignity."
- Instead: end on a character doing or saying something. Or cut the line.

**2. Understated deadpan as the default mode.** "A great many opinions", "with enormous dignity", "which didn't deserve it", "a record". Constant gentle irony is a single register; you have five.

**3. The sitcom tag exchange.** Three balanced lines ending on the cleverest one ("Rude. Like you, the first week." / "I'm still rude." / "To other people.").

**4. Everyone is articulate.** Teenagers never stammer, trail off, mishear, or say "what?" in the current game.

**5. Unexplained specifics.** "buuz", "danshukai", "the Wall", "SCRIPTURE box": vivid nouns dropped without a gloss. It's mood-setting that reads as worldbuilding but leaves the player outside.

**6. Clipped beats for drama everywhere.** "Footsteps." "Then a hand between your shoulder blades." "--" "--" "White." Once, in the prologue's worst moment, it works. Used in every scene, it's a tic.

**7. Precise feelings stated by the narrator.** "Whatever she's looking for, she doesn't say if she finds it." Elegant, and nobody talks like that. Show König's ears, hands, boots.

**8. Aphorisms from the narrator.** "It won't fix anything, but it gives your head something to do besides listen." Characters can be wise-ish (Khan, wrongly). The narrator shouldn't hand out lessons.

**9. Balanced pairs and triads.** "The Gaze, the Pace and the Boots." (That one's lore, it's fine.) But "It isn't pretty, and nobody gets past." / "Good. That makes this faster." Lines that land on a neat two-beat rhythm, scene after scene.

**10. The humanizer's own fingerprints.** After a humanizer pass, lines tend to get shorter and plainer and lose their adverbs and their fancy words. That's how your "upon", "towards", "-ly" adverbs, big similes and exclamations got sanded off. Don't sand those off. The humanizer is third on the ladder.

**11. Stock AI vocabulary.** Never: delve, tapestry, testament, intricate, vibrant (as filler), palpable, a beat (as a noun in narration), in the grand scheme, it's worth noting, navigate (feelings), journey (emotional), resonate, profound, unspoken, the weight of, something shifts, a flicker of, the ghost of a smile, eyes that hold, breath she didn't know she was holding.

**12. "Not X, but Y" and "It's not X. It's Y."** Avoid as a reflex. You used "no heartswooning fanfare with bouquets and trumpets, but a stumbling loud declaration", once, for a joke. Fine once in a long while.

**13. Therapy-speak.** "You're allowed to feel that." "That's valid." "I hear you." "Healing isn't linear." Nobody in 2003 Tracen says these.

---

## 13. Two registers in *Of Expatriation*: which one is the model

*Expatriation* has two textures. Most of it, and all of the other pieces, read like the voice described above: long comma chains, exclamations, "dude", "damn", slightly odd word choices, typos, narrator asides, physical comedy.

A handful of passages, mostly in the second half, are smoother and more conventionally "literary":

> "Lüft's sobs thinned into hiccups, the hiccups into the wet, ragged breathing of someone who'd run out of things to spill"
> "The words came out smaller than she meant, scraped thin."
> "It was a beautiful word, and yet, it was a leash."
> "All she had to do was stop being the girl who'd run here."
> "Not as an heir, not as a stain, not as a ghost with a family name, yet simply as herself"

These are good sentences, and they're also exactly the moves that show up in AI prose (chained metaphor, the "X, and yet, Y" turn, the three-part negation, the precise tiny image). So this study weights them low: they're allowed for the very biggest moments, and never as the default. The lines with your fingerprints all over them ("damn ready to sleep already", "Khan seemed to have spent every bit of her 'family-blood' on the tack today", "with extra disdain erupting from a rather irritated Lüft", "Oh, fuck you, Host.") are the model.

If I've read that wrong and the smooth register is what you want more of, it's knob #6 in section 15.

---

## 14. Calibration log

Four rounds of test excerpts, graded by two blind judges who never saw each other's notes, then one blind identification test. All the files are in `docs/study/v1/calibration/`. The point was to *know* the voice works instead of hoping it does.

**The two judges.**
- **The style judge** had your whole corpus. It scored each excerpt 1–10 on eight things: sentence architecture, diction, dialogue flow, explicitness, humor and warmth, character voice, punctuation, and absence of AI tells. Its question was "would the author believe they wrote this?"
- **The AI detector** had no corpus. It only judged "how likely is this to be flagged as AI-written". It was stricter than you are: in round 1 it flagged three of your own in-game lines, and it rated your hand-edited lines at about 30% all the way through. **So about 30% is that judge's floor for your real writing.** Anything near it is noise.

### 14.1 Scores

| Round | What changed | Style (avg) | Fresh scenes only | AI-flag (avg) |
|---|---|---|---|---|
| 1 | First attempt from the study | 6.2 | n/a | ~53% |
| 2 | Fixed round 1's flags | 6.9 | n/a | ~34% |
| 3 | Mixed rhythm, glosses moved to narration, cut lines restored, 2 new scenes | 7.1 | 7.0 | ~29% |
| 4 | Only flagged lines revised, 2 new scenes, small UI surfaces | 7.3 (revised) | **7.75** | ~29% (your own lines: ~30%) |

Small UI surfaces in round 4: of 9 rewrites, the style judge called 5 better than the current game, 3 the same and 1 worse. The detector put the current game's originals at ~30% and the rewrites at ~22%.

The style judge's round-4 verdict: "the voice is now consistent enough to hand the full rewrite to other writers working from the study," on three conditions: a continuity sheet (now `docs/rewrite/CONTINUITY.md`), a ban list of repeat formulas (14.4), and a judge pass on every batch (built into the rewrite).

**Blind identification tests** (section 6.0 has the details). Three rounds, a fresh judge each time, nine dialogue-only snippets, four of them yours. All three judges sorted all nine correctly. Your passages averaged 78–81% "author"; the imitations went from 9% to 8% to 15% as the lessons went in. A careful reader can still tell. What's left is your homemade phrasing and natural slips, which the rewrite can approximate but not fake (knob 13).

### 14.2 What each round taught (all of it is already folded into the sections above)

- **Round 1.** Button endings and zingers. Cute small similes. A wry narrator. Setup-and-payoff volleys. Mirrored lines. Counted inventories. Unexplained terms (buuz, the oath, G1, Blink three). Random variants that don't stand alone. "Horse-eared." "Oh my god." ALL CAPS. "(whispering)" on every line. "Umamusume" and "URA". No ear reaction to loud things.
- **Round 2: overcorrection.** Every narration line became a 40-word chain, which is its own tell. Glosses moved into characters' mouths ("as you know…"). Good lines got cut. Soft one-word buttons. "My dear" three times. "Ears go flat" twice. Invented oath lore.
- **Round 3: flattening.** Each revision stripped the flourishes that make it yours: the tray "as loud as a tray can possibly be slammed", "the Korean part of town that somehow also has the only Mongolian restaurant she trusts", "I had to defend your honor". Glosses read like dictionary entries, and one sat between a line and its reply. New scenes ended on symbolic objects (a bottle cap left on her side of the board). Lüft barely talked. Wry tail-clauses tacked onto narration.
- **Round 4: continuity.** The new scenes were the best yet, but the revisions slipped facts: Room 214 put in the wrong dorm, König knowing about Lüft's ears "since you were six" when the hyperacusis started on the stairs, and Eejee sending Khan home at exactly the moment Lüft is drinking (a goddess tip-off, which you ruled out). Hence the continuity sheet.

### 14.3 The one place the two judges disagree, and the ruling

- The **style judge** says your narrator spells out what things mean and what people feel, so a quiet gesture should never carry a moment alone.
- The **detector** says a narrator who explains a beat right after showing it is the last systematic AI tell. Its example: "She shuts the door very quietly. Khan doesn't do anything quietly, ever, so that's worse than if she'd yelled."

**Ruling, from the ladder (your style > humanizer): explain, but plainly, not cleverly.** Say the feeling or the fact in ordinary words, the way you do ("Lüft was beginning to understand the word was… an understatement"; "It was evident Host had little knowledge on the idea of 'personal space'"). Don't write the neat, ironic interpretation: no reversals ("worse than if she'd yelled"), no "which is X" tag, no aphorism.
- Bad: "She shuts the door very quietly. Khan doesn't do anything quietly, ever, so that's worse than if she'd yelled."
- Good: "She shuts the door behind her very quietly, and that scares you more than anything, because Khan has never once in her life shut a door quietly."

The second one still explains, but it says what *you* feel, in a run-on, the way you'd say it.

### 14.4 Repeat formulas that crept in (ban list)

Writers copy whatever worked last time. These each showed up in three or more test scenes and are now banned as templates (one use per file at most):
- "The whole room smells like…"
- "for a long second", "a long minute"
- "X. It doesn't help." (a deadpan two-beat ending)
- A one-word repeat as a button ("Thursdays.") or an echo-question ending ("Mostly?" / "Mostly..!") closing a scene
- "if you didn't know" (it's yours, so keep it, but once per file)
- "Your ears go flat" (rotate reactions, 11.1)
- "my dear" more than once a scene
- Ending a scene on food or a meal plan (ramen, melon bread, toast, noodles)
- Stock idioms in general ("by the scruff of the neck", "like a freight train", "a sinking feeling"). Make up a homemade one (6.0, item 8)

### 14.5 Two model scenes (round 4, with the judges' fixes applied)

These are the best fresh writing from calibration, revised after the blind tests (endings, Khan's voice). Imitate the *moves*, not the lines.

**Nothing happens** (Room 214, Program year 2, an ordinary evening; Khan and Lüft are obviously into each other and neither has said so). Scored 8, the best of the four rounds.

> It's a Tuesday, so nothing is happening. Khan's on her bed painting her toenails a color she calls 'temple gold', and you're on yours with an ice pack on each shin and your earplugs in, because the girl next door has been practicing the trumpet since dinner.
> It reeks of nail polish in here, and the window's already open as far as it goes.
> **khan:** Lüft.
> **khan:** Lüft..!
> You take one earplug out.
> **player:** What?
> **khan:** Do you think Eejee has feet?
> **player:** …What?
> **khan:** Feet! Toes! If she has feet, should I paint them too? I'm asking seriously. Don't laugh.
> **player:** I'm not laughing.
> **khan:** Don't you dare laugh, cutie! I can see your mouth doing it..!
> **player:** She's a spirit, dude. She doesn't have feet.
> **khan:** You don't know that. You've never seen her.
> **player:** Neither have you.
> **khan:** I've felt her, which is better! Give me your foot.
> **player:** No.
> **khan:** Give me your foot, I have so much gold left, it's going to dry up in the bottle, it's a waste, think of the waste–
> **player:** Ew. No. Get away from me.
> She's already off her bed and crawling across the floor at you with the little brush held up in front of her like the Olympic torch.
> **player:** Khan. Khan, I'll kick you.
> **khan:** Then kick me! I'll die happy, with gold on my brush!
> You don't kick her. Her hand's warm around your ankle, and you're glad she's looking at your toes and not your face, because your face is doing something stupid. She gets three toes done before you get your leg back, and now they're gold, and she looks so proud of herself it's honestly disgusting.
> The trumpet starts up again through the wall.
> **khan:** Oh, goddesses, not this one again.
> **player:** It's the same song.
> **khan:** It's the same four notes! Put your plug back in, cutie, I'll go knock.
> She goes and knocks. The trumpet stops for maybe ten seconds, then starts right back up, louder.
> **khan:** She told me to mind my own business! Me! In my own hallway! I'm going to pray for that trumpet to break, Lüft. I'm going to pray so hard tonight.

**Lemon** (Program year 1, autumn; Lüft is depressed and has been drinking alone; nobody knows yet). Scored 7.5 in round 4. "Soda doesn't smell like my uncle" was the strongest line of the round. The blind judge (14.1) then caught the round-4 Khan going terse and minimal ("It's lemon." / "I hate lemon."), which she never does, so this version gives her the speech she'd actually make.

> Khan's up on the Dormitory B roof praying from eight until ten, every night, no exceptions, so for two hours Room 214 is yours.
> You've got two cans of lemon chūhai from the vending machine behind the liquor store, the one that never asks how old you are.
> ~ Chūhai, if you didn't know, is shōchū, which is basically Japanese vodka, mixed with lemon soda in a can. It's sweet, so you can't really taste the alcohol, so you can drink it fast.
> You're halfway through the second one when the door opens at quarter past nine.
> **khan:** It started raining! The goddesses don't mind if I pray indoors when it rains, it's in the rules, so–
> She stops in the doorway, and sniffs.
> You've already got the can behind your back, which is stupid, because the whole room smells like lemons and something under the lemons.
> **khan:** What is that?
> **player:** Nothing.
> **khan:** Lüft.
> **player:** It's soda.
> **khan:** Soda doesn't smell like my uncle, you sorry little liar!
> **player:** Fuck. Can you just– not right now. Please.
> She shuts the door behind her very quietly, and that scares you more than anything, because Khan has never once in her life shut a door quietly.
> **khan:** How many?
> **player:** This is the second one.
> **khan:** Today?
> **player:** …
> **khan:** Give it here. Give it.
> You give it to her. She reads the back of the can, the whole thing, ingredients and all, and then she starts talking, and she doesn't stop for a while.
> **khan:** I'm not angry. No, I am angry, I'm very angry, but not at you! At the can. At whoever put a machine on that street that sells lemon poison to children. At myself, a little, because I sleep three feet away from you and I didn't notice anything. I was too busy singing at the ceiling. Goddesses forgive me, I was too busy singing.
> **player:** It's not your fault, Khan.
> **khan:** I know it isn't! It's yours, you stupid gloomy little German. So we're going to fix it.
> She pours the rest down the sink in the corner and keeps the tap running way after it's empty, just staring at the drain, and you can't tell if she's praying or just really mad.
> **player:** Are you gonna tell Hisame?
> **khan:** I don't know yet. Have you eaten?
> **player:** No.
> **khan:** Then put your shoes on! The ramen place by the station is open till eleven, and you're getting the big one, and I'm watching you eat all of it.

### 14.6 Lore the test excerpts had to assume (check these)

- **The oath's wording.** The excerpts used "serve her, run for her, until she releases you", sworn as children in the training yard. Your prologue has Spießkönig say only that the codex can release them from the house but not from her oath.
- **"Blink three."** The excerpts took it to mean three seconds until the gates open, answered "Aye" when ready.
- **Field size.** Your story has sixteen at the Satsuki and the Yūshun. The real races run eighteen. The excerpts now follow you.
- **König's eyes.** Your profile says creamy white irises on dark gray sclera; *Of Expatriation* has "Cold. Blue." The rewrite uses the profile.
- **Khan's drum** has never been explained. The excerpts made it a hand drum for prayer that hangs over her bed.

**Files:** every round, grade, blind snippet set, judgment and answer key is in `docs/study/v1/calibration/`.

### 14.7 What the rewrite reviewers kept fixing

About 25 writers rewrote the game from this study, and a second set of reviewers went over every script. These are the fixes the reviewers made most often, so check for them before anybody else has to.

- **Explaining a term twice.** A writer glosses the Institute, keitai or the codex in a side scene when the prologue or story already did. On the main path a term gets one gloss; everywhere else it gets half a clause at most.
- **Talking about a scene the player may not have seen.** "Like the window table", "the bangs were crooked again". Events fire in different orders for different players, so a line can only refer back to something that is certain to have happened.
- **Claiming a first time.** "The first time a first-year calls you senpai", "first time said out loud". Two files can both claim the same first. Avoid it, or make sure only one scene can come first.
- **Leaking what a character knows.** "I signed that hungover" said to Hisame hands her the secret. Nobody learns about the drinking from a slip in dialogue; they see it, smell it or catch it.
- **A pet word becomes a tic.** "Hon" thirteen times for Flora, "Oh my goddesses" eight times for Man O' War, "sorry" piled onto Caviar. Once or twice per file is a voice; more is a tic.
- **The old tells come back under pressure:** "Okay." beats, lists of three, counted gags ("Twice."), sitcom callbacks, wry tails, endings that rest on a food or an object without a line saying what it means.
- **Horse-racing words** hide in kept lines: stall, gallop, furlong, weighing room, tack, stable for a team. Runners have gates, training strips, the last 200 meters, the tunnel and houses. Paddock is fine.
- **Invented details clash across files.** Two writers each named a chicken; one made Biscuit a chicken when the source has Biscuit as the dog. When you invent something, search the other scripts first, and list it in your notes.
- **Khan going quiet the wrong way.** Worried Khan drops her voice but keeps her words. Several writers wrote her a one-word reply. Quiet, yes; terse, never.

The full list of what the rewrite invented is in `docs/rewrite/INVENTED.md`.

---

## 15. Knobs you can turn

Defaults chosen for the rewrite. Change any and tell the next pass.

1. **Person and tense of narration.** Default: second person, present ("You win."), as the game has it now. Alternative: third person past like *Expatriation* ("Lüft won."). Second person suits a game where the player chooses; your own fiction is third person.
2. **Sentence length target.** Default: narration averages ~14–16 words, with one long comma-chain sentence (30+) in most scenes. Raise it to move closer to your fiction (20+), or lower it for speed.
3. **Narrator personality.** Default: an aside ("dude", "honestly", a question to the reader) about once every two or three scenes. More = more like your fanfic narrator; less = more neutral.
4. **Swearing density.** Default: teenagers swear casually, in moderation; big swears at emotional peaks. Lüft and Man O' War the most, König and Caviar almost never, Khan in oaths ("by the damned goddesses").
5. **Explanation depth.** Default: a 6–12 word gloss at first mention. More = closer to your mini-lectures; less = the player figures it out.
6. **The smooth register from *Expatriation*'s second half.** Default: only at the biggest moments (the Yūshun-level scenes, the finale).
7. **Dumb-conversation ratio.** Default: about one in three social/evening scenes is about nothing and changes nothing but a small bond tick.
8. **Itsuki & Yuki** as the game's race commentators. Default: yes.
9. **Host** (Lüft's roommate in *Expatriation*) doesn't exist in the game: Khan took her place and borrowed her bratty side. Default: leave Host out. She could cameo as a radio-club girl in the dorm if you want her.
10. **Linder**: stone-faced at work, starstruck and nervous in private (blend of *Expatriation* and the game). Default: blend.
11. **Spelling.** Default: American, per your writing.
12. **The Director and Hisame's names.** They're placeholders you said I control. Default: the rewrite proposes names in the script; keep or change.
13. **Speech wobble.** Default: theatrical characters misfire about one grand word or clause per long speech, and teen run-ons can lose their grammar (6.0.1). Turn it down if you want the game cleaner than your fiction, or up to match your first chapters.
14. **Speech length.** Default: in any scene with real feeling, at least one 30–70 word speech. Your passages have one in nearly every scene.

---

## 16. The one-page checklist

Before any line goes in the game:

- [ ] Would a teenager say this out loud? (Skip for König, adults.)
- [ ] Is anything named that the player hasn't been told about, and does it matter to the story? Explain the stakes, briefly. Don't footnote words that don't matter (17.4).
- [ ] Does the scene say what's physically happening, with at least one specific object or number?
- [ ] Do the line lengths vary: some 1–3 words, some longer, maybe one run-on?
- [ ] Is there at least one moment that's dumb, petty, or off-topic?
- [ ] Does any line answer a question nobody asked? Does every line answer the last one? (It shouldn't.)
- [ ] Does it end on an action, a dumb line, or an interruption, not a zinger or a moral?
- [ ] No em dashes. "…" not "...". American spelling.
- [ ] No narrator closer that comments on the scene.
- [ ] No stock AI words (section 12, item 11).
- [ ] Khan: adjectives vary (one, two, rarely three), Eejee only at peaks, never knows what she hasn't seen.
- [ ] König: short, controlled, petty underneath, chess not tea, no wise lines.
- [ ] Ears and tails emote.
- [ ] Is it shorter than it was? If not, is every extra word explaining something or making someone sound real?
- [ ] Does a quiet gesture or an object carry the meaning alone? Say what it means or what she feels, plainly (14.3).
- [ ] Any narration sentence with a wry little tail ("…which is somehow worse")? Cut the tail.
- [ ] Does Lüft get at least one line back?
- [ ] Anything loud? Then there's an ear reaction, and it's a different one from last time.
- [ ] In serious scenes: one line from the room (the carwash move, 7.2) and a mishearing or "What?" if it fits.
- [ ] Any formula from the ban list (14.4)?
- [ ] Every fact checked against `docs/rewrite/CONTINUITY.md`?
- [ ] Did you keep the flourishes (hyperbole, a chatty aside, an odd grand word)? Plain everywhere is flattened, not fixed.
- [ ] In a scene with feeling, does somebody make a real speech (30+ words) and say the feeling out loud? (6.0)
- [ ] Is the joke a character being over the top, or a deadpan echo or prop gag? (It should be the first.)
- [ ] Stammers: mostly letter-stammers ("I-I", "W-What")?
- [ ] Any simile or metaphor? Cut it unless it's pain, noise or fear, plain, and the only one in the scene (17.1).
- [ ] Does the event open with one plain sentence of who wants what? Is the premise something that happens in a dorm (17.2)?
- [ ] Read the exchange out loud: does each line follow from the one before (17.3)?
- [ ] Menus and descriptions: what it does, nothing else (17.5).

---

## 17. Round two: your DOCX edits and three new complaints (read this first)

On December 14 you read the rewrite script and started editing the Word file. By 18:14 you'd changed 331 places: most of the prologue, the story events and the endings, plus Khan's mail, Man O' War's mail, the menus and the race tactics. Then you sent three complaints:

1. Way too many similes and metaphors.
2. A lot of random events are "out there". Wacky, quirky. "Just be simple and concise, like, 'Flora wants to hangout.' It's that simple!"
3. Some dialogue still flows horribly.

Your edits are the best evidence there is, because they show what you do when you fix a line yourself. Everything below comes from them. Where this section disagrees with an older one, this section wins.

### 17.1 Similes and metaphors

The count isn't the problem. Your fiction has about 4.4 similes per 1,000 words, and the rewrite has 2.5. The problem is what kind they are and where they go.

Yours are physical, and they come at the peak of a moment, about a body or a noise:

- "The horn blared, and it split her head open like an axe."
- "Her legs lit up like a struck match."
- "…shaking like a wet dog."
- (your edit) "the blare ringing you like a baby shakes a rattle"

The rewrite's are decorations and jokes, and they turn up in quiet moments, menus and mail:

- "like a library book", "like a sock on a washing line", "like a wall of fish tanks", "like a lighthouse in a vine"
- "a wall that won't stop talking", "the bar starts looking at you like you owe it money", "a tortoise with a grudge"
- objects with feelings: "the floor… doesn't want anything from you", "the only thing in the world that sounds like it knows what it's doing", "Snow eats sound", depression "sitting on the end of this bed like it paid for half the room"

You cut every one of these you reached. "You look like a Monday. Like a Monday in February." became "You look like a rag." "The ceiling has a crack in it shaped like a river" lost the river.

**Rules**

1. Default to none. Say the thing plainly.
2. At most one in a scene, and only for pain, noise, fear, or a body pushed past its limit. Use a plain, common picture (an axe, a wet dog, a struck match), not a clever one.
3. Never in menus, descriptions, invitations, mail, goals, chatter or race tactics.
4. Objects don't want, know, owe or wait. The ceiling, the floor, the bar, the fog, the drink and the depression are just things.
5. No metaphor at the end of a line to make it land. End on the plain fact, or on a feeling said plainly (17.5).
6. Someone may use one when they talk, if it's how they talk and it's dumb or blunt: Man O' War's "Like a… dumb song you listen to too much!" Not a polished one.

`python3 docs/rewrite/tools/similes.py FILE.md` lists the ones a script still has. It can't see bare metaphors, so read for those too.

### 17.2 Random events: simple and concise

"Out there" means the setup is a staged comic bit: torn betting slips taped up on Khan's shelf with incense burning at each end, Khan blessing a swan, Flora naming the aphids as she squashes them, König standing in the tomato vines "like a lighthouse", a stranger crying into a towel with your name on it, a cow with a name, a rug on fire.

Your own fixes show the other way:

- "A note in Khan's enormous capitals… COME UP. BRING NOTHING. I HAVE MANDARINS." became "Please converse with me. Great."
- Man O' War's note: "NEW THING. tell no one. 8pm" became "Hi. Hangout with me. Thanks. MOW"
- "Khan wants you at evening prayer. 'You don't have to believe! Just kneel next to me and look sullen…'" became "Khan wants you at evening prayer."
- Goals: "Keep Flight from burning down Dormitory B." became "Burn something." "Get through one interview without hiding behind anyone." became "Get through an interview calmly."

**Rules**

1. An event opens with one plain sentence: who wants what, or what happened. "Flora wants to hang out." "Khan's back late from training." "Your name's in the racing paper." "Caviar's mum sent photos."
2. The premise is something that happens to teenage athletes living in a dorm: eating, training, studying, hanging out, talking, a fight, mail, TV, going out, a race result, a bad night, being sick, money, home.
3. The color goes in what people say and how they act in the scene, not in an elaborate setup. One odd detail is plenty, and only if that person would really do it.
4. Cut the bit: a setup that only exists for its punchline.
5. Invitations and mail are what a person would actually send. Short.

### 17.3 Dialogue that flows

What you did in your edits:

- **Answer the line before, or ask about it.** Lüft asks how the spirits feel. Khan: "What, to be with Eejee?" Then, "Like having a stream of wind on you at all time, if the wind loved you." Flight: "You keep coming back. Why are you here?"
- **Short turns, traded.** Long explaining speeches got cut down to "Pretty much!" and "It isn't, Koni'." When a speech is needed, split it with a reaction in between.
- **People stall and restart.** "That's.. good. It's good." "It was… err. On your grandmother's fax." "F..Fuck the codex!" "Ah.. Goddesses, It works." "I… Then I'll stop talking." Use it when someone is moved, caught out or nervous, not in every line.
- **Lüft reacts like a teenager.** "Oh, fuck." "Huh?" "Cool..." "Jeez, dude." "That's really weird." "Ah. That's… really weird." Then the other person reacts to her reaction: "Shut up! You simply don't appreciate good craft."
- **No button lines.** You cut the clever closers: "Nobody asked her to come." "Don't tell anyone it helped." "Your legs can send the bill later." End on something plain.
- **Swearing is ordinary.** "What the fuck?!" "Shit, is anyone listening?" "I saw, dipshit." "Then go win the ones she didn't, jackass." "Sucks."
- **Nicknames.** Lüft calls König "Koni'" when it's warm, and Caviar "Cavi'". Man O' War calls Caviar "cavi" and calls people "dude", "girl", "bro".

A quick test: read the exchange out loud as two people. If any line doesn't follow from the one before, or someone says something nobody would say back, fix the join, not the words.

### 17.4 Narration: say the feeling

- **You add one plain sentence of feeling after a picture.** "It's horrifying, really. The absolute loyalty they have for the crown." "You kind of feel bad. Sweet girl." "It's sweet, in a way." "You note how short these conversations are getting." Words like *really*, *kind of*, *rather* and *pretty much* are your voice here.
- **You cut wry tails.** "Nobody at window fourteen has ever asked anybody anything." went. "At seven you take two seconds off your 1600 out of pure spite." became "Great."
- **Explain stakes, not words.** You added why "Duchess" splits the house ("it's been hard to tell who's an ally or not") and why the Director takes Lüft in. You deleted the glosses on "Blink three" and on the Belmont. Explain how people feel and what a situation means. Don't footnote a term just because it's foreign.

### 17.5 Menus and descriptions: mechanical and short

You cut every flavor tail out of the interface:

- "Listening to noise on purpose at the audiology clinic, louder every week…" became "Raise Adaptation & Stress."
- "Top speed. Matters most at the break and in the final spurt." became "Top speed."
- "Sleep it off. Restores energy, lowers stress." became "Restores energy, lowers stress."
- Race tactics now say the trade: "Quicker start. Chance to fail." "Lose some length, but spend less stamina." "With high power, force yourself out of the crowd."
- Training lines lost their endings: "Squats and deadlifts in the weight room." "Hill repeats up the bank behind the track."

A description says what it does. A training or result line says what happened, in one short sentence.

**Round three (Dec 14, your words): "Explanation of features doesn't need to sound cool. It needs to say what it does, or what this button does, concise and fast."** That covers every DESC, HINT, LOCK, REASON, tooltip, help line and button label:

- Lead with the effect, in the game's own terms: the stat, meter or person it moves, and which way. "Raise Adaptation & Stress." "Restores energy, lowers stress." "Based on Race Results, raise Honor."
- Say the cost or the catch in a few words when there is one: "Quicker start. Chance to fail." "High stamina cost."
- A requirement is a list, not a sentence: "Honor 50+ or Direct Invite or Challenge".
- No scene-setting, no jokes, no second sentence that only adds mood. Names can stay as they are; the line under the name does the work.
- Check the code before writing an effect. A description that promises something the button doesn't do is worse than a dull one.

### 17.6 Voices, updated

- **Khan's mail:** proper capitals, no emoji, kaomoji or stars, formal and intense: "I will devour you." "You will receive one blessing tonight! Ok? Ok." "Stupid!" "Rude rude! Horrible!" "Do you like lavender? I will bathe you in lavender soap and bless your skin with this beautiful, goddess-given scent!"
- **Khan's faith is fiercer and stranger** than the rewrite had it. Eejee talks to her in everyday life ("Eejee says we're gay! Did you know that?"), she turns mid-scene to answer a spirit, and when someone hurts Lüft she says she'll "break their bones and bloodlet them for sacrifice". She's a zealot who is also loving, not a cute church girl.
- **Round three (your words): "Khan should be a bit more… 'vile'. She's a zealot, not just a devout follower, and *would* do some gruesome things like say she'd bleed for someone. Insane, yeah."** So her devotion is physical and frightening, and she says it like it's normal: she'd bleed for you, open her palm on the shelf, fast until she faints, burn her own hair as an offering, carry a stone in her shoe to keep a vow, wish plagues and broken bones on whoever hurts you, and describe heathen afterlives in detail at breakfast. It lives in what she says and does inside ordinary scenes; it's never a new wacky set piece (17.2 still holds). The love is real, and so is the blood. She doesn't wink, and the narration doesn't make it cute. Use it at her big moments and drop it casually into small ones, the way other people mention the weather. Keep her energy, her caps, her pet names, and her mail's formal capitals.
- **Man O' War's mail:** lowercase texting slang: "hey bro", "lowk", "ur choices ig", "FLASHY ASF", "freaaaky", "Buttheart". *Flashy* is her word.
- **König:** fewer words, and she stammers when it matters ("I… Then I'll stop talking."). She can say "I, for one, still love you."
- **Linder:** warmer. In the endings he tells Lüft he's proud of her.
- **The Director:** louder and sillier ("Tazuna will have my head! Haha!", "You've defiled my beautiful flowers, after all.").
- **Endings:** every ending's subtitle is now Lüft looking back, first person, starting "And I…": "And I wish I could have done more." "And for a while, I was a star like you, my sister."
- **Romance choices** are one word: "Pursue" / "Waver".

### 17.7 Lore you changed (now in CONTINUITY)

Tracen's tracksuits are red, not blue. Lüft's silks are white with a teal line. Hisame calls Khan "Khan", not "Agnes". Venus speaks German with a thick French accent. The Tracen girls say Linder likes Light Hello, the event coordinator. The Director's assistant is Tazuna. Man O' War is learning Korean. Khan has a rosary. The house's three teachings are **the Gaze, the Pace and the Form** (your ruling: the Form overrules the Stride). The date spot is "The Yamanote line, all the way round" again (you changed it back). Caviar is Australian, from Victoria, with **Filipino heritage on her mother's side and Ethiopian on her father's**. The About page now says the game is set in an alternate universe of Umamusume, and that some of its characters appear. **Round three: "Umamusume" replaces every mention of the word horse** (see 11.1).

### 17.8 Your notes inside the script

You write notes to the next pass in brackets, like "(creator note: have this encounter add stress.)". The importer keeps them as notes, and the pass that applies the script follows them.

---

## Appendix A. How real people talk: the full research brief

For: teen girls at a racing boarding academy plus a few adults, set 2002–2004. Every quote below is copied from a real transcript, chat log, study, or (where marked) a film transcription. I didn't invent any quotes. Where I couldn't reach a primary transcript, the pattern is described from the paper and marked "(described)".

---

### 0. Source key and transcript conventions

**[SBC] Santa Barbara Corpus of Spoken American English** (Du Bois et al., real recordings from roughly 1988–1996; free transcripts, CC BY-ND 3.0). https://www.linguistics.ucsb.edu/research/santa-barbara-corpus-spoken-american-english
Conversations used:
- SBC009 *Zero Equals Zero*: teenage couple, Alabama. She's helping him study for a math test.
- SBC013 *Appease the Monster*: family birthday, lots of overlap.
- SBC019 *Doesn't Work in this Household*: family. The junior-high kids are doing homework.
- SBC024 *Risk*: couple in their early 20s playing a computer game.
- SBC028 *Hey Cutie Pie*: long-distance couple in their early 20s, on the phone.
- SBC033 *Guilt*: big family. A 23-year-old argues with her mother.
- SBC034 *What Time is it Now?*: couple in their early 20s, late night.
- SBC042 *Stay Out of It*: three teenage sisters, their mother and stepfather. A grounding dispute plays out during Saturday chores.
- SBC047 *On the Lot*: cousins. One of them just broke up with his girlfriend.
- SBC050 *Just Wanna Hang*: four female roommates aged 20–21, University of Vermont, in the kitchen.
- SBC058 *Swingin' Kid*: a single mom and her 11-year-old son.
- SBC007 *A Tree's Life*: two sisters talking late at night.

How I simplified the transcripts: I removed timestamps, breath marks, vowel lengthening and voice-quality codes. I kept `..` (short pause), `...` (longer pause), `--` (cut off mid-phrase), `wor-` (word cut off), `[ ]` (overlap, only where shown), `XX` (unintelligible), and `(laughs)` for laughter. `[...]` means I cut lines. Names are the corpus pseudonyms.

**Other primary sources** (full URLs in §6):
- Naomi Baron's AIM corpus: American University students, April 2003.
- Ito & Okabe: keitai-mail diaries, Tokyo, July–December 2002.
- UCI SMS collection: ham texts from the NUS SMS Corpus plus Caroline Tagg's UK texts, mid-2000s.
- COLT (London teens aged 13–17, recorded 1993), via Palacios Martínez 2011.
- Kiesling 2004 on "dude".
- A Loughborough conversation-analysis tutorial with a real teasing extract.
- Mayor, Bietti & Bangerter 2025 on LLM-simulated conversation.
- Wikiquote transcriptions of *Lady Bird* (set in Sacramento, 2002) and *Eighth Grade*.

**Couldn't reach:**
- CallHome/CallFriend transcripts (TalkBank now requires a login).
- BNC2014 spoken (requires registration).
- Tagliamonte & Denis 2008 full text (paywalled; its figures below are secondhand).
- Full screenplays of *Eighth Grade* and *Lady Bird*.

---

### 1. Numbers to keep in mind

- **Turns are short.** I counted five SBC conversations, splitting at every speaker change:
  - The median turn is 4–6 words.
  - 34–47% of turns are three words or fewer.
  - In SBC050 (roommates), 47% of turns are three words or fewer, and 13% are nothing but "Mhm / Mm / Yeah / Oh" backchannels. In SBC034 (late-night couple), 18% are.
- **IM in 2003 was short too.** Average transmission: 5.4 words. 21.8% of transmissions were a single word. Closings averaged seven transmissions and about 32 seconds (Baron).
- **Abbreviations were rarer than the stereotype.** In 11,718 words of 2003 college IM, Baron found only 31 CMC abbreviations, 90 CMC acronyms and 49 emoticons. Wikipedia, citing Baron, says 76 of the acronyms were LOL. Reports of Tagliamonte & Denis's mid-2000s Toronto teen IM study (72 people aged 15–20, over a million words of IM) put stereotypical forms (lol, omg, ttyl) at roughly 2–3% of the vocabulary.
- **Laughter mostly isn't about jokes.** Provine observed 1,200 people laughing spontaneously. "Only 10% to 20% of the laughter episodes we witnessed followed anything joke-like," and "the speakers we observed laughed almost 50% more than their audiences."
- **Mishearings are constant.** Across 12 languages, someone asks "huh?/what?/who?" about once every 1.4 minutes (Dingemanse et al. 2015).
- **LLM conversations versus human ones** (Mayor et al. 2025, on Switchboard phone calls):
  - LLM turns were 11%–590% longer.
  - In one model, 77% of all turns started with "oh".
  - "Okay" appeared in 83% of human closings and almost never in LLM closings.
  - LLMs said "how are you" almost 100% of the time; humans did in under 30% of calls.
  - LLMs over-aligned with each other (copied each other's words and structures), and it got worse as the conversation went on. In humans, alignment tends to decrease.
- **Keitai, Tokyo, 2002.** One teenage couple sent each other 34 and 56 messages a day on evenings at home. Students expected a reply within about thirty minutes (Ito & Okabe).

---

### 2. Patterns, with real examples

#### 2.1 Non-answers and dodged questions
Real people answer with "Nothing", "I don't know", a shrug word or a counter-question, and the asker often lets it go.

```
KENDRA:  ... What'd you do Sabrina?
SABRINA: ... Nothing. ... I left the phone in my bedroom last night, and so
         I'm grounded from the phone. ... It was an accident.
```
SBC042 [SBC]. "Nothing" comes first. She gives the real answer anyway.

```
KATHY:  .. Yeah, ... okay. ... Where's the test.
NATHAN: ... There ain't no telling. ... (SIGH)
KATHY:  You have it. ... I mean I have it. ... (laughs)
```
SBC009 [SBC], teenage couple.

```
FRANK:   You've visited with Ron, and you'll also see him .. on the weekend.
MELISSA: .. So what.
JAN:     ... well,
MELISSA: (SNORT) (laughs) That was rude (laughs).
```
SBC019 [SBC]. The junior-high kid dodges, then comments on her own rudeness.

**Use it:** let a question hit a wall and the talk move on. A "?" doesn't need an answer line.

#### 2.2 Answering a different question (parallel threads)
Two or three threads run at once, and people answer the one they care about.

```
SCOTT: ... Yep. ... How was work?
KAREN: I'm so tired.
SCOTT: ... Tired.
KAREN: It was -- It was okay, I left my bag there.
```
SBC034 [SBC].

```
DANA:  .. Whoops. ... What'd you have for dinner?
KELLY: Oh yeah it's a good flour.
DANA:  .. Oh you made ... pasta.
```
SBC050 [SBC]. Kelly is still on the sugar-bowl topic from two turns earlier. Dana answers her own question by looking around.

```
DANA:  Where's your class.
NANCY: ... Don't know. ... Dewey.
DANA:  Probably what time?
NANCY: ... I said I don't know. ... I have a ten fift-.
DANA:  Oh. I thought you said ten fifteen. And I was like what?
```
SBC050 [SBC].

#### 2.3 Topic drift and abrupt topic changes
Topics change in the middle of arguments and stories, usually because something in the room caught someone's attention. Nobody flags the change.

```
KITTY:   You know Kendra, ... y- -- I don't know how many times I gotta tell you,
         once you lie, ... once you lie,
KENDRA:  XXX .. Are they having a carwash?
KITTY:   you lose th- .. complete trust.
SABRINA: ... No.
KENDRA:  ... Yeah they are.
KITTY:   .. Yeah that's what it is a,
KENDRA:  We should have a carwash there.
KITTY:   .. carwash and a bakesale. ... They're not getting any people though.
```
SBC042 [SBC]. The mother is mid-lecture and still answers the carwash question. Next: "KENDRA: ... Mm. ... Hot out."

```
KELLY: that was in their room too? The triple? Oh no. I hate ... bugs.
DANA:  That's just a ... fly.
KELLY: Um, ... the other girl that was in the,
```
SBC050 [SBC].

Here is the topic path of roughly the first ten minutes of SBC050 (a 16-minute recording), with no point:
sister's bread → cute cutting board → is your sister homesick → "I miss my house" → bugs → who used to live on our floor → "I'm so exhausted," staying in tonight → roommates walk in → "I gotta pee so bad" → the rude uncle at dinner → "Your grandma called" → plans for tonight → "We don't have cable" → class times → construction noise → how to cut a board for the fridge → "We need a saw."

#### 2.4 Phatic talk about nothing (food, tiredness, the bathroom)
This is most of what friends say to each other.

```
DANA:  ... Gotta have some of my sister's bread. It is so .. good.
KELLY: .. What -- Is it like regular bread, or is it,
DANA:  No. .. Molasses.
KELLY: ... Oh.
DANA:  ... Oh, .. I love this bread. ... ... It's so good. ... Oh.
```
```
NANCY: I gotta pee so bad.
DANA:  ... How was dinner.
KELLY: Uh-oh.
NANCY: ... What?
DANA:  How was dinner.
NANCY: ... Late.
```
Both from SBC050 [SBC].

**Keitai, Tokyo 2002 (translated).** Messages that informants themselves called "insignificant": "I'm walking up the hill now," "I'm tired," "I guess I'll take a bath now," "just bought a pair of shoes!", "the episode today sucked today didn't it?" (Ito & Okabe, https://www.dourish.com/classes/readings/ItoOkabe-TechnosocialSituations.pdf). They call this *ambient virtual co-presence*: the message means "I'm here", not "here's some information".

**SMS, mid-2000s.** "I'm hungry buy smth home...", "Tired. I haven't slept well the past few nights.", "Lol grr my mom is taking forever with my prescription. Pharmacy is like 2 minutes away. Ugh." (UCI SMS collection, https://archive.ics.uci.edu/dataset/228/sms+spam+collection)

#### 2.5 Repetition and echoing
People repeat themselves and each other. Echoing someone's words is a way of agreeing.

```
DANA:  ... Oh I don't, ... I miss my house.
KELLY: ... Yeah. I miss ... my house.
DANA:  I miss the feeling of being home,
```
```
KELLY: We need a saw.
DANA:  We need a saw.
```
Both from SBC050 [SBC].

```
SABRINA: ... Mom I'm starting the dishwasher.
KENDRA:  Let me tell you right now, I did not spend the night. ... This is stupid.
SABRINA: Kendra, I'm starting the dishwasher.
```
SBC042 [SBC]. Sabrina says it three times, and nobody acknowledges it. Elsewhere in the same argument Kendra says, "That was a joke. That was a joke." Hemingway uses the same device: "Would you please please please please please please please stop talking?" (*Hills Like White Elephants*, https://standardebooks.org/ebooks/ernest-hemingway/short-fiction/text/hills-like-white-elephants)

#### 2.6 Self-repair and false starts
Speakers restart and swap words mid-sentence, and the listener doesn't comment. Schegloff, Jefferson & Sacks (1977) showed that speakers overwhelmingly fix their own trouble, usually within the same turn. Being corrected by someone else is rarer, and it gets softened. (Described: https://muse.jhu.edu/article/453740/summary)

```
DANA:  ... Oh was there free ice cre- -- Did you see anybody?
```
SBC050 [SBC].
```
KATHY: But, you have i- -- .. you have i square root of three, .. over square root
       of three. ... I mean z- -- (laughs) i square root of two over three- --
       square root of (laughs) three (laughs). I (laughs) can't even say it right.
```
SBC009 [SBC].
```
CURT:  ... That's what was making your car not stop. .. Not start.
```
SBC042 [SBC].

**Use it:** one restart in an emotional line is enough. Put the restart where the character changes her mind about how much to admit.

#### 2.7 Trailing off
People stop mid-sentence because they assume you already know, they give up, or someone cuts in. The part they leave unsaid is often the important part.

```
DANA:  ... They were gonna come here.
KELLY: ... Ah.
DANA:  ... But, ...
KELLY: ... I think I'm totally just gonna sleep.
```
```
ARIANNA: I don't know, he was just,
KELLY:   Unhunh.
ARIANNA: kind of a jerk.
KELLY:   Your grandma called.
```
Both from SBC050 [SBC].
```
RICHARD: ... So, I don't know. i- it is a problem, because I, I I did have a nice
         old lady and um, ... ... Kind of miss her and everything.
```
SBC047 [SBC]. The feeling ends in "and everything".

#### 2.8 Fillers and discourse markers
- **"like"** marks approximation or focus: "They left at like, ... quarter of eight." (SBC050); "I'm gonna wait till like, early in the morning" (SBC001). In my counts, "like" (every sense, verb included) ran about 38 per 1,000 words for the 20–21-year-old women in SBC050, against 6–10 in the teen and family conversations. Heavy "like" belongs to particular people. Not everyone uses it.
- **"I mean"** corrects yourself: "You have it. ... I mean I have it." (SBC009)
- **"you know" and "whatever"** recruit the listener or shrug: "If we wanna just hang out and drink. ... Whatever." / "Plus it's such a pain to drive home. .. Four hours or whatever?" (SBC050)
- **"so"** works as an intensifier and as a trail-off ending: "It is so .. good." / "And uh, Woody hasn't called yet so." (SBC050). Tagliamonte & Roberts (2005) tracked intensifiers in *Friends* (1994–2004): really, very and so were the most frequent, and a secondhand summary (Wachter 2012) reports that "so" rose across the seasons, led by the female characters (https://dup.silverchair.com/american-speech/article/80/3/280/5437/SO-WEIRD-SO-COOL-SO-INNOVATIVE-THE-USE-OF). An attested "so not" from the 1990s: "I'm so not hungry right now, it's hard for me to think about food." (SBC024)
- **"um/uh"** ran about 4–7 per 1,000 words in every SBC conversation I counted. People pause before hard words and in lists, not evenly.
- **"dude"** (Kiesling 2004): 59.5% of tokens came at the start of the utterance and 27% at the end. Most uses were man-to-man. The second most common pairing was woman-to-woman: women used it "when they were commiserating about something bad or being in an unfortunate position", in confrontations, and when telling someone to do something. One cool, nonchalant use from his data: "Everybody plays that damn game, dude." (https://linguist150.stanford.edu/readings/Kiesling2004.pdf)
- **"oh"** signals "news to me". Humans use it to open *short* listener turns ("oh for sure"). LLMs put it at the start of long speeches (Mayor et al.).

#### 2.9 Mishearing and "what?"
```
CURT:  ... Do you remember the uh, ... X program on TV, .. about hunter virus,
KITTY: ... About what virus?
CURT:  .. Hunter virus,
KITTY: ... Hutter. ... What's that about. I don't re- I don't remember.
```
```
CURT:    ... You know that oil light in your car,
SABRINA: ... I had an oil leak?
CURT:    ... The oil light.
SABRINA: .. Oh.
```
Both from SBC042 [SBC]. When they can, people ask a specific repair question ("About what virus?") rather than a bare "Huh?" (Dingemanse et al. 2015, https://pmc.ncbi.nlm.nih.gov/articles/PMC4573759).

#### 2.10 Laughter and "lol"
Laughter mostly follows banal remarks, agreement and embarrassment, and people laugh during their own sentences.

```
KELLY: ... That is the cutest cutting board. Isn't it?
DANA:  I (laughs) know.
KELLY: (laughs) I love it (laughs).
DANA:  (laughs) .. Little piggies. ... You wanna piece of toast?
```
SBC050 [SBC].
```
NATHAN: Cause I sure didn't catch it the (laughs) first (laughs) time (laughs).
```
SBC009 [SBC].

Provine's examples of banal remarks that came before laughs: "Where have you been?" and "It was nice meeting you, too" (https://www.psychologytoday.com/us/articles/200011/the-science-of-laughter).

In text: "Lol boo I was hoping for a laugh", "Lol alright i was thinkin that too haha" (SMS). In 2002 keitai, kaomoji did the job: "Ugh. I just finished (>_<). I'm wasted! It was so busy." / "Whew. Good job. (>_<)" (Ito & Okabe).

#### 2.11 Teasing and ritual insults between friends
Drew (1987, "Po-faced receipts of teases") found that teases target someone who is "overdoing" something: complaining, boasting, exaggerating. The target usually answers po-faced, correcting or denying the tease even when she knows it's a joke. A minority play along or ignore it. (Described: https://emcawiki.net/Drew1987)

```
Lyn: =you look like (.) ↑Fa:gin
Zoe: eh HUHh HAhh h[ahh
[...]
Zoe: =w' maybe I am.
Lyn: y' just need th' little gloves, with / th' ↑fingers out.
[...]
Zoe: (°v' funny°)
```
Real recording, used in the Loughborough CA tutorial: https://learn.lboro.ac.uk/ludata/cx/ca-tutorials/analysis2.htm. Zoe laughs, then plays along, then Lyn pushes it one step too far and gets a sour "very funny".

```
MELISSA: It's erasable, and I am not marking on it.
BRETT:   ... I don't care if it's erasable. Don't touch it.
MELISSA: ... I didn't.
BRETT:   ... I know. .. don't.
MELISSA: That's actually very good lettering sir.
BRETT:   ... I know.
```
SBC019 [SBC], siblings.

```
JENN:   I totally agree.
[...]
LEANNE: Jennifer, you're agreeing with yourself (laughs).
JENN:   Yes.
BILL:   (laughs) I (laughs) agree. .. She totally agreed with herself.
[...]
DON:    I totally agree with me.
```
SBC033 [SBC]. The group jumps on a tiny slip and repeats it until it's dead.

London teens (COLT, 1993): "Shut up you fool" (Palacios Martínez 2011, https://dialnet.unirioja.es/descarga/articulo/3691384.pdf). Mild insults work as everyday address.

#### 2.12 One-word turns and backchannels
"Mhm." "Mm." "Oh." "Unhunh." "Late." "Na." In SBC050, 13% of all turns are a bare backchannel. Humans use "uh-huh" on its own; LLMs tend to follow it with a full turn (Mayor et al.).

```
DANA:  ... Oh was there free ice cre- -- Did you see anybody?
KELLY: ... Na. ... I saw that girl, .. Amanda?
```
SBC050 [SBC]. "Na," then she answers anyway.

#### 2.13 Overlaps and interruptions
Sacks, Schegloff & Jefferson (1974): one person talks at a time overwhelmingly, but overlaps are "common, but brief" (described). The gap between turns is typically around 200 ms across languages (Stivers et al. 2009, described).

```
MARCI:  [That wa-] -- That made me mad.
KENDRA: ... Mad.
WENDY:  [I wa]s so mad.
MARCI:  [XXX] -- I was [mad,
WENDY:  [doo-doo-doo-doo, .. doo-doo-doo].
MARCI:  in the head].
[...]
KENDRA: [How mad] were [you].
MARCI:  ... Oh, fairly.
```
SBC013 [SBC]. The topic is that the store stopped carrying a white grape soda. The whole family piles on with mockery and singing.

Gerwig's direction, as Florence Pugh relayed it: "You should never finish your line before someone else has started theirs." (https://faroutmagazine.co.uk/florence-pugh-genius-greta-gerwig-dialogue/)

#### 2.14 People not listening
The dishwasher lines in 2.5 (said three times, never acknowledged) and the flour answer in 2.2 are the clearest cases. Another:

```
STEVEN: ... Mom look.
SHERI:  Unhunh what.
STEVEN: Look at my shoes.
```
SBC058 [SBC]. Kids often have to ask twice before anyone attends.

#### 2.15 Stories told badly
Real stories start in the middle, back up to explain, get co-told by whoever else was there, repeat the punchline, and end with "anyway" or with nothing at all.

```
ARIANNA: This uh -- The girl was like, oh, ... we- -- Like he has a lot of money
         but he's, ... like, ... like, ... I don't know, like Blane, he's like kinda
         rude. Isn't he? .. Like he was like,
NANCY:   ... He's just a weirdo.
DANA:    Did he make fun of you?
ARIANNA: I don't know. He really bugs me. [...] Cause she brought him clams? Like he
         had clams? [...] he's like no. That's for steak. Keep trying.
[...]
NANCY:   Not like, oh I want this. He's like keep trying.
```
SBC050 [SBC].

```
KAREN: .. (laughs) ... So it was pretty wild.
SCOTT: ... Uhuh.
KAREN: ... I have to pee.
```
SBC034 [SBC]. This ends a long co-housing anecdote with no real point, and the listener gives it a flat "Uhuh".

```
DANA:    Yeah. and I was like,
[...]
DANA:    But anyway.
NANCY:   .. The best strawberry daiquiri.
```
SBC050 [SBC].

#### 2.16 How arguments really go
They go in circles, cite evidence nobody checks, bring up old grievances, and the side remarks keep running.

```
KENDRA: Talk to Melanie's mom. Her mom would know. ... I'll have Melanie call you.
KITTY:  ... Oh,
KENDRA: Her mom call you,
KITTY:  right, right,
KENDRA: her mom wouldn't lie,
KITTY:  right, Melanie will call me to confirm your lie,
KENDRA: .. Melanie lies but,
KITTY:  you'll get a hold of her first. I know how that works.
KENDRA: No Melanie's mom.
KITTY:  ... I thought Melanie didn't have a phone.
[...]
KITTY:  ... Yeah, another lie. Remember?
KENDRA: That was a long time ago.
```
SBC042 [SBC]. Kendra's petty evidence: "I think if I spent the night I would've took a shower." / "See if I spent the night Mom, you'd think I'd still be in my uniform?" Meanwhile Sabrina says ".. I'm hungry." and, later, "Back hurts."

Kotthoff (1993): once a dispute is under way, the usual softeners ("well", hesitation) drop out and people are expected to defend their positions. It's the *concessions* that come with reluctance and hedging. (Described: https://www.cambridge.org/core/journals/language-in-society/article/disagreement-and-concession-in-disputes-on-the-context-sensitivity-of-preference-structures/083137A4286CF71D8579852C9BB08BFF)

*Lady Bird* (scripted, set in 2002; Wikiquote transcription, https://en.wikiquote.org/wiki/Lady_Bird_(film)). The fight is about feet, really about something else, and it stops dead when a dress appears:
```
Marion:    If you're tired, we can sit down.
Lady Bird: I'm not tired.
Marion:    Oh, okay. I just couldn't tell because you were dragging your feet.
[...]
Lady Bird: You are SO INFURIATING!
Marion:    Please stop yelling.
Lady Bird: I'm not yelling.
Lady Bird: [Marion picks out a pink dress] Oh, it's perfect!
```
A best-friend fight from the same film: "There is no role of the Tempest!" / "It is the titular role!" It escalates into insulting each other's mothers.

#### 2.17 How comfort is really given
It's short and practical: take their side, say one line, then change the subject or ask about logistics.

```
RICHARD: Wait till she calls you and everything. But , you know, that's not right.
FRED:    ... Yeah. That's hard man.
[...]
RICHARD: It's lonely coming home after putting in t- twelve hours on the lot. [...]
FRED:    ... Yeah. ... Y- are y- -- Are you working twelve hours? .. You're gonna be,
```
SBC047 [SBC]. Fred's comfort is "Yeah," then a question about the work schedule.

```
Jill: awww…;-(
Jill: i'm sorry
Jill: if it makes you feel any better, i'm being held captive by two of Julie's papers
```
AIM, 2003 (Baron, https://scholarworks.iu.edu/journals/index.php/li/article/view/37586). Sympathy, then her own small misery as a gift.

```
SHERI:  I've got a really bad dental problem. Or something with my mouth.
STEVEN: ... Poor Mom.
```
SBC058 [SBC]. An 11-year-old's whole comfort speech.

SMS: "I love u 2 babe! R u sure everything is alrite. Is he being an idiot? Txt bak girlie". In SBC007 a sister vents about a housemate and gets "Yeah." "Mhm." "It is really hard living with another couple." "That's right. ... That's right."

Jefferson's troubles-talk research (1984, 1988; described): people move *stepwise* out of talking about a trouble, often straight into cheerful, "inappropriately next-positioned" topics. Jefferson & Lee (1981) found that a recipient who jumps to advice tends to get it rejected. https://emcawiki.net/Jefferson1984a

#### 2.18 How affection and flirting really sound
It comes out as teasing, mock insults, gross-out jokes, competition and laughing at each other. Nobody makes declarations.

```
NATHAN: .. She's like, leave me alone. ... (laughs) Do I deserve this (laughs).
[...]
KATHY:  (laughs) What. I wanna rewind it and hear that back again.
```
SBC009 [SBC]. This teenage couple's whole recording is algebra and the dog. The affection is entirely in the laughing.

```
DAN:      .. There you go thinking again.
JENNIFER: .. Smart ass. .. (KISS) .. Smart ass.
[...]
JENNIFER: ... Ah, you suck. Watch this. ... Looser.
[...]
JENNIFER: ... I'm gonna whip your butt.
DAN:      You think so. hunh?
JENNIFER: ... Yeah.
DAN:      Un-unh. ... (laughs) ... ... That's all I get?
```
SBC024 [SBC].

```
JEFF: I'll wash her feet with my mouth.
JILL: (laughs) Aw honey (laughs), how are you.
JEFF: (laughs) after a ten mile run.
JILL: Ew. .. (laughs)
JEFF: I would.
JILL: .. Ew.
JEFF: I would.
JILL: Ew.
```
SBC028 [SBC].

A teen deflecting a flirt (*Lady Bird*, Wikiquote): "It's weird you shake hands." / "Yeah." / [...] / "I wasn't flirting." / "I wish you had been."

A keitai couple in 2002 (translated): "Gee I wish I could go see fireworks ( ; _ ; )" / "So let's go together! I asked you!" / "sniff sniff sniff ( ; _ ; ) Can't if I have a meeting! I have to stay late!" [...] "I get to see you tomorrow so I guess I just have to hang in there! (^o^)" / "Right right. I still have a lot of work tonight. I can't sleep!" (Ito & Okabe.) A teenage couple's messages ranged from "in-depth chat about relational issues" to "lightweight notification of their current activities and thoughts".

#### 2.19 How adults talk to teens (and how teens talk back)
- **Requests dressed up as favors, met with stalling:**
  ```
  SHERI:  .. Steven. You know what you could do, that would be just .. really helpful?
  STEVEN: ... Say it.
  [...]
  STEVEN: Tomorrow please, my feet are hurting.
  ```
  SBC058 [SBC].
- **Repeating a fact as if it were an argument:**
  ```
  FRANK:   ... Melissa, it's nine o'clock.
  MELISSA: I'm not gonna do any better downstairs.
  FRANK:   It's nine o'clock .. in the evening.
  ```
- **Retracting a concession, and the kid's mock surrender:**
  ```
  JAN:     You argued with me long enough, I changed my mind.
  MELISSA: .. Okay, .. I retract .. all my arguing. I totally agree. I should go
           downstairs. Now can I stay up here?
  JAN:     .. No.
  ```
  Both from SBC019 [SBC].
- **Stock lines, and talking about the teen in front of her:** "once you lie, [...] you lose th- .. complete trust." / "I know what you're doing. ... Seen this before." / to her husband: "Me and Kendra got in another fight." The adults also switch to their own logistics (mouse droppings in the insulation) in the middle of the fight. (SBC042)
- **A parent trying, and the teen deflecting with the literal truth** (*Eighth Grade*, Wikiquote, https://en.wikiquote.org/wiki/Eighth_Grade_(film)):
  ```
  Mark:  What was in there?
  Kayla: Nothing, really. Um… Just sort of my hopes and dreams.
  Mark:  Right. And you're burning them?
  Kayla: Yeah.
  ```
- Bo Burnham wanted to avoid "older people looking back on an experience with authority", and said that on set "the kids were always the final authority" on how kids talk (https://www.wgaeast.org/onwriting/bo-burnham-eighth-grade/).

#### 2.20 Quotatives and vague language
- **"be like" / "go":** "and she goes well we have this kind and this kind [...] he's like no. That's for steak. Keep trying." (SBC050); "I ‘as like Hotdog GO GO. / he was like there's a bus." (Kiesling). Tagliamonte & D'Arcy (2004) studied Toronto youth recorded in fall 2002: "be like" was the leading quotative (described). London: "I goes don't you dare, you little cat!" (COLT 1993); "I was like "oh my god, I passed"" (SCOSE, cited in Palacios Martínez 2011).
- **General extenders:** "And we have that house, at the Cape and stuff," / "It was like next town over or something like that?" (SBC050). In COLT, "and that" was the most common extender, then "and everything", then "and stuff" ("You can shut all the doors and everything"). Placeholder names: "Go up to Miss thingy." (Palacios Martínez 2011)
- **Reference without explanation:** "I saw that girl, .. Amanda? That lived on our floor, ... the one with the weird laugh," / "that girl Laura. .. Lara, .. from New Jersey," (SBC050). Friends point at shared knowledge. They don't explain it.

#### 2.21 How texting and IM were shaped in 2002–2004
- **Chunking:** one sentence spread across several sends: "that must be nice / to be in love / in the spring" (Baron, AIM 2003).
- **Long, fussy goodbyes** (AIM 2003; Sally's "?" is probably a smiley the conversion mangled):
  ```
  Gale:  hey I gotta run
  Sally: Okay.
  Sally: I'll ttyl?
  Gale:  gotta do errands.
  Gale:  yep!!
  Sally: Okay.
  Sally: ?
  Gale:  talk to you soon
  Sally: Alrighty
  ```
- **Reply pressure:** "I am constantly checking my mail with the hopeful expectation that somebody has sent me a message. I always reply right away." (a Tokyo teen, Ito & Okabe). The apology for a late reply is its own genre: "Aiyah sorry lor... I watch tv watch until i forgot 2 check my phone." (Singapore SMS)
- **Coordinating a meetup** in small steps, Tokyo 2002: "Around what time are you going to Shibuya today?" / "About 3." / "Ok, I'll get in touch when I'm there." / "I'll be at Shibuya in about 10 minutes." / "I'll wait at the back entrance of Quattro."

---

### 3. What AI dialogue does that real people don't

| # | AI tell | What real speech does instead |
|---|---|---|
| 1 | Every line answers the line before it. | Threads cross. Questions get dropped, dodged with "Nothing.", or answered two turns late ("Oh yeah it's a good flour."). |
| 2 | Turns are long and complete. | Median 4–6 words, and a third to half of turns are under four words. LLM turns ran 11–590% longer than human ones (Mayor et al.). |
| 3 | Characters name their feelings precisely ("I feel hurt that you didn't trust me"). | Feelings leak out through complaints about something nearby: "This is stupid." "I'm grounded for nothing." "My hair looks like a mess." "Kind of miss her and everything." |
| 4 | Quips, aphorisms, zingers. | Real jokes are dumb and situational ("Now the ghosts'll get it." / "Little piggies."), and the laugh comes from the relationship, not the wording. |
| 5 | Balanced two-clause sentences, triplets, "it's not X, it's Y". | Run-ons glued with "and then", plus fragments and restarts. Wikipedia's "Signs of AI writing" lists negative parallelisms and the rule of three as tells. |
| 6 | Every exchange has a point. | Twenty minutes of bread, cups and saws (SBC050). The point of phatic talk is staying in touch. |
| 7 | Nobody mishears or says "what?" | Repair happens about once every 1.4 minutes ("About what virus?" "I had an oil leak?"). |
| 8 | Perfect grammar. | "I would've took a shower." "There ain't no telling." "Me and Kendra got in another fight." |
| 9 | No fillers, or fillers sprinkled evenly. | Fillers cluster at hard moments and vary by person. LLMs misplace them: 77% of one model's turns opened with "oh", "uh-huh" led into whole speeches, and "okay" barely appeared. |
| 10 | Characters sum up what the scene meant. | Scenes end on logistics or bodily needs: "Be right back." "I have to pee." "Okay." Humans used "okay" in 83% of phone-call closings, LLMs almost never. |
| 11 | Therapist-speak ("I hear you", "that's valid", "boundaries"). | "That's hard man." Then a practical question, or taking their side, or a small complaint of your own. |
| 12 | Everyone agrees with and mirrors each other more and more. | Humans align *less* over time. They disagree, ignore and half-agree ("I don't agree with you." / "I totally agree."). Mayor et al. found an "exaggerated preference for agreement" in LLM talk. |
| 13 | Teens are articulate and always have the perfect comeback. | Real teen comebacks: "So what." "That was a long time ago." "I didn't." "Two bad decisions!" |
| 14 | Characters explain shared history to each other. | "the one with the weird laugh". Mamet: "Any time two characters are talking about a third, the scene is a crock of shit." |
| 15 | Openings with "hi, how are you". | Friends start in the middle of something: SBC050 opens with "I thought they were gonna be back .. by now," and SBC028 with "How's my favorite girl in the world." |
| 16 | Flirting through declarations and eloquent compliments. | "Ew." "Smart ass." "I'm gonna whip your butt." Laughing at each other's mistakes. |
| 17 | Laughter only after jokes. | Laughter after banal lines, and through your own sentence. Speakers laugh more than their audiences. |
| 18 | Tidy, equal turns. | One person holds the floor with a story while the others go "Mhm". Overlaps. A third person drifts off to load the dishwasher. |
| 19 | Emotional topics wrap up cleanly. | Trouble-talk dribbles off sideways into logistics ("Are you working twelve hours?"). |
| 20 | No repetition. | "That was a joke. That was a joke." / "We need a saw." "We need a saw." / "Ew." "I would." "Ew." |
| 21 | Every speaker has the same rhythm. | Rhythm varies by person: Kelly's "like" density against Nancy's "... Late." Gerwig's scripts overlap people deliberately. |

---

### 4. 2002–2004 teen slang and texting

#### Safe for the period (attested then or earlier)
- **Seen in real 1990s transcripts:** like, totally ("I totally would"), so + adjective, "so not" ("I'm so not hungry"), awesome, sweet ("That's sweet"), psyched ("He's psyched"), sucks ("That's the only thing that sucks"), cute, weirdo, jerk, bugs me, kills me ("She just kills me"), cracking up, hang / hang out ("I just wanna hang"), "or whatever", "and stuff" (all from SBC050, SBC024, SBC033).
- **Attested in a slang dictionary or by the American Dialect Society:**
  - dude (Kiesling 2004)
  - hella and tight (NorCal; Green's Dictionary of Slang cites hella from 1986/1993/2003, and *Lady Bird*'s 2002 Sacramento has "Jenna's hella tight")
  - sketchy (Green's has 2004 citations)
  - bling (Green's from 2000; MTV News in 2003 says the term was coined by a New Orleans rap family)
  - crunk (Green's 1997–2000)
  - "google" as a verb (ADS 2002 "most useful")
  - blog (ADS 2002 "most likely to succeed")
  - metrosexual (ADS 2003)
  - phish (ADS 2004)
- **Period pop references that need no citation:** "That's hot" (*The Simple Life*, from late 2003), "fetch" (*Mean Girls*, April 2004: a joke about slang that never catches on), *Punk'd* (2003).
- **Online words:** lol, brb, ttyl, g2g, omg, :) and ;-) emoticons, "IM me", away message, buddy list, screen name, a/s/l (teen chat rooms, Tynes et al. 2004), noob, owned/pwned (gamers). AIM was the main platform for US teens and young adults in the early 2000s (Baron). Texting caught on in the US later than in the UK, Europe and Japan.

#### Anachronistic (popularized after 2005)
rizz (Oxford Word of the Year 2023), no cap (2010s), lowkey/highkey as an everyday teen intensifier, slay (as all-purpose praise), it's giving, sus (mainstreamed around 2020), bae (Green's earliest 2014), on fleek (2014), YOLO (2011), selfie (Oxford WOTY 2013), FOMO, ghosting, stan as a verb (Green's citations for the fan sense start in 2017, though Eminem's song "Stan" was 2000), salty, extra, basic, lit, shook, "spill the tea" / "throw shade" (2010s mainstream), woke, adulting, "I can't even", "I'm dead", deadass, bruh, vibe check, simp, yeet, the ick, situationship, main character, rent free, understood the assignment, touch grass, delulu, mid, bussin, goated, ate, periodt, unalive, Netflix and chill, slide into DMs, ratio, group chat, podcast (ADS 2005), YouTube (2005), smartphone/app (iPhone 2007).

Facebook launched in February 2004 for Harvard students only. MySpace launched in 2003 and peaked later. Both are wrong for a 2002–04 teen in Japan.

**Likely late but unverified:** saying "lol" or "oh-em-gee" out loud; "Awkward." as a one-word interjection; "epic fail"; "facepalm"; "FTW". Avoid them to be safe.

#### Japan / keitai (if the academy is Japanese)
- Keitai mail was the teen medium. A 2002 survey reported that 89.2% of 12–19-year-olds used keitai email (as cited by Wikipedia, https://en.wikipedia.org/wiki/Japanese_mobile_phone_culture).
- i-mode emoji have existed since 1999 (Shigetaka Kurita's set of 176).
- Kaomoji were everywhere. The 2002 logs show (>_<), ( ; _ ; ) and (^o^).
- Gyaru-moji, an obscured script used mostly by young women, was at its peak in the early 2000s.
- Deco-mail (decorated mail) is mid-2000s; I couldn't verify the exact launch year.
- **Etiquette:** reply within about 30 minutes; send ambient "I'm in the bath now" messages; apologize for slow replies; use calls for the long late-night talk and mail for everything else (Ito & Okabe).
- **Anachronistic:** "KY" (kūki yomenai) was a 2007 buzzword nominee and was popularized by a 2008 book (Japan Times, https://www.japantimes.co.jp/life/2008/04/22/language/ky-style-japanese-express-yourself-alphabetically/).
- **Unclear:** "orz" spread on the Korean web in 2003 and reached Urban Dictionary in 2004 (https://knowyourmeme.com/memes/orz). It's plausible on a 2004 forum but risky in 2002.

---

### 5. Putting it on the page when every line is one click

1. **One click = one intonation unit.** Real speech comes in short bursts (median 4–6 words). AIM users split sentences across sends, and readers already understand that rhythm. Break a long thought over 2–3 clicks from the same speaker instead of writing one long line. A click is a pause, so use it like one.
2. **Give each scene a messiness budget.** Choose one or two messy features per scene, such as a dropped question, a mishearing, or a side remark from the room, and keep the rest readable. Leonard's test still holds: "If it sounds like writing, I rewrite it." So does his tenth rule: "Try to leave out the part that readers tend to skip."
3. **Fillers are seasoning, not texture.** At most one filler per line, and give fillers to the right person. Kelly piles up "like"; Nancy speaks in one-word lines. Leonard on dialect: "Use regional dialect, patois, sparingly. ... Once you start spelling words in dialogue phonetically and loading the page with apostrophes, you won't be able to stop." The same goes for "like" and "um". *Eighth Grade*'s ums were reportedly written into the script (a Hollywood Reporter piece I could only see in search results, since it's paywalled), so they're placed, not sprayed.
4. **Use the carwash move.** During any serious exchange, give one character a single irrelevant line from the environment ("Are they having a carwash?", "I'm hungry.", "Mom I'm starting the dishwasher."). Let the serious speaker answer it, then carry on. It does more than any stage direction to make the scene feel real.
5. **The real point goes in the tangent, or nowhere.** The *Before* films put the scene's point inside digressions, and No Film School's breakdown of them stresses silence as well (https://nofilmschool.com/How-to-write-a-conversation). Hemingway never names the operation in *Hills Like White Elephants*. Mamet: "If you pretend the characters can't speak, and write a silent movie, you will be writing great drama."
6. **Make silence its own click.** A line that is just "..." or a short action beat (she pours juice) works as a turn. SBC050 is full of `... ((POURS_JUICE)) ...`.
7. **Interruptions:** end the line with `--` and start the next speaker mid-thought. When two lines would overlap, show the second speaker talking over the first. Gerwig's rule ("never finish your line before someone else has started theirs") works on a click-through page as a cut-off line followed by the interrupter.
8. **Make mishearings cheap.** Three clicks: "What?" / repeat / different answer. Readers love it, and it costs no plot.
9. **End scenes on logistics or the body.** "Okay." "Be right back." "I have to pee." "Txt bak girlie." Never on a summary of what the scene meant.
10. **Tags:** Leonard: "Never use a verb other than 'said' to carry dialogue. ... The line of dialogue belongs to the character; the verb is the writer sticking his nose in." In a click-through format, the speaker label is the tag, so keep emotional adverbs out of the stage directions too.
11. **Have the kids check it.** Burnham: "the kids were always the final authority." Without real teens to ask, read each line aloud and ask whether a 15-year-old would say it to a friend, or only to a teacher.
12. **Keep the spine readable.** However meandering the talk, the reader should always know who's speaking and what the scene's one real thing is (the fight, the crush, the fear), even when nobody says it. Gerwig says "something like 95% of the script is exactly what's in the cut, and in the same order", and "I don't do any improvisation, and I don't change anything once I'm on set" (https://scriptmag.com/features/interview-greta-gerwig-writer-director-lady-bird). Naturalism this controlled is engineered, not left to chance.
13. **Teens deflect with literal answers.** "Nothing, really. Um… Just sort of my hopes and dreams." The real feeling is stated as a throwaway, in plain words, and then dropped. That works better than a confession.

---

### 6. Sources

**Primary conversation and chat data**
- Santa Barbara Corpus of Spoken American English, Du Bois et al. Transcripts SBC001–060: https://www.linguistics.ucsb.edu/research/santa-barbara-corpus-spoken-american-english (archive: https://www.linguistics.ucsb.edu/sites/default/files/sitefiles/research/SBC/SBCorpus.zip)
- Baron, N. (2010). Discourse structures in instant messaging: the case of utterance breaks. *Language@Internet* 7. AIM corpus collected April 2003: https://scholarworks.iu.edu/journals/index.php/li/article/view/37586
- Ito, M. & Okabe, D. (2005). Technosocial situations: emergent structurings of mobile email use. Tokyo diaries, 2002: https://www.dourish.com/classes/readings/ItoOkabe-TechnosocialSituations.pdf
- UCI SMS Spam Collection; its ham subset comes from the NUS SMS Corpus and Tagg 2009: https://archive.ics.uci.edu/dataset/228/sms+spam+collection (Tagg's thesis: http://etheses.bham.ac.uk/253/1/Tagg09PhD.pdf)
- Palacios Martínez, I. (2011). The language of British teenagers (COLT 1993 and SCOSE examples). *Atlantis* 33.1: https://dialnet.unirioja.es/descarga/articulo/3691384.pdf
- Torgersen & Gabrielatos (2009). Invariant tags in London English (COLT vs. Linguistic Innovators Corpus): https://eprints.lancs.ac.uk/id/eprint/26837/1/CL2009-InvariantTags.pdf
- Loughborough CA tutorial (teasing extract, Drew 1987 data): https://learn.lboro.ac.uk/ludata/cx/ca-tutorials/analysis2.htm
- Tynes, Reynolds & Greenfield (2004). Teen chat rooms (a/s/l): https://greenfieldlab.psych.ucla.edu/wp-content/uploads/sites/168/2019/06/28-trg2004-1.pdf

**Linguistics and conversation analysis**
- Kiesling, S. (2004). Dude. *American Speech* 79(3): https://linguist150.stanford.edu/readings/Kiesling2004.pdf
- Mayor, Bietti & Bangerter (2025). Can large language models simulate spoken human conversations? *Cognitive Science*: https://pmc.ncbi.nlm.nih.gov/articles/PMC12401190/
- Dingemanse et al. (2015). Universal principles in the repair of communication problems. *PLOS ONE*: https://pmc.ncbi.nlm.nih.gov/articles/PMC4573759
- Schegloff, Jefferson & Sacks (1977). The preference for self-correction. *Language* 53: https://muse.jhu.edu/article/453740/summary
- Sacks, Schegloff & Jefferson (1974). A simplest systematics for the organization of turn-taking. *Language* 50 (described; no fetchable copy). Stivers et al. (2009) PNAS on turn timing (described).
- Drew (1987). Po-faced receipts of teases: https://emcawiki.net/Drew1987
- Jefferson (1984). Stepwise transition from talk about a trouble: https://emcawiki.net/Jefferson1984a
- Kotthoff (1993). Disagreement and concession in disputes: https://www.cambridge.org/core/journals/language-in-society/article/disagreement-and-concession-in-disputes-on-the-context-sensitivity-of-preference-structures/083137A4286CF71D8579852C9BB08BFF
- Tagliamonte & D'Arcy (2004). He's like, she's like (Toronto youth, 2002 data): https://repository.upenn.edu/pwpl/vol10/iss2/20
- Tagliamonte & Roberts (2005). Intensifiers in *Friends*: https://dup.silverchair.com/american-speech/article/80/3/280/5437/SO-WEIRD-SO-COOL-SO-INNOVATIVE-THE-USE-OF
- Tagliamonte & Denis (2008). Linguistic ruin? LOL! (secondhand figures): https://ouci.dntb.gov.ua/works/4vp02ey9/
- Provine on laughter: https://www.psychologytoday.com/us/articles/200011/the-science-of-laughter
- Wikipedia, LOL (Baron's 2003 counts): https://en.wikipedia.org/wiki/LOL; Signs of AI writing: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing

**Craft**
- Elmore Leonard, 10 Rules (NYT 2001), as reproduced at https://fs.blog/elmore-leonard-10-rules-of-writing/ and https://www.themarginalian.org/2013/08/21/elmore-leonard-10-rules-of-writing/
- David Mamet, memo to the writers of *The Unit*: https://gist.github.com/jm3/7882146
- Bo Burnham, WGA East interview: https://www.wgaeast.org/onwriting/bo-burnham-eighth-grade/ ; Hollywood Reporter on scripted ums: https://www.hollywoodreporter.com/features/making-eighth-grade-how-bo-burnham-brought-his-anxiety-screen-1162239 ; NPR review: https://www.npr.org/2018/07/13/628385837/eighth-grade-captures-awkwardness-and-impermanence-of-american-adolescence
- Greta Gerwig, Script magazine: https://scriptmag.com/features/interview-greta-gerwig-writer-director-lady-bird ; Florence Pugh on Gerwig's overlap: https://faroutmagazine.co.uk/florence-pugh-genius-greta-gerwig-dialogue/
- *Before* trilogy conversation tips: https://nofilmschool.com/How-to-write-a-conversation
- Hemingway, *Hills Like White Elephants* (1927): https://standardebooks.org/ebooks/ernest-hemingway/short-fiction/text/hills-like-white-elephants
- Sally Rooney on dropping quotation marks (Stet interview): https://stetmag.com/?p=3434
- Wikiquote: *Lady Bird* https://en.wikiquote.org/wiki/Lady_Bird_(film) ; *Eighth Grade* https://en.wikiquote.org/wiki/Eighth_Grade_(film)

**Slang dating**
- American Dialect Society, Words of the Year: https://americandialect.org/woty/all-of-the-words-of-the-year-1990-to-present/
- Green's Dictionary of Slang (dated citations for lowkey, bae, fleek, hella, sketchy, bling, crunk, stan): https://greensdictofslang.com/
- Oxford Word of the Year 2023 (rizz): https://languages.oup.com/word-of-the-year-2023/
- Know Your Meme, orz: https://knowyourmeme.com/memes/orz ; Japan Times on KY: https://www.japantimes.co.jp/life/2008/04/22/language/ky-style-japanese-express-yourself-alphabetically/

