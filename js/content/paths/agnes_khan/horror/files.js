// What there is to read (ui/khan/horror.js, fx `paper`). It opens in a window that looks like some other
// program, and only the last one, `you`, is a file that lands on the player's own computer: harmless, plain
// text. Read in order they say what Eejee is before the game does. Each gives { name, text }.
const page = (...lines) => `${lines.join('\r\n')}\r\n`;
const pad = (n) => String(n).padStart(2, '0');

export const FILES = {
  // Night 1. The girl who had the room before her.
  // all: she won't get the third tape in this run, so all four of the rules are on this.
  rule: ({ all }) => ({
    name: all ? 'The Rules.txt' : 'Rule One.txt',
    text: page(
      ...(all ? ['1. A real person answers what you asked.', '2. A real person gets small things wrong.', '3. A real person wants something.', '4. A real person only knows what you told her.'] : ['RULE ONE', 'A real person answers what you asked.']), '',
      'If you’ve got this then you’ve got my bed. I’m really sorry.',
      'I did tell people, and they thought I was making it up. So I made it look like one of the Academy’s tapes, because everybody does what those say.',
      'They come at night, and they’ll sound like somebody you like. Ask them something small, like what they had for dinner. Don’t open the door until they’ve told you.', '',
      'They can take things out of the room. I don’t think they can take this out of here, so please keep it.'),
  }),
  // Night 8. Her mother, to her grandmother, the autumn before.
  mother: () => ({
    name: 'for my mother.txt',
    text: page(
      'October 1991', '', 'Mother,', '',
      'Thank you for the coat. She says it itches, and she’s worn it every day.', '',
      'I ask her every night to come to church with me. I say, put your boots on, it’s nearly dark. She says she’s busy. She’s six! I’d like to know what she’s busy with.', '',
      'She climbed up on the school roof on Sunday and she fell off it. I heard her from the pump, and I dropped both the buckets and I ran. I said, are you hurt? She wasn’t. She was furious that I’d seen.', '',
      'He says I fuss over her. I know I do. I stand there like a hen going, have you eaten, are you hurt, put your boots on. I say it so much that I could say it in my sleep.', '',
      'Come at New Year. She’d like to see the goats.', '', 'Your daughter'),
  }),
  // Night 13. What's been on the table. It types itself.
  // more: how many they want the next time.
  names: ({ given = [], more = '' }) => ({
    name: 'names.txt',
    text: page('Thank you for these.', '', ...given, '', more),
  }),
  // Night 15. The one who's been playing.
  you({ given = [], end = '', quiz = 0 }, knows) {
    const t = knows.time(); const u = knows.habits(); const m = Math.max(1, Math.round(u.session / 60000));
    return {
      name: 'you.txt',
      text: page(
        `${t.weekday}, ${t.h12}:${pad(t.min)} ${t.ampm}`, '',
        `You’ve been sitting there for ${m >= 60 ? `${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''} and ${m % 60}` : m} minute${m % 60 === 1 ? '' : 's'}.`,
        u.left ? `You looked away ${u.left} time${u.left === 1 ? '' : 's'}.` : 'You never looked away.',
        `You got ${quiz} of the tapes’ questions right.`,
        ...(u.wavered ? [`You were going to pick “${u.wavered.from}” and you changed your mind.`] : []),
        ...(given.length ? ['', 'You gave us:', ...given] : []),
        '', end, '', 'Have you eaten?'),
    };
  },
};
