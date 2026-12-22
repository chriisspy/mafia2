// THE PIRATE QUEST'S REWARDS (2 Dec 2026, World Update 3, batch 6). The phone's side is loot.js (the YOU GOT cards).
// Blight is beaten: functions/blight.js blWin sets wallet.pq = 14 and, IN THE SAME TRANSACTION, calls grant(w) from here. Nothing else gives these.
// Each one goes where the game's own system for that kind of thing already keeps it (the Glimmerkin's reward, functions/quest.js qking, is the model):
//   THE TITLE "Bane of Blight"   wallet.ti.blight = 1          the SETS titles (functions/keep.js): it shows in the Collection's TITLES row once yours,
//                                                              is worn with titleSet {id: 'blight'} and then rides on your leaderboard card (lb/{uid}/ti)
//   THE CAPTAIN'S CABIN          wallet.own.r_captain = 1      a room with its own hut, like the Temple (index.html ROOMS r_captain hut:'captain',
//                                                              CABIN_THEMES.captain; assets/rooms/captain.png, assets/cabins/captain.png)
//   THE GHOST PIRATE             wallet.own.ghostpirate = 1    an outfit (index.html SKINS 'Ghost Pirate', rarity secret, 3D: STACK.ghostpirate). Its power,
//                                                              HAUNT, is server-checked in functions/haunt.js (must own + wear it)
//   THE BABY KRAKEN (18 Dec)     wallet.pets.kraken = 1        a pet nobody can buy (not in functions/keep.js PETS, not in its eggs): pets.js draws it.
//                                                              It comes out at once if no pet of yours is out (wallet.pet)
//   THE BLACK TIDE (the ship)    nothing here: it is yours whenever pq >= 14 (functions/shipw.js)
//   (18 Dec 2026, his call) THE BRINEKIN TIDE LORD outfit is no longer given. Whoever got it before keeps it (wallet.own.brinekin is left alone).
// grant(w) is safe to call any number of times: it only ever sets the four to 1, and says which were new (got).
// pqLoot: the phone asks this once the cards are about to show (pq >= 14): it gives the four again if blWin somehow did not. Hooked into
//   index.js (optional, one line):   Object.assign(OPS, require('./pqrewards.js').ops({ tx, bad }));
// keep.js reads SETS from here (one line after its own SETS), so the title is one of the game's titles.
// THE GHOST CREW'S PAY (18 Dec 2026, his pick): once Blight is beaten your ghost crew brings CREW_C coins every day, for good.
//   crewPay   pq >= 14. wallet.crew = the day (Sydney, the game's own day: index.js dayKey) it was last paid; a new day pays CREW_C into wallet.c.
//             The same call hands whoever beat Blight BEFORE 18 Dec what the quest gives now: the pet (grant), and the rest of the bigger hoard
//             (wallet.hoard === 1 = opened when it held 30,000 + 25: TOP_C coins + TOP_CRY crystals more, then hoard = 2; functions/rot.js opens at 2).
//             Below 14 it gives nothing and says so quietly ({ crew: 0 }). Not in index.js EARN, so none of it is on the monthly leaderboard.
const TITLE = 'blight', CABIN = 'r_captain', GHOST = 'ghostpirate', PET = 'kraken';   // (3 Dec: the coins + crystals are BLIGHT'S HOARD, a chest in his workshop: functions/rot.js hoardOpen, not here)
const CREW_C = 500, TOP_C = 30000, TOP_CRY = 25;
const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const SETS = { blight: ['Bane of Blight', w => [w.ti && w.ti[TITLE] ? 1 : 0, 1]] };   // keep.js SETS shape: [the title, w => [have, of]]; 1 of 1 only once granted
function grant(w) {
  if (!w) return null;
  if (!w.own || typeof w.own !== 'object') w.own = {};
  if (!w.ti || typeof w.ti !== 'object') w.ti = {};
  if (!w.pets || typeof w.pets !== 'object') w.pets = {};
  const got = { title: !w.ti[TITLE], cabin: !w.own[CABIN], ghost: !w.own[GHOST], pet: !w.pets[PET] };
  w.ti[TITLE] = 1; w.own[CABIN] = 1; w.own[GHOST] = 1; w.pets[PET] = 1;
  if (got.pet && !w.pet) w.pet = PET;
  return got;
}
const ops = ({ tx, bad }) => ({
  pqLoot: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.'); const got = grant(w); return { got, title: w.title || '' }; }),
  crewPay: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) return { crew: 0 };
    const got = grant(w), K = (w.kit && typeof w.kit === 'object') ? w.kit : (w.kit = {}); let top = null, crew = 0;
    if (w.hoard === 1) { w.hoard = 2; w.c = (w.c | 0) + TOP_C; K.cry = (K.cry | 0) + TOP_CRY; top = { c: TOP_C, cry: TOP_CRY }; }
    const k = dayKey(); if (w.crew !== k) { w.crew = k; w.c = (w.c | 0) + CREW_C; crew = CREW_C; }
    return { pet: !!got.pet, top, crew, day: k, c: w.c | 0, cry: K.cry | 0 }; }),
});
module.exports = { grant, ops, SETS, TITLE, CABIN, GHOST, PET, CREW_C, TOP_C, TOP_CRY };
