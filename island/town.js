/* MAFIA 2 island builder test: one town building in blocks (22 Dec 2026). Chris: "try one town building in blocks at this angle".
   island-test.html?town=1. The tavern is his own picture (assets/buildings/tavern.png) given real depth by mafia2-art/town3d/make_tavern3d.py: tavern.png here
   holds 128 slices, back to front, each 176 x 128, eleven to a row, then a row of colours and a row of what they do. Nothing built here is saved. */
let TV=null,TG=null;
const TVX=176,TVY=128,TVZ=128;
function loadTown(then){const im=new Image();im.onerror=()=>then();im.onload=()=>{const c=document.createElement('canvas'),w=im.width;c.width=w;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const d=x.getImageData(0,0,w,im.height).data,H=TVY*12;TV=new Uint8Array(TVX*TVY*TVZ);
  for(let z=0;z<TVZ;z++)for(let y=0;y<TVY;y++)for(let i=0;i<TVX;i++)TV[(z*TVY+y)*TVX+i]=d[(((z/11|0)*TVY+TVY-1-y)*w+z%11*TVX+i)*4];
  TX2.fill(0);PAL2=[];for(let i=0;i<256;i++){const q=(H*w+i)*4,r=((H+1)*w+i)*4;PAL2.push([d[q],d[q+1],d[q+2],d[r]]);}
  /* the ground: his own snowy town picture, the bit round the tavern. Red = which colour, green = how high */
  const g=new Image();g.onerror=()=>then();g.onload=()=>{c.width=MX;c.height=MZ;x.drawImage(g,0,0);TG=x.getImageData(0,0,MX,MZ).data;then();};g.src='island/town-ground.png?t='+Date.now();};im.src='island/tavern.png?t='+Date.now();}
/* where the tavern stands: its back left corner, in blocks */
const TVP=[4,1,12];
const TGZ=26;   /* the picture ends here, the road is after it */
function buildTown(){const tall=(cx,cz)=>{for(let i=0;i<256;i++)if(TG[((cz*16+(i>>4))*MX+cx*16+(i&15))*4+1]>19)return true;return false;};
  const S=(x,y,z,id)=>{if(inG(x,y,z))W[ci(x,y,z)]=need(id);},V=(n,x,y,z)=>S(x,y,z,pickId(IT(n),x,y,z,0)),put=(n,x,y,z,r)=>place(IT(n),x,y,z,r||0);
  for(let cz=0;cz<TGZ;cz++)for(let cx=0;cx<GX;cx++){if(!TG){V('Snow',cx,0,cz);continue;}
    /* a way through the hedge, down to the road: the snow of the yard carries on through it */
    if(cz>19&&cx>8&&cx<11&&tall(cx,cz)){S(cx,0,cz,model((x,y,z)=>{let Z=319-((cz*16+z-320)%40),q=0;for(let k=0;k<60;k++,Z--){q=(Z*MX+cx*16+x)*4;if(TG[q+1]===16)break;}return y===15?[TG[q],15]:DIRT;},{mat:'leaf'}));continue;}let top=0;for(let i=0;i<256;i++)top=Math.max(top,TG[((cz*16+(i>>4))*MX+cx*16+(i&15))*4+1]);
    for(let cy=0;cy*16<top;cy++)S(cx,cy,cz,model((x,y,z)=>{const q=((cz*16+z)*MX+cx*16+x)*4,h=TG[q+1],Y=cy*16+y;return Y>=h?0:Y>=h-3?[TG[q],15]:TG[q+2]?[TG[q+2],15]:DIRT;},{mat:'leaf'}));}
  if(TV)for(let cz=0;cz<8;cz++)for(let cy=0;cy<8;cy++)for(let cx=0;cx<11;cx++){let n=0;const at=(x,y,z)=>TV[((cz*16+z)*TVY+cy*16+y)*TVX+cx*16+x];
    for(let i=0;i<4096&&!n;i++)n=at(i&15,i>>8,i>>4&15);if(!n)continue;const o={mat:'wood'},ls=[];
    /* the lamps by the door, warm light falling out of the windows, smoke from the chimney */
    for(const[x,y,z,r]of LAMPS3)if(x>>4===cx&&y>>4===cy&&z>>4===cz)ls.push([x&15,y&15,z&15,r]);if(ls.length)o.lights=ls;
    if(cx===8&&cy===6&&cz===4){o.smoke=1;o.smk=[0,19,14];}
    S(TVP[0]+cx,TVP[1]+cy,TVP[2]+cz,model((x,y,z)=>{const c=at(x,y,z);return c?[c,15]:0;},o));}
  /* trees, lamps and a bench on the snow */
  const flat=(x,z)=>TG&&z<TGZ&&TG[((z*16+8)*MX+x*16+8)*4+1]===16&&!W[ci(x,1,z)];
  for(const[x,z]of[[5,1],[10,8],[3,10],[17,9],[18,12],[25,3],[21,8],[24,9]])if(flat(x,z))put('Pine',x,1,z);
  for(const[x,z]of[[16,15],[16,19],[19,23],[25,22]])if(flat(x,z))S(x,1,z,ID.lantern);
  /* the road along the bottom: where the bus to Parkville stops */
  for(let x=0;x<GX;x++)for(let z=26;z<34;z++)S(x,0,z,z===26||z===32?ID.Kerb[z===26?0:2]:z===33?pickId(IT('Paving'),x,0,z,0):z===29?pickId(IT('Road line'),x,0,z,0):ID.Road);
  put('Bus stop',12,1,33);put('Bench',15,1,33);put('Lamp post',18,1,33);put('Lamp post',6,1,33);
  me.x=153;me.z=328;me.y=groundAt(153,328,20);reshapeAll();}
/* in the building's own cubes: x, up, back to front, how far it shines */
const LAMPS3=[[67,35,121,44],[109,35,121,44],[25,34,112,26],[46,34,112,26],[129,34,112,26],[150,34,112,26],[1,34,78,26],[1,34,36,26],[174,34,78,26],[174,34,36,26]];
