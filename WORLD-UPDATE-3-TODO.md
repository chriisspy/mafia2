# World Update 3 — hand-off list (1 Dec 2026)

Everything below is in this folder, UNCOMMITTED. Nothing pushed or deployed. His lab (same folder, `?lab`) already runs it all.

## Rules for whoever picks this up
- No commit, push or deploy until Chris says. When he does: `python -I tools/asset_versions.py`, commit index.html + version.txt too, push, then `npx.cmd --yes firebase-tools@13 deploy --only functions:act --project mafia2-c0146 --non-interactive`.
- Another tool also commits here: `git fetch` / `git status` first. Leave the untracked `assets/fishing/*-old.*` files alone.
- functions/*.js are CRLF. Never `sed -i`. Patch with a python script that keeps line endings.
- Art: straight-on only, never angled. Human characters in the cast's chibi style (cast as reference, check side by side). Special/rare things are sprite-stacked 3D. Buttons: `btn lob gold`. No in-game explainers.
- Test on port 8957 (`mafia2-notes`), never 8951. Put back any localStorage you change.

## Batch 1 — the sea (DONE in the lab)
- fishing.js: Titanium 10k / Diamond 25k + 5 crystals / Iridescent 40k + 10 crystals (`deep:1`), 14 deep fish (FISHES 44-57), shark 1 in 250, DEEP_DAY 30,000, `FISH_PLACES` + `fishHost`.
- sea.js, functions/sea.js, tools/make_sea.py, assets/sea/: sea (loc 110), big ship, your 3D boat, Coconut Cay + Gull Rock, ride out, 500-coin chests.
- Lab: **Sea** tab at the end of the bottom row.
- Still open: deck props a bit soft; stern cramped (wheel over cabin door); late joiners don't see earlier moored boats; two phones + live server untested.

## Batch 2 — pirate quest part 1 (DONE in the lab, incl. the Crab King fight)
- Crab King DONE: crab.js, tools/make_crab.py, assets/crab/. Lab: "Crab" tab, `crabLab('p2'|'p3'|'win'|'stun')`. All tuning numbers in the `CR` table at the top of crab.js. Open: feel/length never played in real time, sound never heard, King muddy from side/back, pillars big (67-79 px), baking angles may hitch on slow phones in the first seconds of a phase.
- Quest DONE: pirate.js, functions/pirate.js, tools/make_pirate.py, assets/pirate/. Bottle (1 in 12 deep casts) → riddle → Dead Calm Cove → Captain Blight → patch his ship (4 holes x 5 wood) → sail to Amethyst Cay → trap → `crabFight` → Seeing Stone card → survivors. Server steps in `wallet.pq` 1-6. Lab: Sea tab, "Quest: ..." entries.
- **Crab King fight: was still being built** (crab.js, tools/make_crab.py, assets/crab/). Check what exists. It must provide `window.crabFight({onWin, onLose})` and `window.crabLoad()`, a 3D King Karkos (purple, moss, stone, barnacles, glowing purple eyes, GRAND not cute), 3 phases, hit the rot when a claw is stuck, win = curse breaks, jewel drops, he sinks alive. Lab tab "Crab", `crabLab('p2'|'p3'|'win')`. Full brief is in the Pirate quest memory note.
- His round-2 notes DONE: Blight + survivors remade in Fisherman Joe's style (mafia2-art/pirate/_check-people2.png); Blight's ship grand (154 x 64, 2 masts, player stands at the wheel; 32 angles baked); Amethyst Cay is its own walkable mountain island (amethyst.js, loc 111, tools/make_amethyst.py, assets/amethyst/; 3 stair levels, 265 trees/rocks, 3D volcano; trap at the cave by the volcano; jewel rock spot = spots.jewel [630,580]). Lab: Sea tab, "Amethyst Cay: jetty" / "summit". Open: volcano shows faint slice lines; jungle could be denser; sea-map copy's trees crumbly; Seeing Stone card not seen on screen after the fight in the new island; real phone untested.
- His round-3 notes DONE (1 Dec): people at the cast's exact height (_check-people3.png); no magenta keys anywhere (green #00FF00 + edge flood-fill); Talk button removed; bottle button in his button art under the trophy; riddle points north, cove moved to (1330,420), Blight now says Amethyst is WEST; ship stern glitch fixed; sea water richer + lapping shores + surf sounds; land at any side of a jetty/beach; small boat 165 px/s, turn 3.6; wading 62, swimming 45, "Jump in" button, sharks (SEA_SHARK: fin warning ~5.5 s, bite = wake in your boat, no coin loss); sand/dirt footprints (window.sandPrints in sea.js; amethyst.js has its own); Amethyst fog + fireflies + birds; new cave way in; Crab King bursts from the ground and speaks (crabLab('intro')).
- Open: sharks only visible on the swimmer's own phone; can't swim into Amethyst Cay's box at sea; teal halo round islands is blocky; footprints faint; sounds never heard by ear; real phone / two phones / live server untested.
- (old) Blight's ship looked too narrow (`ship_hw` in tools/make_pirate.py + `hw` in pirate.js). Approve Blight, survivors, the two island grounds.
- Known flaws: survivors' heads ~2 px narrow; cove shallows cut flat at the top; Amethyst jetty shallows a squared patch; auto-sail can stick Blight's ship on the jetty from the south-west.
- Not tested: live server ops, catching the bottle through a real cast, "not enough wood" message, other players seeing you in Blight's ship, landscape, sound.

## DONE 1 Dec late: round icon buttons (his rule: no yellow `btn lob gold` rectangles in the world; `.rndBtn` / `rndBtn()` in index.html), auto-land when steering into a jetty/beach (`SEA_AL` in sea.js), no Next/Talk buttons; the betrayal items below are IN (cave-mouth crates/bones/sealed bottles in amethyst.js, new SURV_FIRST in pirate.js).
## (was) To do next (his calls, 1 Dec late)
- Make Blight's betrayal obvious: cave mouth on Amethyst Cay gets smashed crates, bones and empty bottles with Blight's red wax seal (seen before the trap). Survivors' SURV_FIRST (pirate.js) becomes: "Let me guess. A charming captain. Bad knee. Needed a favour?" / "There's no cargo. There never was." / "He's after the stone on the King's crown. He can't take it himself." / "So he sends us up, one by one, and hopes someone wears the old crab down." / "...and you beat it. He'll want that stone from you now." then the existing stone/rock tip lines. His ship stays at the jetty.
- Batch 3's Blight reveal line: "You actually did it..... You will never make it back alive. I will make sure of it."

## Batch 3 — DONE in the lab (1-2 Dec)
- jewel.js + tools/make_jewel.py + assets/pirate/reveal.*, jewelrock.png, quest-btn.png: jewel rock (3D), the 4-picture ring, purple island + beam, Blight's 12-step monster transformation, his lines, skull-island clue, QUEST button (replaces the bottle button). Server op pqJewel 6 -> 7. Lab: "Quest: jewel rock", "Quest: after reveal".
- naval.js + functions/naval.js + tools/make_naval.py + assets/naval/: refit (60 wood, 8 iron plates = 50 gold + 300 coins each at the Blacksmith, 4 cannons x 2,500) -> pq 8; cannon button; hunter sloops every 2.5-4 min, 250 coins + 30% crate. Lab: "Naval: refit panel / refitted / hunter now".
- Open: sounds unheard; landscape + real phone untested; the flight over the sea (part B) is plain; the dock is plain; cannons blob-like from bow/stern; sloop plain; others see Blight's ship un-refitted; navSink not in the leaderboard's EARN.

## In progress 2 Dec (repair helper)
- Ship damage persists as spots (holes, rails, sails, cannon, fires); leave the wheel and walk her deck; hammer to repair (wood / coins / iron; bucket for fires). Lab "Naval: damaged ship".
- His add-on: island barrels (and crates) are lootable for wood (3-8, sometimes iron/coins), refill per player after a while, server-checked. Lab "Naval: barrels refilled".
- Also done 2 Dec: battles reworked (sloop/pair/brig, aim arcs, flee bug fixed), living sea (swell, weather, sounds, 3 sea tunes; battle tune starts on its own in a fight), bow spray tight on the tip. Open question to him: remove the slight zoom-out at full speed (uneven pixels)?

## Batch 4 — DONE in the lab (2 Dec)
- kraken.js, functions/kraken.js (wired in functions/index.js), tools/make_kraken.py, tools/make_pete.py, assets/kraken/, assets/pete/. Fog wall north, kraken fight you lose (~70 s), wrap, near death, Prince Koral (his pick: concept C + more blue-grey stone and moss = koral-c2), Castaway Key, Pete, PETE'S SALVAGE shop (Harpoon 60k+25 cry, Long Guns 45k+15, Iron Ram 35k+10, Copper Hull 30k, Spyglass 12k), Pete's dinghy. pq 8->9->10. Lab: Sea menu "Kraken: fog wall / attack / Koral / washed up / reset".
- Also done 2 Dec: repair system (deck walk, damage spots, hammer/bucket), barrels, ship 1.6x bigger (~70 MB of baked angles: phone memory risk; can drop to 24 angles), stuck ships pushed out, Gull Rock jetty foam, bow spray under hull, 1px puffy clouds.
- Open: Pete front view only; wrap arms rise from the near side; falling masts crude; Harpoon/Ram do nothing yet; real phone + two phones + live server untested; sounds unheard.

## Done later 2 Dec (lab)
- Kraken fight on deck (aim each cannon, tentacle health bars, rage after 6, crush); player floats lying flat among debris; Koral fades up, speaks, reaches, eyes close; tentacle roots fade under water; Castaway Key: Coconut Cay's palms/bush, clean jetty, scraps instead of a wreck, campfire animated, no impossible overlaps.
- Pete's shop is now THE RECKONING shipyard (his call): (2 Dec late, his call 'cheaper') Keel & Hull 120 wood + 6k, Deck & Cabin 80 wood + 5k, Masts & Sails 8k, then Long Guns 18k+8 cry, Copper 12k+5 iron, Ram 15k+4 iron+5 cry, Harpoon 25k+12 cry, Spyglass 5k. Launch cutscene, pq 10 -> 11 ("Sail for the fog"). Lab "Pete: shipyard / ready to launch / launched".
- QA sweep fixed 15 visual flaws (halo, cove edges, fog bars, volcano lines, whole-number zoom at sea, dithered waterlines via seaDitherRows, vessel water shadows...). Screens in mafia2-art/qa/.
- Open: The Reckoning reuses Blight's model and is huge on the slip; no waterline cut while she slides; ram/harpoon/spyglass only show on the slip; lying body reads as a big head on phones.
- DONE 2 Dec (lab): BIGGER SEA 5200 x 4000 (every place moved: new middle = old x 1.5 + 200; json + tools 'at' updated); deep PURPLE EDGE FOG (AM_FOG shades, billows + wisps, two drifting layers, seaFog/seaFogTex) with a steering NUDGE from SEA_NUDGE in; NO STUCK SHIPS: hulls tested on their whole outline, moves SLIDE along shores (seaSlide), turns ease off land (seaTurn), nose-in-a-corner backs off, wedged = eased free (seaFreeToward), hunters slide and detour round islands. Depth map: faster chamfer, tiles painted as they come on screen. QA harness + shots: mafia2-art/qa/map/. Kraken: lying player's eyes closed (blink frame); Koral lifts his claw and drifts nearer instead of the long reach.

## Batch 5 — DONE in the lab (2 Dec)
- Wreck Reef (reef.js, functions/reef.js, island 'reef' at (2300,3150)): Captain Hale + 3 ghosts, 4 lost items, ghost crew joins The Reckoning (guns reload 35% faster). b5.ghost.
- Smuggler's Cove (smug.js, functions/smug.js, island 'smug' at (2950,2050)): Captain Isla Vane, the Red Widow duel (2 Dec, his yes: any launched Reckoning can duel; she now always has 1 light gun a side, Heavy Long Guns = 2 a side + harder/longer), THE FOG CHART. Market (cheaper, 2 Dec): Black Sails 30k+15 cry, Double Powder 5k, Shipwright's Crate 8k, Contraband Chest 12k+3 cry. Iron plates now 30 gold + 200 coins each. Quest panel ticks for b5. b5.map. Memory: brig.png ~32 MB (lazy). Black Sails = a recolour of The Reckoning's own rig frames (smBlacken, 2 Dec, his yes); sails.png deleted.
- Brinekin Deep (deep.js, functions/deep.js, island 'deep' at about (4300,2100), Sunken Hall loc 113): Koral, pearl-and-braziers trial with rot crawlers, mirrors, THE BRINEKIN LANTERN on The Reckoning's bow. b5.lantern.
- All three wired in functions/index.js and ISLES. All three flags -> pq 12 "Cross the fog".
- Open: none of the three played through by hand in real time; sounds unheard; phone untested.

## Batch 6 onward — not started (story in the memory note "MAFIA 2 pirate quest")
3. Jewel rock cutscene (island lights purple, beam through the volcano, Blight's reveal + his line), the new QUEST BUTTON, fixing Blight's ship properly (wood, reinforcements, cannons).
4. Kraken fight you lose on purpose, Prince Koral saves you, wake on an island, Pete's shop, Wreck Reef / Brinekin Deep / Smuggler's Cove.
5. Kraken rematch, Rot Island (skull shape), Blight boss in two parts, ending, rewards: his ship in 3D, pirate cabin, title, Brinekin skin (3D).

## Other World Update 3 wishes (not started)
- Crazier town projects; place anywhere on the whole map, edge of screen scrolls.
- Expensive things: 10k car cases, more cabin space / attics, 150k new area everyone donates to.

## 2 Dec (late) — his round of fixes, DONE in the lab (not pushed)
- Prices cut to ~40% (see the Reckoning and Market lines above).
- Deck people: player + ghost crew glued to The Reckoning's deck at all 32 headings, rig split fore/aft for sorting (sea.js seaDeckPt etc., pirate.js pqRigParts, reef.js fixed spots, naval.js deck walk). Ghosts are front-only art (always face the camera): ask him if he wants side/back sprites. nvOn/nrAt still use the exact heading (gun marks can sit a few px off between baked angles).
- Isla: "Duel Isla?" popup (#smAsk) replaces the cannon button; the inner pool now looks like water with a plank bridge straight to her den (make_smug.py pool/bridge/walk_mask).
- Brinekin Deep: mirror room is a 4x7 light-routing puzzle (DPZ, 8 taps minimum, solver scratchpad puz/prove.js), first-time hint line; pillars redone with Nano Banana Pro (two came back with grey tops instead of moss).
- Koral rise: wavy swell water line, foam, burst, pour-off (kraken.js krKoralSea), also used in deep.js dpKoralObj.

## Batch 6 — DONE in the lab (2 Dec, late). All wired (boot chain: deep → fog → rot → loot → blight → shipw (keep LAST: VES_IDS); functions/index.js: fog, rot, blight, shipw, pqrewards; ISLES rot: 0)
- fog.js + functions/fog.js (fogStart/fogWin, pq 12→13): fog bank x 2440-3500, lantern lane + chart dashes, turn-back below pq 12, 7 wrecks; KRAKEN REMATCH (3 phases, head dives/heals, harpoon pins arm/head, copper = more hp, ghost reload, Double Powder; min 64 s). kraken.js hooks gated by A.re. Lab "Fog: ...".
- rot.js + functions/rot.js + make_rot.py (ROT ISLAND 'rot', skull, box 2695-3255 x 330-800; Blight's Workshop = HALLS 'rotw' (loc 114 at load); Blight at rotSpot('blight') on his dock; rotSpot dock/blight/crater/land/door). Lab "Rot: ...". Very dark on phones (on purpose; ask him).
- blight.js + functions/blight.js + make_blight.py (blStart/blWin pq 13→14, grants pqrewards): duel on the dock (12 hits, 3 phases), he drinks rot → 3D giant in the crater (10 hits), King + Koral pin him, Stone burns the rot off, 7 ghosts drag him under, King gets the jewel back, pqRewardsShow. Lab "Blight: ...". Ending fixed: one pixel scale, scattered water, King/Koral/Blight use krKoralSea at the dock.
- loot.js + functions/pqrewards.js (+ tiny keep.js / functions/keep.js hooks): title 'blight' "Bane of Blight" (SETS titles), YOU GOT cards. BUILT: Tide Lord skin (STACK.brinekin 36x32, SKINS 'brinekin' secret, assets/brinekin + assets/final/brinekin) + Captain's Cabin B (r_captain, assets/cabins/captain*, assets/rooms/captain*). catalog.json regenerated. Crown reads as a tall crystal block from the front (weak).
- shipw.js + functions/shipw.js + make_shipw.py: THE BLACK TIDE (concept A, voxel-built, packed strip 9.4 MB decoded, ~25 MB baked): moored+locked at rotSpot('dock') pq 12-13, yours at 14, Pete's anchor-button picker (swPick). NO GUNS yet: hunters held off while aboard her. Friends see her; crew riding NOT built (no passenger system; PLAN.md sec 5).
- His picks: ship A, skin C Tide Lord, cabin B navy. He wants ONE MORE reward (asked: Baby Kraken pet vs Blight's Hoard).

## 3 Dec — extra rewards + economy (lab, not pushed)
- BLIGHT'S HOARD (his pick): sealed 3D chest in Blight's Workshop, opened at pq 14 = 30,000 coins + 25 crystals once (functions/rot.js hoardOpen, w.hoard; not on the monthly board). Crystals cyan like the HUD icon. Quest line "Claim Blight's hoard" until opened.
- GHOST PIRATE skin (secret, 3D, granted by pqrewards grant) + HAUNT power (haunt.js, functions/haunt.js hauntGo/hauntEnd): steer a nearby player for 10 s, town only, 5 min cooldown, 60 s rest, movement only. NEEDS database.rules.json deployed (haunt/{uid} read rule added to the repo file). Look being cleaned up (3D read mushy).
- Economy: crystal odds L7-12 = 1/400, 300, 200, 80, 90, 70 (level 10 easiest); Golden Rod pay 1.5 luck 3; Titanium Rod pay 1.75 (his call; Golden then set to 1.5 below it). Pip has new lines at quest steps 5, 6 and 7 (5 random sets after the King).
- Push checklist adds: functions haunt.js, database rules deploy (firebase deploy --only database), asset_versions for assets/ghostpirate, assets/final/ghostpirate, assets/rot/hoard.png.

## TODO next session (his note, 4 Dec)
- DONE 4 Dec: Reckoning ropes: on the SE-ish heading a rope from the aft mast top runs down IN FRONT of the front (fore) sail; it must draw BEHIND that sail. Check every heading's rope-vs-sail order (tools/make_ship16.py rope pass).
