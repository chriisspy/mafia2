"""THE FULL GAME ON THE PHONE LAB (23 Dec 2026, his ask: "update the phone link/lab so i can play this full game on my phone in the testing lab").
Makes lab.html + lab/*.js out of the working files: the whole game as it is on this computer, on a page of its own next to the live one. The live game's files
(index.html, *.js in the root) are NOT touched by it, so they do not have to be pushed for him to try something.
  what is the lab's own:  the game's scripts (lab/), lab/version.txt, everything it remembers on the phone (keys start with "lab:"), its own signed-in nobody
                          lab-world.html + lab/w/*.js: the 3D world's page and scripts (28 Dec 2026: the live game uses island/ and island-test.html now, a push of those would change it)
  what it shares:         the pictures and data in assets/ and island/, sw.js. A picture that is CHANGED needs its own copy here too (lab/map.png)
It always runs as the lab does on this computer (LAB and LABLOCAL on): pretend coins, "Unlock all", the test tabs.
RUN:  python -I tools/asset_versions.py  then  python -I tools/make_lab.py   (from the game folder), then push lab.html lab-world.html lab/ and any NEW assets (never a changed one, never island/*.js)."""
import os, re, io, hashlib, subprocess, shutil, json
rd = lambda p: io.open(p, encoding='utf-8', newline='').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8', newline='').write(s)
os.makedirs('lab', exist_ok=True)
exec(compile(rd('tools/make_labsrv.py'), 'make_labsrv.py', 'exec'), {})   # the lab's own bank: labsrvcode.js out of functions/
h = rd('index.html')
def one(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:80]); h = h.replace(a, b)
# both ways the page asks for a script: 'x.js' in the list, 'x.js?v=' on its own (24 of those were missed once: the live page then ran the live game's old ones)
PICK = r"'((?:functions/)?[a-z0-9]+\.js)(\?v=)?'"
names = sorted({m[0] for m in re.findall(PICK, h)} - {'sw.js'})
# and the ones the scripts ask for themselves (mine, market, deadletter, functions/npcshop, functions/minegen)
seen = set()
while set(names) - seen:
    for n in sorted(set(names) - seen):
        seen.add(n)
        if os.path.exists(n): names += [m for m in re.findall(r"'((?:functions/)?[a-z0-9]+\.js)'", '\n'.join(l for l in rd(n).split('\n') if 'addScript(' in l)) if m not in names]
names = sorted(n for n in set(names) if os.path.exists(n))
assert len(names) > 55, len(names)
build = re.search(r"const BUILD='(\d+)';", h).group(1)
SHIM = """<meta name="robots" content="noindex,nofollow">
<style>#top{display:none!important}</style>
<script>/* the lab remembers things apart from the live game: same phone, other keys (the 3D world's own keys are shared with its pages) */
window.LABSTORE=(()=>{const K=k=>/^m2_(cam|again|hutin)$/.test(k)?k:'lab:'+k,L=window.localStorage;return{getItem:k=>L.getItem(K(k)),setItem:(k,v)=>L.setItem(K(k),v),removeItem:k=>L.removeItem(K(k))};})();</script>
"""
own = lambda s: re.sub(r'\blocalStorage\.(getItem|setItem|removeItem)\(', r'LABSTORE.\1(', s)
h = own(h)
assert 'localStorage' not in re.sub(r'/\*.*?\*/', '', h, flags=re.S), 'a use of localStorage the lab does not know'
h = re.sub(PICK, lambda m: "'lab/" + os.path.basename(m[1]) + (m[2] or '') + "'" if m[1] in names else m[0], h)
assert len({os.path.basename(n) for n in names}) == len(names)
one('src="icons.js', 'src="lab/icons.js')
one('src="icons2.js', 'src="lab/icons2.js')
one("fetch('version.txt?", "fetch('lab/version.txt?")
one("const LAB=/[?&]lab\\b/.test(location.search);", "const LAB=true;")
h, n = re.subn(r"const LABLOCAL=LAB&&/\^\(localhost[^\n]*?\.test\(location\.hostname\)", "const LABLOCAL=true", h); assert n == 1
one("getItem('m2lab_scene')||'cabin'", "getItem('m2lab_scene')||'town'")
one("name=nm?'p'+nm:'[DEFAULT]'", "name='lab'+(nm||'')")
one("(nm?firebase.initializeApp(FB_CFG,name):firebase.initializeApp(FB_CFG))", "firebase.initializeApp(FB_CFG,name)")
# whatever asks for a script gets the lab's own (addScript lives in index.html since 23 Dec 2026)
one('function addScript(src){return ', "function addScript(src){src=/^lab\\//.test(src)?src:'lab/'+src.split('/').pop();return ")
i = h.index('<title>'); h = h[:i] + SHIM + h[i:]
bad = set(re.findall(r'''["'`]((?:functions/)?[A-Za-z0-9_-]+\.js)\b''', re.sub(r'/\*.*?\*/', '', h, flags=re.S))) - {'sw.js'} - {n for n in ('portraits.js',) if not os.path.exists(n)}   # portraits.js: the game runs without it
assert not bad, ('still from the live game', bad)
# PICTURES AND DATA THAT CHANGED since the last commit (31 Dec 2026): the live game reads the same files, so the lab gets its own copy of each in lab/a/ and
# a small switch (SWAP) that hands them out: every <img>, new Image() and fetch() of one of them goes to the copy. They themselves are NOT pushed for the lab.
chg = sorted(l for l in subprocess.run(['git', 'diff', '--name-only', '--diff-filter=M', 'HEAD', '--', 'assets', 'island'], capture_output=True, text=True, check=True).stdout.split('\n')
             if l and not l.endswith('.js'))
for d, _, fs in os.walk('lab/a'):   # copies nobody needs any more go (only this script writes in lab/a)
    for f in fs:
        q = os.path.join(d, f).replace('\\', '/')
        if q[6:] not in chg: os.remove(q)
for q in chg:
    os.makedirs(os.path.dirname('lab/a/' + q), exist_ok=True); shutil.copyfile(q, 'lab/a/' + q)
SWAP = '' if not chg else '''<script>/* pictures the lab has newer than the live game: its own copies (tools/make_lab.py) */
(()=>{const T=%s,R=/((?:assets|island)\\/[^?#'")]+)((?:\\?[^#]*)?)/;
const to=u=>{if(typeof u!=='string'||u.includes('lab/a/'))return u;const m=R.exec(u);return m&&T[m[1]]?'lab/a/'+m[1]+'?v='+T[m[1]]+(/[?&]fresh/.test(m[2])?'&fresh=1':''):u;};
const P=HTMLImageElement.prototype,D=Object.getOwnPropertyDescriptor(P,'src');Object.defineProperty(P,'src',{...D,set(u){D.set.call(this,to(u));}});
const A=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){return A.call(this,k,this.tagName==='IMG'&&k==='src'?to(v):v);};
const F=window.fetch;window.fetch=(u,o)=>F.call(window,to(u),o);window.LABSWAP=T;})();</script>
''' % json.dumps({q: hashlib.md5(open(q, 'rb').read()).hexdigest()[:6] for q in chg}, separators=(',', ':'))
i = h.index('<title>'); h = h[:i] + SWAP + h[i:]
def css(t):   # a changed picture named in a style or in written HTML never passes the switch: name the copy
    for q in chg:
        v = hashlib.md5(open(q, 'rb').read()).hexdigest()[:6]
        t = re.sub(r'''((?<!= )url\(["']?|<img[^>]*? src=["']?)(?:\.\./)?''' + re.escape(q) + r'''(\?v=[0-9a-z]+)?''', lambda m: m[1] + 'lab/a/' + q + '?v=' + v, t)
    return t
h = css(h)
wr('lab.html', h)
for n in names + ['icons.js', 'icons2.js']:
    s = own(rd(n))
    if n == 'daynight.js':   # the time bar is here too, shut to a small clock until it is tapped
        a = "  document.body.appendChild(bar);const rg="; assert s.count(a) == 1
        s = s.replace(a, "  document.body.appendChild(bar);const st_=document.createElement('style');st_.textContent='#dnBar:not(.o)>*:not(:first-child){display:none!important}#dnBar:not(.o) #dnClock{min-width:0!important}#dnBar:not(.o) #dnClock{font-size:0}#dnBar:not(.o) #dnClock:after{content:\"TEST\";font-size:11px;letter-spacing:1px;opacity:.7}#dnBar.o{left:50%!important}';document.head.appendChild(st_);bar.style.top='calc(2px + env(safe-area-inset-top))';bar.style.left='28%';bar.firstChild.addEventListener('click',()=>bar.classList.toggle('o'));const rg=")
        s, k = re.subn(r"const TEST=/[^\n]*?\.test\(location\.hostname\);", "const TEST=true;", s); assert k == 1
    if n == 'decor.js':   # the list of decorations too: the Golden chest is in it, the live game does not know it yet (24 Dec 2026)
        a = "fetch('assets/decor/decor.json?v='+BUILD)"; assert s.count(a) == 1
        J = rd('assets/decor/decor.json'); wr('lab/decor.json', J); s = s.replace(a, "fetch('lab/decor.json?v=%s')" % hashlib.md5(J.encode()).hexdigest()[:6])
    if n == 'crab.js':   # the bosses' measurements are the lab's own copy: the live game reads the one in assets/ (23 Dec 2026: the giant's eyes moved)
        a = "fetch(v('bosses.json') + q(v('bosses.json')))"; assert s.count(a) == 1
        J = rd('assets/bosses/bosses.json'); wr('lab/bosses.json', J); s = s.replace(a, "fetch('lab/bosses.json?v=%s')" % hashlib.md5(J.encode()).hexdigest()[:6])
    s = s.replace('island-test.html', 'lab-world.html')
    if n == 'w3d.js':
        a = "g('island/' + n + q)"; assert s.count(a) == 1; s = s.replace(a, "g((/\\.js$/.test(n) ? 'lab/w/' : 'island/') + n + q)")
    if n == 'forest.js':   # Pip's map: changed 28 Dec 2026, the live game still has the old one
        a = "'assets/forest/map.png'"; assert s.count(a) == 1; J = open('assets/forest/map.png', 'rb').read(); open('lab/map.png', 'wb').write(J)
        s = s.replace(a, "'lab/map.png?v=%s'" % hashlib.md5(J).hexdigest()[:6])
    wr('lab/' + os.path.basename(n), css(s))
# the 3D world: its page and all its scripts, the lab's own
os.makedirs('lab/w', exist_ok=True); W = rd('island-test.html')
for a, b in (('src="island/loader.js"', 'src="lab/w/loader.js"'), ("'<script src=\"island/'+f+'.js?v='", "'<script src=\"lab/w/'+f+'.js?v='"), ("u=el.src.replace(/^.*?island\\//,'island/')", "u=el.src.replace(/^.*?lab\\/w\\//,'lab/w/')")):
    assert W.count(a) == 1, (W.count(a), a); W = W.replace(a, b)
i = W.index('<title>') if '<title>' in W else W.index('<script'); W = W[:i] + SWAP + W[i:]
wr('lab-world.html', css(W.replace('island-test.html', 'lab-world.html')))
for f in os.listdir('island'):
    if f.endswith('.js'): wr('lab/w/' + f, css(rd('island/' + f).replace('island-test.html', 'lab-world.html')))
wr('lab/version.txt', build)
left = [n for n in names if re.search(r'\blocalStorage\b', re.sub(r'/\*.*?\*/|//[^\n]*', '', rd('lab/' + os.path.basename(n)), flags=re.S))]
print(len(chg), 'changed pictures copied to lab/a |', len(names), 'scripts, build', build, '| still on the shared store:', left)
