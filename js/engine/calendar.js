// Turn ↔ date helpers. A career year has 24 turns: index 0 = Early January … 23 = Late December.

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));

export function turnDate(turn) {
  const month = Math.floor(turn / 2) + 1;
  const half = turn % 2 === 0 ? 'early' : 'late';
  return { month, half, label: `${half === 'early' ? 'Early' : 'Late'} ${MONTHS[month - 1]}`, short: `${half === 'early' ? 'E' : 'L'}·${MONTHS_SHORT[month - 1]}` };
}

export function turnOf(month, half) {
  return (month - 1) * 2 + (half === 'late' ? 1 : 0);
}

export function careerYearName(cy) {
  if (cy === 1) return 'Junior';
  if (cy === 2) return 'Classic';
  if (cy === 3) return 'Senior';
  return `Senior ${cy - 2}`;
}

export function phaseLabel(state) {
  const t = state.time;
  if (t.phase === 'pre') return 'Pre-Enrollment';
  if (t.phase === 'program') return `WS Program · Year ${t.programYear} (${careerYearName(t.careerYear)})`;
  if (t.phase === 'post') {
    const tag = state.career.hailTag || { solo: 'Solo-Taught', tracen: 'Tracen Alumna', house: 'House Racer', free: 'Free Racer' }[state.career.hail || state.career.status] || 'Post-Stage';
    return `Post-Stage · ${tag} · Year ${t.careerYear}`;
  }
  return state.flags?.summitEnd ? 'World No.1' : 'Retired';
}

export function dateLabel(state) {
  const t = state.time;
  if (t.phase === 'pre') return 'Before';
  return `${turnDate(t.turn).label} ${t.year + (state.yearOffset || 0)}`;
}
