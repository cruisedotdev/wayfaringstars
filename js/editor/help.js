// In-editor help, one entry per section (PLAN pass 12). Shown in a HELP box at the top of the
// section. Mechanical and short: what the section holds and what each part does.
export const HELP = {
  meta: [
    'The disc itself: title, author, version, and how it looks on the record wall.',
    'Version: raise it every time you share a new copy. Players’ saves move to the newest version.',
    'Open: anyone can open it in the editor. Play-only: the editor refuses it.',
    'Export needs: no checker errors, an author, a version and at least one ending.',
  ],
  protagonist: [
    'Who the player is. Her name is fixed: players can’t rename her.',
    'Start: her stats, ceilings, aptitudes, style, traits, bars, money, bonds and flags on day one.',
    'Empty fields use the game’s defaults (shown greyed in the boxes).',
  ],
  cast: [
    'Major characters live: they take turns, socialize, invite, write, notice, and can be romanced.',
    'Minor characters speak in scenes, and can race in the world if you tick Races in the world.',
    'Ids are what scenes use: “ines: Hello.” is Ines speaking.',
  ],
  traits: [
    'A trait is sentences. “Changes a number”: raises or lowers a gain, a cost, a risk, a race stat, optionally only while a condition holds. “Something happens”: at a moment, some of the time, if a condition holds, apply effects and show a line.',
    'Templates add a ready one. The game’s traits can be copied to change them. Older blocks (race modifiers, multipliers, counts as) are folded at the bottom.',
  ],
  meters: ['Bars of your own, like Nerve. Range, how it shows (bar, band or hidden), drift per turn, what happens at thresholds, knock-on effects on other bars.'],
  config: ['The game’s numbers. Grey values are the game’s; type to change one for this disc only.'],
  stats: ['Rename and retune the six stats. Each keeps its race role (Speed is still top speed). Grade bands and training gains are here too.'],
  opening: ['Prologue chapters play in order before enrollment. None: the game starts at enrollment.', 'The character creator lets the player pick a style, a trait and some stat points.'],
  events: [
    'Scenes. Each plays on a date, at a moment, from an action (like Socialize with someone), or only when called.',
    'Only if: a condition checked when it would play. Once: never again after it plays.',
    'Blocks and Script show the same scene. PREVIEW plays it here with a fake state; nothing is saved.',
  ],
  endings: ['Checked when the career ends, highest priority first. The first whose condition holds is hers. One with no condition is the fallback; you need at least one.'],
  calendar: ['Start year relabels every year the player sees. Add your own races; untick a game race to drop it.'],
  world: ['The final win (World No.1, or none), the everyday scenes, the top five, the tier names, knights and scripted results.'],
  academies: ['An academy can replace Tracen as her school, be a hailing option at graduation, and be a faction with colours and ancestors. Empty: Tracen.'],
  houses: ['Houses and their ancestors. Stars per stat are what she inherits. Inheritance sources decide who she inherits from, how strongly, and when.'],
  goals: ['Program goals per year (miss one and she’s expelled), career objectives shown in the hub, and the final win.'],
  romance: ['Stage names, who can be romanced and when Make a move works, NPC couples, and date places. A romanceable character needs a yes and a no scene.'],
  shop: ['Items for sale (gifts, upgrades, services), who likes which gift, and sending money home.'],
  actions: ['Extra buttons in the hub next to Train and Rest. Each costs the turn and applies its effects, or plays a scene from its pool.'],
  logic: ['Rules: when something happens, if a condition holds, do something. A trigger is a moment (a race ends) or a watch (a bar crosses 50).'],
  voices: ['The ticks each speaker makes when she talks: sound, pitch, wobble, pace, volume. ▶ plays it. Themes are MP3s that play in her races.'],
  advanced: ['Code that runs with the game. Full access. Errors switch the component off for that save and show its name. See docs/editor/ADVANCED.md.'],
  library: ['The game’s characters and scenes, read-only. Copy one in to edit it; the copy is yours. Copied scenes come with notes on what needs a look.'],
  testPresets: ['Drop into the disc at any date. The bot plays up to it, your setup goes on top, and the game opens in a new tab with a test toolbar. Never saves.', 'SIMULATE (top bar) plays 20 careers with a bot: crashes, endings, balance.'],
  castLife: ['JSON: per-character invites, mail, monthly goals and recap lines (words), starting relations between characters (startRel).'],
  career: ['JSON: career blocks without a form yet (reactions, callHome, innerVoice, mornings, diary, crises…). docs/editor/DISC_FORMAT.md lists them.'],
};
