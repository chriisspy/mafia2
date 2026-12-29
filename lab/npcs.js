/* THE TOWN'S PEOPLE (11 Dec 2026, his ask: "NPCs roaming the town ... different town people skins and they have special dialogue per person").
   Six people LIVE in the town. Each has their own look (Nano Banana 3 repaints of the cast, tools/make_npcs.py -> assets/npc) and their own day.
   HIS SECOND NOTE (11 Dec): "you're making them blatantly just give hints. i want conversations with them to be natural like they are literally people
   living in the town and speaking on what they see and their experiences. hints should be rarer and they should be actively doing stuff, some can just
   be walking around, sitting on a bench, etc. but i want this to feel like a lively town". So:
     - each has a TIMETABLE of things they do round the town (sit on a bench, watch the lake, pick herbs, gather kindling, look the wheel over, stand
       talking to each other with little speech bubbles) and walks between them;
     - what they say is their own life: their work, each other, the weather, the hour, and WHAT THEY ARE DOING right now;
     - a hint is rare (HINT below: never before you have talked to them a few times, then about 1 talk in 14).
   WHERE THEY ARE comes from the world's clock (serverNow), not the net: the timetable repeats every DAY seconds, so every phone in a world sees
   them in about the same place and the same two people meet at the same bench. Talking holds one on YOUR phone only; then they walk back to their day.
   Two benches (assets/npc/bench.png) stand in the town for them: one on the grass patch south of the square (he picked the spot), one by the lake.
   Nothing is sold or given yet (his later ask). The people, their names and every word are mine.
   HOW IT HOOKS IN: one line in the boot chain (npcsLoad). Wraps drawScene (they join the town's people, so they sort, cast shadows and leave
   footprints like anyone) and scenes.town.frame (the button, the name tags). A capture tap listener on the canvas takes taps on them first. */
(() => {
  if (typeof WL === 'undefined' || typeof drawScene !== 'function') return;
  const lsG = k => { try { return LABSTORE.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { LABSTORE.setItem(k, v); } catch (e) {} };
  const hour = () => { try { const c = gameClock(); return c.night ? 'night' : c.f >= .24 && c.f < .42 ? 'morning' : c.f >= .68 ? 'evening' : 'day'; } catch (e) { return 'day'; } };
  const DAY = 300, HINT = {after: 5, gap: 8, odds: 1 / 14};
  const BENCH = [[209, 498]];   /* (11 Dec, his call) the one by the lake is gone */   /* top-left of each bench (48 x 24, assets/npc/bench.png: Nano Banana 3, tools/make_bench.py; his ask "make the bench look better"): the grass patch south of the square, where he pointed | by the lake */
  const seat = (b, i) => [BENCH[b][0] + 11 + i * 22, BENCH[b][1] + 20], seatStand = (b, i) => [BENCH[b][0] + 11 + i * 22, BENCH[b][1] + 30];   /* (11 Dec) the top-down bench is 44 x 22 */

  /* ---------- who they are, what they do, what they say ----------
     day: their stops, in order. t = when it starts (seconds into the DAY); at = where; do = look | bend | idle | chat; bench = [which bench, which seat];
          dir = the way they face; tag = which of their 'at' lines fit while they do it; with = who they are talking to (a bubble goes back and forth).
     say: life = their own days; folk = the others; at = what they are doing now; hour = the time of day; hint = rare. Each entry = one little talk. */
  const WHO = [
    {id: 'mabel', n: 'Mabel', spd: 28,
      day: [{t: 30, bench: [0, 0], tag: 'bench'}, {t: 132, at: [572, 228], do: 'chat', dir: 'right', with: 'nell', tag: 'chat'}, {t: 215, at: [33, 897], do: 'look', dir: 'back', tag: 'tavern'}, {t: 272, at: [236, 432], do: 'sweep', dir: 'right', tag: 'sweep'}],
      first: ["Oh, hello dear. I'm Mabel.", "I do the bread for the tavern. You'll smell me before you see me."],
      life: [['My mother baked for the men who built this town.', 'She said the one in charge never slept.', 'Up all night drawing. Tiny little squares, she said.', 'He called himself something silly. Crispy, was it?', 'He liked her crusts. Perhaps that was why.'], ["I've been up since four. The dough doesn't care if I'm tired."], ['My knees say more snow tomorrow.', 'They said that yesterday too, and look.'], ['I burnt a whole tray this morning.', "Don't tell the tavern. They got the good ones."],
        ["Thirty years I've had the same oven. My husband built it.", 'It leans a bit. So did he.'], ['I tried a cinnamon loaf last week.', "Gus ate four slices and said it was 'fine'."], ['People think baking is gentle.', 'You knead for forty people and tell me that.'], ['I only came out for flour.', 'That was two hours ago.']],
      folk: [['Barnaby tells the same storm story every week.', 'The waves get bigger each time. I let him.'], ["Wren's been at my window again, asking for the ends of the loaves.", 'I save them for her.'], ['Otis ordered a cake with his own face on it.', "He says it doesn't look like him. It does."], ['Nell brings me rosemary. Never says much.', 'Leaves it on the step and goes.']],
      at: {sweep: [['Flour gets everywhere.', 'Even out here.'], ["If I don't sweep it, nobody does."]], bench: [["Sit a minute, if you like. My feet won't mind the company."], ["This bench gets the sun about now. That's the whole reason I'm here."]], chat: [['Nell and I were just talking.', "Nothing you'd want to hear. Well. Some of it."]], tavern: [['Just dropping the loaves off.', 'They never have this door open when I need it.']]},
      hour: {morning: [['First batch is out. Best part of the day, this.']], evening: [["That's me nearly done. Tea, and my feet up."]], night: [["I can't sleep past midnight any more. So I walk.", 'The bread can wait an hour.']]},
      hint: [['I saw a bus go by late last night.', "I didn't know we had one."], ["There's a gap in the west trees I don't remember being there."]]},
    {id: 'gus', n: 'Gus', spd: 30,
      day: [{t: 0, near: [1, 497], do: 'chop', tag: 'chop'}, {t: 46, at: [-8, 472], do: 'bend', dir: 'left', tag: 'bend'}, {t: 100, at: [204, 402], do: 'idle', dir: 'front'}, {t: 150, at: [293, 395], do: 'chat', dir: 'left', with: 'otis', tag: 'chat'}, {t: 205, bench: [0, 0], tag: 'bench'}, {t: 262, at: [10, 560], do: 'look', dir: 'left', tag: 'trees'}],
      first: ['Gus.', "I do the wood. If your fire's warm, that's me."],
      life: [['The west trees grow back overnight. The same trees.', 'I have cut that one four times.', "I don't ask. It's steady work."], ['Split two cords before breakfast.', "My back's letting me know about it."], ['Pine burns fast. Oak burns right.', 'Nobody listens.'], ['Lost my good gloves.', 'Had them eleven years.'], ['Had a dog once. Biscuit.', 'Best worker I ever had.'], ["I don't mind the cold.", "It's the wet I mind."],
        ['Somebody keeps leaving their cabin door open.', 'Heating the whole town with my wood.'], ["I'm not grumpy.", 'This is just my face.']],
      folk: [['Mabel left a loaf on my step.', "Didn't ask for it. Ate all of it."], ['The mayor wants a statue. Of the mayor.', 'Asked me for the wood.'], ['Wren asked if my beard has birds in it.', "I checked. It doesn't."], ['Barnaby says he wrestled a shark.', "The man can't open a jar."]],
      at: {trees: [['Checking for dead limbs.', 'Snow brings them down on people.'], ["This one's sound.", "That one I don't like the look of."]], bend: [['Kindling.', "Somebody's got to pick it up."]], chop: [["This one's dead at the top.", 'Better I drop it than the wind does.'], ['It grows back quick here.', "Don't ask me how."]], chat: [["The mayor's talking. I'm standing here.", "That's the arrangement."]], bench: [['Five minutes.', 'Then back to it.']]},
      hour: {morning: [["Early's the only time it's quiet."]], evening: [["Light's going.", "Can't swing an axe at what you can't see."]], night: [["Couldn't sleep. Thought I'd check the woodpile.", "It's fine. It's always fine."]]},
      hint: [['Heard something laughing down the mine. Twelve floors or so.', 'Not going back to check.'], ['Cut a tree in the west woods once.', 'It was back the next morning.']]},
    {id: 'wren', n: 'Wren', spd: 54,
      day: [{t: 0, at: [300, 397], do: 'look', dir: 'back', tag: 'wheel'}, {t: 28, at: [220, 520], do: 'bend', dir: 'right', tag: 'bend'}, {t: 62, at: [400, 300], do: 'idle', dir: 'front'}, {t: 92, at: [596, 449], do: 'look', dir: 'right', tag: 'jetty'}, {t: 132, at: [120, 300], do: 'idle', dir: 'front'}, {t: 166, at: [300, 600], do: 'bend', dir: 'left', tag: 'bend'}, {t: 212, at: [573, 442], do: 'chat', dir: 'left', with: 'nell', tag: 'chat'}, {t: 264, at: [250, 470], do: 'idle', dir: 'front'}],
      first: ["Hi! I'm Wren. I'm seven and three quarters.", 'Are you new? You look new.'],
      life: [['Barnaby says there is a king of the crabs.', 'And a ship that is all black, even the sails.', 'He says I am too young for the rest.', 'So there IS a rest.'], ['I can run from the wheel to the lake in twenty two seconds.', 'I counted.'], ['I lost a tooth! Look.', "Actually don't look. It's gross."], ["I'm not allowed in the tavern.", "I've been in the tavern."], ['Do you think snow gets tired of falling?'], ['I found a really good stick.', "I'm not telling you where it is."],
        ["I'm building the biggest snowman ever.", "So far it's a foot."], ['Nobody will play hide and seek with me.', "I'm too good at it."], ["When I grow up I'm going to be the mayor AND a pirate."]],
      folk: [['Mabel gives me the ends of the bread.', 'Ends are the best bit.'], ['Gus pretends to be grumpy.', 'But he fixed my sled.'], ['The mayor talks to himself.', 'I heard him practise a speech on a lamp post.'], ['Barnaby says he fought a shark.', "I asked which shark. He didn't know its name."], ['Nell knows the names of ALL the plants.', 'Even the boring ones.']],
      at: {wheel: [["I'm not allowed to spin it. I'm just looking.", "Looking's free."]], bend: [['Snowball.', "Don't worry, it's not for you. Probably."]], chat: [["Nell's showing me which leaves you can eat.", "That one you can't."]], jetty: [["I'm watching for the big fish.", 'He comes up sometimes.']]},
      hour: {evening: [['I have to go in when the lamps come on.', "They're on. I haven't noticed."]], night: [["I'm supposed to be in bed.", 'So are you, probably.']]},
      hint: [['A man in a long coat dropped a letter.', "I didn't read it.", 'Okay. A bit.'], ["The fish glow when the moon's out.", 'Nobody believes me.']]},
    {id: 'otis', n: 'Mayor Otis', spd: 23,
      day: [{t: 0, at: [280, 432], do: 'look', dir: 'front', tag: 'square'}, {t: 52, at: [511, 887], do: 'look', dir: 'back', tag: 'casino'}, {t: 148, at: [267, 395], do: 'chat', dir: 'right', with: 'gus', tag: 'chat'}, {t: 202, at: [360, 330], do: 'idle', dir: 'front'}, {t: 244, at: [280, 395], do: 'look', dir: 'back', tag: 'wheel'}],
      first: ['Ah! A citizen. Mayor Otis.', 'Elected unanimously. Small turnout, but unanimous.'],
      life: [['The town charter is in my office. I have read it often.', 'It is signed with one word, and the word is "Crispy".', 'I have decided it is a title.', 'I intend to earn it.'], ["I've been drafting a speech about the lamp posts.", "It's at forty minutes. I'm cutting nothing."], ["A mayor's work is never done.", "Mostly because I haven't started it."], ['I counted the cobbles on the square once.', 'Got bored at six hundred. There are more.'], ['The budget is balanced.', 'I balance it on my desk, next to my lunch.'],
        ['People say I like the sound of my own voice.', "I do. It's a good voice."], ['I had this hat made specially.', 'The first one blew into the lake.'], ['I wave at everyone. Some wave back.', "I keep a list of the ones who don't."]],
      folk: [['Gus is the backbone of this town. I told him so.', "He said 'hm'."], ["Mabel's bread could win awards.", "I'd present it, naturally."], ['Young Wren asked me what a mayor does.', "I'm still preparing my answer."], ["Barnaby calls me 'captain'.", "I haven't corrected him."]],
      at: {square: [['Look at that square.', 'Swept it myself. Well. Watched it be swept.']], casino: [["I don't go in. I just stand near it.", 'For oversight.']], chat: [['Gus and I are discussing timber policy.', 'I am discussing. He is present.']], wheel: [['Just looking the wheel over. Civic duty.', 'I do spin it. I just lose.']]},
      hour: {morning: [['Morning inspection.', 'Everything is where I left it. Excellent.']], evening: [['Another day governed.']], night: [['A mayor never sleeps.', 'He rests his eyes. With authority.']]},
      hint: [["Someone's been asking about old stones. Four of them.", 'Not in my records. And I keep excellent records.'], ["Build something for the town and I'll cut the ribbon.", 'I have my own scissors.']]},
    {id: 'nell', n: 'Nell', spd: 30,
      day: [{t: 0, at: [140, 560], do: 'bend', dir: 'right', tag: 'pick'}, {t: 50, near: [420, 540], do: 'water', tag: 'water'}, {t: 98, near: [330, 250], do: 'water', tag: 'water'}, {t: 134, at: [594, 229], do: 'chat', dir: 'left', with: 'mabel', tag: 'chat'}, {t: 200, at: [530, 446], do: 'look', dir: 'right', tag: 'bench', with: 'wren'}, {t: 268, at: [100, 360], do: 'bend', dir: 'left', tag: 'pick'}],
      first: ['...Oh. Hello.', "I'm Nell. I pick things. Herbs, mostly."],
      life: [['Things grow here that should not grow this far north.', 'The soil is warm in places. Like something below is awake.', 'I plant around those spots. Not on them.'], ['Sage for throats. Thyme for chests.', 'Mint for when you just want something nice.'], ['I like it out here early.', "Before everyone's talking."], ['My hands always smell of rosemary.', 'I stopped noticing years ago.'], ['I dry everything in my rafters.', 'You have to duck to get to the bed.'], ['The frost came early.', 'I lost half the lavender.'],
        ["I talk to the plants a little. They're good listeners.", "Don't tell the mayor."], ['My mother taught me. Her mother taught her.', "I've nobody to teach yet."]],
      folk: [['Mabel wants rosemary every week. She pays in bread.', "It's a fair trade."], ['Wren follows me round asking what everything is.', "I don't mind. She remembers all of it."], ["Gus cut his hand last month. Wouldn't let me look at it.", 'I looked at it.'], ['Barnaby asked for something for his knees. I gave him tea.', 'Knees are just knees, at his age.']],
      at: {pick: [['Winter cress.', "It doesn't mind the snow."], ['Careful where you step.', "That's not a weed. Well, it is. But it's mine."]], water: [['They still drink in winter.', 'Just slower.'], ['A little every day.', "That's the whole secret."]], bench: [["I stand by the water when my basket's full.", "Or when it isn't."]], chat: [['Mabel was telling me about her oven. Again.', 'I like hearing it.']]},
      hour: {morning: [["The dew's still on.", 'Best time to pick.']], evening: [["The light's going soft.", 'Things smell stronger now.']], night: [['Some things only open at night.', 'You have to come out for them.']]},
      hint: [['I picked past the gap in the west trees once.', "Couldn't find the path back for hours."], ['Some bait only works when the stars are out.', "A fisherman told me. He wasn't joking."]]},
    {id: 'barnaby', n: 'Barnaby', spd: 26,
      day: [{t: 0, at: [628, 447], do: 'lake', lake: true, dir: 'right', tag: 'jetty'}, {t: 92, bench: [0, 1], tag: 'bench'}, {t: 148, at: [556, 232], do: 'look', dir: 'back', tag: 'stall'}, {t: 196, at: [628, 447], do: 'lake', lake: true, dir: 'right', tag: 'jetty'}, {t: 272, at: [556, 500], do: 'idle', dir: 'front'}],
      first: ['Barnaby. Forty years at sea.', 'Retired now. The sea and I agreed to see other people.'],
      life: [['People ask what is out on the deep seas.', 'Islands, mostly. Some I would swear had moved.', 'A cove where the wind just stops. Dead calm, always.', 'And a fog up north that I never once sailed into.', 'I am old because of that.'], ['The Marigold did not sink in harbour. That is the story I tell.', 'We followed a bottle. A letter in it, asking for help.', 'There was a reef where the letter said a harbour would be.', 'I swam. She stayed.'], ['Every sailor knows a man who knew a man who saw it.', 'Arms like masts. Comes up under you in the fog.', 'I never saw it.', 'I saw what it left of a ship once. That was enough.'], ['There are folk under the water out east. Shell and claw.', 'They have a king. Proud fellow.', 'Something went sour in him a while back, the fishermen say.', 'A king should not go sour. It spreads.'], ['I can smell rain two days off.', "Can't smell much else, these days."], ['Had a ship once. The Marigold.', "Sank tied up in harbour, on a calm day. Still don't know how."], ['My knees were fine till I came ashore.', "Land's bad for you."], ["I tie knots when I'm thinking.", 'Went through a whole rope yesterday.'],
        ['Forty years of fish suppers.', 'Know what I eat now? Toast.'], ['I wrestled a shark once.', 'Well. It was a big cod. It was very angry.'], ['I still wake at four for the tide.', "There's no tide. I'm in a cabin."]],
      folk: [['Mabel listens to my stories. Kind woman.', "She's heard them all."], ['The mayor asked me to teach him to sail. On the lake.', "It's a pond with ambitions."], ['Wren wants to be a pirate.', 'I told her the hours are bad.'], ['Joe at the stall thinks he knows fish.', 'He knows fish prices.']],
      at: {jetty: [['Just watching the water.', "It's not the sea. But it's wet."], ['See that ripple? Something big under there.', 'Or wind. One of the two.']], bench: [['Mabel and I sit here most days.', 'She talks, I nod. It works.']], stall: [['Came to argue with Joe about herring.', 'I do it weekly.']]},
      hour: {morning: [['Red sky this morning.', 'Means something. I forget what.']], evening: [["Sun's going down the right way.", 'Good.']], night: [["Can't sleep ashore.", "The bed doesn't rock."]]},
      hint: [["A bottle washes up, you read what's in it.", "That's the rule at sea."], ["There's a crab out past the islands that wears a crown.", 'I owe him money. Long story.']]}];

  const BACK = 62, NEAR = 34;   /* the walk back to their day after a talk, px a second | how close the talk button shows */
  const N = WHO.map((w, i) => ({w, i, skin: 'npc_' + w.id, ok: false, x: 280, y: 440, dir: 'front', walk: false, mode: 'idle', stop: null, hold: 0, back: null, plan: null, said: [],
    e: {npc: true, n: w.n, x: 280, y: 440, loc: -1, dir: 'front', path: [], walk: false, act: null, ko: null, todo: null, phase: 500 + i * 377}}));
  const BY = Object.fromEntries(N.map(p => [p.w.id, p]));
  const T = {talk: null, cool: 0, grid: null, last: 0, want: null, bub: null, bench: null};

  /* ---------- their pictures ---------- */
  window.npcsLoad = async () => {
    let J = null; try { J = await (await fetch('assets/npc/npcs.json?v=' + av('assets/npc/npcs.json'))).json(); } catch (e) { return; }
    try { await load('npc/bench', 'assets/npc/bench.png'); T.bench = IMG['npc/bench']; } catch (e) {}
    await Promise.all(N.map(async p => { const m = J[p.w.id]; if (!m) return;
      try { await load('npc/' + p.w.id, 'assets/npc/' + p.w.id + '.png'); } catch (e) { return; }
      const im = IMG['npc/' + p.w.id]; if (!im || !im.width) return;
      const cut = k => { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; };
      const S = {front: makeDir(cut('front')), back: makeDir(cut('back'), false, []), right: makeDir(cut('right')), left: makeDir(cut('left'))};
      S.poses = {}; for (const k of Object.keys(m)) if (!S[k]) S.poses[k] = {img: cut(k), ax: m[k][4]};
      SP[p.skin] = S; p.ok = true; }));
    /* the jobs' own frames (tools/make_npc_work.py): drawn facing right, flipped for the left */
    try { const Wk = await (await fetch('assets/npc/work.json?v=' + av('assets/npc/work.json'))).json();
      for (const p of N) { const m = Wk[p.w.id], S = SP[p.skin]; if (!m || !S) continue;
        if (m.tips) { T.tips = m.tips; try { await load('rod/' + p.skin + '/twig-side', 'assets/npc/barnaby-fish.png'); } catch (e) {} continue; }
        try { await load('npcw/' + p.w.id, 'assets/npc/' + p.w.id + '-work.png'); } catch (e) { continue; } const im = IMG['npcw/' + p.w.id];
        for (const k of Object.keys(m)) { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); S.poses[k] = {img: c, ax: r[4]};
          const f = mk(r[2], r[3]), g = f.getContext('2d'); g.translate(r[2], 0); g.scale(-1, 1); g.drawImage(c, 0, 0); S.poses[k.replace('_right_', '_left_')] = {img: f, ax: r[2] - r[4]}; } } } catch (e) { console.warn('npc work', e); }
  };
  function bubble() { if (T.bub) return T.bub; const c = mk(11, 9), g = c.getContext('2d'); g.fillStyle = '#1a1430'; g.fillRect(1, 0, 9, 7); g.fillRect(0, 1, 11, 5); g.fillRect(3, 7, 3, 1); g.fillRect(3, 8, 2, 1);
    g.fillStyle = '#fff'; g.fillRect(1, 1, 9, 5); g.fillRect(4, 6, 1, 2); g.fillStyle = '#1a1430'; for (const x of [2, 5, 8]) g.fillRect(x, 3, 1, 1); return T.bub = c; }

  /* ---------- REAL JOBS (11 Dec, his ask: "make the lumberjack chop down trees sometimes, make the gardener water bushes or plants, have them
     actually do stuff"): a stop with near = [x, y] finds the nearest tree (chop) or bush (water) and stands beside it. The tools are small
     pixel props held at the hand; the tree really comes down (the car's own "gone" list, so it is back a little later) and leaves a stump. ---------- */
  const PAL = {h: '#8a5a2b', k: '#5c3a1e', G: '#9aa3b5', W: '#e8eef8', B: '#6fa3c7', b: '#4d7fa6', y: '#e2b84a', Y: '#f4dc86', r: '#d8453c', w: '#ffffff', R: '#c99a62', t: '#8a5a2b'}, PC = {};
  function prop(rows, flip) { const key = rows.join('|') + (flip ? 'f' : ''); if (PC[key]) return PC[key]; const w = rows[0].length, h = rows.length, c = mk(w + 2, h + 2), g = c.getContext('2d');
    const at = (x, y) => { const ch = rows[y][flip ? w - 1 - x : x]; return ch && ch !== '.' ? ch : null; };
    g.fillStyle = '#241a2e'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { g.fillRect(x + 1, y, 1, 3); g.fillRect(x, y + 1, 3, 1); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = at(x, y); if (ch) { g.fillStyle = PAL[ch]; g.fillRect(x + 1, y + 1, 1, 1); } }
    return PC[key] = c; }
  const AXE_UP = ['hGGGG.', 'hGGGGW', 'hGGGGW', 'hGGGW.', 'h.....', 'h.....', 'h.....', 'h.....', 'h.....', 'h.....', 'h.....', 'k.....'], AXE_DN = ['.......GGW', 'khhhhhhGGW', '.......GGW', '.......GGW'];
  const CAN = ['.hh....', 'h.BBB.b', 'h.BBBb.', '..BBB..', '..bbb..'], CAN_POUR = ['.hh....', 'h.BBB..', 'h.BBBb.', '..BBB.b', '..bbb..'];
  const ROD = ['.........k', '........k.', '.......k..', '......h...', '.....h....', '....h.....', '...h......', '..h.......', '.h........', 'h.........'], BOB = ['r', 'w'];
  const BROOM_A = ['h........', '.h.......', '.h.......', '..h......', '..h......', '...h.....', '...h.....', '....h....', '....yy...', '...yyyy..', '..YyyyyY.', '..YYyyYY.'], BROOM_B = ['...h.....', '...h.....', '...h.....', '....h....', '....h....', '....h....', '.....h...', '.....h...', '.....yy..', '....yyyy.', '...YyyyyY', '...YYyyYY'];
  const STUMP = ['.kkkkkk.', 'kRRRRRRk', 'kRRttRRk', 'kRRRRRRk', 'kttttttk', 'kttttttk', '.kkkkkk.'];
  const KIND = {chop: /pine/, water: /bush|plant/};
  const foot = o => [o.fx + o.fw / 2, o.base];
  function jobSpot(s) { if (s.at) return s.at; let best = null, bd = 150; const re = KIND[s.do];
    if (re) { let L = []; try { L = trees(); } catch (e) {} if (!L.length) T.noTrees = true;
      for (const o of L) { if (!re.test((TREEJ[o.k] || [])[9] || '')) continue; const f = foot(o), d = Math.hypot(f[0] - s.near[0], f[1] - s.near[1]); if (d >= bd) continue;
        for (const sd of [1, -1]) { const want = [f[0] + sd * (s.do === 'chop' ? 17 : 19 + o.fw / 2), f[1] + 1]; let g = null; try { g = nearOk(-1, want[0], want[1]); } catch (e) {} if (g && Math.hypot(g[0] - want[0], g[1] - want[1]) < 5) { bd = d; best = {at: g, dir: sd > 0 ? 'left' : 'right', o}; break; } } } }
    if (best) { s.at = best.at; s.dir = best.dir; s.tree = best.o; } else { s.at = s.near; s.lost = true; }
    return s.at; }
  const nearMe = (x, y, r) => { const m = WL.me; return !!m && m.loc < 0 && Math.hypot(m.x - x, m.y - y) < r; };
  const working = p => !p.hold && !p.back && !p.walk && p.stop && !p.stop.lost && /^(chop|water|sweep)$/.test(p.mode);
  const felled = p => { try { return !!(p.stop && p.stop.tree && carGone(p.stop.tree, false)); } catch (e) { return false; } };
  const FELL = 20, REGROW = 45;
  function fell(p, quiet) { const o = p.stop.tree, G = CARFX.gone || (CARFX.gone = {}), f = foot(o), left = Math.max(2, REGROW - Math.max(0, p.el - FELL));
    G[Math.round(o.x) + '|' + Math.round(o.y)] = performance.now() + (left - 10) * 1000; T.stump = {x: Math.round(f[0]) - 5, y: Math.round(f[1]) - 8, base: f[1] - 1, until: performance.now() + left * 1000};
    if (quiet) return; const LC = ['#2f7a3f', '#5fc46f', '#1f5a34', '#8fd88a', '#eef8ff'];
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 90; CARFX.puffs.push({x: f[0] + (Math.random() - .5) * o.w * .6, y: f[1] - Math.random() * o.h * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 60, t: 0, l: .7 + Math.random() * .7, s: i, c: LC[i % LC.length]}); }
    try { carPoof(f[0], f[1] - o.h * .3, 6); if (nearMe(f[0], f[1], 170)) sfx('thud'); } catch (e) {} }
  /* -> what they hold right now (things for drawScene); also makes the chips, the water and the falling tree */
  /* (11 Dec, his word: "make the animations be actual proper art") the jobs are real pose frames now: Nano Banana 3's, read back by
     tools/make_npc_work.py (assets/npc/<id>-work.png + work.json), one set facing right, flipped here for the left. */
  function props(p, now, o) { if (!working(p)) { p.sw = false; return []; } const sd = p.dir === 'left' ? -1 : 1, X = Math.round(p.x), Y = Math.round(p.y), side = sd < 0 ? 'left' : 'right';
    if (p.mode === 'chop') { const tr = p.stop.tree; if (felled(p)) { if (Math.floor((now + p.i * 700) / 1500) % 3 < 2) { o.pose = 'bend'; o.dir = side; } return []; }
      if (p.el >= FELL) { fell(p, p.el > FELL + 1.5); return []; }
      const c = ((now + p.i * 300) % 1200) / 1200, st = c < .5 ? 0 : c < .6 ? 1 : c < .84 ? 2 : 3, hit = st === 2; o.pose = 'chop'; o.step = st; o.dir = side;
      if (hit && !p.sw) { const f = foot(tr); for (let i = 0; i < 6; i++) CARFX.puffs.push({x: f[0] + sd * 3, y: f[1] - 5, vx: -sd * (10 + Math.random() * 40), vy: -30 - Math.random() * 50, t: 0, l: .35 + Math.random() * .3, s: i, c: i % 2 ? '#c99a62' : '#8a5a2b'}); try { if (nearMe(X, Y, 120)) sfx('thud'); } catch (e) {} }
      p.sw = hit; }
    else if (p.mode === 'water') { const c = ((now + p.i * 500) % 3600) / 3600, st = c < .2 ? 0 : c < .3 ? 1 : c > .92 ? 1 : 2 + (Math.floor(now / 260) % 2); o.pose = 'water'; o.step = st; o.dir = side;
      if (st >= 2 && now - (p.dropT || 0) > 90) { p.dropT = now; CARFX.puffs.push({x: X + sd * (20 + Math.random() * 2), y: Y - 6, vx: sd * (2 + Math.random() * 8), vy: 4, t: 0, l: .26, s: Math.floor(now / 90), c: Math.random() < .5 ? '#8fd0ff' : '#c9ecff'}); } }
    else if (p.mode === 'sweep') { const k = Math.floor((now + p.i * 400) / 300) % 4, st = [0, 1, 3, 1][k]; o.pose = 'sweep'; o.step = st; o.dir = side;
      if (k === 0 && !p.sw && Math.random() < .8) CARFX.puffs.push({x: X + sd * 17, y: Y - 1, vx: sd * 12, vy: -5, t: 0, l: .45, s: 2}); p.sw = k === 0; }
    return []; }
  /* ---------- BARNABY GOES FISHING (his ask: "make barnaby go to the actual fishing lake and leave when hes done with the actual fishing
     animation"): at a stop marked lake he walks to the end of the town's jetty and is gone from the town; at the lake he walks up its jetty,
     fishes like any other player there (the lake's own drawing of "the others fishing": cast, float, bite, reel), then walks back out. ---------- */
  const LK = {e: {i: 9001, npc: true, remote: true, loc: 102, x: 432, y: 450, dir: 'back', walk: false, phase: 900, path: [], act: null, ko: null, todo: null, fish: null}, path: [[432, 466], [432, 420], [449, 352]]};
  function lakePerson(m) { const p = BY.barnaby; LK.e.fish = null; if (!p || !p.ok || !p.plan || !m || m.loc !== 102 || homeTime(p)) return null;
    const now = (typeof serverNow === 'function' ? serverNow() : Date.now()) + (T.skew || 0), c = clockAt(p, now); if (!c.stop || !c.stop.lake) return null;
    const P = LK.path, sp = p.w.spd, seg = [Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])], L = seg[0] + seg[1], tw = L / sp, el = c.el, D = c.len, e = LK.e;
    const on = d => { d = Math.max(0, Math.min(L, d)); const k = d < seg[0] ? 0 : 1, f = k ? (d - seg[0]) / seg[1] : d / seg[0]; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f, k]; };
    let x, y, dir = 'right', walk = false;
    if (D < tw * 2 + 8) return null;
    if (el < tw) { const q = on(el * sp); x = q[0]; y = q[1]; dir = q[2] ? dirFrom(P[2][0] - P[1][0], P[2][1] - P[1][1]) : 'back'; walk = true; }
    else if (el > D - tw) { const q = on(L - (el - (D - tw)) * sp); x = q[0]; y = q[1]; dir = q[2] ? dirFrom(P[1][0] - P[2][0], P[1][1] - P[2][1]) : 'front'; walk = true; }
    else { x = P[2][0]; y = P[2][1]; const tf = el - tw, n = Math.floor(tf / 17), u = tf - n * 17, last = (D - tw) - el < 2.5;
      let bx = x + 30, by = y - 6 + (n * 5) % 9; for (let d = 34 + (n * 7) % 10; d >= 18; d -= 4) { try { if (lakeWet(x + d, by)) { bx = x + d; break; } } catch (e2) { break; } }
      const ph = last ? 'idle' : u < .8 ? 'charge' : u < 1.5 ? 'fly' : u < 10.5 ? 'wait' : u < 11.3 ? 'bite' : u < 14.6 ? 'fight' : 'idle';
      e.fish = {ph, bx: ph === 'idle' ? null : bx, by: ph === 'idle' ? null : by, fc: 'right', rd: 'twig'}; }
    e.x = x; e.y = y; e.dir = dir; e.walk = walk; e.loc = 102;
    try { if (FISH.rods && !FISH.rods[p.skin] && T.tips) FISH.rods[p.skin] = {'twig-side': T.tips}; } catch (e2) {}
    return {e, name: p.skin, dir, x, y, t: performance.now(), phase: e.phase, walk}; }
  if (typeof fishFrame === 'function') { const ff = fishFrame; fishFrame = function (m, people, dt, t, H, img) { let mine = null; try { mine = lakePerson(m); if (mine) people = people.concat([mine]); } catch (e) { console.warn('npcs lake', e); }
      const hits = ff.call(this, m, people, dt, t, H, img); try { if (mine && hits) hits.delete(mine); } catch (e) {} return hits; }; }
  if (typeof looksLike === 'function') { const ll = looksLike; looksLike = function (i) { return i === 9001 ? 'npc_barnaby' : ll.apply(this, arguments); }; }
  /* ---------- their day: stops and the walks between them, the same on every phone ---------- */
  function build() {
    T.grid = TOWNG; T.noTrees = false;
    for (const p of N) { const S = p.w.day.map(s => { const q = s.bench ? seatStand(s.bench[0], s.bench[1]) : s.near ? jobSpot(s) : s.at; let g = q; try { g = nearOk(-1, q[0], q[1]); } catch (e) {} return {s, at: g}; }), n = S.length;
      for (let k = 0; k < n; k++) { const a = S[k].at, b = S[(k + 1) % n].at; let path = null; try { path = townPath(a[0], a[1], b[0], b[1]); } catch (e) {}
        const line = [a, ...(path && path.length ? path : [b])]; let len = 0; const cum = [0];
        for (let i = 1; i < line.length; i++) { len += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); cum.push(len); }
        S[k].line = line; S[k].cum = cum; S[k].len = len; S[k].walk = len / p.w.spd; }
      S[0].arr = S[0].s.t;
      for (let k = 0; k < n; k++) { const nextT = k + 1 < n ? S[k + 1].s.t : DAY + S[0].s.t; S[k].dep = Math.max(S[k].arr + 3, nextT - S[k].walk); if (k + 1 < n) S[k + 1].arr = S[k].dep + S[k].walk; }
      p.plan = S; }
  }
  function clockAt(p, now) {   /* -> {x, y, dir, walk, stop (the stop they are AT, or null while walking)} */
    const S = p.plan; if (!S || !S.length) return {x: p.x, y: p.y, dir: 'front', walk: false, stop: null};
    let t = ((now / 1000) % DAY + DAY) % DAY; if (t < S[0].arr) t += DAY;
    let k = S.length - 1; for (let i = 0; i < S.length; i++) if (t < (i + 1 < S.length ? S[i + 1].arr : 1e9)) { k = i; break; }
    const q = S[k];
    if (t < q.dep) return {x: q.at[0], y: q.at[1], dir: q.s.dir || 'front', walk: false, stop: q.s, el: t - q.arr, len: q.dep - q.arr};
    const d = Math.min(q.len, (t - q.dep) * p.w.spd); if (d >= q.len || !q.len) { const e = q.line[q.line.length - 1]; return {x: e[0], y: e[1], dir: 'front', walk: false, stop: null}; }
    let i = 1; while (i < q.cum.length - 1 && q.cum[i] < d) i++;
    const a = q.line[i - 1], b = q.line[i], f = (d - q.cum[i - 1]) / Math.max(1e-6, q.cum[i] - q.cum[i - 1]);
    return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dir: dirFrom(b[0] - a[0], b[1] - a[1]), walk: true, stop: null};
  }
  /* ---------- GOING HOME FOR THE NIGHT (11 Dec, his ask: "make the NPCs go home for the night when it gets dark ... they should all walk in
     different directions and they walk out of the town"): as it gets dark each one walks to their own edge of the map and off it; in the
     morning they walk back in from there. A talk on the way gets a line about going home. ---------- */
  const HOME = {mabel: ['top', 280], gus: ['left', 420], wren: ['bottom', 288], otis: ['left', 80], nell: ['left', 720], barnaby: ['right', 170]};
  const HOMESAY = {mabel: [["That's me done. Home, feet up.", 'The oven goes on at four.'], ["I'm off to bed, love.", 'Bakers sleep when the sun does.']],
    gus: [["Too dark to swing an axe.", "I'm for my bed."], ['Home. Stew. Sleep.', 'In that order.']],
    wren: [['Mum says in when the lamps come on.', "The lamps are on. I checked. Twice."], ["I'm not tired.", "I'm going home anyway. But I'm not tired."]],
    otis: [['A mayor needs his sleep.', 'Eight hours. Nine, on a hard day.'], ['I shall retire for the evening.', 'That means bed.']],
    nell: [["Can't tell a leaf from a weed in this light.", "I'm away home."], ['Home to hang these up to dry.', 'Then sleep. Mostly sleep.']],
    barnaby: [['Turning in. Old habit, early nights.', "The bed still doesn't rock."], ["Dark's coming in. I'm for my bunk.", 'Goodnight to you.']]};
  const homeTime = p => { let f = .5; try { f = gameClock().f; } catch (e) { return false; } return f >= .8 + p.i * .005 || f < .245 + p.i * .004; };
  function exitOf(p) { if (p.exit) return p.exit; const [side, v] = HOME[p.w.id] || ['left', 300], X0 = 16 - MAPX, X1 = MAPW - MAPX - 17, Y0 = 30, Y1 = TOWNB() - 8; let best = null, bd = 1e9;
    if (side === 'left' || side === 'right') { for (let y = Y0; y <= Y1; y += 4) for (const d of [0, 4, 8]) { const x = side === 'left' ? X0 + d : X1 - d; if (townOk(x, y) && Math.abs(y - v) < bd) { bd = Math.abs(y - v); best = [x, y]; } }
      best = best || [side === 'left' ? X0 : X1, v]; return p.exit = {at: best, off: [side === 'left' ? X0 - 44 : X1 + 48, best[1]]}; }
    for (let x = X0; x <= X1; x += 4) for (const d of [0, 4, 8]) { const y = side === 'top' ? Y0 + d : Y1 - d; if (townOk(x, y) && Math.abs(x - v) < bd) { bd = Math.abs(x - v); best = [x, y]; } }
    best = best || [v, side === 'top' ? Y0 : Y1]; return p.exit = {at: best, off: [best[0], side === 'top' ? Y0 - 44 : Y1 + 40]}; }
  const along = (p, path, left) => { while (left > 0 && path.length) { const g = path[0], dd = Math.hypot(g[0] - p.x, g[1] - p.y); if (dd <= left) { p.x = g[0]; p.y = g[1]; left -= dd; path.shift(); } else { p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / dd * left; p.y += (g[1] - p.y) / dd * left; left = 0; } } };
  /* (17 Dec, his ask: "have them just run their cycles without spawning in with the first person") their day runs on the world's own clock, whoever is
     there. If you were not looking (you just joined, you were somewhere else) or the clock jumped (the town slept, the world's time arrived), each one
     is simply put where the clock says. They only walk in from the edge, or home to it, when it happens in front of you. */
  function jumped(now) { const pn = performance.now(), was = T.seen, d = was ? Math.abs((now - was.now) - (pn - was.pn)) : 1e9, sk = (typeof DN !== 'undefined' && (DN.skew || 0) + '|' + DN.hold) || 0, r = !was || pn - was.pn > 1500 || d > 3000 || sk !== was.sk; T.seen = {now, pn, sk}; return r; }
  function snap() { for (const p of N) { if (!p.ok || (T.talk && T.talk.p === p)) continue; const h = homeTime(p); p.init = true; p.away = h; p.hm = null; p.back = null; p.hold = 0; p.walk = false; if (h) { p.stop = null; p.mode = 'idle'; } } }
  function step(dt) {
    if (typeof TOWNG === 'undefined' || !TOWNG) return; if (T.grid !== TOWNG || (T.noTrees && trees().length)) build();
    const now = (typeof serverNow === 'function' ? serverNow() : Date.now()) + (T.skew || 0), me = WL.me;
    if (jumped(now)) snap(); let routes = 1;   /* one new route a picture at most */
    for (const p of N) { if (!p.ok) continue; const c = clockAt(p, now);
      if (homeTime(p)) { if (!p.init) p.away = true; p.init = true; p.stop = null; p.mode = 'idle'; p.back = null;
        if (!p.away) { if (p.hold) { p.walk = false; if (T.talk && T.talk.p === p) { if (me) p.dir = dirFrom(me.x - p.x, me.y - p.y); } else if (performance.now() > p.hold) { p.hold = 0; p.hm = null; } }
          else { if (!p.hm) { const E = exitOf(p); let q = null; try { q = townPath(p.x, p.y, E.at[0], E.at[1]); } catch (e) {} p.hm = {path: [...(q && q.length ? q : [E.at]), E.off]}; }
            along(p, p.hm.path, p.w.spd * 1.15 * dt); p.walk = true; if (!p.hm.path.length) { p.away = true; p.hm = null; p.walk = false; } } }
        p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; p.e.walk = p.walk; continue; }
      if (p.away || p.hm) { if (p.away) { const E = exitOf(p); p.x = E.at[0]; p.y = E.at[1]; } p.away = false; p.hm = null; p.hold = 0; p.back = {path: null, at: 0}; }   /* morning: back in from where they left */
      p.init = true;
      if (p.hold) { p.walk = false; if (T.talk && T.talk.p === p) { if (me && p.mode !== 'sit') p.dir = dirFrom(me.x - p.x, me.y - p.y); } else if (performance.now() > p.hold) { p.hold = 0; p.back = {path: null, at: 0}; } }
      else if (p.back) { const B = p.back, d = Math.hypot(c.x - p.x, c.y - p.y); p.stop = null; p.mode = 'idle';
        if (d < 5) { p.back = null; } else { if ((!B.path || !B.path.length) && routes-- > 0) { let q = null; try { q = townPath(p.x, p.y, c.x, c.y); } catch (e) {} B.path = q && q.length ? q : [[c.x, c.y]]; }   /* (17 Dec) only when the last route is walked: six people planning anew every 1.5 s was a stutter */
          let left = BACK * dt; while (left > 0 && B.path && B.path.length) { const g = B.path[0], dd = Math.hypot(g[0] - p.x, g[1] - p.y); if (dd <= left) { p.x = g[0]; p.y = g[1]; left -= dd; B.path.shift(); } else { p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / dd * left; p.y += (g[1] - p.y) / dd * left; left = 0; } }
          p.walk = true; } }
      if (!p.hold && !p.back) { p.x = c.x; p.y = c.y; p.dir = c.dir; p.walk = c.walk; p.stop = c.stop; p.el = c.el || 0; p.mode = !c.stop ? 'idle' : c.stop.bench ? 'sit' : c.stop.do || 'idle'; }
      p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; p.e.walk = p.walk; }
  }
  /* two of them are really standing (or sitting) together right now */
  const talking = p => { const o = p.stop && p.stop.with && BY[p.stop.with]; return !!o && !p.hold && !o.hold && !!o.stop && Math.hypot(o.x - p.x, o.y - p.y) < 48; };
  /* (11 Dec, his ask) players sit on the benches too: the game's own seats (wlSit, key bn<bench>_<seat>), so everyone in the town sees it */
  const seatUser = (b, i) => { try { return wlAll().some(q => q.seat && q.seat.k === 'bn' + b + '_' + i); } catch (e) { return false; } };
  const seatNpc = (b, i) => N.some(p => p.ok && p.mode === 'sit' && p.stop && p.stop.bench && p.stop.bench[0] === b && p.stop.bench[1] === i);
  window.benchSeat = k => { const [b, i] = k.slice(2).split('_').map(Number); return {stand: seatStand(b, i), sit: seat(b, i), din: 'front', dout: 'front', lift: 3, sortY: BENCH[b][1] + 21, dur: .38, hall: true}; };
  window.benchTap = (m, x, y) => { const b = BENCH.findIndex(q => x > q[0] - 2 && x < q[0] + 46 && y > q[1] - 8 && y < q[1] + 24); if (b < 0) return false;
    let i = x < BENCH[b][0] + 22 ? 0 : 1; const busy = j => seatUser(b, j) || seatNpc(b, j); if (busy(i)) i = 1 - i; if (busy(i)) { wlSay('Someone is already there.'); return true; }
    const s = seatStand(b, i); let g = s; try { g = nearOk(-1, s[0], s[1]); } catch (e) {} wlGo(m, g[0], g[1], () => wlSit(m, 'bn' + b + '_' + i)); return true; };
  function drawOf(p, now) { const o = {e: p.e, p, name: p.skin, dir: p.dir, x: p.x, y: p.y, t: now, phase: p.e.phase, walk: p.walk};
    if (p.mode === 'sit' && p.stop && p.stop.bench && !seatUser(p.stop.bench[0], p.stop.bench[1])) { const q = seat(p.stop.bench[0], p.stop.bench[1]); o.x = q[0]; o.y = q[1]; o.pose = 'sit'; o.dir = 'front'; o.walk = false; o.sortY = BENCH[p.stop.bench[0]][1] + 21; }
    else if (p.mode === 'bend' && !p.hold && Math.floor((now + p.i * 700) / 1500) % 3 < 2) { o.pose = 'bend'; o.dir = p.dir === 'left' ? 'left' : 'right'; }
    return o; }
  const inTown = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc < 0; };
  { const ds = drawScene; drawScene = function (people, occ, img, objs) {
      if (people && occ && typeof TOWN !== 'undefined' && occ === TOWN.occ && inTown()) { const now = performance.now(), dt = Math.min(.1, (now - (T.last || now)) / 1000); T.last = now;
        let mine = null; try { step(dt); const live = N.filter(p => p.ok && p.plan && !p.away && !(p.mode === 'lake' && !p.hold && !p.back && !p.walk)); if (live.some(p => p.walk && p.x > cam.x - 12 && p.x < cam.x + cam.lw + 12 && p.y > cam.y - 4 && p.y < cam.y + cam.lh + 40)) window.FOLK_MOVE = now; mine = live.map(p => drawOf(p, now)); people = people.concat(mine);
          const extra = []; for (const o of mine) for (const q of props(o.p, now, o)) extra.push(q);
          if (T.stump) { if (now > T.stump.until) T.stump = null; else extra.push({img: prop(STUMP), x: T.stump.x, y: T.stump.y, base: T.stump.base}); } if (T.bench) for (const b of BENCH) extra.push({img: T.bench, x: b[0], y: b[1], base: b[1] + 20});
          for (const p of live) if (talking(p)) { const o = BY[p.stop.with], first = p.i < o.i, turn = Math.floor(now / 1700) % 2 === 0; if (first === turn) { const q = p.mode === 'sit' ? seat(p.stop.bench[0], p.stop.bench[1]) : [p.x, p.y]; extra.push({img: bubble(), x: Math.round(q[0]) - 5, y: Math.round(q[1]) - 47 + (Math.floor(now / 420) % 2), base: q[1] + 40}); } }
          objs = (objs || []).concat(extra); } catch (e) { console.warn('npcs', e); }
        const r = ds.call(this, people, occ, img, objs); for (const p of N) p.hit = null; if (mine && r) for (const o of mine) o.p.hit = r.get(o) || null; return r; }
      return ds.call(this, people, occ, img, objs); }; }

  /* ---------- PARKVILLE (29 Dec 2026) ----------
     Chris: "I want more references to Parkville in the town. Once you've spoken to the real estate agent, that should trigger the Parkville references from the NPCs."
     The agent has been met (agentTalk in island/park.js leaves the mark): the first talk with each of them after that is about it, and later about one in four. dog: Gus's dog came home (island/parkfun.js). eye: the stone from the beach is in your pocket */
  const PKT = {
    mabel: {first: ["You've been to Parkville, haven't you. You've got that look.", 'The one in the green jacket. Did you get the smile?'], more: [['They asked me to open a bakery out in Parkville.', 'I said does it have my oven. It does not.'], ['I took the bus out there once, for the fountain.', 'I threw in a coin and wished for new knees.', "Don't bother."], ['The houses all have lawns, you know. LAWNS.', 'Who has time for a lawn?'], ["There's a phone box out there that rings.", "I don't answer phones I don't know."]],
      eye: [['You feel cold, dear. No, not cold.', "You feel like a cellar.", "Have a loaf."]]},
    gus: {first: ['Parkville, was it.', 'I cut the wood for half those houses.', 'The half that creaks.'], more: [['They planted cherry trees out there. In rows.', "Trees don't stand in rows."], ['Went out to Parkville looking for my dog, years back.', 'Put up some posters. Nobody rang.'], ["There's a hill in Parkville with a road through it.", 'I carried the props for that tunnel. My back remembers.'], ["Some old stones out there in the woods.", "I was asked to clear them. I said no.", "The axe didn't like it."]],
      eye: [["What's in your pocket?", '...', "Don't tell me."]]},
    wren: {first: ['You went to PARKVILLE? On the BUS?', "I'm not allowed on the bus.", "I've been on the bus."], more: [["There's a maze in Parkville and there's something in the middle.", "I'm not telling you what.", "It's a gnome."], ['One of the gnomes in Parkville moves.', 'Nobody believes me about that either.'], ['The drive-in shows a monster film EVERY night.', "I watch it from behind the hedge. It's free behind the hedge."], ['There is a duck in the Parkville pond at midnight.', 'A really, REALLY big one.'], ['I got a basket from the middle of the court once.', 'Nobody saw. It still counts.']],
      eye: [['Why is your pocket glowing?', "It's not? Okay.", "It is though."]]},
    otis: {first: ['Ah, you have been to our charming suburb.', 'I founded it. I was asleep at the time, but I signed something.'], more: [['Parkville is technically in my care.', 'I visit whenever there is a ribbon.'], ['Twenty fine houses for sale out there.', "I'd buy one myself, but then who would govern this lamp post?"], ['I am told a Parkville house costs thirty five thousand coins.', 'I am also told I do not have thirty five thousand coins.'], ['The people of Parkville live in caravans by the river.', 'They sold their houses to the estate agent. Very smooth, that one.']],
      eye: [['Do you mind not standing so close?', "It's not you. It's whatever is behind you."]]},
    nell: {first: ['You smell of cut grass. Parkville, then.', "They've a community garden out there. I gave them the seeds."], more: [['The sunflowers in Parkville all face the same way.', "It isn't always the sun."], ['I like the river out past Parkville.', 'Nobody stops you to sell you a house there.'], ["There's a ring of old stones in the Parkville woods.", 'Nothing I plant near it will come up.', 'I stopped trying.']],
      eye: [['...', 'Put it back where it came from.', "I don't know what I mean. I just felt I should say it."]]},
    barnaby: {first: ['Parkville! They built a lighthouse on a lake.', 'A lighthouse. On a lake.'], more: [['There is good fishing off the long jetty in Parkville.', "Don't tell Joe. He'll put the prices up."], ['That lighthouse in Parkville. I offered to run it.', 'They said it runs itself. Nothing runs itself.'], ['Things wash up on that beach in Parkville.', 'From where? It is a lake.', 'Exactly.'], ["Somebody buried a chest out by the lighthouse shore.", "I'd know Pete's digging anywhere. Shallow."]],
      eye: [['I have seen that look on a man before.', 'He picked something up off a beach too.', 'Threw it back nine times.']]}};
  const DOGS = ["He's asleep by my stove. Biscuit. Right now.", "Eleven years. I'd stopped putting his bowl out.", "I'm not crying. It's sap."], dogs2 = [["Biscuit's back at work.", 'He carries one stick. Very slowly.'], ['The dog snores.', 'Best sound in the world.']];
  const wal = () => (typeof WALLET !== 'undefined' && WALLET.raw) || {};
  function parkTalk(p, n) { const id = p.w.id, K = PKT[id], W = wal(); if (!K) return null; const once = (k, L) => { if (lsG(k + id)) return null; lsS(k + id, '1'); return L; };
    if (id === 'gus' && W.pf && W.pf.dog) { const L = once('m2_npc_dog_', DOGS); if (L) return L; if (Math.random() < .2) return dogs2[Math.floor(Math.random() * dogs2.length)]; }
    if (lsG('m2_pk_agent') !== '1' && !W.pk) return null; const L = once('m2_npc_pk_', K.first); if (L) return L;
    const s = W.eye | 0; if (s >= 1 && s < 4) { const e = once('m2_npc_eye' + s + '_', K.eye[0]); if (e && Math.random() < .7) return e; }
    if (Math.random() > .26) return null; const c = K.more.map((q, i) => ({q, k: 'pk' + i})).filter(o => !p.said.includes(o.k)); if (!c.length) return null; const o = c[Math.floor(Math.random() * c.length)]; p.said.push(o.k); if (p.said.length > 9) p.said.shift(); return o.q; }

  /* ---------- talking: their own life first; a hint only now and then ---------- */
  function pick(p) { const w = p.w, id = w.id, n = +lsG('m2_npc_n_' + id) || 0; lsS('m2_npc_n_' + id, String(n + 1));
    if (!n) return w.first;
    { const L = parkTalk(p, n); if (L) return L; }
    if (p.hm) { const H = HOMESAY[id] || []; if (H.length) return H[Math.floor(Math.random() * H.length)]; }   /* on the way home for the night */
    const fresh = (pool, tag) => { const c = pool.map((L, i) => ({L, k: tag + i})).filter(o => !p.said.includes(o.k)); if (!c.length) return null; const o = c[Math.floor(Math.random() * c.length)]; p.said.push(o.k); if (p.said.length > 9) p.said.shift(); return o.L; };
    const since = n - (+lsG('m2_npc_h_' + id) || 0);
    if (n >= HINT.after && since >= HINT.gap && Math.random() < HINT.odds) { const L = fresh(w.hint, 'h'); if (L) { lsS('m2_npc_h_' + id, String(n)); return L; } }
    const tag = p.stop && p.stop.tag, here = tag && w.at[tag], hr = w.hour[hour()], r = Math.random();
    return (here && r < .4 && fresh(here, 'a' + tag)) || (hr && r > .82 && fresh(hr, 't' + hour())) || fresh(w.life.concat(w.folk), 'l') || w.life[Math.floor(Math.random() * w.life.length)]; }
  function line() { const K = T.talk; try { sfx('pip'); } catch (e) {} sayLine(K.L[K.i]); }
  function talk(p) { const m = WL.me; if (T.talk || performance.now() < T.cool || typeof sayLine !== 'function' || !inTown() || m.ko || m.car || m.ab) return;
    m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(p.x - m.x, p.y - m.y); try { netMove(); } catch (e) {}
    const L = pick(p); p.hold = performance.now() + 6e5; p.back = null; T.want = null; T.talk = {p, L, i: 0}; line(); }
  function end() { const K = T.talk; if (!K) return; T.talk = null; T.cool = performance.now() + 500; K.p.hold = performance.now() + 900; try { sayOff(); } catch (e) {} }
  function next() { const K = T.talk; if (!K) return; if (typeof sayTyping === 'function' && sayTyping()) { sayFinish(); return; } if (++K.i < K.L.length) { line(); return; } end(); }
  function go(p) { const m = WL.me, d = Math.hypot(p.x - m.x, p.y - m.y); if (d < NEAR + 6) { talk(p); return; }
    p.hold = performance.now() + 25000; p.back = null; T.want = p; const a = p.mode === 'sit' ? Math.PI / 2 : Math.atan2(m.y - p.y, m.x - p.x); let q = [p.x + Math.cos(a) * 22, p.y + Math.sin(a) * 10]; try { q = nearOk(-1, q[0], q[1]); } catch (e) {}
    wlGo(m, q[0], q[1], () => { if (T.want === p) talk(p); });
    if (T.want === p && !T.talk && !m.path.length) { if (d < 90) talk(p); else { p.hold = 0; T.want = null; } } }   /* no way to that spot: talk from here if close */
  const nearest = () => { const m = WL.me; let best = null, bd = NEAR; for (const p of N) { if (!p.ok || !p.plan || p.away) continue; const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; best = p; } } return best; };
  cv.addEventListener('pointerdown', e => { if (!inTown() || WL.fading || document.querySelector('.modal.on')) return;
    if (T.talk) { e.stopImmediatePropagation(); next(); return; }
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, u = S / DPR; let best = null, bd = 1e9;   /* (11 Dec, his catch: a tap did not always start the talk) the whole body counts now, head to feet, with a little room round it */
    for (const p of N) { const q = p.scr; if (!q || p.away) continue; const dx = Math.abs(q.x - px), dy = Math.abs(q.y + 11 * u - py); if (dx < 13 * u && dy < 17 * u && dx + dy < bd) { bd = dx + dy; best = p; } }
    if (best && !WL.me.ko) { e.stopImmediatePropagation(); WL.sel = null; try { wlMenu(); } catch (x) {} go(best); } }, true);

  /* ---------- the round talk button, and their names ---------- */
  const btn = rndBtn('npcBtn', 'chat', 'Talk');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (T.talk) { next(); return; } const p = inTown() && nearest(); if (p) talk(p); });
  function tick() { const m = WL.me, K = T.talk;
    if (T.want && !T.talk && inTown() && !T.want.away && Math.hypot(T.want.x - m.x, T.want.y - m.y) < NEAR && !m.path.length) talk(T.want);   /* walked up to them another way */
    for (const p of N) { const h = inTown() && p.hit; p.scr = h ? {x: (h.cx - (cam.fx || 0)) * S / DPR, y: (h.top - (cam.fy || 0)) * S / DPR} : null; }   /* (11 Dec, his call) no names over their heads */
    if (K && (!inTown() || Math.hypot(K.p.x - m.x, K.p.y - m.y) > 60 || m.ko)) end();   /* walked off mid-sentence */
    const show = inTown() && !m.car && !m.ko && !document.querySelector('.modal.on') && (!!T.talk || !!nearest());
    if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
    if (!btn.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); }
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) { const dv = $('#deliverBtn'); btn.style.bottom = (b + (dv && dv.classList.contains('on') ? 188 : 94)) + 'px'; } } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; }
  setInterval(() => { if (scene !== scenes.town) { if (btn.classList.contains('on')) btn.classList.remove('on'); if (T.talk) end(); } }, 400);
  /* the lab: npcLab() lists them now; npcLab(s) jumps the town's day to second s (0-300) so you can look at any part of it */
  window.npcDbg = {BENCH, T, N, pick};
  window.npcLab = at => { if (at != null) { const now = typeof serverNow === 'function' ? serverNow() : Date.now(); T.skew = at * 1000 - (now % (DAY * 1000)); for (const p of N) { p.hold = 0; p.back = null; } }
    return N.map(p => ({id: p.w.id, ok: p.ok, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, walk: p.walk, mode: p.mode, tag: p.stop && p.stop.tag, hold: !!p.hold, back: !!p.back, plan: p.plan && p.plan.map(s => [Math.round(s.arr), Math.round(s.dep), s.s.tag || s.s.do || ''].join(' '))})); };
})();
