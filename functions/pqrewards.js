// THE PIRATE QUEST'S REWARDS (2 Dec 2026, World Update 3, batch 6). The phone's side is loot.js (the YOU GOT cards).
// Blight is beaten: functions/blight.js blWin sets wallet.pq = 14 and, IN THE SAME TRANSACTION, calls grant(w) from here. Nothing else gives these.
// Each one goes where the game's own system for that kind of thing already keeps it (the Glimmerkin's reward, functions/quest.js qking, is the model):
//   THE TITLE "Bane of Blight"   wallet.ti.blight = 1          the SETS titles (functions/keep.js): it shows in the Collection's TITLES row once yours,
//                                                              is worn with titleSet {id: 'blight'} and then rides on your leaderboard card (lb/{uid}/ti)
//   THE CAPTAIN'S CABIN          wallet.own.r_captain = 1      a room with its own hut, like the Temple (index.html ROOMS r_captain hut:'captain',
//                                                              CABIN_THEMES.captain; assets/rooms/captain.png, assets/cabins/captain.png)
//   THE BRINEKIN SKIN            wallet.own.brinekin = 1       an outfit (index.html SKINS 'Brinekin Tide Lord', rarity secret, 3D: STACK.brinekin)
//   THE GHOST PIRATE             wallet.own.ghostpirate = 1    an outfit (index.html SKINS 'Ghost Pirate', rarity secret, 3D: STACK.ghostpirate). Its power,
//                                                              HAUNT, is server-checked in functions/haunt.js (must own + wear it)
//   THE BLACK TIDE (the ship)    nothing here: it is yours whenever pq >= 14 (functions/shipw.js)
// grant(w) is safe to call any number of times: it only ever sets the four to 1, and says which were new (got).
// pqLoot: the phone asks this once the cards are about to show (pq >= 14): it gives the four again if blWin somehow did not. Hooked into
//   index.js (optional, one line):   Object.assign(OPS, require('./pqrewards.js').ops({ tx, bad }));
// keep.js reads SETS from here (one line after its own SETS), so the title is one of the game's titles.
const TITLE = 'blight', CABIN = 'r_captain', SKIN = 'brinekin', GHOST = 'ghostpirate';   // (3 Dec: the 30,000 coins + crystals are BLIGHT'S HOARD, a chest in his workshop: functions/rot.js hoardOpen, not here)
const SETS = { blight: ['Bane of Blight', w => [w.ti && w.ti[TITLE] ? 1 : 0, 1]] };   // keep.js SETS shape: [the title, w => [have, of]]; 1 of 1 only once granted
function grant(w) {
  if (!w) return null;
  if (!w.own || typeof w.own !== 'object') w.own = {};
  if (!w.ti || typeof w.ti !== 'object') w.ti = {};
  const got = { title: !w.ti[TITLE], cabin: !w.own[CABIN], skin: !w.own[SKIN], ghost: !w.own[GHOST] };
  w.ti[TITLE] = 1; w.own[CABIN] = 1; w.own[SKIN] = 1; w.own[GHOST] = 1;   // (3 Dec, his ask) the Ghost Pirate outfit too
  return got;
}
const ops = ({ tx, bad }) => ({
  pqLoot: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.'); const got = grant(w); return { got, title: w.title || '' }; }),
});
module.exports = { grant, ops, SETS, TITLE, CABIN, SKIN, GHOST };
