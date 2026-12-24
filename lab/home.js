/* THE HOME PAGE'S COAST (24 Dec 2026). Chris: "lets make a new scene for this home page that loops ... we can have the persons character/skin in a peaceful scene with birds flying, sunset, sitting on a coast,
   with a beautiful landscape. then we can hopefully remove the vignette behind the buttons".
   The coast was built from the game's own blocks and photographed once with the game's own 3D engine (mafia2-art/town3d: make_home3d.py, home/shoot.mjs, make_homepic.py), at his Everyday angle: so nothing has to be built on the phone.
   What moves is worked out here, live: the sea (the waves of the Deep Seas, in evening colours), palms, plants and the boat, clouds passing; and on top of that whoever you are wearing, sitting on the jetty, the gulls, the smoke, a fish.
   Everything counts on from one clock that never goes back, so there is no place where it starts over. */
(() => {
  const PW = 400, PH = 720, FX = 190, FY = 388, cv = document.getElementById('c');
  const FIRST = 'data:image/png;base64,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';
  const pic = (src, then) => { let k = 0; const go = () => { const i = new Image(); i.onload = () => then(i); i.onerror = () => { if (++k < 6) setTimeout(go, k * 900); }; i.src = src + (k ? '&r=' + k : ''); }; go(); };
  let first = null, coast = null, life = null; pic(FIRST, i => { first = i; });
  const url = n => 'assets/home/' + n + '?v=' + av('assets/home/' + n); pic(url('coast.webp'), i => { coast = i; }); pic(url('life.png'), i => { life = i; });

  /* ---------- the sea, the plants, the clouds: one small picture a frame, at the art's own size, blown up by whole numbers ---------- */
  const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D uA,uNz,uL;uniform vec2 uO,uS;uniform float uT;out vec4 o_;
const ivec2 PS=ivec2(${PW},${PH});const float SX=1.17345,TA=.80364,TB=.85508,CA=.97815,SA=-.20791;
float hs(int x,int y,int z){uint n=uint(x)*374761393u+uint(y)*668265263u+uint(z)*1274126177u;n=(n^(n>>13))*1274126177u;return float(n^(n>>16))/4294967296.;}
const int B4[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float by(int x,int y){return float(B4[(y&3)*4+(x&3)])/16.-.47;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNz,(i+f*f*(3.-2.*f)+.5)/128.,0.).r;}
vec3 at(ivec2 q,int k){q=clamp(q,ivec2(0),PS-1);return texelFetch(uA,ivec2(q.x,q.y+k*PS.y),0).rgb;}
/* the waves of the Deep Seas (island/view3d.js, sea_), lower: it is a calm evening */
const vec4 WX=vec4(.0497,.0171,-.0962,.241),WZ=vec4(.0402,.0893,.1180,-.0911),WO=vec4(1.18,1.4,1.83,2.4),WA=vec4(1.5,1.05,.62,.34);
vec4 wg(vec2 p){return vec4(24.*sin(p.y*.0113+uT*.06+1.9*sin(p.x*.0047+.6)),20.*sin(p.x*.0091-uT*.05+1.7*sin(p.y*.0061+2.1)),.72+.42*sin(p.x*.0153-p.y*.0067-uT*.11+1.6*sin(p.y*.0103+uT*.07)),.8+.45*sin(p.x*.0079+p.y*.0171+uT*.09+1.4*sin(p.x*.0127)));}
vec3 wvg(vec2 p,float a,vec4 g){p+=g.xy;vec4 q=p.x*WX+p.y*WZ-uT*WO,H=WA*vec4(g.zw,1.,1.),s=sin(q),c=cos(q)*H;float h=dot(s,H),k=a*(1.+h*.14);return vec3(a*(h+h*h*.07),k*dot(c,WX),k*dot(c,WZ));}
const vec3 L=vec3(.7730,.4329,-.4638);
/* where on the water this dot is */
vec2 wh(ivec2 q){float a=(float(q.x)+.5-190.)/SX,b=(float(q.y)+.5-385.-TB*6.)/TA;return vec2(CA*a-SA*b,SA*a+CA*b);}
float cloud(vec2 p,float di){float n=vn(p*.0125-uT*vec2(.055,.021))*.68+vn(p*.034-uT*vec2(.085,.03)+31.)*.32;return clamp(floor((n-.56)*14.+di+.5),0.,2.)*.5;}
vec3 sea(ivec2 q,int e0,vec3 u0){float dp=float(e0&127)*.25,A=smoothstep(2.,26.,dp),a=0.;vec2 P0=wh(q),d=vec2(SA,-CA)*1.064;
  vec4 G=wg(P0);vec3 w=wvg(P0,A,G);w=wvg(P0-d*w.x,A,G);w=wvg(P0-d*w.x,A,G);vec2 P=P0-d*w.x;int x=int(floor(P.x)),z=int(floor(P.y));float di=by(q.x,q.y);
  /* what lies under it, and what is mirrored in it, sways along */
  ivec2 q1=q+ivec2(int(floor(w.y*11.+.5)),int(floor(w.x*.855+.5)));vec3 d1=at(q1,2),r=u0;if(d1.r>0.&&int(d1.g*255.+.5)<128)r=at(q1,0);r*=255.;
  float ro=vn(P*vec2(.0105,.0152)-uT*vec2(.03,.02));{float D=vn(P*.0062+uT*.007)*.65+vn(P*.0183+17.)*.35;r*=1.+clamp(floor((D-.47)*9.+di*.9+.5),-2.,2.)*vec3(.03,.035,.025)*A;}
  /* the road of light the low sun lays over the sea, from the top right down to the jetty and past it */
  float ly=float(q.y),lw=54.+ly*.05,lx=(float(q.x)-(414.-ly*.44)+sin(ly*.043+uT*.21)*9.)/lw,lane=max(0.,1.-lx*lx)*.9+.1;
  /* the light on the waves lies in short level strokes: the swell says where, small ripples break it up */
  float zz=floor(P.y*.5)*2.,rp=vn(vec2(P.x*.052+zz*.31+uT*.10,zz*.37-uT*.16)),v=w.x*.11-(w.y*L.x+w.z*L.z)*1.9+((rp-.5)*1.25+lane*.07)*A;
  vec3 g1=vec3(255.,214.,140.),g2=vec3(250.,166.,122.),g3=vec3(150.,142.,184.);float k=.3+.7*lane;
  r=v>.62?mix(r,g1,.86*k):v>.4?mix(r,g2,.7*k):v>.2?mix(r,g3,.45*k):v>-.2?r:v>-.55?r*vec3(.93,.93,.96):r*vec3(.86,.87,.92);
  /* the edge of the water breathes over the sand, thin lines of foam run in */
  vec3 fc=vec3(255.,232.,212.);if(dp<=23.){float X=P0.x,Z=P0.y;if(dp<1.4+(1.+sin(uT*.95+X*.045+Z*.07))*1.7)a=.9;else if(dp>3.5){float m=mod(dp-uT*2.1+sin((X+Z*.6)*.11+uT*.6)*1.8,10.);if(m<1.1){float b=(1.-dp/23.)*.72;if(b<.34&&((q.x+q.y)&1)==1)b=0.;a=max(a,b);}}}
  r=mix(r,fc,a);
  /* sparks: many on the road of light, a few elsewhere; each comes and goes by itself */
  {float h0=hs(x>>1,z,3),s=uT*(1.1+h0*.9)+h0*37.,f=fract(s),b=sin(f*3.1416),th=.9997-lane*lane*.055*smoothstep(0.,.55,v)-lane*lane*.0025;if(hs(x>>1,z,int(s)&1023)>th&&dp>5.)r=mix(r,vec3(255.,244.,206.),b>.6?1.:b>.25?.55:0.);}
  return r/255.;}
void main(){ivec2 q=ivec2(int(gl_FragCoord.x)+int(uO.x),int(uO.y)+int(uS.y)-1-int(gl_FragCoord.y));vec3 d=at(q,2)*255.+.5;int c0=int(d.r),g=int(d.g),b0=int(d.b),wt=g&127;vec3 c=at(q,0);int e=c0;
  /* a slow breath of wind that walks over the island from the right */
  float gu=.55+.45*sin(uT*.43+float(q.x)*.011-float(q.y)*.006)+.3*sin(uT*.171+1.7);
  if(wt>0){ivec2 o;if(wt==127)o=ivec2(0,int(floor(sin(uT*1.15)*1.25+.5)));else{float k=float(wt)/96.,p=float(q.x)*.031+float(q.y)*.017;o=ivec2(int(floor((sin(uT*1.05+p)*.9-.35)*k*k*gu*1.5+.5)),int(floor(sin(uT*1.37+p*1.6+float(q.x)*.05)*k*k*gu*1.15+.5)));}
    ivec2 s=q-o;int gs=int(at(s,2).g*255.+.5);if(gs>=128){c=at(s,0);e=0;}else if(g>=128){c=at(q,1);e=b0;}}
  else if(b0>0&&c0==0){float k=float(b0)/200.,p=float(q.x)*.06+float(q.y)*.045;int o=int(floor(sin(uT*1.7+p)*gu*k*1.3+.5));if(o!=0){ivec2 s=q-ivec2(o,0);vec3 ds=at(s,2)*255.+.5;if(int(ds.b)>0&&int(ds.r)==0&&int(ds.g)==0)c=at(s,0);}}
  if(e>0)c=sea(q,e-1,c);
  float di=by(q.x,q.y),k=cloud(wh(q),di);c*=mix(vec3(1.),vec3(.80,.78,.88),k);
  vec4 l=texelFetch(uL,ivec2(int(gl_FragCoord.x),int(uS.y)-1-int(gl_FragCoord.y)),0);o_=vec4(c*(1.-l.a)+l.rgb,1.);}`;
  /* one small picture lies under the game's own canvas (which is wiped clear): the coast, and what lives in front of it (lay) laid over it by the same shader. The phone blows it up by itself, so nothing of the full size is ever painted here */
  const lay = document.createElement('canvas'), lay2 = lay.getContext('2d', {willReadFrequently: true}); lay.width = lay.height = 1; let wiped = 0, lw_ = 0;
  let el = null, gl = null, un = null, bad = 0, t0 = 0, u8 = null;
  function build() { el = document.createElement('canvas'); el.id = 'homeSea'; el.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated;pointer-events:none'; el.width = el.height = 8; cv.parentNode.insertBefore(el, cv); wiped = lw_ = 0;
    gl = el.getContext('webgl2', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power'}); if (!gl) throw new Error('no webgl2');
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p); un = {}; for (const n of ['uA', 'uNz', 'uL', 'uO', 'uS', 'uT']) un[n] = gl.getUniformLocation(p, n);
    const tex = (n, f, w) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, w); };
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    tex(0, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, coast);
    if (!u8) { u8 = new Uint8Array(128 * 128); let s = 7; for (let i = 0; i < u8.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; u8[i] = s >> 16; } }
    tex(1, gl.LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, u8); gl.uniform1i(un.uA, 0); gl.uniform1i(un.uNz, 1); gl.uniform1i(un.uL, 2); tex(2, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    el.addEventListener('webglcontextlost', () => { drop(); }); }
  /* away from this page nothing of it stays in the phone's memory */
  function drop() { if (gl) { const x = gl.getExtension('WEBGL_lose_context'); gl = null; try { x && x.loseContext(); } catch (e) {} } if (el) { el.width = el.height = 1; el.remove(); el = null; lay.width = lay.height = 1; } }
  function sea3(ox, oy, w, h, T) { if (bad > 1 || !coast) return false; try { if (!gl) build(); } catch (e) { console.warn('home sea', e); bad++; drop(); return false; }
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; gl.viewport(0, 0, w, h); } const cw = w * S / DPR + 'px', ch = h * S / DPR + 'px'; if (el.style.width !== cw) el.style.width = cw; if (el.style.height !== ch) el.style.height = ch;
    if (lay.width !== w || lay.height !== h) { lay.width = w; lay.height = h; } at_ = [ox, oy, w, h, T]; return true; }
  let at_ = null; function paint() { const [ox, oy, w, h, T] = at_; gl.activeTexture(gl.TEXTURE2); if (lw_ !== w * 4096 + h) { lw_ = w * 4096 + h; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lay); } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, lay);
    gl.uniform2f(un.uO, ox, oy); gl.uniform2f(un.uS, w, h); gl.uniform1f(un.uT, T); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  /* ---------- you ---------- */
  const me = mk(96, 96), mx = me.getContext('2d'), out = mk(96, 96), ox_ = out.getContext('2d'); let mk_ = '', eyes = null, eyeOf = '';
  /* the sitting pictures have their eyes open: where they are is found once for each skin, from the standing picture the game blinks with */
  function findEyes(name) { if (eyeOf === name) return; eyeOf = name; eyes = null; try { const s = SP[name], p = s && s.poses && s.poses.sit_front; if (!p) return; const f = s.front, a = f.frames[0][0], b = f.frames[0][1], A = a.getContext('2d').getImageData(0, 0, a.width, a.height), B = b.getContext('2d').getImageData(0, 0, a.width, a.height), D = [];
      for (let i = 0; i < A.data.length; i += 4) if (A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2]) D.push([i / 4 % a.width, i / 4 / a.width | 0, B.data[i], B.data[i + 1], B.data[i + 2]]); if (!D.length) return;
      const x0 = Math.min(...D.map(q => q[0])) - 2, x1 = Math.max(...D.map(q => q[0])) + 2, y0 = Math.min(...D.map(q => q[1])) - 3, y1 = Math.max(...D.map(q => q[1])) + 2, c = mk(p.img.width, p.img.height), cx = c.getContext('2d'); cx.drawImage(p.img, 0, 0); const C = cx.getImageData(0, 0, c.width, c.height); let best = 1e9, bx = 0, by = 0;
      for (let dy = -y0; dy < c.height * .7 - y1; dy++) for (let dx = -x0; dx + x1 < c.width; dx++) { let e = 0, n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * a.width + x) * 4, j = ((y + dy) * c.width + x + dx) * 4; n++; if (y < 0 || x < 0 || x >= a.width || y + dy < 0) continue; if ((A.data[i + 3] > 99) !== (C.data[j + 3] > 99)) { e += 120; continue; } if (A.data[i + 3] > 99) e += Math.abs(A.data[i] - C.data[j]) + Math.abs(A.data[i + 1] - C.data[j + 1]) + Math.abs(A.data[i + 2] - C.data[j + 2]); } e /= n; if (e < best) { best = e; bx = dx; by = dy; } }
      if (best < 34) eyes = D.map(q => [q[0] + bx - Math.round(p.ax), q[1] + by - c.height + 1, `rgb(${q[2]},${q[3]},${q[4]})`]); } catch (e) { eyes = null; } }
  function you(x, y, t) { const name = PEOPLE[0] && PEOPLE[0].skin; if (!name || !SP[name]) return; findEyes(name); const l0 = lx, sits = SP[name].poses && SP[name].poses.sit_front && !STACK[name] && !FLY[name];
    /* the low sun is behind the right shoulder: a long soft shadow over the planks, to the left and towards you */
    if (sits) { lx.fillStyle = '#2a1430'; for (let j = 0; j < 5; j++) { const w = [16, 20, 18, 13, 7][j]; lx.globalAlpha = .34; lx.fillRect(x - 12 - j * 2 + (j > 3 ? 2 : 0), y - 5 + j, w, 1); } lx.globalAlpha = 1; }
    if (!sits) { drawChar({name, dir: 'front', pose: 'sit', x: x + cam.x, y: y - 12 + cam.y, t}); return; }
    mx.clearRect(0, 0, 96, 96); lx = mx; const c0 = [cam.x, cam.y]; cam.x = cam.y = 0; let r = null; try { r = drawChar({name, dir: 'front', pose: 'sit', x: 48, y: 80, t, noShadow: true}); } finally { lx = l0; cam.x = c0[0]; cam.y = c0[1]; }
    if (eyes && (t + 900) % 4300 < 130) { for (const e of eyes) { mx.fillStyle = e[2]; mx.fillRect(48 + e[0], 80 + e[1], 1, 1); } }
    /* breathing: everything above the lap goes down one dot and up again */
    const o = Math.sin(t / 620) < -.15 ? 1 : 0, w = 80 - 9; if (o) { lx.drawImage(me, 0, 0, 96, w - 1, x - 48, y - 80 + 1, 96, w - 1); lx.drawImage(me, 0, w, 96, 96 - w, x - 48, y - 80 + w, 96, 96 - w); } else lx.drawImage(me, x - 48, y - 80); }

  /* ---------- the gulls: always some in the air, each on its own round; now and then one rests on the sand beside the jetty ---------- */
  const cell = (j, i, x, y) => { if (life) lx.drawImage(life, i * 44, j * 40, 44, 40, x - 22, y - 20, 44, 40); };
  const rnd = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const DIR = [[1, -.32], [1, .30], [-1, -.30], [-1, .34]], HI = 66 * .855;
  const wing = (T, ph) => { const w = (T + ph * 7) % 4.2; return w < 1.5 ? [0, 1, 2, 1][Math.floor(w * 7.5) % 4] : (Math.sin(T * .9 + ph * 3) > .55 ? 3 : Math.sin(T * .9 + ph * 3) < -.6 ? 4 : 5); };
  const spot = (x, y) => { x = Math.round(x); y = Math.round(y); lx.globalAlpha = .26; lx.fillStyle = '#1c1238'; lx.fillRect(x - 5, y, 10, 1); lx.fillRect(x - 3, y - 1, 7, 1); lx.fillRect(x - 2, y + 1, 5, 1); lx.globalAlpha = 1; };
  /* flights: which way, where and how many come from the number of the flight, so nothing has to be remembered. Never right across your face */
  function flights(T, w, h, top, sx, sy) { const B = []; for (let lane_ = 0; lane_ < 2; lane_++) { const LEN = [13, 21][lane_], n0 = Math.floor((T + lane_ * 6) / LEN); for (let n = n0 - 2; n <= n0; n++) { const q = n * 2 + lane_, u = T + lane_ * 6 - n * LEN, d = Math.floor(rnd(q, 1) * 4), D = DIR[d], v = 24 + rnd(q, 2) * 9, m = 1 + Math.floor(rnd(q, 3) * 2.6); let cross = top + (h - top) * .14 + rnd(q, 4) * (h * .62 - top * .5); const mid = cross + (sx - w / 2) * D[1]; if (mid > sy - 74 && mid < sy + 38) cross += mid > sy - 20 ? sy + 46 - mid : sy - 84 - mid;
        for (let i = 0; i < m; i++) { const s = (u - i * .75) * v - 34, x = D[0] > 0 ? s : w - s, y = cross + (s - w / 2) * D[1] + (i % 2 ? 11 : -9) * Math.ceil(i / 2) + Math.sin(T * 1.1 + q + i) * 3; if (s > w + 70 || s < -30) continue; B.push({x, y, d, ph: rnd(q, 5) + i * .37}); } } } return B; }
  /* the one that rests: every 47 s, in from the right over the water, 15 s on the sand, off to the left */
  const ST = [114, 374]; function rest(T, ox, oy, w) { const u = T % 47 - 6, P = (a, x0, y0, x1, y1) => [x0 + (x1 - x0) * a, y0 + (y1 - y0) * a]; if (u < 0 || u > 29) return null; const X = ST[0] - ox, Y = ST[1] - oy, far = w - X + 40, off = X + 60;
    if (u < 7.4) { const a = u / 7.4, e = 1 - (1 - a) * (1 - a), p = P(e, X + far, Y - 92, X, Y - 8); return {x: p[0], y: p[1] - Math.sin(a * 3.14) * 5, d: 3, w: a > .8 ? [0, 1, 2, 1][Math.floor(T * 11) % 4] : wing(T, .4), sh: a < .97 ? [p[0] - 46 * (1 - e), p[1] + 6 + 40 * (1 - e)] : null}; }
    if (u < 22) { const k = Math.floor((u - 7.4) / 2.6); return {x: X, y: Y - 8, sh: [X - 2, Y + 1], sit: [1, 1, 3, 1, 2, 3][k % 6]}; }
    const a = (u - 22) / 7, p = P(a * a * .7 + a * .3, X, Y - 8, X - off, Y - 70); return {x: p[0], y: p[1], d: 2, w: a < .5 ? [0, 1, 2, 1][Math.floor(T * 9) % 4] : wing(T, .2), sh: [p[0] - 46 * a, p[1] + 6 + 34 * a]}; }

  /* ---------- the smoke of the hut, the fish ---------- */
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], PF = {};
  const puff = (r, k, c) => { const n = r + '_' + k + c; if (PF[n]) return PF[n]; const s = r * 2 + 1, m = mk(s, s), x = m.getContext('2d'); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const a = i - r, b = j - r, d = a * a + b * b; if (d > r * r + r * .6 || B4[(j & 3) * 4 + (i & 3)] >= k) continue; x.fillStyle = a - b > r * .5 ? ['#fff0dc', '#ffdcc4'][c] : a - b < -r * .6 ? ['#b9a4c4', '#a894bc'][c] : ['#e8cfcf', '#d4bccb'][c]; x.fillRect(i, j, 1, 1); } return PF[n] = m; };
  function smoke(T, x, y) { const N = 16, LIFE = 7.4; for (let i = N - 1; i >= 0; i--) { const s = T / LIFE + i / N, a = s - Math.floor(s), n = Math.floor(s) * N + i, r = 2 + Math.floor(a * 5.2), k = Math.round(15 * Math.min(1, a * 14) * (1 - a) ** .9); if (k < 1) continue; const px = x - a * a * 34 - a * 7 + Math.sin(a * 7 + n * 1.3) * (1 + a * 4) + (rnd(n, 1) - .5) * 3, py = y - a * 50; const im = puff(r, k, n & 1); lx.drawImage(im, Math.round(px) - r, Math.round(py) - r); } }
  /* a fish, every 19 s, somewhere in the bay between you and the panels, or far out */
  function fish(T, ox, oy) { const n = Math.floor(T / 19), u = T - n * 19 - 4; if (u < 0 || u > 2.6) return; const far = rnd(n, 1) < .4, fl = rnd(n, 2) < .5 ? -1 : 1, x0 = Math.round((far ? 130 + rnd(n, 3) * 60 : 150 + rnd(n, 3) * 130) - ox), y0 = Math.round((far ? 160 + rnd(n, 4) * 14 : 418 + rnd(n, 4) * 12) - oy), D = 1.05, a = u / D;
    const ring = (x, y, s) => { if (s < 0 || s > 1) return; const r = 2 + s * 11, k = s < .5 ? 2 : 1; lx.fillStyle = '#ffe6cc'; lx.globalAlpha = .75 * (1 - s); for (let i = 0; i < 40; i++) { const q = i / 40 * 6.283; if (k === 1 && i & 1) continue; lx.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * .68), 1, 1); } lx.globalAlpha = 1; };
    const drops = (x, y, s) => { if (s < 0 || s > .55) return; lx.fillStyle = '#fff2de'; for (let i = 0; i < 9; i++) { const vx = (rnd(i, n) - .5) * 38, vy = 26 + rnd(n, i + 9) * 34, yy = y - vy * s + 88 * s * s; if (yy > y + 1) continue; lx.fillRect(Math.round(x + vx * s), Math.round(yy), 1, i % 3 ? 1 : 2); } };
    ring(x0, y0, u / 1.1); drops(x0, y0, u); ring(x0 + fl * 26, y0 + 2, (u - D) / 1.3); drops(x0 + fl * 26, y0 + 2, u - D);
    if (a < 1) { const x = x0 + fl * 26 * a, y = y0 - Math.sin(a * Math.PI) * 25, i = Math.min(5, Math.floor(a * 6)); spot(x, y0 + 1); lx.save(); lx.beginPath(); lx.rect(0, 0, cam.lw, y0 + 2); lx.clip(); if (fl < 0) cell(5, i, Math.round(x), Math.round(y)); else { lx.translate(Math.round(x) * 2, 0); lx.scale(-1, 1); cell(5, i, Math.round(x), Math.round(y)); } lx.restore(); } }

  /* ---------- the page ---------- */
  let T = 40, was = 0, one = null; const box = {t: -1e9, top: 0, logo: 0};
  function draw(dt, t) { const land = LAND, now = performance.now(); if (now - was > 1500 || was > now) box.t = -1e9; was = now; T += Math.min(.1, dt || 0);
    const s = land ? Math.max(1, Math.ceil(W / 400)) : Math.max(1, Math.round(W / 260), Math.ceil(W / (PW - 4)), Math.ceil(H / (PH - 8)));
    one = one || mk(1, 1); view(one, 0, 0, 260, {s, bars: 1, topCss: 0}); const w = cam.lw, h = cam.lh;     /* where he sits: in the free band between the name of the game and the first panel (measured twice a second) */
    if (now - box.t > 500) { box.t = now; const cr = cv.getBoundingClientRect(), pb = document.querySelector('#homeHud .bottom'), lg = document.querySelector('#homeHud .logo, #homeHud img'), pr = pb && pb.getBoundingClientRect(), lr = lg && lg.getBoundingClientRect(), k = cr.height ? h / cr.height : 0; box.top = pr && k && pr.height ? (pr.top - cr.top) * k : h * .6; box.logo = lr && k && lr.height ? (lr.bottom - cr.top) * k : h * .2; box.left = pr && cr.width ? (pr.left - cr.left) / cr.width * w : w * .6; }
    const sx = land ? Math.round(box.left * .56) : Math.round(w * .5), fy = Math.round(land ? h * .72 : box.top - Math.max(12, Math.min(34, (box.top - box.logo) * .16)));
    const ox = Math.max(0, Math.min(PW - w, FX - sx)), oy = Math.max(0, Math.min(PH - h, FY - fy)), live = sea3(ox, oy, w, h, T); HOME3.fy = FY - oy; const l0 = lx; if (live) lx = lay2; lx.imageSmoothingEnabled = false; lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.clearRect(0, 0, w, h); try {
    if (!live) { if (coast) lx.drawImage(coast, ox, oy, w, h, 0, 0, w, h); else if (first) lx.drawImage(first, ox / 10, oy / 10, w / 10, h / 10, 0, 0, w, h); else { lx.fillStyle = '#3a4684'; lx.fillRect(0, 0, w, h); } }
    if (coast) { smoke(T, 278 - ox, 193 - oy); fish(T, ox, oy); you(FX - ox, FY - oy, t);
      const B = flights(T, w, h, land ? 0 : box.logo * .5, sx, FY - oy), R = rest(T, ox, oy, w); if (R && R.sh) spot(R.sh[0], R.sh[1]); for (const b of B) { spot(b.x - 48, b.y + HI); }
      if (R) R.sit != null ? cell(4, R.sit, Math.round(R.x), Math.round(R.y)) : cell(R.d, R.w, Math.round(R.x), Math.round(R.y)); for (const b of B) cell(b.d, wing(T, b.ph), Math.round(b.x), Math.round(b.y)); }
    } finally { lx = l0; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; const k = W + '_' + H; if (!live) { wiped = 0; ctx.drawImage(lo, 0, 0, w * S, h * S); } else { paint(); if (wiped !== k) { wiped = k; ctx.clearRect(0, 0, W, H); } } }
  const leave = () => { if (gl) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#07060f'; ctx.fillRect(0, 0, W, H); } drop(); };
  setInterval(() => { if (gl && (scene !== scenes.home || document.hidden)) drop(); }, 400);
  window.HOME3 = {draw, leave, fy: 0, drop, at: v => { if (v != null) T = v; return T; }, get live() { return !!gl; }, get eyes() { return eyes && eyes.length; }};
})();
