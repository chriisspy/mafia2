"""THE LAB'S OWN BANK (24 Dec 2026, his ask: "allow me to give myself coins, max pickaxes, max rods, everything"). Puts the game's server code (functions/*.js +
catalog.json) into one file the LAB page can run by itself: labsrvcode.js (labsrv.js runs it, with a pretend database kept on the phone).
The live game never loads it. coins.js (buying with real money) is left out. Run by tools/make_lab.py; for the lab on this computer: python -I tools/make_labsrv.py"""
import io, os, json
rd = lambda p: io.open(p, encoding='utf-8').read()
out = ["/* made by tools/make_labsrv.py from functions/: do not edit. The LAB only. */\nwindow.LABSRV_CODE = {\n"]
for n in sorted(os.listdir('functions')):
    if n == 'catalog.json': out.append("'./catalog.json': function (module) { module.exports = " + json.dumps(json.loads(rd('functions/' + n)), ensure_ascii=False, separators=(',', ':')) + "; },\n")
    elif n.endswith('.js') and n != 'coins.js': out.append("'./" + n + "': function (module, exports, require, global, Buffer, self) {\n" + rd('functions/' + n) + "\n},\n")
out.append("};\n")
s = ''.join(out)
if not os.path.exists('labsrvcode.js') or rd('labsrvcode.js') != s: io.open('labsrvcode.js', 'w', encoding='utf-8', newline='\n').write(s)
print('labsrvcode.js', len(s) // 1024, 'KB')
