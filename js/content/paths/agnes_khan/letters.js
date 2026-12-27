// Letters, and the people who write them, in Agnes Khan's career (docs/khan/BRIEF.md §6 H).
//
// Red Desire of Sapporo writes once a month and calls herself a saint. She's never suffered for it, and it
// has never crossed her mind that she should. In April 2004 she moves in over her aunt's rice shop, two
// streets from the church (`redMoved`), and goes on writing. Lady Pastel, Trot Star, Rosebud and Praetor
// write one or two a year, or somebody does it for them. And Emee's on the telephone.
//
// The letters arrive in the mail on their own (post(), once a turn): what's been sent is in state.kh.post.
// Flags: redMoved · red_visit (she's been to Tokyo) · red_honey ('tried' | 'no').
import { ABS, kh, after, before, between } from './mech.js';
import { SeededRNG } from '../../../engine/rng.js';
import { addMail } from '../../../engine/inbox.js';
import { evalCond } from '../../../engine/conditions.js';

const MOVED = { flag: 'redMoved' };
const SAPPORO = { notFlag: 'redMoved' }; // she's got a roommate, and a man downstairs
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JAPAN = { not: STEPPE };
const LUFT_LOVE = { rstage: 'luft', gte: 3 };
const ZANGE_LOVE = { rstage: 'zange', gte: 3 };
const LOVE = { any: [LUFT_LOVE, ZANGE_LOVE] };
const WINTER = { month: [12, 1, 2] };
const SNOW = { month: [10, 11, 12, 1, 2, 3, 4] }; // on the steppe
const unsent = (id) => ({ fn: (ctx) => !kh(ctx.game).post?.[id] });
const ended = (id, how) => ({ flag: `${id}End`, eq: how });

// ───────────────────────── Red Desire, once a month ─────────────────────────
// NOW: `at: [year, turn]` is that month and no other. Without it, as soon as it fits. ANY: the ordinary
// months, one at random that hasn't come yet.

const NOW = [
  // What's going on comes first.
  { id: 'jan02', at: [2002, 1], text: 'Dearest Khan. A happy New Year to you. The bus was late again, and I stood at the stop for half an hour and thought of the saints. Then it came, and it was warm inside, and the driver knew my name. Are you eating? Your friend, Red Desire' },
  { id: 'feb02', at: [2002, 3], text: 'Dearest Khan. My uncle has given me a telephone that writes letters! I am using it now. It took me an hour, and it was a trial, but there was a biscuit. On Sundays I shall still use paper, because I have bought the stamps. How is your new roommate? You wrote that she is as pale as a candle. Is she eating?' },
  { id: 'rosebud', when: { all: [{ met: 'rosebud' }, { notFlag: 'rosebudEnd' }, after(2002, 4)] }, text: 'Dearest Khan. You write that you are making a girl great, and that she hates you for it. I read it three times. It sounds very tiring for both of you. Could you not ask her first if she would like to be great? Perhaps she will say yes! Then you could have lunch.' },
  { id: 'visit02', at: [2002, 21], text: 'Dearest Khan. I am coming to Tokyo for the winter feast! I shall be on the night train, and I shall have a hat on. Please do not bring the drum to the station. Or do! But bring the small one.' },
  { id: 'after02', at: [2003, 1], when: { flag: 'red_visit' }, text: 'Dearest Khan. Thank you for the buuz and the bed, and for shouting my name down the platform until I could not see you anymore. A man in my carriage asked me who you were. I said that you were my sister, and he said that he was sorry. I do not think that he understood me. I was so proud!' },
  { id: 'oath', when: { all: [{ flag: 'oath' }, after(2003, 1)] }, text: 'Dearest Khan. You have sworn an oath! I have read your letter to my roommate, and we both think that it is a very big one. What is she like? You wrote me nine pages about how fast she will be, and I could not find what she likes to eat.' },
  { id: 'zange', when: { all: [{ flag: 'zWithKhan' }, { notFlag: 'redMoved' }, { seen: 'khan.zange.redletter' }] }, text: 'Dearest Khan. Please thank dear Zange for the postcard. It said “I like grapes”, and I have put it up over my bed. I have not had such a good letter in years. Yours are also good, but they are so long, and there is always somebody on fire.' },
  { id: 'hurt', when: { all: [{ flag: 'luftHurt' }, before(2004, 2)] }, text: 'Dearest Khan. I have prayed for Lüft’s collarbone. I was not sure where that is, so I looked it up in a book, and I prayed for the right one. Then I read your letter again, and it was the left one. So now I do both. You did not say how you are. You wrote four pages about how she is. How are you?' },
  { id: 'broke', when: { flag: 'oathBroken' }, text: 'Dearest Khan. You wrote me only one line this month. I have read it a great many times, and I do not know what a person says to it. So I am sending you socks. They are the thick ones.' },
  { id: 'expelled', when: { all: [SAPPORO, { flag: 'expelled' }] }, text: 'Dearest Khan. They have thrown you out, and I think that it is very rude of them. There is always soup where I am, and there is half of a bed. My uncle says that you may shout before eight and after ten, but not in between, because of the radio.' },
  { id: 'expelled2', when: { all: [MOVED, { flag: 'expelled' }, unsent('expelled')] }, text: 'Dearest Khan. They have thrown you out, and I think that it is very rude of them. There is always soup where I am, and there is half of a bed. My aunt says that you may shout before eight and after ten, but not in between, because of the radio.' },
  { id: 'zangelove', when: { all: [ZANGE_LOVE, MOVED, JAPAN] }, text: 'Dearest Khan. I saw you and Zange holding hands in front of my aunt’s shop. I was behind the radishes. I clapped. I am sorry if you heard it. I did not know what else to do with my hands.' },
  { id: 'bothlove', when: { all: [LUFT_LOVE, ZANGE_LOVE] }, text: 'Dearest Khan. I have read your letter again, and it still says both of them! I asked my aunt if that is allowed, and she went away to think about it, so I asked the goddesses, and I had a very nice dream about ducks. I think that it means yes. Do I send two scarves now, or one long one?' },
  { id: 'luftlove', when: LUFT_LOVE, text: 'Dearest Khan. Please give this next part to her. “To the heathen my sister loves. I have prayed for you since her letter came. I hope your trials are kind. If they are not, I hope you are kinder. Red Desire.” Did she like it? You may tell me the truth. You may also make something up.' },
  { id: 'cruel', when: { all: [MOVED, JAPAN, { flag: 'trouble', gte: 40 }] }, text: 'Dearest Khan. I heard two girls on the train talking about you, and it was not kind. I told them that you are my sister, and that you once carried a pot of soup to me through a typhoon. They asked me if I had seen what you do at school. I said that I had not. Will you tell me about it on Sunday? I will make the good tea.' },
  { id: 'heresy', when: { all: [MOVED, JAPAN, { meter: 'heresy', gte: 60 }] }, text: 'Dearest Khan. You have black rings under your eyes, and you told me that it is from praying. So I asked Them about it. I asked if They would like you to stop for the night. Then it was morning, and I had slept so well! I think that was the answer.' },
  { id: 'steppe1', when: STEPPE, text: 'Dearest Khan. I have looked at Mörön on my uncle’s map. It is under the fold. The old women ask about you every day, and I tell them that you are with your grandmother and sixty goats, and they all say “sixty”. Is it very cold? Does she like biscuits? I have sent some, and I have written BISCUITS on it, so that nobody sits on them.' },
  { id: 'steppe2', when: { all: [STEPPE, { seen: 'khan.red.first' }] }, text: 'Dearest Khan. Your letter came! It has a hoofprint on it. I showed it to the lady from the post office, and now she would like one, too. I sat in your place at church on Sunday to keep it warm. I tried to do your voice. A child cried, and then it asked me to do it again.' },
  { id: 'move', at: [2004, 5], when: { notFlag: 'redMoved' }, text: 'Dearest Khan! I have a secret, and I cannot keep it, so here it is. My aunt has a rice shop in Fuchū. There is a room over it, and it is damp, and she says that I may have it! I have asked my school, and I have asked the goddesses, and I have asked my roommate, who cried. I shall be there in April. Is it far from you? I looked at the map with a ruler. It is two centimeters!' },
  { id: 'moved', at: [2004, 7], when: MOVED, text: 'Dearest Khan. I know that I live two streets away from you now, and that I shall see you at dinner. But I had already bought the stamps.' },
  { id: 'oct05', at: [2005, 19], when: JAPAN, text: 'Dearest Khan. The old women and I are planning the winter feast. I am in charge of the list. I have put you down for buuz and for singing. Last year you did the singing before the soup, and I think that this year we will do it after, because of the lady with the pacemaker.' },
  { id: 'oct05s', at: [2005, 19], when: STEPPE, text: 'Dearest Khan. The old women and I are planning the winter feast. I am in charge of the list. I have put you down for singing. The lady with the dog says that you cannot sing from Mongolia, so I have moved the telephone next to the soup. Will you ring us at six?' },
  { id: 'nov05', at: [2005, 21], when: JAPAN, text: 'Dearest Khan. I have bought you a calendar for next year. It has a goat on it for every month. I know that I am supposed to wait for the feast to give it to you, but I was too happy, and so I am telling you now. April is a very good one. It is on a car.' },
  { id: 'nov05s', at: [2005, 21], when: STEPPE, text: 'Dearest Khan. I have bought you a calendar for next year. It has a goat on it for every month. I know that you have real ones, but I could not leave it in the shop. I was going to keep it until the feast, but I was too happy, and so it is in the post. April is a very good one. It is on a car.' },
  { id: 'dec05', at: [2005, 23], when: JAPAN, text: 'Dearest Khan. I prayed for you last night, like I always do, and I had got to the end before I noticed that I had not asked for anything. I had only told Them about you. It took a long time. I hope that They are not tired of it. I am not! Until the feast. Red Desire' },
  { id: 'dec05s', at: [2005, 23], when: STEPPE, text: 'Dearest Khan. I prayed for you last night, like I always do, and I had got to the end before I noticed that I had not asked for anything. I had only told Them about you. It took a long time. I hope that They are not tired of it. I am not! Your friend, Red Desire' },
];
const ANY = [
  { id: 'sugar', sapporo: true, when: SAPPORO, text: 'Dearest Khan. I have given up sugar for the goddesses. It is the fourth day. My roommate ate a pudding right in front of me, and I forgave her before she had finished it. She says that she did not know there was anything to forgive. That is the hardest kind.' },
  { id: 'glove', when: { month: [3, 4, 5] }, text: 'Dearest Khan. The snow has melted, and my glove was under it! I lost it in December, and I have prayed for it every night. I had asked to have it back before the spring, and I think that They were only just in time. It smells of dog. I wear it gladly.' },
  { id: 'fourth', text: 'Dearest Khan. I came fourth today. I prayed for the girl who came first, and for the one who came second, and by the time I got to the third I had my breath back, and I enjoyed that one a great deal more.' },
  { id: 'toe', text: 'Dearest Khan. You write that pain brings us closer to Them. On Monday I hit my toe on the table, and I thought of you, and I stood there on one leg and waited to see if I was any closer. I was only closer to the table. Perhaps I did it wrong?' },
  { id: 'crab', when: { month: [6, 7, 8] }, text: 'Dearest Khan. I have been to the sea! A crab took hold of my foot, and I let it, for about a minute, because I was thinking about patience. Then I did not let it anymore. I hope that you are somewhere cool.' },
  { id: 'honey', text: 'Dearest Khan. You wrote to me about the blood in the milk, and I had to sit down. Khan, I only put in honey! They have never complained. Would you try it for a week, and tell me if They mind? I have sent you a jar. It is from my uncle’s bees. They are also very religious.' },
  { id: 'farmer', when: { month: [9, 10, 11] }, text: 'Dearest Khan. It is the grape season, and I went to see where my juice comes from. I shook the farmer’s hand, and I told him that he is part of something holy. He went red, and he gave me a crate of it. I have not told him that I am a saint. I did not want him to feel shy.' },
  { id: 'candlestick', text: 'Dearest Khan. I have bought a new candlestick! It is brass, and it was eleven hundred yen. You will say that a saint should not own things. But it is for the candle, and the candle is for Them, so I think that I am only looking after it.' },
  { id: 'sleep', text: 'Dearest Khan. You ask how a saint can sleep for eight hours. I do it lying down. I say good night to Them, and I tell Them what is left over from the day, and then I think, well, They are awake. So I leave it with Them.' },
  { id: 'temper', sapporo: true, when: SAPPORO, text: 'Dearest Khan. I lost my temper on Tuesday. A man took my seat on the bus, and I thought a very bad word about him. I confessed it on Sunday. Our priest asked me which word it was, and I told him, and he had to go outside. I could see his shoulders through the window. I hope that he is well.' },
  { id: 'birthday', sapporo: true, when: { all: [SAPPORO, { month: [3, 4, 5, 6] }] }, text: 'Dearest Khan. It was my birthday! My roommate made a cake, and it fell in the middle, and we ate it out of the tin with spoons. I was told to make a wish, but I could not think of anything that I was missing. So I have given it to you. You can use it whenever you like. It does not go off.' },
  { id: 'cost', sapporo: true, when: SAPPORO, text: 'Dearest Khan. You asked me what my last trial cost me. I have thought about it all week, and I went over it with my roommate. It did not cost me anything. It was nice. I hope that this is not a bad answer.' },
  { id: 'ice', when: WINTER, text: 'Dearest Khan. I fell on the ice in front of a school. Forty children saw it. I bore it gladly, but I bore it a little faster than usual, because the bell was about to go.' },
  { id: 'saints', sapporo: true, when: SAPPORO, text: 'Dearest Khan. My roommate says that I cannot be a saint, because all of the saints are dead. I told her that there is no hurry. She said that is not what she meant. We had noodles.' },
  { id: 'fever', text: 'Dearest Khan. I have had a fever. I was extremely noble about it until Wednesday, and then I cried for soup. I am better now. I prayed to be brave, and I got soup, and I find that it is almost the same.' },
  { id: 'nowrite', text: 'Dearest Khan. You have not written, and I am not cross. I wrote one to myself, from you, so that I would have it. You called me a soft little pudding, and you told me to repent. I felt so much better. Please write soon, because I am not as good at it as you are.' },
  { id: 'hot', when: { month: [7, 8] }, text: 'Dearest Khan. It is thirty-one degrees, and I am a candle. I have been saying my prayers with my feet in the washtub. Is that allowed? You know the rules so much better than I do. I have decided that it is, but I would like to know.' },
  { id: 'station', text: 'Dearest Khan. There was a man outside the station shouting that the world is ending. He reminded me of you, so I gave him my sandwich. He said that it would not help. I told him that it was egg. He ate it, and then he shouted a bit less.' },
  { id: 'glass', text: 'Dearest Khan. I have broken my wine glass. I have had to drink my juice out of a mug with a bear on it, and it is not the same, and I have found out that I am vain! I was so pleased. I had been looking for something to repent.' },
  { id: 'race', when: { all: [MOVED, JAPAN, { lastRace: { recent: 3 } }] }, text: 'Dearest Khan. I came to see you run! I have never shouted before, and I shouted “Well done!” It was before the start, but I wanted to be early. The lady next to me gave me a cushion. I shall come again.' },
  { id: 'fish', when: { all: [MOVED, JAPAN] }, text: 'Dearest Khan. I could hear you praying this morning. I was at the fishmonger’s. He took his hat off. He says that he is not religious, but that he feels as if he is being told.' },
  { id: 'sewing', when: { all: [MOVED, JAPAN] }, text: 'Dearest Khan. The old women have let me join the sewing table. I have made a cushion for the statue of the Third Goddess, because She has been standing for such a long time. The priestess says that She cannot sit down. I have left it by Her feet, in case.' },
  { id: 'moth', text: 'Dearest Khan. A moth came to my candle last night. I blew it out, so that the moth would go to bed, and then I had to say the rest of my prayers in the dark. It was very nice. I may do it again without the moth.' },
  { id: 'cat', when: MOVED, text: 'Dearest Khan. My aunt’s cat has had kittens in the rice. We cannot sell that sack now. I have prayed for all five of them by name, but they move around, and I think that I have prayed for the gray one four times. He is getting very fat.' },
  { id: 'umbrella', text: 'Dearest Khan. I left my umbrella on the bus, and it rained, and I thought, now I shall have a trial. Then a girl from the chemist’s walked me home under hers, and we talked about her sister. It keeps on happening! I do not know how you find such good ones.' },
  { id: 'bread', sapporo: true, when: SAPPORO, text: 'Dearest Khan. I tried to fast, like you. I got as far as ten o’clock. Then my roommate made toast, and I thought that it would be unkind to make her eat it on her own. I am not sorry, but I am writing it down.' },
  { id: 'hiccups', text: 'Dearest Khan. I had the hiccups for all of the evening prayers. I did not stop. I think that the First Goddess was laughing, because the candle was. If you have a cure for them, please send it by the fast post.' },
  { id: 'snowman', when: WINTER, text: 'Dearest Khan. The children on our street have built a saint out of snow, and they say that it is me. It has a carrot. I stood next to it for a photograph, and nobody could say which of us was the holier, but it was the taller.' },
  { id: 'drum', sapporo: true, when: SAPPORO, text: 'Dearest Khan. I have tried to pray with a drum, like you do. I used a biscuit tin and two spoons. The man downstairs came up, and I thought that he would be angry, but he had brought his own spoon. We did two verses. He is a plumber.' },
  { id: 'dentist', text: 'Dearest Khan. I have been to the dentist! I offered it up to the Third Goddess, because She likes that sort of thing. Then he said that there was nothing wrong with any of them, and I had to take it back.' },
  { id: 'recipe', sapporo: true, when: SAPPORO, text: 'Dearest Khan. I have made the salty tea, from your recipe. I drank all of it. I shall not tell you what I think, because it is your grandmother’s. My roommate has watered the fern with hers, and the fern is doing very well.' },
  { id: 'lost', text: 'Dearest Khan. I got lost on my way to church, and I ended up at a wedding. They gave me a chair. I cried at all the right places, and I have been invited to the next one. I got to church at four. I had plenty to tell Them.' },
  { id: 'choir', when: { all: [MOVED, JAPAN] }, text: 'Dearest Khan. The choir has asked me to stand at the back, and to sing on the inside. I am very moved by it. I have never been trusted with the inside before.' },
];

// ───────────────────────── the ones you made great, and the ones you didn't ─────────────────────────

const OTHERS = [
  // Trot Star, at home since June 2001. Her shins, her mother, the dog.
  { id: 'trot02', from: 'trotstar', at: [2002, 8], text: 'Hi Khan. Mom says that I shouldn’t write to you, but I’m bored, and I still know the address. We’ve got a dog now. I can get as far as the corner with him. It’s about a hundred meters. I always think that you’re going to be there already. Trot Star' },
  { id: 'trot03', from: 'trotstar', at: [2003, 6], text: 'Hi Khan. A man at the supermarket told me that I won the Takamatsunomiya Kinen. He had all the times in his head. I said thank you, and I went and sat down next to the rice. He remembers it a lot better than I do. Do you? Was I happy? I should’ve asked somebody at the time.' },
  { id: 'trot04', from: 'trotstar', at: [2004, 10], text: 'Hi Khan. The doctor put a pin in the bottom of my foot today, and he asked me if I could feel it. I said no. And then I started laughing and I couldn’t stop, because if it’d been you, I would’ve said yes. Mom had to wait outside. The dog’s fine.' },
  { id: 'trot05', from: 'trotstar', at: [2005, 12], text: 'Hi Khan. I’ve got a job at my parents’ shop. There’s a chair behind the counter, and I’m good at it. Kids come in after school, and they don’t know who I am. My little cousin told me that you still pray for my shins. You can stop doing that. I mean it nicely. They’re only shins.' },

  // Lady Pastel. She asked you to never talk to her again.
  { id: 'pastel03', from: 'ladypastel', at: [2003, 22], text: 'To Agnes Khan. I’m retiring on Sunday. They’ve asked me to write to everybody who was part of my career, and I’ve been looking at your name for a month. You have my pen. It’s green. You took it out of my hand at breakfast in February of 2001. Please leave it at the front desk. Lady Pastel' },
  { id: 'pastel04', from: 'ladypastel', at: [2004, 17], text: 'To Agnes Khan. Thank you for the pen. I don’t want to be in touch. I only wanted to tell somebody who’d know what it means that I still wake up at five, and I’m so angry that I could run through the wall. Then I remember that there’s no race. I lie there until it goes. Please don’t answer this.' },
  { id: 'pastel05', from: 'ladypastel', at: [2005, 9], text: 'To Agnes Khan. I teach the little ones on Saturdays now. One of them said sorry when she went past another girl. I bent down, and I told her what people think of a runner who says sorry, and she cried. It took me until I was in the car to hear whose voice it was. I’ve written to her mother. I thought that you should know, too.' },

  // Rosebud, by how it ended.
  { id: 'rose.won', from: 'rosebud', at: [2003, 11], when: ended('rosebud', 'won'), text: 'They had me on the television last night, because it’s been a year. They played the last two hundred meters, and they asked me what it felt like. I said that it felt amazing. My mom’s got it on tape. I’m not writing to you. I’m writing this down, and your address was the one that came out.' },
  { id: 'rose.won2', from: 'rosebud', at: [2005, 10], when: ended('rosebud', 'won'), text: 'I sold it. The trophy. I got more than you’d think. I went to Okinawa for a month, and there’s no picture of me there with my ears back. Rosebud' },
  { id: 'rose.broke', from: 'rosebud', at: [2003, 4], when: ended('rosebud', 'broke'), text: 'Dear friend of Rosebud’s. This is her mother. I’m afraid that I never asked for your name, but you carried her bag to the car, and she had this address in her drawer. She’s eating well. When we go to the shops she walks behind me. I’ve told her that she can come up next to me, and she says that she’s fine. Did something happen at school? You were so sweet that day. I thought that I could ask you.' },
  { id: 'rose.broke2', from: 'rosebud', at: [2004, 9], when: ended('rosebud', 'broke'), text: 'Dear friend of Rosebud’s. It’s her mother again. I had some news, and I thought of you. We were at the river yesterday, and there was a duck in front of us, and she ran after it. She went past it! She stopped straight away, and she said sorry to me, but I saw it. I made her a cake. I hope that you’re well, and that you’re eating.' },
  { id: 'rose.lost', from: 'rosebud', at: [2003, 13], when: ended('rosebud', 'lost'), text: 'Hey Khan! We’re at the beach! I came last in a swimming race, and I got a prize for it, it’s a towel. I told my friends some of the things you used to say to me at breakfast, and they didn’t believe that a person would do that. I kind of miss your hat. Rosebud' },
  { id: 'rose.lost2', from: 'rosebud', at: [2004, 20], when: ended('rosebud', 'lost'), text: 'Hey Khan! I’m getting a car. It’s yellow, like my mom’s. I drove past the track with the windows down, and I waved at everybody. I think that one of them was you. You had your fist up? Was that hello?' },

  // Praetor, by how it ended.
  { id: 'sun.won', from: 'sunrise', at: [2003, 20], when: ended('sunrise', 'won'), text: 'Thank you for your letter and your support. Due to the amount of mail, Praetor can’t reply to everybody in person. This is a printed card. I knew the handwriting. P.' },
  { id: 'sun.won2', from: 'sunrise', at: [2005, 3], when: ended('sunrise', 'won'), text: 'Somebody cut me off in the street today. He nearly took my foot off. I looked at him, and there wasn’t anything there. I used to be so scared of what I’d do. I went home and I tried to throw a plate, and I put it back in the cupboard. I wanted to ask you if you’ve got it. P.' },
  { id: 'sun.broke', from: 'sunrise', at: [2003, 9], when: ended('sunrise', 'broke'), text: 'Dear Khan, I hope that your eye’s healed. I think about it on most days. I’m back in Rome. I’ve got a room at my sister’s, and I run on the roof, in the mornings, by myself, so that there’s nobody I could hurt. Please don’t think that I’m asking you for anything. I just wanted to say sorry again. Praetor' },
  { id: 'sun.broke2', from: 'sunrise', at: [2004, 21], when: ended('sunrise', 'broke'), text: 'Dear Khan, it’s two years, so I’m writing. Is there a scar? My sister says that I’m supposed to stop asking. I held her baby today. I’d been afraid to. I held it for four minutes, and I gave it back. Sorry for the trouble. Praetor' },
  { id: 'sun.lost', from: 'sunrise', at: [2003, 14], when: ended('sunrise', 'lost'), text: 'Hi Khan! I’ve got a job. I break up roads! They give you a hammer the size of a goat, and you hit the road with it as hard as you can, and then they PAY you. The others aren’t even scared of me. They cheer. I think about you on the big ones. Praetor' },
  { id: 'sun.lost2', from: 'sunrise', at: [2005, 7], when: ended('sunrise', 'lost'), text: 'Hi Khan. They made me foreman! I’ve got nine men under me. I yelled at one of them so hard that he fell in the hole, and I felt horrible, so I bought him lunch. That’s how you do it, by the way. You forgot the lunch. Praetor' },
];

// What's due this turn. One letter of hers a month (the second half of it), and anybody else's on its day.
function post(game) {
  const s = game.state;
  if (s.time.phase === 'pre' || s.flags.war || s.flags.horror) return;
  const k = kh(game);
  const sent = (k.post ||= {});
  const now = s.absTurn;
  const fits = (l) => !sent[l.id] && (!l.when || evalCond(l.when, game.ctx()));
  const on = (l, late) => now >= ABS(...l.at) && now <= ABS(...l.at) + late;
  for (const l of OTHERS) if (on(l, 5) && fits(l)) { sent[l.id] = now; addMail(s, l.from, l.text); break; }
  if (now % 2 !== 1) return;
  // From 2003 the ones that only fit Sapporo go first, so that the others last until the end.
  const old = now >= ABS(2003, 0) ? ANY.filter((l) => l.sapporo && fits(l)) : [];
  const rest = old.length ? old : ANY.filter(fits);
  const pick = NOW.find((l) => l.at && on(l, 0) && fits(l)) || NOW.find((l) => !l.at && fits(l))
    || rest[Math.floor(new SeededRNG(`red-${s.seed}-${now}`).next() * rest.length)];
  if (!pick) return;
  sent[pick.id] = now;
  k.redLast = now;
  addMail(s, 'reddesire', pick.text);
}

// ═════════════════════════ RED DESIRE, IN PERSON ═════════════════════════

const STORY = [
  {
    id: 'khan.red.first', trigger: 'turn', group: 'red', priority: 42, chance: 0.5, when: between([2002, 1], [2002, 12]),
    title: 'A LETTER FROM SAPPORO', sub: 'On your bed',
    beats: [
      'There’s a letter from Sapporo, and it’s got a duck on the stamp. You read it out loud, because that’s how you read.',
      'reddesire: “Dearest Khan. The snow is falling on my trials, and I bear them gladly, for the goddesses walk beside me in their quiet way.”',
      'player: QUIET way?! They are a storm! They are TEETH!',
      'Red Desire’s been writing to you for a year. She says that she’s a saint. She’s decided that by herself, and as far as you can tell, she’s never bled for it, or gone without her lunch.',
      'reddesire: “This week’s trial was a pebble in my shoe. I left it in as far as the baker’s. Then I took it out, and I gave thanks for the pebble, and also for the shoe.”',
      'You’re lying on the floor. You’re so angry that you have to hold on to the leg of the bed.',
      'You go on to the end, though. You always go on to the end, because that’s where it says it.',
      'reddesire: “I have prayed for you every night, as always. I asked for you to be warm. Your friend, Red Desire.”',
      { choice: [
        { text: 'Write back and tell her what a trial is.', do: { bond: { reddesire: 6 }, stats: { charisma: 2 } }, then: [
          'You write her eleven pages. You do the fasting, and you do the winter that the goat died standing up. You press so hard that it goes through onto the blanket.',
          'Her answer’s there by Friday. She says that she’s so sorry about the goat, and that it was brave, and she asks you what it was called.',
        ] },
        { text: 'Write back and ask if she got wet.', do: { bond: { reddesire: 8 }, m: { stress: -3 } }, then: [
          'You ask her if her shoes are waterproof. You ask her what she’s having for dinner. You’ve covered both sides before you notice that you haven’t mentioned hell.',
        ] },
      ] },
      'You put hers in the tin with the others. It’s getting hard to shut.',
      { do: { meet: ['reddesire'], bond: { reddesire: 20 }, m: { stress: -4, heresy: -2 } } },
    ],
  },
  {
    id: 'khan.red.visit1', at: { calYear: 2002, turn: 22 }, priority: 44, group: 'red',
    title: 'THE WINTER FEAST', sub: 'Tokyo · December 2002',
    beats: [
      'Red Desire gets off the night train in a red headband and a very good coat, and she’s half the size that you’d thought she’d be.',
      'You’ve got the small drum. You’ve got a banner, too. It says SAINT, with a question mark, and you worked on the question mark for a long time.',
      'reddesire: Dearest Khan! You are exactly as loud as I hoped!',
      'She puts her arms around you, in front of all of those people, and she says a prayer into your collar. It takes about four seconds. She says thank you for the train.',
      { if: { met: 'luft' }, then: [
        'You bring Lüft to dinner, because she’s got to meet somebody holy who isn’t you.',
        'Red Desire orders grape juice, and she asks for it in a wine glass, and she holds it up to the lamp.',
        'reddesire: You are the one that she writes about. You look tired. Is it a trial?',
        'luft: ...Kind of.',
        'reddesire: Then I will pray that it ends gently.',
        'player: It shall end when we break whoever is causing it!',
        'reddesire: Khan.',
        'player: Gently! Gently, then.',
        'luft: (to you) I like her.',
        { do: { bond: { luft: 3 }, castStress: { luft: -6 } } },
      ], else: [
        'You take her to the place in Shin-Ōkubo. She orders grape juice, and she asks for it in a wine glass, and she holds it up to the lamp.',
        'reddesire: To us, and to everybody who’s cold.',
      ] },
      'She sleeps in your bed, and you take the floor, because the floor’s better for you. She’s gone in about a minute. You kneel there and do your prayers, and you do hers, too, in case that wasn’t enough.',
      { choice: [
        { text: 'Wake her up for five o’clock.', do: { bond: { reddesire: 3 }, m: { heresy: -3 } }, then: [
          'She comes along in her nightgown, with one eye open. She kneels where you tell her to. She’s smiling at the Third Goddess like she’s an aunt.',
          'reddesire: Good morning. It is very early, isn’t it? Thank you for Khan. That is all.',
          'Then she goes back to bed. You’ve got eight verses left.',
        ] },
        { text: 'Let her sleep.', do: { bond: { reddesire: 5 }, m: { stress: -4 } }, then: [
          'You do it with one finger on the drum. She sleeps right through it with her mouth open. She’s got the blanket up to her nose, and you’ve got no idea how a saint can look so comfortable.',
        ] },
      ] },
      'At the station she tells you that it was the best trial that she’s ever had. You shout her name until the train’s gone.',
      { do: { meet: ['reddesire'], flags: { red_visit: true }, bond: { reddesire: 10 }, m: { stress: -10, heresy: -5, gGodolphin: 2 } } },
    ],
  },
  {
    id: 'khan.red.visit2', at: { calYear: 2003, turn: 22 }, priority: 44, group: 'red',
    title: 'HALF OF A MANDARIN', sub: 'Tokyo · December 2003',
    beats: [
      'Red Desire’s come for the feast again, with the same coat and a bigger suitcase. There’s a cake in it.',
      'You’ve got a plan for this year. You’re going to teach her about suffering.',
      'You take her to the river before it’s light. You both take your shoes off, and you stand there in the frost up to the ankles in it.',
      'player: Do you feel it?!',
      'reddesire: Oh, yes!',
      'player: What do you feel?!',
      'reddesire: My feet!',
      'player: And what do They say to you?!',
      'She listens. She really does try, with her eyes shut and her nose going red.',
      'reddesire: I think that They would like us to put our shoes on.',
      'eejee: ..?',
      'Eejee thinks so, too. You’re outnumbered.',
      { choice: [
        { text: '“It has to cost you something!”', do: { bond: { reddesire: 4 }, m: { stress: 2 } }, then: [
          'reddesire: Does it?',
          'player: That is how They know that you mean it!',
          'reddesire: But I told Them that I mean it.',
          'She’s drying your feet with her scarf. She’s doing in between the toes.',
          'reddesire: What does it cost you, Khan?',
          'You start to count it up, and you get quite far, and then you ask her about the cake.',
        ] },
        { text: 'Put your shoes on.', do: { bond: { reddesire: 6 }, m: { stress: -6, heresy: 1 } }, then: [
          'You put your shoes on. You’ve got a mandarin in your pocket, and she’s got the cake, and you sit on the wall and have both for breakfast. The sun comes up right in front of you, and it’s orange.',
          'reddesire: There! Now They’re saying good morning.',
          'You’ve been up at five every day for twelve years, and you’ve always had your back to it.',
        ] },
      ] },
      { if: { flag: 'zWithKhan' }, then: [
        'She meets Zange at dinner. They bow to each other for such a long time that the soup goes cold.',
        'reddesire: I am a saint.',
        'zange: I am Zange.',
        'They’re both extremely satisfied with that.',
        { do: { bond: { zange: 4 } } },
      ], else: { if: { flag: 'luftHurt' }, then: [
        'She asks if she can visit Lüft. She sits by the bed and holds Lüft’s good hand, and she reads to her out of a cookbook, very softly, until Lüft’s asleep.',
        'reddesire: Do they know who did it?',
        'player: No.',
        'reddesire: Then I will pray for her, too. She must be so unhappy.',
        'You carry her suitcase down. You don’t say anything until the station.',
        { do: { m: { stress: 6 }, bond: { luft: 2 } } },
      ] } },
      { do: { meet: ['reddesire'], flags: { red_visit: true }, bond: { reddesire: 8 }, m: { stress: -6, heresy: -3 } } },
    ],
  },
  {
    id: 'khan.red.move', at: { calYear: 2004, turn: 6 }, priority: 50, group: 'red',
    title: 'OVER THE RICE SHOP', sub: 'Fuchū · Early April 2004',
    beats: [
      'Red Desire’s moving in over her aunt’s rice shop, two streets from your church. She’s got nine boxes, and six of them are candles.',
      { if: { flag: 'zWithKhan' }, then: ['You’ve brought Zange. She’s carried a wardrobe up the stairs on her back, and she’s gone down to see if there’s another one.'], else: ['You’ve carried a wardrobe up the stairs on your back. You had to do the last part on your knees. You offered it up.'] },
      'The room’s got one window, and a stain on the ceiling, and it smells of rice.',
      'reddesire: It’s damp! Isn’t it wonderful?',
      'player: You will get a COUGH!',
      'reddesire: Then you’ll have to bring me soup.',
      'She’s put your letters on a shelf of their own. There are three years of them, and she’s tied them up by season with ribbons. You can see from here that the bottom one’s got soot on it.',
      { choice: [
        { text: '“Why did you come here?”', do: { bond: { reddesire: 8 } }, then: [
          'reddesire: You write that you’re never lonely, because you have Eejee, and the Three.',
          'player: Yes!',
          'reddesire: You write it in all of them, Khan.',
          'She hands you the other end of the curtain.',
        ] },
        { text: 'Bless the room, loudly.', do: { bond: { reddesire: 6 }, stats: { charisma: 2 }, m: { heresy: -2 } }, then: [
          'You bless the walls, and the window, and the stain. You do the drains. Down in the shop her aunt turns the radio up.',
          'reddesire: That was beautiful. Could you do the wardrobe? The door sticks.',
        ] },
      ] },
      'Her aunt sends up a sack of rice, and the three goddesses get the first bowl. You left your statues at home, so you’ve drawn them on a rice bag. You put it on the windowsill, and Red Desire says good evening to it.',
      { do: { meet: ['reddesire'], flags: { redMoved: true }, bond: { reddesire: 10 }, m: { stress: -8, heresy: -4, gGodolphin: 2 } } },
    ],
  },
  // What you do at school gets as far as the rice shop.
  {
    id: 'khan.red.cake', trigger: 'turn', group: 'red', priority: 43, chance: 0.25,
    title: 'A CAKE', sub: 'Over the rice shop',
    when: { all: [MOVED, JAPAN, after(2004, 8), { flag: 'oath' }, { notFlag: 'oathOut' }, { notFlag: 'oathLost' }, { flag: 'cruelties', gte: 3 }] },
    beats: (ctx) => {
      const her = ctx.game.name(ctx.game.state.flags.oath || 'luft');
      return [
        'There’s a cake on Red Desire’s table with a bow on the box. You’ve got your finger in the icing before you’ve taken off your coat.',
        'reddesire: That isn’t for you, Khan. That’s for ' + her + '.',
        'player: What?! Why?!',
        // Lüft had dinner with her in 2002.
        ctx.game.state.flags.oath === 'luft' ? 'reddesire: I met her at the station. I told her that you say hello, and she went white, and she asked me if you’d sent me.' : 'reddesire: I met her at the station. I said that I was your friend, and she went white, and she asked me if you’d sent me.',
        'She’s washing a cup. She’s washed it already.',
        'reddesire: I know that you have an oath, and I know that it’s for Them. I don’t understand it, but I’m only a small saint. So I made a cake.',
        { choice: [
          { text: '“She needs to hate me. A cake will ruin it!”', do: { bond: { reddesire: -5 }, m: { stress: 5 } }, then: [
            'reddesire: Then I’ll tell her that it’s only from me.',
            'She’s never argued with you before. She isn’t doing it now, either. She’s just putting the lid on.',
          ] },
          { text: '“Tell her that it’s from me.”', do: { bond: { reddesire: 4 }, m: { heresy: 4 } }, then: [
            'reddesire: Would you like to come along, and say it yourself?',
            'You’d like to. You think about ' + her + ' opening the door, and what her face is going to do.',
            'player: No.',
            'reddesire: Then I won’t say that, Khan. I don’t think she’d eat it.',
          ] },
          { text: 'Take your finger out of the icing.', do: { bond: { reddesire: 2 }, m: { stress: 7 } }, then: [
            'You take your finger out. There’s a hole. She gets a knife, and she smooths it over, and you can’t even tell.',
            'reddesire: There. Is there anything that she doesn’t like?',
            'You know all of it. You’ve got a list. You tell her that ' + her + ' isn’t keen on nuts.',
          ] },
        ] },
        'She puts on her good coat, and she goes off down the road with the box held out in front of her.',
      ];
    },
  },
  {
    id: 'khan.red.december', at: { calYear: 2005, turn: 22 }, priority: 46, group: 'red',
    title: 'THE LIST', sub: 'December 2005',
    when: { all: [MOVED, JAPAN] },
    beats: [
      'Red Desire’s got the list for the feast up on the church wall, and she’s taking you through it with a wooden spoon.',
      'reddesire: Soup, then the juice, then you sing, then the cake. And in January we’ll all have a rest.',
      'player: Yes.',
      'reddesire: You’ve been so quiet this month. Is it a trial?',
      { choice: [
        { text: '“It’s a big one.”', do: { bond: { reddesire: 5 }, m: { stress: 4 } }, then: [
          'reddesire: Then I’ll take half.',
          'player: You can’t take half. You don’t know what it is.',
          'reddesire: No. But I’ve got such a lot of room, Khan. I hardly ever have any.',
          'She means it. She’s got her hands out, as if you’re going to put it in them.',
        ] },
        { text: '“I have a cold.”', do: { bond: { reddesire: 2 }, m: { stress: 5 } }, then: [
          'reddesire: Oh, good!',
          'She goes to get you the honey.',
        ] },
      ] },
      'You hold the ladder for her. She’s hanging up a star, and it’s crooked, and she asks you if it’s straight.',
      'player: It’s perfect.',
      { do: { m: { heresy: -3 } } },
    ],
  },
];

const day = (id, title, when, beats, extra = {}) => ({ id: `khan.red.s.${id}`, pool: 'social:reddesire', priority: 10, once: true, title, when, beats, ...extra });
const again = (id, when, beats, extra = {}) => ({ id: `khan.red.s.${id}`, pool: 'social:reddesire', priority: 5, cooldown: 6, title: 'RED DESIRE', when, beats, ...extra });

const SOCIAL = [
  day('honey', 'HONEY', null, [
    'You’re filling the bowl for the goddesses at Red Desire’s, because it’s Sunday, and you’ve got your sleeve rolled up.',
    'reddesire: Not over the tablecloth, dearest.',
    'She takes the bowl away from you, and she gets the jar down. She puts in a spoonful, and she licks the spoon.',
    'player: You can’t lick it! It’s an OFFERING!',
    'reddesire: I’m only making sure that it’s nice.',
    'eejee: ..?',
    'Eejee’s right down in the bowl. The milk’s gone the color of butter.',
    { choice: [
      { text: 'Leave it with the honey in.', do: { flags: { red_honey: 'tried' }, bond: { reddesire: 7, eejee: 2 }, m: { stress: -6, gGodolphin: 2, energy: 4 } }, then: ['You stand there with your arm out for a while. Nothing happens. The roof stays on.', 'You roll your sleeve down. She’s got you a biscuit.'] },
      { text: 'Do it your way, after she’s gone to bed.', eejee: 'byerley', words: ['Honey is for bees.', 'You know what They like.', 'Do it properly.'], do: { flags: { red_honey: 'no' }, m: { stress: 3 } }, then: ['You wait until she’s snoring. In the morning she looks at the bowl, and at your wrist, and she doesn’t tell you off. She gets the plasters out, and she does it up for you with a little bow on it.'] },
    ] },
  ]),
  day('cost', 'NOTHING', null, [
    'You’ve made a chart. It’s got all of Red Desire’s trials on it since January, and there’s a column at the end.',
    'player: This column’s for what each one cost you! The bus!',
    'reddesire: Nothing. I had a book.',
    'player: The pebble!',
    'reddesire: Nothing. It was quite a pretty one.',
    'player: The fever!',
    'reddesire: Two hundred yen, for the lemons.',
    'You write that down. It’s the only thing in the column.',
    'player: Then how do They know that you love Them?!',
    'She thinks about it. She takes a sip of her juice, and she holds it in her mouth like people do on television.',
    'reddesire: I expect that They’ve noticed.',
    { choice: [
      { text: '“Has it never hurt?”', do: { bond: { reddesire: 6 }, stats: { willpower: 2 } }, then: ['reddesire: Praying? No. It’s nice.', 'She looks at you, and at the chart, and at your knees.', 'reddesire: Does it hurt you?', 'player: Of course it does!', 'reddesire: Oh, Khan. Have you told Them?'] },
      { text: 'Fold up the chart.', do: { bond: { reddesire: 5 }, m: { stress: -4 } }, then: ['You fold it up. She asks if she can have it. She puts it on the wall, over the bed, with a star next to the lemons.'] },
    ] },
  ]),
  day('vigil', 'A VIGIL', { flag: 'churchFound' }, [
    'Red Desire’s asked if she can keep a vigil with you. She’s brought a cushion, and a flask, and slippers.',
    'player: We kneel until dawn! We do not sit! We do not sleep! We do not speak!',
    'reddesire: Lovely!',
    'You get to the end of the first verse, and there’s a noise like a very small saw. She’s asleep. She’s still upright. She’s got her hands together and everything.',
    'You do the night by yourself. Your knees go at about two, and the cold gets in at three, and she’s next to you the entire time, dribbling a bit.',
    'At dawn she opens her eyes.',
    'reddesire: Oh, that was wonderful. I dreamed about an enormous grape. How was yours?',
    { choice: [
      { text: '“It was the same.”', do: { bond: { reddesire: 6 }, m: { heresy: -4 } }, then: ['She takes your arm to help you up, because your legs won’t do it. She thinks that you’re being polite.'] },
      { text: '“You slept through ALL of it!”', do: { bond: { reddesire: 4 }, m: { heresy: -4, stress: -2 } }, then: ['reddesire: Yes! I must’ve been so comfortable with Them.', 'You’ve never been comfortable with Them in your life. You carry her cushion for her.'] },
    ] },
    { do: { m: { energy: -8 } } },
  ]),
  day('preach', 'HER SERMON', JAPAN, [
    'You’re preaching outside the station, and you’ve lost your voice, so Red Desire’s offered to do ten minutes.',
    'She gets up on your crate. She’s brushed her hair for it.',
    'reddesire: Good afternoon! I had soup today. It was leek. I was so grateful for it that I wanted to tell somebody, so I’m telling you.',
    'You’ve got your hands over your face. She hasn’t said one word about fire.',
    'reddesire: That is really all. If you’ve had something nice today, you could say thank you for it. You don’t have to do it out loud.',
    'When you take your hands away, there are fourteen people. One of them’s a man with a briefcase, and he’s got his eyes shut.',
    { choice: [
      { text: 'Croak at them to repent.', do: { bond: { reddesire: 2 }, stats: { charisma: 2 } }, then: ['You croak it. They open their eyes, and they look around, and they remember that they’ve got a train.', 'reddesire: Never mind, dearest. He’d finished.'] },
      { text: 'Say thank you for something.', do: { bond: { reddesire: 7 }, m: { stress: -6, heresy: -2 } }, then: ['You think about it. It’s much harder than hell. You say thank you for the egg that you had at six, and you find that you’ve got more, and by the end of it you’re only up to Tuesday.'] },
    ] },
  ]),
  day('sister', 'HER SISTER', null, [
    'A woman at the bathhouse asks Red Desire if the two of you are sisters.',
    'reddesire: Yes!',
    'player: We are not! I am from the steppe! She’s from a town with a beer museum!',
    'reddesire: We’re sisters in the goddesses.',
    'The woman says that’s nice, and she moves down a bit.',
    'Red Desire’s got a towel on her head like a crown. She tells you that she always wanted a sister. She used to set a place for one at the table, and her uncle would put a potato on the plate, to be polite.',
    { choice: [
      { text: '“What was her name?”', do: { bond: { reddesire: 6 } }, then: ['reddesire: I never gave her one. I thought that she’d want to tell me herself.', 'She passes you the soap.', 'reddesire: It took you ages.'] },
      { text: '“Did you eat the potato?”', do: { bond: { reddesire: 5 }, m: { stress: -4 } }, then: ['reddesire: Every time. She didn’t mind.'] },
    ] },
    { do: { m: { stress: -4 } } },
  ]),
  day('running', 'A LIGHT JOG', null, [
    'You’d forgotten that Red Desire can run. She turns up at the river in a white headband, and she does her stretches, and she thanks each leg.',
    'She’s quick! She’s really quick, and she’s got the nicest stride that you’ve seen all year. She’s looking at the ducks.',
    'You can feel it starting up in you. It’s right behind your teeth. You know just what you’d say to her.',
    { choice: [
      { text: 'Bite your tongue.', do: { bond: { reddesire: 6 }, m: { heresy: 3, stress: 3 }, stats: { willpower: 4, stamina: 4 } }, then: ['You bite it until you can taste it. You run along next to her for eight kilometers, and she tells you about the ducks.', 'reddesire: You’re so quiet! Is it a stitch?', 'player: Yes.'] },
      { text: '“You could win a G1, and you’re looking at DUCKS!”', do: { bond: { reddesire: 1 }, stats: { charisma: 2, stamina: 4 } }, then: ['reddesire: I know! Aren’t they good?', 'player: You’re wasting it! They gave you those legs!', 'reddesire: Yes, and I’m using them. Look. That one’s got his friend with him.', 'It goes straight through her and out of the other side. You’ve never had that happen before.'] },
    ] },
  ]),
  day('eejee', 'A CHAIR FOR EEJEE', null, [
    'There’s an extra chair at Red Desire’s table. It’s got a cushion on it, and a biscuit in front of it.',
    'reddesire: It’s for Eejee. I wasn’t sure if they sit.',
    'eejee: ..!',
    'The light goes twice around the lamp, and then it comes down on the chair, and it stays there.',
    'player: They’re sitting! They’re SITTING on it!',
    'reddesire: Oh, good. Is it soft enough?',
    'You ask. It’s soft enough.',
    'She talks to the chair all through dinner. She asks it about the journey. She tells it that you’re getting thin, and Eejee agrees with her, and now there are two of them.',
    { do: { bond: { reddesire: 7, eejee: 4 }, m: { stress: -8, heresy: -3 } } },
    'You eat the biscuit on your way out. Eejee doesn’t mind.',
  ]),
  day('confess', 'CONFESSION', { flag: 'churchFound' }, [
    'Red Desire’s confessing to the priestess. It’s a very thin curtain, and you’re not listening. You’re only standing here.',
    'reddesire: I had the last biscuit, and I said that I thought it was the cat.',
    'priestess: Is that all, dear?',
    'reddesire: And I was proud of my hat.',
    'priestess: It’s a nice hat.',
    'It goes on like that. It’s over in five minutes, and she comes out glowing.',
    'reddesire: Your turn!',
    { choice: [
      { text: 'Go in.', do: { bond: { reddesire: 3, priestess: 4 }, m: { heresy: -6, stress: 4 } }, then: ['You sit down behind the curtain. The priestess waits. You open your mouth, and there’s such a long line of them that you don’t know which one goes first.', 'You say that you were proud of your hat.', 'priestess: Mm. Take your time, Khan. I’ve got the evening.'] },
      { text: '“I have nothing to confess!”', do: { bond: { reddesire: 4 }, m: { heresy: 2 } }, then: ['reddesire: Really? Not even a biscuit?', 'She’s so impressed that she tells the entire sewing table about it.'] },
    ] },
  ]),
  day('aunt', 'THE RADIO', JAPAN, [
    'Red Desire’s aunt has been listening to the races in the shop, and she’s turned it up for you.',
    'yuki: And who do you fancy for the last one, Itsuki-san?',
    'Red Desire’s put fifty yen on it. She’s never bet before. She’s holding the ticket with both hands.',
    'reddesire: I’ve picked number seven, because she looked as if she needed it.',
    'Number seven comes last. She’s so far behind that they’ve started to talk about the weather.',
    'reddesire: Come on, dear! You’re nearly there!',
    'She’s on her feet, and she’s clapping. She claps until number seven’s over the line. A customer’s started clapping, too, with a bag of rice under his arm.',
    'player: You LOST!',
    'reddesire: I know, but she got there! Did you hear? She got there!',
    'She keeps the ticket. It goes on the wall, next to the lemons.',
    { do: { bond: { reddesire: 5 }, m: { stress: -6 } } },
  ]),
  day('pain', 'A PRAYER FOR YOU', { meter: 'stress', gte: 50 }, [
    'You’ve got a headache that goes right down into your teeth, and you’ve come here because it’s closer than home.',
    'Red Desire doesn’t ask you anything. She puts you on the bed with your boots on, and a wet cloth on your eyes.',
    'reddesire: Shall I pray for you?',
    'player: Do it properly.',
    'reddesire: Dear goddesses. This is Khan’s head. Could you please have a look at it? Thank you.',
    'You wait for the rest.',
    'player: Is that IT?',
    'reddesire: They know which one it is.',
    'You mean to tell her what’s wrong with that. When you wake up it’s dark, and it’s gone, and she’s taken off your boots. She’s darning one of your socks by the light of the candle, and she’s got it in the wrong color.',
    { do: { bond: { reddesire: 6 }, m: { stress: -14, energy: 8, heresy: -2 } } },
  ]),
  day('love', 'WHAT IS IT LIKE', LOVE, [
    'reddesire: What’s it like?',
    'player: What is what like?!',
    'reddesire: Being in love. I’ve only ever read about it.',
    'She’s got her chin in her hands. She’s had two glasses of grape juice, and she’s decided that she’s tipsy.',
    { choice: [
      { text: '“It is AGONY!”', do: { bond: { reddesire: 5 }, m: { stress: -4 } }, then: ['player: I can’t eat! I can’t sleep! I looked at her elbow yesterday, and I had to go outside!', 'reddesire: Oh, how lovely!', 'She writes down “elbow”.'] },
      { text: '“It’s nice.”', do: { bond: { reddesire: 7 }, m: { stress: -6 } }, then: ['It just falls out of you. You listen to it.', 'reddesire: Only nice?', 'player: Yes. She warms my slippers up.', 'reddesire: And what does that cost you?', 'You throw a cushion at her.'] },
    ] },
  ]),
  again('d', null, [{ random: [
    ['You split a pot of tea. She puts milk in hers, and you put salt in yours, and you each pray for the other one.'],
    ['Red Desire’s had a trial. It’s a long one, and it’s about a ladder. You’ve eaten all of the mandarins by the time that she gets to the ladder.'],
    ['You teach her a wrestling hold. She does it very gently, and she asks you if you’re comfortable.'],
    ['Red Desire’s bought you a pair of gloves. They’re the same as hers, and she’s got hers on.'],
    ['You roar a psalm at her window from the street. She opens it up and does the harmony.'],
    ['She’s reading you the good bits of the Second Goddess’s book. They’re all the bits with food in them.'],
    ['You tell her that she’s a soft little pudding, and that she’ll be eaten first. She asks if you’d like some more pudding.'],
    ['Red Desire’s got the hiccups. You try to frighten them out of her, and you frighten the cat, the aunt and a man who’d come in for five kilos of short grain.'],
  ] }, { do: { bond: { reddesire: 2 }, m: { stress: -6 } } }]),
];

const eve = (id, title, when, beats) => ({ id: `khan.red.e.${id}`, pool: 'evening:reddesire', priority: 10, once: true, title, when, beats });
const EVENINGS = [
  eve('juice', 'GRAPE JUICE', null, [
    'Red Desire pours the grape juice like it’s the end of a war. You get the glass with the chip in it, because you’re family.',
    'She swirls it, and she smells it, and she holds it up to the candle.',
    'reddesire: It’s got a bit of grape in it.',
    'player: It’s GRAPE JUICE!',
    'reddesire: Yes! They’ve caught it so well.',
    'You drink it. It’s cold, and it’s far too sweet, and your ears go up by themselves. You have three glasses.',
    { do: { bond: { reddesire: 4 }, m: { stress: -8 } } },
  ]),
  eve('minute', 'ONE MINUTE', null, [
    'You’re both saying your prayers on her rug.',
    'reddesire: Thank you for the soup. Please look after my roommate, and the plumber, and Khan. Please find my aunt’s ring. Good night.',
    'She gets into bed.',
    'You’ve got six verses to go, and the names, and the ones that you’ve wronged. You always do them in order. You’re at it until your voice cracks, and the candle’s down to nothing, and her aunt’s banged on the ceiling twice.',
    'reddesire: (asleep) You’re welcome.',
    { choice: [
      { text: 'Finish it.', do: { m: { heresy: -4, energy: -4 }, bond: { reddesire: 2 } }, then: ['You finish it. It’s twenty past one. You step over the cat, and you go home in the cold.'] },
      { text: 'Say good night to Them, and stop there.', do: { m: { heresy: 2, energy: 6, stress: -6 }, bond: { reddesire: 4 } }, then: ['player: Good night.', 'It feels like leaving the stove on. You get as far as the stairs, and you come back up and say thank you for the soup.'] },
    ] },
  ]),
  eve('uncle', 'LETTERS HOME', null, [
    'She’s writing to her uncle, and she wants you to put something on the bottom.',
    'player: What do I say to him?!',
    'reddesire: Whatever you like! He loves you. He’s got your letter about the wolves up in the bathroom.',
    'You write “REPENT”. It looks a bit bare, so you put “How are the bees?” underneath.',
    'He writes back within the week. The bees are well. He’s repented, he says, and he feels a lot better, and is there anything else?',
    { do: { bond: { reddesire: 5 }, m: { stress: -6 } } },
  ]),
  eve('snore', 'THE ARMCHAIR', { meter: 'heresy', gte: 45 }, [
    'It’s late, and you’re walking up and down her room, and you’re telling her what They want from you. You’ve been telling her for an hour.',
    'She’s listening. She’s stopped sewing.',
    'reddesire: Khan. When did you last have a day off?',
    'player: From what?!',
    'reddesire: From Them.',
    'You laugh at her. She isn’t joking. She gets one on Mondays.',
    { choice: [
      { text: '“You can’t have a day off from the GODDESSES!”', do: { m: { stress: 3 }, bond: { reddesire: 1 } }, then: ['reddesire: I asked. They said that They’d like one, too.', 'She moves the armchair closer to the heater, and she puts a blanket on it, and she goes back to her sewing. She doesn’t say that it’s for you.'] },
      { text: 'Sit down in the armchair.', do: { m: { stress: -12, heresy: -4, energy: 10 }, bond: { reddesire: 5 } }, then: ['You sit down, only until she’s done with that sleeve. Eejee’s light comes down off the ceiling, bit by bit, and it lies down on your feet like a dog.', 'You wake up at nine. You’ve missed five o’clock. Nothing’s on fire.'] },
    ] },
  ]),
  { id: 'khan.red.e.d', pool: 'evening:reddesire', priority: 5, cooldown: 4, title: 'RED DESIRE', beats: [{ random: [
    ['You sing for her aunt’s radio, and it’s no match for you.'],
    ['She reads out this month’s letter to you, before she posts it. You act surprised.'],
    ['You do each other’s nails. Yours are for the feast of the First Goddess, so they’re red. Hers are for a dentist’s appointment.'],
    ['You teach her to play cards, and she’s terrible at it. She keeps on praying for your hand.'],
    ['The cat’s asleep on your drum. You both sit there and wait for it to be done.'],
  ] }, { do: { bond: { reddesire: 2 }, m: { stress: -7 } } }] },
];

const INVITED = [
  { id: 'khan.red.i.dinner', pool: 'invite:reddesire:dinner', priority: 10, once: true, title: 'STEW', beats: [
    'She’s made a stew, from the first page of a cookbook called Your First Stew. She’s got a bandage on her thumb.',
    'reddesire: Please tell me honestly.',
    'It’s gray, and there’s a bay leaf in it the size of your hand. It tastes of water that’s been near a cow.',
    { choice: [
      { text: 'Tell her honestly.', do: { bond: { reddesire: 5 }, stats: { charisma: 1 } }, then: ['player: It’s an abomination! It’s an insult to the cow!', 'reddesire: Oh, thank goodness. I thought that it was me.', 'You show her how Emee does it. It takes salt, and an onion, and shouting.'] },
      { text: 'Have three bowls.', do: { bond: { reddesire: 5 }, m: { energy: 6 } }, then: ['You have three. She watches each spoonful go in.', 'reddesire: Is it very bad?', 'player: It’s a trial!', 'You’ve never seen anybody so happy.'] },
    ] },
    { do: { m: { stress: -6 } } },
  ] },
  { id: 'khan.red.i.dinner2', pool: 'invite:reddesire:dinner', priority: 5, title: 'RED DESIRE', beats: [{ random: [
    ['She’s on page nine of the cookbook now. It’s dumplings, and they’re holding together.'],
    ['Her aunt’s cooked, so it’s delicious. Red Desire says grace, and it’s one word long.'],
    ['It’s stew. She’s forgotten the meat. You have it with bread, and you don’t find out until the washing-up.'],
  ] }, { do: { bond: { reddesire: 2 }, m: { stress: -6, energy: 3 } } }] },
  { id: 'khan.red.i.trial', pool: 'invite:reddesire:trial', priority: 10, once: true, title: 'A GRAVE TRIAL', beats: [
    'Red Desire’s message said COME AT ONCE, IT IS A GRAVE TRIAL, and you ran, and you’ve lost a boot on the way.',
    'She’s standing on a chair.',
    'reddesire: It’s behind the rice.',
    'It’s a spider. It’s about as big as a coin.',
    'player: I thought that you were DYING!',
    'reddesire: I’ve forgiven it. But I would like it to be somewhere else.',
    { choice: [
      { text: 'Carry it out in your hands.', do: { bond: { reddesire: 6 } }, then: ['You carry it down to the street. It’s got a lot of legs, and it uses all of them. When you come back up she’s made it a card with its name on.'] },
      { text: 'Hit it with the other boot.', do: { bond: { reddesire: 1 }, m: { heresy: 1 } }, then: ['You hit it. She’s got her hand over her mouth.', 'She buries it in the fern. There’s a service, and you have to do the drum.'] },
    ] },
    { do: { m: { stress: -5 } } },
  ] },
  { id: 'khan.red.i.trial2', pool: 'invite:reddesire:trial', priority: 5, title: 'RED DESIRE', beats: [{ random: [
    ['This time it’s a jar. You get the lid off for her. It takes you both, and a door.'],
    ['This time it’s a sad movie. She needed somebody to sit on the other side of her.'],
    ['It’s a wasp, and it’s in her hat. You tell it about hell until it leaves.'],
  ] }, { do: { bond: { reddesire: 2 }, m: { stress: -6 } } }] },
  { id: 'khan.red.i.walk', pool: 'invite:reddesire:walk', priority: 10, once: true, title: 'THE NICE THINGS', beats: [
    'Red Desire goes for a walk on Sunday evenings to look at the nice things. She’s got a route.',
    'There’s a gate that she likes. There’s a cat, and it’s in. There’s a window where an old man’s always got the same record on.',
    'player: What’s next?!',
    'reddesire: That’s the lamppost.',
    'You look at the lamppost. It’s a lamppost.',
    'reddesire: It comes on when we get to it. Wait.',
    'You wait. It comes on.',
    'You’d have walked right past it. You tell her so, and she says that’s why she asked you to come.',
    { do: { bond: { reddesire: 5 }, m: { stress: -10, heresy: -2 } } },
  ] },
  { id: 'khan.red.i.walk2', pool: 'invite:reddesire:walk', priority: 5, title: 'RED DESIRE', beats: [{ random: [
    ['The cat’s on a different wall tonight. She’s so excited about it that she writes it down.'],
    ['It rains. She’s got an umbrella, and it’s a very small one, and you both get one dry shoulder.'],
    ['You add a nice thing to the route. It’s a butcher’s window. She looks at it for a long time, and she says that she can see what you mean.'],
  ] }, { do: { bond: { reddesire: 2 }, m: { stress: -7 } } }] },
];

// ═════════════════════════ EMEE ═════════════════════════
// She hasn't got a telephone. There's one in the wool shop in Mörön, and a boy who runs to fetch her.

const call = (id, title, when, beats, extra = {}) => ({ id: `khan.emee.${id}`, pool: 'call:home', priority: 10, once: true, title, sub: 'Mörön, long distance', when: when ? { all: [JAPAN, when] } : JAPAN, beats, ...extra });

const CALLS = [
  call('shop', 'THE WOOL SHOP', null, [
    'Emee hasn’t got a telephone. There’s one in the wool shop in Mörön, on the counter, next to the scales. You ring it, and you shout your name, and a boy runs out to fetch her. You pay for the running, too.',
    'You wait nineteen minutes. You can hear somebody weighing wool.',
    'Then somebody picks up, and there’s only breathing.',
    'player: EMEE!',
    'It takes a second for you to get to Mongolia, and it takes another one for her to get back.',
    'emee: I hear you.',
    'player: How are you?! How are the goats?! Is it cold?!',
    'emee: Yes.',
    { choice: [
      { text: 'Tell her everything.', do: { bond: { emee: 3 }, m: { stress: -4 } }, then: ['You tell her everything. You tell her about Tokyo, and the trains, and the toilet that talks. She doesn’t say anything for so long that you think it’s cut out.', 'emee: It talks?', 'player: Yes!', 'emee: What does it say?'] },
      { text: 'Ask her what she had for dinner.', do: { bond: { emee: 4 }, m: { stress: -4 } }, then: ['emee: Soup.', 'player: What kind?', 'emee: Goat.', 'You can smell it. You’re standing in the hall with your forehead on the wall, and you can smell it.'] },
    ] },
    'emee: Eat. Pray.',
    'She hangs up by putting the telephone down on the scales. You hear it, and you hear somebody say that it’s four hundred grams.',
  ], { priority: 20 }),
  call('eat', 'WHAT DID YOU EAT', null, [
    'emee: What did you eat?',
    'player: Six buuz, and a boiled egg, and rice!',
    'There’s the wait.',
    'emee: And before that?',
    'player: Bread!',
    'emee: And yesterday?',
    { choice: [
      { text: 'Tell her the truth. You fasted.', do: { bond: { emee: 2 }, m: { heresy: 1 } }, then: ['You tell her. The line crackles. You can’t tell what’s the line and what’s her.', 'emee: They have plenty of people who don’t eat. You eat.'] },
      { text: 'Make something up.', do: { m: { stress: 2 } }, then: ['player: Mutton!', 'emee: They have mutton there?', 'player: Yes!', 'emee: How much is it?', 'You don’t know. You say eleven yen, and she’s so impressed that she tells the shop.'] },
    ] },
    'emee: The brown goat has a cough. She’s eating.',
    { do: { bond: { emee: 2 } } },
  ]),
  call('goats', 'THE BROWN ONE', null, [
    'She tells you about the goats. She does them in order, by how much trouble they’ve been.',
    'emee: The white one got into the tea. The one with the ear is fat. The brown one had two.',
    'player: What did you call them?!',
    'emee: Goats.',
    'player: You should call one of them Khan!',
    'She thinks about it. That’s forty yen, just the thinking.',
    'emee: One of them shouts.',
    'player: That one!',
    'emee: All right.',
    'Behind her the boy’s asking if he can have the telephone card when it’s empty. It’s got a picture of a tiger on it.',
    { do: { bond: { emee: 3 }, m: { stress: -4 } } },
  ]),
  call('line', 'THE LINE', null, [
    'It’s a horrible line tonight. You get about every third word.',
    'emee: ...in the well, so I... with a stick... it was fine.',
    'player: WHAT was in the well?!',
    'emee: ...no, that was Tuesday.',
    'You’ve only got a minute left on the card, so you say the thing that you rang up to say.',
    'player: I love you, Emee!',
    'emee: What?',
    'player: I LOVE YOU!',
    'emee: ...can’t...',
    'player: I! LOVE! YOU!',
    'A window bangs open over your head. The line’s gone perfectly clear.',
    'emee: I heard you the first time.',
    { do: { bond: { emee: 5 }, m: { stress: -6 } } },
  ]),
  call('friend', 'DOES SHE EAT', { all: [{ met: 'luft' }, { phase: 'program' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }, before(2003, 6)] }, [
    'emee: Is there somebody in your room?',
    'player: Yes! She’s German! She’s always in a bad mood, and she’s so fast, and she can’t stand any noise!',
    'emee: And they put her with you.',
    'player: Yes!',
    'There’s a noise on the line. You think that she might be laughing. You’ve only heard it twice.',
    'emee: Does she eat?',
    'player: Not enough!',
    'emee: Then give her some.',
    'You’d been thinking about her stride, and her nerves, and what to say to her at breakfast. You hadn’t thought of that.',
    { do: { bond: { emee: 2 }, m: { stress: -4 } } },
  ]),
  call('won', 'THE WOOL SHOP HEARS', { lastRace: { won: true, recent: 2 } }, [
    'player: Emee! I WON!',
    'emee: Did you fall?',
    'player: No! I won! I came in first!',
    'emee: Good.',
    'You can hear her turn around and tell the shop. There’s a big noise. Somebody’s banging on the scales. A man you don’t know takes the telephone from her, and he sings you half of a song about a girl with fast legs.',
    'emee: They want to know what you get.',
    'player: A cup!',
    'emee: With something in it?',
    { choice: [
      { text: 'Send her the cup.', do: { bond: { emee: 5 }, m: { money: -3000, stress: -4 } }, then: ['It costs three thousand yen to post. She keeps the salt in it.'] },
      { text: 'Tell her how it felt.', do: { bond: { emee: 3 }, m: { stress: -6 } }, then: ['You tell her how you were last, and how they came back to you, one after the other, like fence posts. She’s listening. You can hear that she’s sat down.', 'emee: You did that when you were seven. You let the others go, and then you ran. I thought that you were slow.'] },
    ] },
  ], { priority: 14 }),
  call('lost', 'THE ONES IN FRONT', { lastRace: { placeGte: 4, recent: 2 } }, [
    'player: I lost.',
    'emee: How many were there?',
    'player: Sixteen.',
    'emee: How many in front?',
    'You tell her. She does the sum.',
    'emee: Then there were some behind you.',
    'player: That isn’t the POINT, Emee!',
    'emee: Somebody has to walk at the back, too. The wolves come from there.',
    'You’ve got nothing to say to that. You slide down the wall, and you sit on the floor with the cord wrapped around your thumb.',
    { do: { bond: { emee: 3 }, m: { stress: -6 } } },
  ], { priority: 12 }),
  call('song', 'THE SONG FOR THE KIDS', null, [
    'There’s one that won’t drink. She’s brought it to the shop with her, inside her coat, and you can hear it complaining.',
    'emee: Wait.',
    'She sings to it. It isn’t really a song. It’s about four notes, and they go around, and there are no words in it except for one that means come on, then.',
    'She did it for you, too, when you had the measles. You’d drink a bit whenever it got to the top.',
    'You’ve got your eyes shut. There’s somebody behind you waiting for the telephone, and you hold up your hand at her.',
    'The card runs out in the middle of a note.',
    { do: { bond: { emee: 4 }, m: { stress: -10 } } },
  ]),
  call('winter', 'A BAD WINTER', { all: [WINTER, before(2004, 0)] }, [
    'It’s a bad winter there again. The snow melts and freezes again, and the goats can’t get through it to the grass.',
    'emee: Eleven this week.',
    'player: Eleven what?',
    'She waits for you to work it out.',
    'emee: I skinned them. There’s soup.',
    { choice: [
      { text: 'Send her money for hay.', req: { money: { gte: 15000 } }, do: { bond: { emee: 5 }, m: { money: -15000, stress: -4, heresy: -2 } }, then: ['player: I shall send you some money! Tomorrow!', 'emee: You need it.', 'player: I have plenty!', 'You’ve got rice for a week. The hay gets there on the back of a van with a rope around it. She rings to tell you that it’s green.'] },
      { text: 'Pray for the goats.', do: { bond: { emee: 2 }, m: { heresy: -3 } }, then: ['You pray for them down the telephone, all of them, with the drum. She holds it out to the shop so that people can hear it.', 'emee: Good. It’s snowing.', 'It was snowing before.'] },
    ] },
  ]),
  call('quiet', 'FOUR MINUTES', { meter: 'stress', gte: 60 }, [
    'You ring her up, and she says that she’s there, and you can’t talk.',
    'You’ve got your mouth open. You’re pressing the telephone so hard against your ear that it hurts.',
    'emee: Is it bad?',
    'You nod. She can’t see that.',
    'She doesn’t hang up. You can hear the scales, and the door, and a dog outside. Somebody asks her if she’s done, and she tells them no.',
    'It’s four minutes. It’s two thousand yen, and it’s nobody saying anything.',
    'emee: Now eat something.',
    'player: Okay.',
    { do: { bond: { emee: 5 }, m: { stress: -14 } } },
  ], { priority: 16 }),
  call('cruel', 'THE LETTER FROM YOUR COUSIN', { all: [{ flag: 'cruelties', gte: 3 }, { not: { flag: 'oath', in: ['flora', 'flight'] } }] }, [
    'emee: Your cousin wrote to me.',
    'player: Flora? What does she want?!',
    'emee: The boy read it to me. She says that you shout at a girl. She says that you do it every day.',
    'player: It’s for the goddesses! It’s going to make her the greatest runner in the world!',
    'You wait for it to get there, and you wait for it to come back.',
    'emee: Does she have a grandmother?',
    'The line clicks. You look at the wall. There’s a phone number for a pizza place on it, and somebody’s drawn a heart.',
    { choice: [
      { text: '“I don’t know.”', do: { bond: { emee: 1 }, m: { stress: 8 } }, then: ['emee: Hm.', 'She tells you about the well. You don’t hear any of it.'] },
      { text: '“They asked me to, Emee.”', do: { m: { stress: 6, heresy: -2 } }, then: ['emee: Then you’ll know when it’s enough.', 'player: Yes.', 'emee: Good. The white one’s limping.'] },
      { text: 'Hang up.', do: { bond: { emee: -4 }, m: { stress: 10 } }, then: ['You hang up. You’ve never done that to her before. You stand there with your hand on it for a while, and it doesn’t ring.'] },
    ] },
  ], { priority: 15 }),
  call('naadam', 'NAADAM', { month: [6, 7, 8] }, [
    'It’s been Naadam, and she’s seen the children’s race, and she tells you who won. You know the girl’s mother. You know the girl’s grandmother, and she still owes Emee a pot.',
    'player: Was she good?!',
    'emee: She smiled the entire way.',
    'player: And she WON?!',
    'emee: By a lot.',
    'You make her tell it to you again. It doesn’t make any sense the second time, either.',
    'emee: They gave her the scarf. She put it on the dog.',
    { do: { bond: { emee: 3 }, m: { stress: -3, heresy: 1 } } },
  ]),
  call('whitemoon', 'WHITE MOON', { month: [2] }, [
    'It’s Tsagaan Sar, and there’s a line at the wool shop, so you only get five minutes.',
    'emee: I made eight hundred.',
    'player: Eight hundred buuz?! Who’s going to eat them?!',
    'emee: Whoever comes.',
    'player: Are you having a peaceful winter, Emee?',
    'You’ve stuck out both of your arms, with the telephone held in your neck. You’re supposed to take her by the elbows. You’re standing there in the hall like somebody waiting to be handed a baby.',
    'emee: Yes. Are you?',
    'player: Yes.',
    'emee: Put your arms down.',
    'You don’t know how she does that.',
    { do: { bond: { emee: 5 }, m: { stress: -8, heresy: -2 } } },
  ], { priority: 14 }),
  call('zange', 'ZANGE SAYS HELLO', { flag: 'zWithKhan' }, [
    'Zange’s never talked to a grandmother. You hold the telephone out to her, and she takes it in both hands, and she stands to attention.',
    'zange: Eat.',
    'It’s the only word that she’s got. It’s a good accent. You wait for it to get there.',
    'emee: Who’s that?',
    'player: That’s Zange! I found her! They were going to throw her away!',
    'emee: Eat, she says.',
    'zange: Eat!',
    'emee: Good. That one can come.',
    'Zange gives you the telephone back. She asks you if she did it right, and you tell her that she’s been invited to Mongolia.',
    { do: { bond: { emee: 3, zange: 4 }, m: { stress: -8 } } },
  ], { priority: 13 }),
  call('love', 'IS SHE STRONG', LOVE, [
    'You’ve practiced how to tell her. You’ve got it written on your hand.',
    'player: Emee, there’s a girl. I love her. She said yes.',
    'You count. One, and two.',
    'emee: Is she strong?',
    'player: She’s very strong!',
    'emee: Can she cook?',
    'player: No!',
    'emee: Hm.',
    'There’s a long bit of nothing. You’ve sweated the writing off your hand.',
    'emee: Bring her in the summer. I need the fence done.',
    'You tell her you will, and you scream so loudly when you’ve hung up that somebody comes to see who’s died.',
    { do: { bond: { emee: 6 }, m: { stress: -12 } } },
  ], { priority: 17 }),
  call('hang', 'WHO HANGS UP', null, [
    'emee: This is expensive. Hang up.',
    'player: You hang up!',
    'emee: You.',
    'player: You first!',
    'emee: I don’t know how. I give it to the boy.',
    'So neither of you does it. She tells you that the wind’s from the north. You tell her that it’s Wednesday. She knows.',
    'In the end the boy does it. He says goodbye in Japanese, and he’s been practicing.',
    { do: { bond: { emee: 3 }, m: { stress: -6 } } },
  ]),
  call('eyes', 'THE NUMBERS', { all: [after(2004, 6), JAPAN] }, [
    'It takes her longer to get to the telephone these days. It was nineteen minutes, and now it’s nearly thirty.',
    'emee: The boy does the numbers for me now. They’re too small.',
    'player: What are?',
    'emee: The numbers.',
    'player: Emee, they’re as big as your thumb! You have to see a doctor!',
    'emee: I saw him. He’s fat.',
    'player: What did he SAY?!',
    'emee: That I’m old.',
    { choice: [
      { text: '“You are not old!”', do: { bond: { emee: 3 }, m: { stress: 3 } }, then: ['emee: I am. It’s all right. I can still see the goats. They’re the ones that move.'] },
      { text: 'Send her money for glasses.', req: { money: { gte: 20000 } }, do: { bond: { emee: 5 }, m: { money: -20000 } }, then: ['She gets them in the summer. She keeps them in the tin with the good buttons, so that they won’t wear out.', 'emee: I put them on Sunday, and I looked at the hill. It’s still there.'] },
    ] },
  ]),
  call('sore', 'YOUR VOICE', { all: [after(2003, 12), { meter: 'heresy', gte: 50 }] }, [
    'emee: You sound tired.',
    'player: I am on FIRE with the love of the goddesses!',
    'emee: You sound tired.',
    'You’ve been up since two. You tell her how They come at night, and how there’s so much to do now, and how it’s all going to be put right. You’re talking very fast. You can hear yourself twice, because of the line.',
    'emee: When you were small I tied a string to you, so you wouldn’t walk off in the snow. I tied it to my foot.',
    'player: I remember.',
    'emee: It’s a long way, for a string.',
    'You tell her that you’re fine. She tells you to eat.',
    { do: { bond: { emee: 4 }, m: { stress: -5, heresy: -3 } } },
  ], { priority: 12 }),
  call('last', 'BRING A COAT', { all: [after(2005, 19)] }, [
    'player: What are you doing in January, Emee?',
    'emee: The same.',
    'You’ve been winding the cord around your finger, and the end’s gone blue.',
    'player: If I came home. Would there be room?',
    'It goes all the way there, and it comes all the way back.',
    'emee: It’s round. There’s always room. Bring a coat.',
    { choice: [
      { text: '“I will.”', do: { bond: { emee: 4 }, m: { stress: 5 } }, then: ['emee: The good one.', 'player: Yes.'] },
      { text: '“I might not be able to.”', do: { bond: { emee: 3 }, m: { stress: 8 } }, then: ['emee: Then in the spring.', 'player: Emee.', 'emee: Or the summer. I’ll be here.'] },
    ] },
    'You listen until she’s found the scales.',
  ], { priority: 18 }),
  // The one that's always there.
  { id: 'khan.emee.d', pool: 'call:home', priority: 1, title: 'MÖRÖN, LONG DISTANCE', when: JAPAN, beats: [{ random: [
    ['The boy says that she’s out with the goats, and she’ll be a while. You wait. You talk to the boy about wrestling until the card’s empty.'],
    ['emee: It’s windy.', 'player: Here, too!', 'emee: The same one, then. Hold on to your hat.'],
    ['You tell her about your week. She says “hm” eleven times, and they’re all different.'],
    ['emee: I dreamed about you. You were a goat.', 'player: Was I a good one?!', 'emee: Loud.'],
    ['She’s got nothing to tell you, and you’ve got nothing to tell her. It takes eight minutes.'],
    ['She holds the telephone up to the brown goat. You say hello to it. It says something back.'],
  ] }, { do: { bond: { emee: 2 }, m: { stress: -4 } } }] },

  // On the steppe she's on the other side of the stove, so you ring Tokyo.
  { id: 'khan.emee.st.red', pool: 'call:home', priority: 20, once: true, title: 'THE WOOL SHOP', sub: 'To Tokyo, long distance', when: STEPPE, beats: [
    'Now you’re the one who’s standing at the counter. The boy’s taller than you are, and he’s got a moustache coming in.',
    'You ring the rice shop. You wait for it to get there.',
    'reddesire: Hello! This is the rice shop, and I am a saint!',
    'player: It’s me!',
    'You hear her put her hand over it and tell the shop. Then it’s all of them at the same time, her aunt, and three of the old women, and a customer.',
    'reddesire: Are you warm? Are you eating? We’ve kept your chair, Khan. The cat’s on it.',
    { choice: [
      { text: 'Tell her about the sky.', do: { bond: { reddesire: 5 }, m: { stress: -8 } }, then: ['You tell her how big it is. She asks you what color. You go outside to check, as far as the cord’ll let you.'] },
      { text: 'Ask her to say something nice.', do: { bond: { reddesire: 5 }, m: { stress: -10 } }, then: ['reddesire: I had a peach today. I saved you the stone. Is that nice enough?', 'player: Yes.'] },
    ] },
    'You put it down on the scales when you’re finished. It’s four hundred grams.',
  ] },
  { id: 'khan.emee.st.priestess', pool: 'call:home', priority: 18, once: true, title: 'THE WOOL SHOP', sub: 'To Tokyo, long distance', when: { all: [STEPPE, { met: 'priestess' }] }, beats: [
    'You ring the church. She lets it ring for a long time, because she thinks that it’s the gas company.',
    'priestess: Khan! The roof’s holding. We had fourteen on Sunday.',
    'player: FOURTEEN!',
    'priestess: One of them was a plumber. He came about the pipe, and he stayed for the soup.',
    'She tells you that it’s very peaceful without you. You wait.',
    'priestess: It’s awful. Nobody sings.',
    'So you sing. You do the evening one, all of it, from behind a counter in Mörön, with a man holding a bag of wool and waiting to pay. You can hear them joining in at the other end, a second late.',
    { do: { bond: { priestess: 6 }, m: { stress: -10, heresy: -4 } } },
  ] },
  { id: 'khan.emee.st.d', pool: 'call:home', priority: 2, title: 'THE WOOL SHOP', sub: 'To Tokyo, long distance', when: STEPPE, beats: [{ random: [
    ['You ring the rice shop, and you get the aunt. She turns the radio down for you. You both listen to the last race at Nakayama.'],
    ['Red Desire’s out. The aunt says that she’s gone to look at the nice things. You ask which way she went, and the aunt says the same way as always.'],
    ['You ring the dormitory. It rings and rings, down there in that hall. You know which bit of the wall it’s on.'],
  ] }, { do: { m: { stress: -6 } } }] },
];

// What comes back a few weeks after you've sent her money.
const home = (id, title, when, beats, extra = {}) => ({ id: `khan.emee.l.${id}`, pool: 'home:letter', priority: 10, once: true, title, sub: 'A letter from Mörön', when: when || JAPAN, beats, ...extra });
const HOME = [
  home('boy', 'DICTATED', null, [
    'Emee’s written back. She doesn’t like holding a pen, so the boy from the wool shop does it for her, and he’s put in some things of his own.',
    'emee: “She says that it came. She says thank you. She says that the roof is good.”',
    'emee: “The roof is not good. I have seen it. She has put a pot under it.”',
    'emee: “She is asking me why I am still writing. She says eat. She says pray.”',
    'At the bottom there’s a thumbprint in ink. Next to that there’s a drawing of a goat, and it’s got your ears.',
    { do: { bond: { emee: 4 }, m: { stress: -8 } } },
  ], { priority: 14 }),
  home('change', 'THE CHANGE', null, [
    'There’s an envelope from Mörön, and it’s fat, and it’s got your own money in it.',
    'emee: “This is too much. I kept what the stove cost.”',
    'She’s put in the receipt for the stovepipe. She’s put in a sock, too. It’s only the one.',
    { choice: [
      { text: 'Send it back to her again.', do: { m: { money: -5000, stress: -3 }, bond: { emee: 4 } }, then: ['You send it back. She sends it back. It’s been over the Sea of Japan four times by the spring, and it’s smaller each time, because the post office takes a bit.', 'The last time there’s the other sock.'] },
      { text: 'Keep it.', do: { m: { money: 8000, stress: -3 }, bond: { emee: 2 } }, then: ['You keep it. You put the sock on. It comes up to your knee, and it smells of the ger.'] },
    ] },
  ]),
  home('list', 'WHAT SHE BOUGHT', null, [
    'It’s a list. She’s had the boy write down everything that she got with it, and what it cost.',
    'emee: “Salt. Tea, two bricks. A new rope. Batteries. A comb. Flour. A sweet for the boy.”',
    'The last one’s in a different color.',
    'emee: “A radio, so that I can hear if you win.”',
    'You didn’t know that the races got that far. You look it up. They don’t. She’d get about ten minutes of Vladivostok, on a clear night.',
    { do: { bond: { emee: 5 }, m: { stress: -6 } } },
  ]),
  home('photo', 'A PHOTOGRAPH', null, [
    'She’s sent you a photograph. The boy’s got a camera now.',
    'It’s the ger, and it’s all sixty of the goats, and a bit of thumb. Emee’s standing at the side in her good coat, with her arms straight down, like she’s being arrested.',
    'She’s so small. You hold it up to the window. You’d remembered her as tall.',
    'You put it up on the shelf with the goddesses. They have to move over.',
    { do: { bond: { emee: 5 }, m: { stress: -8, heresy: -1 } } },
  ]),
  home('curds', 'A PARCEL', null, [
    'It’s a parcel, and it’s been opened by three different customs offices. They’ve all put a note in.',
    'It’s dried curds. It’s a bag the size of a pillow. Your room smells like the inside of a goat for a month.',
    'emee: “The money was good. So is this.”',
    { choice: [
      { text: 'Give them out to the neighbors.', do: { bond: { emee: 2 }, stats: { charisma: 1 }, m: { stress: -4 }, add: { trouble: -1 } }, then: ['You go from door to door. People are very polite. One of them’s chipped a tooth, but she comes back the next day, and she asks if there are any more.'] },
      { text: 'Eat them all yourself.', do: { bond: { emee: 3 }, m: { energy: 12, stress: -4 } }, then: ['They last for an hour each. You’ve got one in your cheek for the entire month of training, and Hisame-sama thinks that you’ve got an abscess.'] },
    ] },
  ]),
  home('grass', 'GRASS', null, [
    'There’s no letter this time. The envelope’s got her thumbprint on the back, and when you tip it up, some dry grass falls out onto your blanket.',
    'You smell it. It’s the hill behind the ger. It’s that bit by the rock, where the wind goes around.',
    'You sneeze. Then you sit there, and you pick up each one of them, and you put them all back in.',
    { do: { bond: { emee: 4 }, m: { stress: -10 } } },
  ]),
  home('steppe', 'THE TEA TIN', STEPPE, [
    'You live here now, and she won’t take money from you, so you’ve been putting it in the tea tin when she isn’t looking.',
    'Today there’s a new saddle blanket on your bed, and a sack of rice, and your boots have been mended.',
    'player: Where did you get the money for all of this?!',
    'emee: It was in the tea.',
    'She pours you a bowl. She’s got no expression on at all.',
    'emee: Somebody keeps putting it there. I thought that it was mice.',
    { do: { bond: { emee: 5 }, m: { stress: -8 } } },
  ], { priority: 20, sub: 'The ger' }),
  { id: 'khan.emee.l.d', pool: 'home:letter', priority: 1, title: 'FROM MÖRÖN', when: JAPAN, beats: [{ random: [
    ['emee: “It came. The brown goat ate the envelope. Eat.”'],
    ['emee: “It came. I have put it where you put things.” That’s under the stove. You’ll have to tell her.'],
    ['emee: “It came. The boy has a sweetheart. I gave him a goat.” There’s a drawing of the goat. It’s got a bow on.'],
  ] }, { do: { bond: { emee: 3 }, m: { stress: -5 } } }] },
  { id: 'khan.emee.l.d2', pool: 'home:letter', priority: 1, title: 'THE TEA TIN', sub: 'The ger', when: STEPPE, beats: [
    'The tea tin’s empty again. Your socks have been darned, and there’s a sweet under your pillow.',
    'emee: It was the mice.',
    { do: { bond: { emee: 3 }, m: { stress: -5 } } },
  ] },
];

// ───────────────────────── news of the others ─────────────────────────
// Small items for the `canon` pool: once each, a 20% roll a turn.

const news = (id, title, sub, when, beats) => ({ id: `khan.news.${id}`, pool: 'canon', once: true, priority: 0, card: false, title, sub, when, beats });
const PROG = { phase: 'program' };
const NEWS = [
  news('pastel1', 'PAGE NINE', 'The sports paper', { all: [PROG, between([2002, 3], [2002, 20])] }, [
    'There’s half a page about Lady Pastel. They’re calling her the angriest runner in Japan, and they mean it kindly.',
    '~ “She used to say sorry when she passed people,” says a former classmate. “I don’t know what happened to her. It’s like somebody left a door open.”',
    'You cut it out. You’ve got a folder for her, and it’s getting nice and thick.',
    { do: { m: { stress: -2, heresy: -1 } } },
  ]),
  news('pastel2', 'THE LAST TRAY', 'The canteen', { all: [PROG, between([2003, 14], [2003, 22])] }, [
    'Lady Pastel’s in the line in front of you, and she’s got a suitcase with her. It’s the first time in two years that you’ve been closer than ten meters.',
    'She sees you. She doesn’t pick up her tray.',
    'ladypastel: I’m not hungry.',
    'She puts it back on the pile, and she walks out, and she holds the door for the girl behind her. She doesn’t say sorry when it hits her.',
    { do: { m: { stress: 3 } } },
  ]),
  news('trot1', 'THE NEW YEAR’S CARDS', 'The office', { all: [PROG, between([2003, 0], [2003, 3])] }, [
    'You’re handing in a form, and the clerk’s got a box of New Year’s cards on her desk. They’re all for Trot Star. There must be two hundred.',
    'clerk: They still come here. Her fans don’t know the new address. We send them on.',
    'You find the one that you sent. It’s got glitter on it. You put it in the middle, so that she won’t see it first.',
    { do: { m: { stress: 3, heresy: 1 } } },
  ]),
  news('trot2', 'THE HILL', 'Behind the school', { all: [PROG, between([2003, 9], [2004, 12])] }, [
    'They’ve put up a bench, halfway up the hill behind the school. It’s got a little brass plate on it.',
    '~ FOR ANYONE WHO’S TIRED. From Trot Star’s friends.',
    'Two first-years are sitting on it. They get up when they see you coming.',
    { choice: [
      { text: 'Sit down on it.', do: { m: { stress: 4 } }, then: ['You sit there. It’s a good view. You’d never stopped here, so you hadn’t seen that you can see the river.'] },
      { text: 'Run on up to the top.', do: { m: { heresy: -2 }, stats: { stamina: 3 } }, then: ['You run on up to the top, and you wait there for a while. You don’t know what you’re waiting for. You take the stairs down.'] },
    ] },
  ]),
  news('rose', 'A MILE AT TOKYO', 'The common room', { all: [PROG, ended('rosebud', 'won'), between([2003, 9], [2004, 12])] }, [
    'They’re showing old races on the television, and it’s Rosebud’s Yasuda Kinen.',
    'itsuki: Look at her go, Yuki. You’d think that somebody was chasing her.',
    'The girls on the couch are cheering for her. One of them’s got a ribbon on each shoe, a red one and a white one. It’s a fashion now.',
    'The camera goes along the rail, and there you are, for about half a second, with your mouth open. They boo.',
    { do: { m: { stress: 2, heresy: -2 } } },
  ]),
  news('rosebroke', 'RIBBONS', 'The shop at Fuchū station', { all: [PROG, ended('rosebud', 'broke'), between([2002, 14], [2004, 12])] }, [
    'They’re selling Rosebud’s ribbons at the station shop. It’s the red one and the white one, on a card, with her picture. They’re half price.',
    '~ While they last.',
    { choice: [
      { text: 'Buy one.', do: { m: { money: -150, stress: 4, heresy: -1 } }, then: ['You buy one. You don’t know what you’re going to do with it. It’s in your drawer with the curds.'] },
      { text: 'Buy all of them.', do: { m: { money: -3600, stress: 3 } }, then: ['There are twenty-four. The clerk asks if you’re a fan, and you say yes.'] },
      { text: 'Leave them.', then: ['You buy your mandarins. The next time that you’re in there, there’s a different girl on the card.'] },
    ] },
  ]),
  news('sun', 'A CLIP', 'The common room', { all: [PROG, ended('sunrise', 'won'), between([2003, 2], [2004, 12])] }, [
    'Praetor is on a quiz show. Somebody’s let off a paper cannon behind her for a joke, and everybody else on the panel’s screaming.',
    'She doesn’t jump. She turns around, and she looks at it, and she turns back.',
    'announcer: Ice cold! Nothing gets to her, folks!',
    'She used to say sorry to hurdles. You wait for the next question, and she gets it right.',
    { do: { m: { stress: 3 } } },
  ]),
  news('sunbroke', 'THE FILM ROOM', 'Tracen', { all: [PROG, ended('sunrise', 'broke'), between([2003, 0], [2004, 12])] }, [
    'They’ve taken the metal chairs out of the film room. They’ve got plastic ones now, and they’re screwed to the floor.',
    'You sit down in one. You rub your eyebrow. It’s eleven stitches, and it still goes white when it’s cold.',
    { do: { m: { stress: 3 } } },
  ]),
  news('red', 'THE BEE CALENDAR', 'In the mail', { all: [{ met: 'reddesire' }, { month: [12, 1] }, JAPAN] }, [
    'Red Desire’s uncle has sent you a calendar. He makes them himself. There’s a different bee for each month.',
    'You can’t tell the bees apart. He’s written their names underneath.',
    { do: { m: { stress: -4 }, bond: { reddesire: 1 } } },
  ]),
];

// ───────────────────────── words ─────────────────────────

const castLife = {
  reddesire: {
    invites: [
      { kind: 'dinner', text: 'Red Desire: “Dearest Khan. I have made a stew. Please come, and please bring some salt”' },
      { kind: 'trial', text: 'Red Desire: “COME AT ONCE. IT IS A GRAVE TRIAL”' },
      { kind: 'walk', text: 'Red Desire: “Dearest Khan. I am going to look at the nice things at six. There is room for you”' },
    ],
    goals: [
      { text: 'Finish the cookbook.' },
      { text: 'Get Khan to have a Monday off.' },
      { text: 'Learn the names of everyone on the bus.' },
      { text: 'Find a trial that’s big enough for a saint.' },
      { text: 'Finish the Third Goddess’s cushion.' },
    ],
    lines: {
      see: {
        _: ['Red Desire told {b} that she’d been praying for her, and {b} didn’t know what to say.'],
        flora: ['Red Desire and Flora swapped jam for seeds, and thanked each other for ten minutes.'],
        zange: ['Red Desire and Zange sat at the church and polished the same candlestick.'],
        luft: ['Red Desire brought Lüft some earplugs that she’d knitted. They don’t work.'],
      },
      train: ['Red Desire ran along the river in her white headband and said good morning to the ducks.'],
      rest: ['Red Desire slept for nine hours and gave thanks for it.'],
      out: ['Red Desire went out for thread and came home with a stranger’s life story.'],
    },
  },
};

const chatter = {
  reddesire: [
    'Red Desire’s telling you about her day. A pigeon looked at her.',
    'You argue about hell for an hour. She thinks that it’s probably empty.',
    'Red Desire’s knitting something for you. It’s got three sleeves so far, and she’s keeping an open mind.',
    'She asks after everyone you know, by name, and she remembers what was wrong with them.',
    'You shout at Red Desire about the end times. She passes you the biscuits.',
    'Red Desire’s got jam on her chin. You tell her that it’s a judgment, and she says that it’s apricot.',
    'You pray with her. You’re done in a minute, and you don’t know what to do with your hands.',
    { when: { met: 'luft' }, text: 'Red Desire asks how the heathen is. She’s started to say it like it’s Lüft’s first name.' },
    { when: { flag: 'zWithKhan' }, text: 'She’s teaching Zange how to hold a wine glass. They’ve both got their little fingers out.' },
    { when: { meter: 'stress', gte: 50 }, text: 'She looks at you for a while, and she puts the kettle on, and she moves the cat.' },
    { when: { flag: 'oathOut' }, text: 'She doesn’t ask you about it. She’s holding your sleeve, and she goes on talking about the weather.' },
    { when: { lastRace: { won: true, recent: 2 } }, text: 'Red Desire saw you win. She’s still got no voice, and she’s so proud of that.' },
    { when: { month: [12] }, text: 'Red Desire’s made a paper star for every window on the street. She’s asked first.' },
  ],
  emee: [
    { when: STEPPE, text: 'Emee’s mending a halter. She doesn’t look at her hands while she does it.' },
    { when: STEPPE, text: 'You sit with Emee, and you don’t talk. The wind does it for you.' },
    { when: { all: [STEPPE, SNOW] }, text: 'Emee says that it’ll snow on Thursday. You ask her how she knows, and she points at her knee.' },
    { when: STEPPE, text: 'You comb out the goats with Emee. She gets more off one than you get off six.' },
    { when: STEPPE, text: 'Emee asks you what day it is. She asks you again after lunch.' },
    { when: STEPPE, text: 'You read to Emee from the newspaper the biscuits came in. She likes the prices.' },
  ],
};

const giftLines = {
  reddesire: {
    love: ['reddesire: Oh! Khan! I don’t deserve it! I’m going to keep it!', 'Red Desire cries. She says that it’s the good kind, and she shows you.'],
    like: ['reddesire: How kind of you, dearest! I’ll put it with the lemons.', 'Red Desire thanks you, and then she thanks the goddesses for you, and you have to stand there for it.'],
    neutral: ['reddesire: Thank you! What is it?', 'Red Desire finds a place for it on the windowsill. It takes her some time, because she asks all of the other things to move.'],
    dislike: ['reddesire: It’s a trial! Thank you!'],
    repeat: ['reddesire: Another one! Now they can keep each other company.'],
    items: {
      incense: ['reddesire: It smells of your letters!'],
      mandarins: ['Red Desire peels one, and she gives you the first piece, and the goddesses the second, and Eejee the third. She gets the pith.'],
      tea: ['Red Desire puts milk in it, and sugar, and more milk. She says that it’s very strong.'],
      flowers: ['Red Desire puts them in the wine glass. She has to drink her juice out of the bear mug for a week, and she says that it’s worth it.'],
      chocolate: ['reddesire: I gave this up on Monday. ...It’s Thursday. That’s a good long time, isn’t it?'],
    },
  },
};

const diary = [
  { id: 'kh.l.red', once: true, priority: 8, when: { seen: 'khan.red.first' }, tone: 'warm', text: 'Another letter from Sapporo. She thinks a pebble is a trial. Stamps, ¥160. I have read it four times, to find the mistakes.' },
  { id: 'kh.l.redmove', once: true, priority: 9, when: MOVED, tone: 'warm', text: 'Red Desire lives over the rice shop now. I can see her candle from the church steps. Wardrobe, one. My back, gone. Rice, free!' },
  { id: 'kh.l.honey', once: true, priority: 8, when: { flag: 'red_honey', eq: 'tried' }, text: 'Honey in the milk. I waited all night for Them to be angry. Honey, ¥0, from the uncle. The bowl was empty in the morning. It may have been the cat.' },
  { id: 'kh.l.trot', once: true, priority: 9, when: { all: [after(2004, 10), { phase: 'program' }] }, tone: 'flat', text: 'Trot Star wrote. She cannot feel her foot. I have moved her to the top of the list, above the rain, and above me.' },
  { id: 'kh.l.emee', cooldown: 40, priority: 2, when: JAPAN, text: ['Telephone, ¥2,000. Emee says the brown one is better. I did not know that the brown one was ill.', 'I looked up how far it is to Mörön. It is 3,500 kilometers. I could run that in sixty days, if I had a boat for the middle.'] },
];

export default {
  events: [...STORY, ...SOCIAL, ...EVENINGS, ...INVITED, ...CALLS, ...HOME, ...NEWS],
  castLife,
  chatter,
  giftLines,
  diary,
  hooks: { turnStart: post },
};
