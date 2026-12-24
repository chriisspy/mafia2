/* THE VISION'S OWN GLASS (24 Dec 2026). Chris: "Let's make that whole animation and thing way nicer. It looks very 2D right now. And I don't like the edges that it has. There's like very sharp purple edges."
   A little clear picture of its own, one dot for one art dot, laid over the game's: violet smoke that lives (it hangs in the corners, lit from the picture inside; it has no edge, and it can close over everything and open again),
   the dust in it, and THE WAY THROUGH THE STONE: a real tunnel of cut crystal you fly along, whose far end is a hole with the next place in it.
   VIS.draw({edge: how much smoke hangs round the picture, shut: 0..1 it closes over it, tun: 0..1 the tunnel is there, z: how far along it, end: how far off its end is (1e3: no end), glow: how white it is}); false when it can not be had.
   VIS.off(): given back (jewel.js, when nothing of it is on). */
window.VIS = (() => { let c = null, gl = null, P = null, U = null, bad = 0, used = 0;
  const VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`, FS = `#version 300 es
precision highp float;uniform vec2 uS;uniform float uT,uE,uH,uN,uZ,uQ,uG;out vec4 C;
const int BAY[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;w*=.5;}return a/.94;}
/* the smoke at a dot: how thick */
float smoke(vec2 p,float s){vec2 c=uS*.5,q=(p-c)/c;float e=pow(pow(abs(q.x),2.6)+pow(abs(q.y),2.6),1./2.6);
  vec2 w=p*(3.4/uS.x)*s,m=vec2(uT*.045,-uT*.06)*s;float a=fb(w+m),b=fb(w*1.3-m.yx+7.),v=fb(w*1.7+vec2(a,b)*2.6+m*.6);
  float base=(e-.93)*1.9+uH*2.9+max(uE-1.,0.);return base+(v-.45)*1.75*clamp(e*1.15-.1+uH,0.,1.)*mix(.75,1.,min(uE,1.));}
mat2 ro(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
/* the tunnel: a crooked pipe of rock, crystals growing out of its wall toward the middle. x: how near, y: what it is (0 rock, 1 crystal), z: a number of its own */
vec2 way(float z){return vec2(sin(z*.31)*.55,cos(z*.23)*.45);}
vec3 mp(vec3 p){p.xy-=way(p.z)-way(uZ);p.xy*=ro(p.z*.09);float r=length(p.xy),a=atan(p.y,p.x);float k=floor(a*11./6.28318+.5),kz=floor(p.z*1.4);
  float wall=1.72+.2*h1(vec2(mod(k,11.),kz))+.1*h1(vec2(mod(k,11.)+31.,kz+5.))-r*cos(a-k*6.28318/11.);vec3 o=vec3(wall,0.,0.);
  for(int j=0;j<2;j++){float N=j==0?6.:9.,L=j==0?1.9:1.15,sh=j==0?0.:.6,iz=floor(p.z/L+sh),odd=mod(iz,2.)*.5,ka=floor(a*N/6.28318+odd+.5)-odd;vec2 id=vec2(mod(ka+odd*2.+N,N),iz+float(j)*57.);float h=h1(id),h2=h1(id+9.3);if(h<.22)continue;
    float a0=ka*6.28318/N+(h2-.5)*.35;vec3 q=vec3(ro(a0)*p.xy,(fract(p.z/L+sh)-.5)*L);q.x=2.02-q.x;q.xz*=ro((h-.6)*.9);q.xy*=ro((h2-.5)*.7);
    float len=(j==0?1.42:.98)*(.6+.5*h2),w=(j==0?.17:.1)*(.75+.6*h),t=clamp((len-q.x)/(len*.42),0.,1.);vec2 b=abs(q.yz);float hx=max(b.x*.866+b.y*.5,b.y)-w*t;float d=max(hx*.82,q.x-len);if(d<o.x)o=vec3(d,1.,h+h2);}
  return o;}
void main(){vec2 p=vec2(gl_FragCoord.x,uS.y-gl_FragCoord.y);ivec2 ip=ivec2(p);float B=(float(BAY[(ip.x&3)+((ip.y&3)<<2)])+.5)/16.;vec4 o=vec4(0.);
  if(uN>0.){vec3 d=normalize(vec3((p-uS*.5)/(min(uS.x,uS.y)*.62),1.)),ro_=vec3(0.,0.,uZ);d.xy*=ro(uZ*.05);float t=.05;vec3 h=vec3(9.);bool hit=false,out_=false;
    for(int i=0;i<74;i++){vec3 q=ro_+d*t;if(d.z*t>uQ){out_=true;break;}h=mp(q);if(h.x<.004*(1.+t)){hit=true;break;}t+=h.x*.72;if(t>17.)break;}
    float far=1.-exp(-t*.13);vec3 deep=vec3(30.,10.,62.),col;float a=1.;vec3 end=mix(vec3(150.,76.,240.),vec3(246.,226.,255.),clamp(uG+pow(max(d.z,0.),26.)*.8,0.,1.));
    if(out_){a=0.;col=vec3(0.);}
    else if(!hit)col=end;else{vec3 q=ro_+d*t;const vec2 e=vec2(.012,0.);vec3 n=normalize(vec3(mp(q+e.xyy).x,mp(q+e.yxy).x,mp(q+e.yyx).x)-h.x);
      float fw=max(dot(n,normalize(vec3(way(q.z+3.)-q.xy+way(uZ)*-1.+ro_.xy,2.2))),0.),up=n.y*-.5+.5,fr=pow(1.-max(dot(-d,n),0.),3.);float v;
      if(h.y>.5){float in_=.5+.5*sin(q.z*.8-uT*5.+h.z*9.);v=.24+.5*fw+.22*up+.4*fr+.2*in_*in_;float sp=pow(max(dot(reflect(d,n),normalize(vec3(.2,-.5,1.))),0.),22.);v+=sp*.7;float rt=length(q.xy-way(q.z)+way(uZ));v*=mix(.38,1.08,smoothstep(1.86,1.36,rt));}
      else{v=.02+.17*fw+.06*up+.13*n2(q.xy*7.+q.z*5.)*(.4+fw);float pu=fract(q.z*.12-uT*.9);v+=.14*smoothstep(.2,0.,abs(pu-.5))*(.5+fw);}
      v=clamp(v+(B-.5)*.11,0.,1.2);col=v<.14?vec3(24.,9.,48.):v<.27?vec3(46.,19.,88.):v<.42?vec3(82.,34.,146.):v<.58?vec3(126.,58.,212.):v<.76?vec3(176.,104.,246.):v<.96?vec3(220.,172.,255.):vec3(252.,240.,255.);
      float fg=clamp(far*1.35-.36,0.,1.);fg=floor(fg*7.+B)/7.;col=mix(col,end,fg*.82);}
    a*=uN;a=floor(a*8.+B)/8.;a=clamp(a,0.,1.);o=vec4(clamp(col,0.,255.)/255.*a,a);}
  if(uE>0.||uH>0.){float v=smoke(p,1.),v2=smoke(p+31.,1.9)*.8;vec2 in_=normalize(uS*.5-p+.01);float li=v-smoke(p+in_*uS.x*.036,1.);float al=clamp(max(v,v2)*1.35,0.,1.);al=floor(al*6.+B)/6.;al=min(al,uH>.02?1.:.94)*clamp(uE+uH*3.,0.,1.);
    float s=.36+li*1.7-v*.15+(v2-v)*.18+(1.-uH)*.05+(B-.5)*.14;vec3 c=s<.06?vec3(16.,7.,34.):s<.2?vec3(30.,13.,60.):s<.36?vec3(52.,23.,98.):s<.52?vec3(82.,38.,146.):s<.7?vec3(122.,64.,198.):vec3(172.,116.,240.);
    o=vec4(c/255.*al,al)+o*(1.-al);
    /* the dust: three sheets of it, one nearer than the other */
    for(int j=0;j<3;j++){float g=30.+float(j)*17.;vec2 sp=vec2(3.+float(j)*3.,-5.-float(j)*5.)*uT,q=p+sp+vec2(sin(uT*.6+float(j)*2.+p.y*.02)*4.,0.),id=floor(q/g);float h=h1(id+float(j)*19.);if(h<.45)continue;vec2 m=(vec2(h1(id+3.1),h1(id+8.7))*.8+.1)*g,f=abs(floor(q-id*g)-floor(m));float tw=sin(uT*(1.2+h*2.)+h*40.);if(tw<.1)continue;
      vec2 u=(p-uS*.5)/(uS*.5);float ed=clamp(length(u)*1.1-.35,0.,1.);if(B>ed*tw*1.4+uH)continue;float big=float(j)==2.&&tw>.75?1.:0.;if(f.x+f.y<=big){float da=clamp(uE+uH,0.,1.);o=vec4((tw>.7?vec3(.97,.91,1.):vec3(.74,.55,.98))*da,da)+o*(1.-da);}}}
  C=o;}`;
  function make() { if (bad) return false; c = document.createElement('canvas'); gl = c.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance'}); if (!gl) { bad = 1; return false; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); P = gl.createProgram(); gl.attachShader(P, v); gl.attachShader(P, f); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { bad = 1; api.err = gl.getShaderInfoLog(f) || gl.getProgramInfoLog(P); if (!gl.isContextLost()) console.error('vision', api.err); else bad = 0; gl = null; return false; }
    gl.useProgram(P); U = {}; for (const k of ['uS', 'uT', 'uE', 'uH', 'uN', 'uZ', 'uQ', 'uG']) U[k] = gl.getUniformLocation(P, k); return true; }
  const api = {err: '', bad: () => !!bad, warm: () => { if (!gl) make(); return !!gl; },
    draw(o) { if (!gl && !make()) return false; if (gl.isContextLost()) { gl = null; return false; } const w = cam.lw, h = cam.lh; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } used = performance.now(); gl.viewport(0, 0, w, h);
      gl.uniform2f(U.uS, w, h); gl.uniform1f(U.uT, used / 1000 % 4000); gl.uniform1f(U.uE, o.edge || 0); gl.uniform1f(U.uH, o.shut || 0); gl.uniform1f(U.uN, o.tun || 0); gl.uniform1f(U.uZ, o.z || 0); gl.uniform1f(U.uQ, o.end == null ? 1e3 : o.end); gl.uniform1f(U.uG, o.glow || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const a = lx.globalAlpha; lx.globalAlpha = 1; lx.drawImage(c, 0, 0); lx.globalAlpha = a; return true; },
    off() { if (!gl || performance.now() - used < 4000) return; const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); gl = null; c = null; }};
  return api; })();
