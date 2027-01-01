"""MAFIA 2 icons, second set (31 Dec 2026). One command builds everything:  python -I tools/make_icons2.py
Sources, drawn by hand as letter grids: ../mafia2-art/ui2/icons/{big,small,anim}*.txt and alias.txt
  @name        starts an icon. '.' = empty. The outline is added by the tool (1 dot, the darkest tone of the
               colour beside it), so the drawings hold only the inside. A letter drawn as outline by hand wins.
  @name:2      anim files: frame 2 of @name, drawn in the same place as the still (frame 0 = the still).
  * + ^ ~ %    sparkle dots: white, pale gold, gold, pale blue, pale green, never outlined.   ,  = empty and never outlined
Writes icons2.js here and island/icons2.js, and sheet.png, sheet-real.png, sheet-anim.png in the sources folder."""
import os,sys,glob,json,base64,io
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.dirname(HERE)
SRC=os.path.join(os.path.dirname(GAME),'mafia2-art','ui2','icons')
PAL={'k':'0d0b1f','1':'171534','2':'20204a','3':'2b2f63','4':'3a427d','5':'525da0','6':'7c8ac6','7':'b3bfe6','8':'e3e9fb','W':'ffffff',
 'Y':'fff0a8','G':'ffd25e','O':'e8a032','o':'a8602a','x':'5e3020','T':'ff9a8f','R':'e8505a','r':'a82c4c','q':'5e1a3c',
 'F':'b6f08a','E':'5fc46f','e':'2f8a5e','d':'1c5450','L':'b8f4ff','B':'58c8f0','b':'2f80c8','u':'264a8a',
 'J':'d9a8ff','V':'9a5fe0','v':'5c36a0','w':'341f66','P':'f0c088','p':'c0794a','M':'7d4638','m':'452536',
 'I':'ffb8d0','i':'f070a0','j':'b03c7c','S':'c8d0e0','s':'8a94b0','D':'566084','c':'2e3457','A':'ffdcb8','a':'e8a888',
 '*':'ffffff','+':'fff0a8','~':'b8f4ff','%':'b6f08a','^':'ffd25e',
 'C':'ffe797','H':'ffd45e','K':'f3b833','Q':'d9961b','U':'181425','!':'ffffff'}
FREE='*+~%^'
OUT={}   # inside letter -> outline letter
for ks,o in (('k1','k'),('2345678W','1'),('YGOoxPpMmAa','m'),('TRrqIij','q'),('FEed','d'),('LBbu','1'),('JVvw','w'),('SsDc','1'),('CHKQU','U'),('!','1')):
    for c in ks:OUT[c]=o
RANK='kU1mqwd'   # darkest first
def rgba(c):h=PAL[c];return tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
def parse(pat):
    G={};bad=0
    for f in sorted(glob.glob(os.path.join(SRC,pat))):
        n=None
        for ln,l in enumerate(open(f,encoding='utf8').read().split('\n'),1):
            l=l.split('#')[0].rstrip()
            if l.startswith('@'):
                n=l[1:].strip();assert n not in G,(f,ln,'twice',n);G[n]=[]
            elif n is not None and l:
                for c in l:
                    if c not in PAL and c not in '.,':print('BAD letter',c,f,ln);bad=1
                G[n].append(l)
    if bad:sys.exit(1)
    return G
def cells(g):return {(x,y):c for y,r in enumerate(g) for x,c in enumerate(r) if c!='.'}
def line(C):   # the outline
    o={}
    for (x,y),c in C.items():
        if c in FREE or c==',':continue
        for p in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if p in C:continue
            k=OUT[c]
            if p not in o or RANK.index(k)<RANK.index(o[p]):o[p]=k
    if 'K' in C.values() and set(C.values())<=set('CHKQW!'+FREE):o=dict.fromkeys(o,'U')   # a coin has one outline colour, also beside its glint
    D={p:c for p,c in C.items() if c!=','};D.update(o);return D
def box(C):xs=[p[0] for p in C];ys=[p[1] for p in C];return min(xs),min(ys),max(xs)+1,max(ys)+1
def solid(C):return {p:c for p,c in C.items() if c not in FREE and c!=','} or C
def paint(D,ox,oy,w,h,name=''):
    im=Image.new('RGBA',(w,h));cut=0
    for (x,y),c in D.items():
        if 0<=x+ox<w and 0<=y+oy<h:im.putpixel((x+ox,y+oy),rgba(c))
        else:cut+=1
    if cut and name:print('  over the edge:',name,cut)
    return im
# the symmetry gate: class.txt says how each icon must mirror. The outline and the drawing inside must match dot for dot; only the shade
# of one colour may differ (every colour ramp counts as one letter). ! (a glint) and the sparkle dots may sit anywhere.
RAMP={}
for i,g in enumerate(('YGOoxCHKQ','PpMm','Aa','TRrq','Iij','FEed','LBbu','JVvw','SsDcW78','23456','1kU')):
    for c in g:RAMP[c]=g[0]
def classes():
    K={'big':{},'small':{}};why={}
    for l in open(os.path.join(SRC,'class.txt'),encoding='utf8'):
        l=l.split('#')[0].strip()
        if not l:continue
        k,_,r=l.partition(':');k=k.split();sets=[k[0]] if k[0] in K else ['big','small'];mode=k[-1]
        if mode=='free':
            a,_,b=r.partition('=')
            for n in a.split():
                for s in sets:K[s][n]=('free','',{})
                why[n]=b.strip()
        else:
            for w in r.split():
                n,_,o=w.partition('/');skip=''.join(x[1:] for x in o.split(',') if x[:1]=='-');eq=dict(x.split('=')[::-1] for x in o.split(',') if '=' in x)
                for s in sets:K[s][n]=(mode,skip,eq)
    return K,why
def flips(mode,w,h):
    lr=lambda x,y:(w-1-x,y);tb=lambda x,y:(x,h-1-y)
    return {'both':([lr,tb],[lr,tb]),'both-lr':([lr,tb],[lr]),'both-out':([lr,tb],[]),'lr':([lr],[lr]),'lr-out':([lr],[]),'tb':([tb],[tb]),
     'diag':([lambda x,y:(h-1-y,w-1-x)],)*2,'diag2':([lambda x,y:(y,x)],)*2,'turn-out':([lambda x,y:(w-1-x,h-1-y)],[]),'turn':([lambda x,y:(w-1-x,h-1-y)],)*2,'free':([],[])}[mode]
def gate(sets):
    K,why=classes();bad=0;cnt={}
    for s,G in sets:
        for n,g in G.items():
            if n not in K[s]:print('GATE no class for',s,n);bad+=1;continue
            mode,skip,eq=K[s][n];cnt[mode]=cnt.get(mode,0)+1;C=solid(cells(g));D=line(C);x0,y0,x1,y1=box(D);D={(x-x0,y-y0):c for (x,y),c in D.items()};w,h=x1-x0,y1-y0
            f=lambda c:'!' if c=='!' or c in skip else eq.get(RAMP.get(c,c),RAMP.get(c,c))
            O,I=flips(mode,w,h);inn={(x-x0,y-y0) for x,y in C};e=set()
            for t in O:e|={p for p in D if t(*p) not in D}
            for t in I:
                for p in inn:
                    q=t(*p)
                    if q in D and (q not in inn or '!' not in(f(D[p]),f(D[q])) and f(D[p])!=f(D[q])):e.add(p)
            if e:print('GATE',s,n,mode,len(e),'dots:',sorted(e)[:6]);bad+=1
        for a,b in(('undo','redo'),('left','right')):   # the pairs: exact mirrors of each other
            if a in G and b in G:
                A=line(cells(G[a]));Q=line(cells(G[b]));ax=box(A);bx=box(Q)
                if {(ax[2]-1-x,y-ax[1]) for x,y in A}!={(x-bx[0],y-bx[1]) for x,y in Q}:print('GATE',s,a,b,'are not mirrors');bad+=1
        P=[n for n in G if n=='pick' or n.startswith('pick-')]   # every pickaxe is one shape in other colours
        if len({frozenset(line(cells(G[n]))) for n in P})>1:print('GATE',s,'the pickaxes differ in shape');bad+=1
    print('GATE',' '.join(f'{k}:{v}' for k,v in sorted(cnt.items())),'failures:',bad)
    return bad,K,why
def centred(B):   # same air left and right, at most one dot more below than above; an odd size in 16 dots leaves one dot over
    bad=odd=0
    for n,im in B.items():
        if n=='use':continue   # approved as it is, its sparks sit above
        a,b,c,d=im.getbbox();l,r,u,o=a,im.width-c,b,im.height-d
        if abs(l-r)>1 or not -1<=o-u<=1 or (c-a)%2==0 and l!=r:print('NOT CENTRED',n,l,r,u,o);bad+=1
        odd+=(c-a)%2
    print('CENTRE failures:',bad,'even width (same air both sides):',len(B)-odd,'odd width (one dot over):',odd)
    return bad
def sheet8(L,cell,cols,f):   # every icon eight times as big, one by one
    Z=8;c=cell*Z;o=Image.new('RGB',(cols*(c+8),(len(L)+cols-1)//cols*(c+16)),'#20204a');D=ImageDraw.Draw(o)
    for k,(n,i) in enumerate(L.items()):
        x,y=k%cols*(c+8)+4,k//cols*(c+16)+2;j=i.resize((i.width*Z,i.height*Z),0);D.rectangle((x,y,x+c-1,y+c-1),fill='#27275a');o.paste(j,(x+(c-j.width)//2,y+(c-j.height)//2),j);D.text((x,y+c+1),n,fill='#b3bfe6')
    o.save(os.path.join(SRC,f))
def build(check=False):
    big=parse('big*.txt');small=parse('small*.txt');anim=parse('anim*.txt')
    if check:
        bad,K,why=gate((('big',big),('small',small)))
        if '-free' in sys.argv:print('\n'.join(f'  free {n}: {w}' for n,w in why.items()))
        if bad and '-force' not in sys.argv:sys.exit('the gate stops the build')
    B={};S={};A={};off={}
    for n,g in big.items():
        D=line(cells(g));x0,y0,x1,y1=box(line(solid(cells(g))));w,h=x1-x0,y1-y0
        if w>16 or h>16:print('TOO BIG',n,w,h)
        ox,oy=(16-w)//2-x0,(16-h)//2-y0
        if h<16 and any(y+oy<0 for x,y in D):oy+=1   # sparks above it need the row
        elif h<16 and any(y+oy>14 for x,y in D):oy-=1   # a light beam below it
        off[n]=(ox,oy);B[n]=paint(D,ox,oy,16,16,n)
    for n,g in small.items():
        D=line(cells(g));x0,y0,x1,y1=box(D);w,h=x1-x0,y1-y0
        if w>12 or h>12:print('SMALL TOO BIG',n,w,h)
        S[n]=paint(D,-x0,-y0,w,h,n)
    SA={}
    for k,g in parse('sanim*.txt').items():   # small ones: the frames sit in the still's own box
        n=k.split(':')[0];x0,y0,_,_=box(line(cells(small[n])));SA.setdefault(n,[S[n]]).append(paint(line(cells(g)),-x0,-y0,S[n].width,S[n].height,k))
    names=[]
    for k in anim:
        n=k.split(':')[0]
        if n not in names:names.append(n)
    for n in GLINT:
        if n not in names:names.append(n)
    for n in names:
        if n in GLINT:A[n]=glint(big[n],off[n],GLINT[n]);continue
        fr=[B[n]]+[paint(line(cells(anim[k])),*off[n],16,16,k) for k in anim if k.split(':')[0]==n]
        A[n]=fr
    # the pickaxes: one drawing, the head's four tones swapped
    if 'pick' in B:
        for t,cs in PICKS.items():
            im=B['pick'].copy();m={rgba(a):rgba(b) for a,b in zip('WSsDPpM',cs)}
            for y in range(16):
                for x in range(16):
                    q=im.getpixel((x,y))
                    if q in m:im.putpixel((x,y),m[q])
            B['pick-'+t]=im
    return B,S,A,SA
# a glint: a two-dot band of light runs over it from the top left, then a star sparkles where it leaves
GLINT={'trophy':(9,0),'crystal':(4,3),'crown':(11,1),'star':(9,2),'key':(6,1),'shirt':(11,1)}   # name: where the star sits
UPONE={'o':'O','O':'G','G':'Y','Y':'W','P':'Y','p':'P','M':'p','u':'b','b':'B','B':'L','L':'W','7':'W','8':'W','6':'7','5':'6','4':'5','3':'4','r':'R','R':'T','T':'W','S':'W','s':'S'}
def glint(g,o,at):
    C=cells(g);out=[paint(line(C),*o,16,16)];xs=[x+y for x,y in C];a,b=min(xs),max(xs)
    for k in range(4):
        m=a+(b-a)*(k+.5)/4;D=line(C)
        for p,c in C.items():
            d=p[0]+p[1]-m
            if -1.6<=d<1.6:D[p]=UPONE.get(UPONE.get(c,c),c) if abs(d)<=.8 else UPONE.get(c,c)
        out.append(paint(D,*o,16,16))
    e=out[0].copy();star(e,*at,o);out.append(e)
    return out
def star(im,x,y,o):
    for dx,dy in((0,0),(1,0),(-1,0),(0,1),(0,-1)):
        q=(x+o[0]+dx,y+o[1]+dy)
        if 0<=q[0]<16 and 0<=q[1]<16:im.putpixel(q,rgba('*'))
PICKS={'wood':'PppM','stone':'SssD','iron':'7sD4','steel':'W8SD','gold':'YGOo','diamond':'WLBb','ember':'YORr','kingstone':'FEedGOo','moonsteel':'WL76','obsidian':'6543'}
def dots(im):b=im.convert('RGBA').tobytes();return [tuple(b[i:i+4]) for i in range(0,len(b),4)]
def uri(im):
    q=im.convert('RGBA');cols=sorted({p for p in dots(q) if p[3]});P=Image.new('P',q.size,0);pal=[0,0,0]
    for c in cols:pal+=c[:3]
    P.putpalette(pal);ix={c:i+1 for i,c in enumerate(cols)};P.putdata([ix[p] if p[3] else 0 for p in dots(q)])
    b=io.BytesIO();P.save(b,'PNG',transparency=0,optimize=True,bits=4 if len(cols)<16 else 8);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def strip(fr):
    w,h=fr[0].size;o=Image.new('RGBA',(w*len(fr),h))
    for i,f in enumerate(fr):o.paste(f,(i*w,0))
    return o
def alias():
    A={}
    for l in open(os.path.join(SRC,'alias.txt'),encoding='utf8'):
        l=l.split('#')[0].strip()
        if l:
            a,b=l.split('=');
            for x in a.split():A[x]=b.strip()
    return A
def font(n):
    try:return ImageFont.truetype('C:/Windows/Fonts/consola.ttf',n)
    except OSError:return ImageFont.load_default()
INV={rgba(k):k for k in reversed(list(PAL)) if k not in FREE+'!'}
def rows(im):return ''.join(INV[p] if p[3] else '.' for p in dots(im))
def sheets(B,S,A):
    Z=4;C=12;W=108;H=88;L=[(n,i) for n,i in B.items()]+[(n+' (s)',i) for n,i in S.items()];R=(len(L)+C-1)//C
    o=Image.new('RGB',(C*W,R*H),'#20204a');D=ImageDraw.Draw(o);f=font(12)
    for k,(n,i) in enumerate(L):
        x,y=k%C*W,k//C*H;j=i.resize((i.width*Z,i.height*Z),0);o.paste(j,(x+(W-j.width)//2,y+4+(64-j.height)//2),j);D.text((x+W/2,y+78),n,font=f,fill='#b3bfe6',anchor='mm')
    o.save(os.path.join(SRC,'sheet.png'))
    n=len(B);C=20;R=(n+C-1)//C;r2=(len(S)+29)//30;h=R*40+r2*28+12;o=Image.new('RGB',(C*40+8,h*2),'#20204a');o.paste('#6ab04c',(0,h,C*40+8,h*2))
    for t in(0,h):
        for k,i in enumerate(B.values()):j=i.resize((32,32),0);o.paste(j,(8+k%C*40,t+6+k//C*40),j)
        for k,i in enumerate(S.values()):j=i.resize((i.width*2,i.height*2),0);o.paste(j,(8+k%30*26,t+8+R*40+k//30*28),j)
    o.save(os.path.join(SRC,'sheet-real.png'))
    if A:
        m=max(map(len,A.values()));o=Image.new('RGB',(90+m*100,len(A)*100),'#20204a');D=ImageDraw.Draw(o)
        for r,(n,fr) in enumerate(A.items()):
            D.text((4,r*100+44),n,font=f,fill='white')
            for k,i in enumerate(fr):j=i.resize((i.width*6,i.height*6),0);o.paste(j,(90+k*100,r*100+2),j)
        o.save(os.path.join(SRC,'sheet-anim.png'))
def main():
    B,S,A,SA=build(True)
    if centred(B):sys.exit('not centred')
    sheet8(B,16,14,'sheet-8x-big.png');sheet8(S,12,14,'sheet-8x-small.png');sheets(B,S,{**A,**{n+' (s)':f for n,f in SA.items()}});print(len(B),'big',len(S),'small',len(A),'animated',len(SA),'small animated')
    t=os.path.join(HERE,'icons2.tpl.js')
    if os.path.exists(t):
        al=alias()
        for a,b in al.items():
            if b not in B and b not in S:print('alias to nothing',a,b)
        num=lambda d:'{'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in d.items())+'}'
        js=open(t,encoding='utf8').read()
        js=js.replace('/*BIG*/{}',num({n:uri(i) for n,i in B.items()})).replace('/*SMALL*/{}',num({n:[uri(i),i.width,i.height] for n,i in S.items()})).replace('/*ANIM*/{}',num({n:[uri(strip(f)),len(f)] for n,f in A.items()})).replace('/*SANIM*/{}',num({n:[uri(strip(f)),len(f)] for n,f in SA.items()})).replace('/*ROWS*/{}',num({n:rows(i) for n,i in B.items()})).replace('/*SROWS*/{}',num({n:rows(i) for n,i in S.items()})).replace('/*PAL*/{}',json.dumps({k:v for k,v in PAL.items() if k not in FREE+'!'},separators=(',',':'))).replace('/*ALIAS*/{}',json.dumps(al,separators=(',',':')))
        for p in(os.path.join(GAME,'icons2.js'),os.path.join(GAME,'island','icons2.js')):open(p,'w',encoding='utf8',newline='\n').write(js);print(p,len(js)//1024,'KB')
if __name__=='__main__':main()
