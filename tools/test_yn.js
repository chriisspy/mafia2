// node tools/test_yn.js : the "You're Next" server ops (functions/yn.js) against a pretend wallet
const W = {}; let now = 1e12; const realNow = Date.now; Date.now = () => now;
const bad = m => { throw new Error(m); }, tx = async (uid, fn) => { const w = W[uid] || (W[uid] = { c: 100, kit: { qi: [] } }); const c = JSON.parse(JSON.stringify(w)); const r = fn(c); W[uid] = c; return r; };
const flags = [], O = require('../functions/yn.js')({ tx, bad, flag: async (u, m) => flags.push(m), dayKey: () => 'D' + Math.floor(now / 864e5) });
let ok = 0, no = 0; const t = (n, c) => { c ? ok++ : (no++, console.log('FAIL', n)); }, err = async p => { try { await p; return ''; } catch (e) { return e.message; } };
(async () => {
  t('pick needs keepsakes', await err(O.ynPick('a', { k: 'help' })) === 'Not yet.');
  t('bad pick', await err(O.ynPick('a', { k: 'x' })) === 'Bad pick.');
  W.a.kit.qi = ['creepnote', 'yndiary', 'ynribbon', 'ynring', 'ynlamp'];
  t('start needs a pick', await err(O.ynStart('a')) === 'Not yet.');
  t('pick', (await O.ynPick('a', { k: 'kill' })).p === 'kill');
  t('pick is final', (await O.ynPick('a', { k: 'help' })).p === 'kill' && W.a.yn.p === 'kill');
  t('win with no fight', await err(O.ynWin('a')) === 'No fight.');
  await O.ynStart('a'); now += 5000; t('far too quick', await err(O.ynWin('a')) === 'Far too quick.' && flags.length === 1);
  now += 40000; t('too quick', await err(O.ynWin('a')) === 'Too quick.' && flags.length === 1);
  now += 30000; const r = await O.ynWin('a'); t('win pays once', r.got && r.coins === 10000 && W.a.c === 10100 && W.a.yn.w === 1);
  const r2 = await O.ynWin('a'); t('second win pays nothing', !r2.got && r2.coins === 0 && W.a.c === 10100);
  t('start after a win does not re-arm', (await O.ynStart('a')).w === 1 && !W.a.yn.t);
  t('kill gives the outfit and the shovel, once', W.a.own.postman === 1 && W.a.kit.qi.filter(q => q === 'ynshovel').length === 1);
  t('mail needs the help ending', await err(O.ynMail('a')) === 'Not yet.');
  W.b = { c: 0, kit: { qi: ['ynribbon', 'ynring', 'ynlamp'] } }; await O.ynPick('b', { k: 'help' }); t('mail needs the win', await err(O.ynMail('b')) === 'Not yet.');
  await O.ynStart('b'); now += 90000; await O.ynWin('b'); const m1 = await O.ynMail('b'); t('mail pays 150', m1.got === 150 && W.b.c === 10150);
  t('mail once a day', await err(O.ynMail('b')) === 'Already collected today.' && W.b.c === 10150);
  t('help gives no outfit', !(W.b.own && W.b.own.postman) && !W.b.kit.qi.includes('ynshovel'));
  now += 864e5; t('mail next day', (await O.ynMail('b')).got === 150 && W.b.c === 10300);
  t('dig needs the kill ending', await err(O.ynDig('b')) === 'Not yet.');
  { const c0 = W.a.c; let sum = 0, bad0 = false; for (let i = 0; i < 3; i++) { const d = await O.ynDig('a'); if (!(d.got === 0 || (d.got >= 40 && d.got <= 120)) || d.n !== i + 1) bad0 = true; sum += d.got; } t('three digs a day, coins or dirt', !bad0 && W.a.c === c0 + sum);
    t('no fourth dig', await err(O.ynDig('a')) === 'Nothing left to dig today.' && W.a.c === c0 + sum); now += 864e5; t('digs again next day', (await O.ynDig('a')).n === 1); }
  console.log(ok + ' passed, ' + no + ' failed'); Date.now = realNow; process.exit(no ? 1 : 0);
})();
