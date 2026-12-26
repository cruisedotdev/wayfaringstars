// The long ward (Agnes Khan's horror; docs/khan/HORROR17.md). Godolphin’s. She wakes up in a hospital bed, and somebody's been keeping a chart about this run
// (ui/khan/deck/ward.js). In the good ending she really is in a hospital. Nobody says so here.
import { night, home } from '../act1.js';
import { seedOf, dealOf, had, nightOf } from '../../horror_mech.js';

// What a nurse writes about every night that there is: what it was like, and what she'd write if it hasn't come yet. It's true however the night went, and it doesn't give away what's in it.
const CHART = {
  n1: ['First night. Sat up waiting for somebody. Was brought a tape.', 'She’ll be brought a tape.'],
  n2: ['Got two mails at the same time, and one of them upset her.', 'She’ll get two mails at the same time. One of them’s real. Let her work it out.'],
  n3: ['Watched another tape. Listened to the door until it got light.', 'Another tape, and then somebody at the door. Don’t open it for her.'],
  n4: ['Watched the end of the tape. Keeps asking who had the room before her.', 'She’ll ask who had the room before her. Please don’t tell her the name.'],
  n5: ['Up all day. Says that there wasn’t anybody here.', 'There’s no staff on this day. She’ll have to manage.'],
  n6: ['Ran at night. Legs are sore. Says that she wasn’t the only one.', 'Race at night. She’s the only one who’s been entered. She shouldn’t look behind her.'],
  n7: ['Went to wash her face, and it upset her.', 'No mirrors, please. She can wash her face in bed.'],
  n8: ['Wrote to her mother. Posted it.', 'She’ll want to write to her mother. Leave a pen and some paper out.'],
  n9: ['Found on her knees again. Her phone was under the mattress.', 'Her phone’s under the mattress. It’s got one bar.'],
  n10: ['See yesterday.', 'The same as the day before. You don’t have to fill this in.'],
  n11: ['Up all night in the corridor. Says that it’s got longer.', 'She’ll be in the corridor all night. She has to stay close to the wall when she gets to the hole.'],
  n12: ['Went out in the snow with one boot on. Came back with a photograph.', 'She’ll go out in the snow. She won’t see much. She should listen for the pump.'],
  n13: ['Feet very cold. Says that she was hiding.', 'She’ll want to hide. Leave the lid shut until he’s gone.'],
  n14: ['Went to church.', 'Church in the evening. There’ll be somebody behind her.'],
  n15: ['Had visitors.', 'Last night. She’ll have visitors, and there are four rules for them. She knows the rules.'],
  late: ['Race day. Couldn’t find the track.', 'Race day. She’ll get lost under the stands, so she should leave early.'],
  d1: ['Washed her hair. A good day.', 'A good day. She should wash her hair.'],
  d2: ['Friends over for lunch. Ate nineteen dumplings.', 'Friends over for lunch. She can eat as much as she likes.'],
  d3: ['Went out for a broom. Couldn’t think of a word.', 'She’ll go out for a broom. She won’t catch everything that they say to her.'],
  d4: ['Went to lunch. Somebody was in her seat. Hasn’t eaten.', 'Lunch with her friends. There’ll be somebody in her seat.'],
  form: ['The counselor came by with a form.', 'The counselor’s coming by in the morning. She’s real.'],
  bend: ['Took the corridor on the left. Back late.', 'She’ll go left. She can turn around if it gets too narrow.'],
  milk: ['Went out for milk. It’s two streets away, and she was gone for ages.', 'She’ll go out for milk. Don’t wait up.'],
  big: ['Says that the door handles were too high for her.', 'She’ll say that the door handles are getting higher. They are.'],
  turf: ['Ran in the corridors. There’s grass in her bed.', 'She’ll run in the corridors. Leave the doors open for her.'],
  fest: ['Went to a festival. Came home with a prize.', 'There’s a festival. She can go home when she’s won something.'],
  chairs: ['Played musical chairs.', 'Musical chairs. When the music stops she should sit down.'],
  hunt: ['Up all night looking for drawings. The last one was in her bed.', 'Treasure hunt. Please don’t tidy up before she’s finished.'],
  story: ['Couldn’t sleep. Told a story in the common room.', 'Ghost stories in the common room. She goes last.'],
  tank: ['Went to the aquarium after it had closed.', 'Trip to the aquarium. One of the tanks looks empty. It isn’t.'],
  sea: ['Bed soaked through. Says that it came from upstairs.', 'Her bed’s going to get wet. Put a bowl under it.'],
  ward: ['Got out of bed. Went for a walk.', 'Got out of bed. Went for a walk.'],
  lullaby: ['Hears somebody humming in the wall.', 'She’ll hear humming in the wall. When it stops, she should stand still.'],
  exam: ['Had an exam. It was all about her.', 'Exam. She can’t study for it. It’s all about her.'],
  drill: ['Fire drill. There wasn’t a fire.', 'Fire drill. There’s no fire. Her place has got her number on it.'],
  wait: ['Had an appointment. Took a number.', 'Appointment. It’s a long wait, so she should bring something to read.'],
  stairs: ['Met somebody on the stairs.', 'Somebody’s going to come down the stairs. She should let them past.'],
  umbrella: ['Got her umbrella back. It was still wet.', 'Her umbrella’s been handed in. It’s still wet.'],
  fair: ['Went back to the school for her jacket. Knocks on the walls now.', 'She’ll be knocking on the walls. Some of them are cardboard.'],
};
// Everything on one night's day and the night itself. past: only what's really happened.
export function wardChart(game) {
  const D = dealOf(game); const at = D.n.indexOf('ward'); const now = at < 0 ? nightOf(game) : at + 1; const text = (id, k) => CHART[id]?.[k]; const past = []; const next = [];
  for (let n = 1; n <= D.n.length; n++) {
    if (n === now) continue; const k = n < now ? 0 : 1; if (n > now + 7) break;
    const l = [...(D.x?.[n] || []).filter((id) => k || had(game, id)), D.n[n - 1]].map((id) => text(id, k)).filter(Boolean); if (l.length) (k ? next : past).push({ night: n, text: l });
  }
  return { past, next, tonight: now };
}

export default {
  id: 'khan.hor.ward', title: 'BED 1', sub: 'It’s past midnight', card: true,
  beats: (ctx) => {
    const dorm = home(ctx).room === 'dorm';
    return [
      ...night(ctx, 'You’re so tired'),
      'You can’t remember when you last slept for more than two hours. Your hands have started to shake when you hold a cup.',
      'godolphin: Go to bed early tonight, dear. Somebody’s going to look after you.',
      'You don’t even take your socks off. When you wake up your feet are bare, and the sheet’s been tucked in so tightly that you can’t move your legs.',
      { widget: 'ward', spec: { seed: seedOf(ctx.game, 'ward'), ...wardChart(ctx.game), bot: (r) => ({ way: r() < 0.5 ? 'take' : 'lie' }) }, done: (c, res) => [
        { fx: 'silence' },
        dorm ? 'You wake up in your own bed, and it’s still dark.' : 'You wake up on the bench next to the stove, and it’s still dark.',
        res?.way === 'take' ? 'There’s a sheet of paper in your hand. You’ve been holding on to it so tightly that the ink’s come off on your fingers, and only the last line’s left.' : 'Somebody’s tucked your blanket in on both sides. You have to kick it loose.',
        res?.way === 'take' ? 'You tear it up, and you put the pieces in different pockets.' : null,
        'There’s a plastic band around your wrist. It’s got a 1 on it, and the name’s been crossed out.',
        'You can’t get it over your hand, so you cut it off with your nail scissors, and you cut yourself a bit as well.',
        'player: I was only asleep.',
        'Your socks are on the floor. They’ve been folded.',
      ].filter(Boolean) },
    ];
  },
};
