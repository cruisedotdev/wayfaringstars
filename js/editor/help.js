// In-editor help, one entry per section (PLAN pass 12). Shown in a HELP box at the top of the
// section. Mechanical and short: what the section holds and what each part does.
export const HELP = {
  meta: [
    'The disc itself: title, author, version, and how it looks on the record wall.',
    'Raise the version every time you share a new copy. Players’ saves move to the newest version.',
    'Open means anyone can open it in the editor. Play-only means the editor won’t.',
    'To export, you need no checker errors, an author, a version and at least one ending.',
  ],
  protagonist: [
    'Who the player is. Players can’t rename her.',
    'Her stats, ceilings, aptitudes, style, traits, bars, money, bonds and flags on day one.',
    'An empty box uses the game’s number, shown in gray.',
  ],
  cast: [
    'Major characters take turns, socialize, invite her out, write, notice things, and can be romanced.',
    'Minor characters speak in scenes. Tick Races in the world to have them race.',
    'Scenes use ids. “ines: Hello.” is Ines speaking.',
  ],
  traits: [
    'A trait is a few sentences. “Changes a number” raises or lowers a gain, a cost, a risk or a race stat, and can apply only while a condition holds. “Something happens” fires at a moment, some of the time, applies effects and shows a line.',
    'Templates add a ready trait. Copy a game trait to change it for this disc. The older settings (race modifiers, multipliers, counts as) are folded at the bottom.',
  ],
  meters: ['Bars of your own, like Nerve. Set the range, how it shows (bar, band or hidden), drift per turn, what happens at thresholds, and effects on other bars.'],
  config: ['The game’s numbers. Gray is the game’s. Type a number to change it for this disc only.'],
  stats: ['Rename and retune the six stats. Each keeps its job in races (Speed is still top speed). Grade bands and training gains are here too.'],
  opening: ['Prologue chapters play in order before enrollment. With none, the game starts at enrollment.', 'The character creator lets the player pick a style, a trait and some stat points.'],
  events: [
    'Scenes. Each plays on a date, at a moment, from an action (like Socialize with someone), or only when called.',
    'Only if is a condition, checked when it would play. Once means it never plays again.',
    'Blocks and Script are the same scene. PREVIEW plays it here with a fake state. Nothing is saved.',
  ],
  endings: ['Checked when the career ends, highest priority first. The first whose condition holds is hers. One with no condition is the fallback. You need at least one.'],
  calendar: ['The start year relabels every year the player sees. Add your own races, or untick a game race to drop it.'],
  world: ['The final win (World No.1, or none), the everyday scenes, the top five, the tier names, knights and scripted results.'],
  academies: ['An academy can replace Tracen as her school, be a hailing option at graduation, and be a faction with colors and ancestors. With none, it’s Tracen.'],
  houses: ['Houses and their ancestors. The stars per stat are what she inherits. Inheritance sources set who she inherits from, how strongly, and when.'],
  goals: ['Program goals per year, as many as you like: races (yours too) or conditions, each due on any turn (miss one and she’s expelled). Career objectives shown in the hub, with optional deadlines. And the final win. The player gets a warning three turns and one turn before a goal or a deadline is due, if it isn’t met yet.'],
  romance: ['Stage names, who can be romanced, when Make a move works, NPC couples and date places. A romanceable character needs a yes scene and a no scene.'],
  shop: ['Your items (gifts, upgrades, services), who likes which gift, and sending money home.', 'Untick Sold on a game item to take it off sale. Scenes can still give it.'],
  actions: ['Extra buttons in the hub, next to Train and Rest. Each costs the turn, then applies its effects or plays a scene from its pool.'],
  logic: ['When something happens, if a condition holds, do something. It can be a moment (a race ends) or a watch (a bar crosses 50).'],
  voices: ['The ticks each speaker makes when talking: sound, pitch, wobble, pace and volume. ▶ plays it. A theme is an MP3 that plays in her races.'],
  advanced: ['Code that runs with the game, with full access. An error switches the component off for that save and shows its name. See docs/editor/ADVANCED.md.'],
  library: ['The game’s characters and scenes, read-only. Copy one in to edit it. The copy is yours. Copied scenes come with notes on what to check.'],
  testPresets: ['Start the disc at any date. A bot plays up to it, your setup goes on top, and the game opens in a new tab with a test toolbar. Never saves.', 'SIMULATE (top bar) has a bot play 20 careers and reports crashes, endings and balance.'],
  castLife: ['JSON. Each character’s invites, mail, monthly goals and recap lines (words), and the relations between characters at the start (startRel).'],
  career: ['JSON. Career settings with no form yet (reactions, callHome, innerVoice, mornings, diary, crises…). docs/editor/DISC_FORMAT.md lists them.'],
};
