// Small state helpers for things that pile up between turns: keitai mail, invitations, peek windows,
// diary entries. No imports from effects/flow, so anything can use them.

const MAIL_MAX = 60;
const DIARY_MAX = 90;

export function dateTag(state) {
  const t = state.time;
  if (t.phase === 'pre') return 'PROLOGUE';
  const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Math.floor(t.turn / 2)];
  return `${t.turn % 2 ? 'L' : 'E'}·${m} ${t.year}`;
}

// from: cast id. text: string, or an array of strings sent as separate messages one after another.
export function addMail(state, from, text, extra = {}) {
  const texts = [].concat(text).filter(Boolean);
  for (const t of texts) {
    state.mailSeq = (state.mailSeq || 0) + 1;
    state.inbox.push({ id: state.mailSeq, from, text: t, date: dateTag(state), abs: state.absTurn, read: false, ...extra });
  }
  if (state.inbox.length > MAIL_MAX) state.inbox.splice(0, state.inbox.length - MAIL_MAX);
}

export function unreadMail(state) {
  return (state.inbox || []).filter((m) => !m.read).length;
}

// An invitation for tonight's evening. kind: a key the content's invite pool understands.
export function addInvite(state, inv) {
  if ((state.invites || []).some((x) => x.from === inv.from)) return false;
  state.invites.push({ abs: state.absTurn, ...inv });
  return true;
}

export function addPeek(state, text) {
  state.peeks.push({ text, abs: state.absTurn });
  if (state.peeks.length > 4) state.peeks.splice(0, state.peeks.length - 4);
}

export function addDiary(state, text, extra = {}) {
  state.diary.push({ date: dateTag(state), abs: state.absTurn, text, ...extra });
  if (state.diary.length > DIARY_MAX) state.diary.splice(0, state.diary.length - DIARY_MAX);
}
