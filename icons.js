// MAFIA 2 pixel icons. Each is drawn on a 10 by 10 grid, so at button size (20px) one icon pixel is 2px,
// the same as the game's own pixels. Never show one below scale 2. The review sheet (icons.html) carries
// its own copy of these grids because it has to be a single file; change both together.
(function(){
const PAL={K:'#1a1430',W:'#ffffff',P:'#f6dfae',p:'#e9c88a',R:'#e4544f',r:'#a92b2c',G:'#ffd25e',g:'#d39b2a',Y:'#fff2a8',
  B:'#4a7bd0',b:'#2b4a8a',L:'#9fd0ff',E:'#5fc46f',e:'#2f7a3f',S:'#b8c2d4',s:'#6f7b92',H:'#5a5290',h:'#3b3468',
  O:'#c58a4a',o:'#7a4a2a',T:'#ff9a8f',F:'#9be8a4',I:'#8a80c8',U:'#e0b074',J:'#c77fdc',N:'#ffaed0',A:'#d18a2e',a:'#b5651d',V:'#9a48ad',v:'#5e2a86',M:'#f07ab0',m:'#b8457e'};
// Drawn on a 10 by 10 grid. At button size one icon pixel is 2px, the same as the game's own pixels.
const GRID=10,E='..........';
const ICONS={
/* the Mafia's top hat as a silhouette (18 Nov, his ask: "look more like the silhouette of our mafia hat"): tall crown, red band, wide brim, like the Mafia outfit */
/* the UFO's abduct button (21 Nov) */
/* the Getaway Car's lift button (21 Nov) */
/* the Godfather's car button: a steering wheel, wooden rim, chrome spokes (21 Nov) */
steer:['..KKKKKK..','.KOOOOOOK.','KOOKKKKOOK','KOK....KOK','KOSSSSSSOK','KOKKSSKKOK','KOK.SS.KOK','KOOKSSKOOK','.KOOOOOOK.','..KKKKKK..'],
car:[E,'..KKKKK...','.KLLKLLK..','.KLLKLLK..','KKKKKKKKKK','KhhhhhhhGK','KhhhhhhhhK','KKSKKKKSKK','.KSK..KSK.',E],
ufo:[E,'...KKKK...','..KLEELK..','.KKLEELKK.','KSSSSSSSSK','KsGsNsGsNK','.KKKKKKKK.','..L.LL.L..','.L..LL..L.',E],
tophat:[E,'..KKKKKK..','..KhhhhK..','..KhHhhK..','..KhhhhK..','..KRRRRK..','..KrrrrK..','KKKKKKKKKK','KhhhhhhhhK','.KKKKKKKK.'],
/* Blackjack's buttons (18 Nov, drawn by hand on his note: the PixelLab ones "suck, make new simple ones yourself") */
bjhit:['.KKKKKK...','.KWWWWK...','.KWRRWK...','.KWRRWK...','.KWWWWK...','.KWWWWKKK.','.KWWWKKEKK','.KWWWKEEEK','.KKKKKKEKK','......KKK.'],
bjdouble:['......KKK.','.....KRRRK','.....KrWrK','.....KRRRK','.KKK.KrWrK','KBBBKKRRRK','KbWbKKrWrK','KBBBKKRRRK','KbWbKKrWrK','.KKK..KKK.'],
bjsplit:['KKKK..KKKK','KWWK..KWWK','KWRK..KWRK','KWWK..KWWK','KWWK..KWWK','KKKK..KKKK',E,'.K......K.','KKKK..KKKK','.K......K.'],
mafia:[E,'...KKKK...','..KIHHhK..','..KHHHhK..','..KTRRrK..','.KKhhhhKK.','KIHHHHHHhK','KhhhhhhhhK','.KKKKKKKK.',E],
doctor:[E,'...KKKK...','...KFEK...','.KKKEEKKK.','.KFEEEEeK.','.KEEEEeeK.','.KKKEeKKK.','...KeeK...','...KKKK...',E],
civilian:['....KK....','...KTRK...','..KTRRRK..','.KRRRRRrK.','KKKKKKKKKK','.KPPPPPpK.','.KPLLPopK.','.KPLLPopK.','.KKKKKKKK.',E],
detective:['..KKKK....','.KSSSSK...','KSLWLLSK..','KSWLLLSK..','KSLLLLSK..','KSLLLBSK..','.KSSSSKK..','..KKKKOUK.','.......KOK','........KK'],
jester:['..KK..KK..','.KJVKKFEK.','KJVVVEEEEK','KVVVVEEEeK','KVKvvEeKeK','KVKKKKKKeK','KvK....KeK','.K......K.','KGK....KGK','.K......K.'],
bodyguard:[E,'.KKKKKKKK.','.KYGGGggK.','.KGWGGggK.','.KGGGGggK.','.KGGGgggK.','..KGGggK..','...KggK...','....KK....',E],
dice:['.KKKKKKKK.','KWWWWWWWSK','KWKWWWWKSK','KWWWWWWWSK','KWWWKKWWSK','KWWWKKWWSK','KWWWWWWWSK','KWKWWWWKSK','KSSSSSSSsK','.KKKKKKKK.'],
framer:[E,'.KKKKKKKK.','KNMMMMMMMK','KMKKMMKKMK','KMKKMMKKMK','KMMMMMMMmK','KMKMMMMKmK','.KMKKKKmK.','..KmmmmK..','...KKKK...'],
eye:[E,E,'..KKKKKK..','.KWWWWWWK.','KWWBLKBWSK','KWWBKKBWSK','.KSWWWSSK.','..KKKKKK..',E,E],
eyeoff:[E,'.......KR.','..KKKKKR..','.KWWWKRWK.','KWWBKRBWSK','KWWKRKBWSK','.KKRWWSSK.','.KRKKKKK..','KR........',E],
/* the prop maker's tools (18 Nov 2026) */
eraser:['..........','.....KKK..','....KTTTK.','...KTTTTTK','..KTTTTTK.','.KWWTTTK..','KWWWWTK...','.KWWWK....','..KKK.....','KKKKKKKKK.'],
bucket:['....KK....','...K..K...','..KKKKKK..','.KSSSSSSK.','.KSWSSSSKB','.KSSSSSSKB','.KSSSSSsKB','..KSSSsK.B','...KKKK...','..........'],
dropper:['.......KK.','......KssK','.....KKsK.','....KLKK..','...KLLK...','..KLLK....','.KLLK.....','.KLK......','KBK.......','.K........'],
undo:['..........','...K......','..KK......','.KGKKKK...','KGGGGGGK..','.KGKKKGGK.','..KK..KGK.','...K..KGK.','.....KGK..','....KKK...'],
/* turn a decoration to face another way (18 Nov 2026) */
turn:['..........','...KKKK...','..KBBBBK.K','.KBKKKKBKK','.KBK..KBBK','.KK..KBBBK','.....KKKKK','.KBK......','.KBBKKKBK.','..KBBBBK..'],
/* a bin: take a decoration away (18 Nov 2026) */
bin:['...KKKK...','.KKKKKKKK.','.KSSSSSSK.','.KKKKKKKK.','..KSsSsK..','..KSsSsK..','..KSsSsK..','..KSsSsK..','..KSSSSK..','..KKKKKK..'],
/* a pencil for Edit (18 Nov 2026) */
pencil:['.......KK.','......KTRK','.....KRRrK','....KGGGK.','...KGGGK..','..KGGgK...','.KPpgK....','.KPpK.....','.KKK......','..........'],
// the slot machine's reel symbols, 16 by 16, drawn by hand (18 Nov 2026)
slot7:["................", "..KKKKKKKKKKKK..", "..KTTTTTTTTTRK..", "..KRRRRRRRRRrK..", "..KKKKKKKKRRrK..", ".........KRRrK..", "........KRRrK...", "........KRRrK...", ".......KRRrK....", ".......KRRrK....", "......KRRrK.....", "......KRRrK.....", ".....KTRRrK.....", ".....KRRrrK.....", ".....KKKKKK.....", "................"],
slotbar:["................", "................", "................", ".KKKKKKKKKKKKKK.", ".KHHHHHHHHHHHHK.", ".KWWhhhWhhWWhhK.", ".KWhWhWhWhWhWhK.", ".KWWhhWWWhWWhhK.", ".KWhWhWhWhWhWhK.", ".KWWhhWhWhWhWhK.", ".KhhhhhhhhhhhhK.", ".KKKKKKKKKKKKKK.", "................", "................", "................", "................"],
slotbell:[".......KK.......", "......KGGK......", ".....KKYGKK.....", "....KYYGGGgK....", "...KYGGGGGGgK...", "...KYGGGGGGgK...", "...KYGGGGGGgK...", "..KYGGGGGGGGgK..", "..KYGGGGGGGGgK..", ".KYGGGGGGGGGGgK.", ".KGGGGGGGGGGggK.", "KKKKKKKKKKKKKKKK", "KgggggggggggggaK", ".KKKKKKKKKKKKKK.", "......KggK......", ".......KK......."],
slotlemon:["................", "................", "......KKKK......", "....KKYYGGKK....", "...KYYGGGGGgK...", "..KYGGGGGGGGgK..", ".KGYGGGGGGGGGgK.", "KGGGGGGGGGGGGggK", "KgGGGGGGGGGGGggK", ".KgGGGGGGGGGGgK.", "..KgGGGGGGGggK..", "...KggGGGgggK...", "....KKggggKK....", "......KKKK......", "................", "................"],
slothat:["................", "................", "....KKKKKKKK....", "....KHHhhhhK....", "....KHhhhhhK....", "....KHhhhhhK....", "....KHhhhhhK....", "....KHhhhhhK....", "....KRRRRRRK....", "....KrrrrrrK....", ".KKKKKKKKKKKKKK.", "KHHhhhhhhhhhhhhK", "KhhhhhhhhhhhhhhK", ".KKKKKKKKKKKKKK.", "................", "................"],
slotknife:[".......KK.......", "......KSWK......", "......KSWK......", "......KSWK......", "......KSWK......", "......KSWK......", "......KSWK......", "......KSWK......", "...KKKKSWKKKK...", "...KggggggggK...", "...KKKKooKKKK...", "......KooK......", "......KooK......", "......KooK......", "......KGGK......", ".......KK......."],
slotcherry:["..........KKK...", "..........EEEK..", ".........eEEEEK.", "........e.eKKK..", "........e.e.....", ".......e...e....", ".......e...e....", "......e...KKKK..", "....KKKK.KRRRRK.", "...KWRRRKRWRRRRK", "..KRRRRRKRRRRRrK", "..KRRRRRKRRRRrrK", "..KRRRRrKKRRrrKK", "...KRRrrKKKrrKK.", "....KKKK..KKKK..", "................"],
// 16 by 16, the size of the Shop's stall and the Collection's shirt: the lobby's Coin flip and Daily buttons (16 Nov). coinbig is the wallet's coin (same chunky ring, glint and sheen) on a rounder outline, his call.
coinbig:['................','.....KKKKKK.....','....KGGGYYYK....','...KGGGGGGGYK...','..KGGAAAAAAGYK..','..KGAAAAAAAaYK..','.KGGAAGGYYAaGGK.','.KGGAAGGGYAaGGK.','.KGGAAGGGGAaGGK.','.KGGAAGGGGAaGGK.','..KYAAAAAAAaGK..','..KYGaaaaaaGGK..','...KYGGGGGGGK...','....KYYYGGGK....','.....KKKKKK.....','................'],
giftbig:['................','....KK....KK....','...KGGK..KGGK...','...KGYGKKGGgK...','....KKGGGGKK....','.KKKKKKGGKKKKKK.','KTRRRRRGYRRRRRrK','KRRRRRRGGRRRRRrK','KKKKKKKGGKKKKKKK','.KTRRRRGYRRRRrK.','.KRRRRRGGRRRRrK.','.KRRRRRGGRRRRrK.','.KRRRRRGGRRRrrK.','.KrrrrrggrrrrrK.','.KKKKKKKKKKKKKK.','................'],
rain:[E,'...KKK....','.KKWWWKK..','KWWWWWWWK.','KSSSSSSsK.','.KKKKKKK..',E,'.L..L..L..','B..B..B...',E],
moon:['...KKKK...','..KYGGK...','.KYGGK....','.KGGK...Y.','.KGGK..YGY','.KGGK...Y.','.KGGgK....','..KGggK...','...KKKK...',E],
sun:['....GG....','.G......G.','...KKKK...','..KYYGGK..','G.KYGGGK.G','G.KGGGgK.G','..KGGggK..','...KKKK...','.G......G.','....GG....'],
notes:[E,'.KKKKKKK..','.KWWWWWKK.','.KWssWWPK.','.KWWWWWWK.','.KWssssWK.','.KWWWWWWK.','.KWsssWSK.','.KKKKKKKK.',E],
lock:['...KKKK...','..KSWSSK..','..KSKKsK..','.KKKKKKKK.','.KYGGGGgK.','.KGGKKGgK.','.KGGKKGgK.','.KggggggK.','.KKKKKKKK.',E],
binoculars:[E,'.KKK..KKK.','KSSsKKSSsK','KSSsKKSSsK','KSSSssSSsK','KKKKKKKKKK','KLLBKKLLBK','KLWBKKLWBK','.KKK..KKK.',E],
mute:[E,'....KK....','...KSK.R.R','.KKSSK..R.','.KWSsK.R.R','.KSSsK....','.KKssK....','...KsK....','....KK....',E],
fist:[E,'....KKKK..','..KKTRRRK.','.KTRRRWRRK','.KRRRRRRRK','.KRRKRRRrK','.KRRRKKrrK','..KRrrrrK.','..KWWWSK..','..KKKKKK..'],
hand:['..K.K.K...','.KPKPKPK..','.KPKPKPK..','.KPKPKPKK.','.KPPPPPKPK','.KPPPPPPPK','.KPPPPPPpK','.KPPPPPppK','..KPPPppK.','...KKKKK..'],
note:['....KKKKK.','....KWWSK.','....KWKKK.','....KWK...','....KWK...','..KKKWK...','.KWWWSK...','.KWSSSK...','..KKKK....',E],
wheel:['...KKKK...','.KKRRGGKK.','.KRRRGGGK.','KBBRRGGEEK','KBBBKKEEEK','KVVVKKYYYK','KVVMMOOYYK','.KMMMOOOK.','.KKMMOOKK.','...KKKK...'],
phone:['..KKKKKK..','..KWWWWK..','..KWWWWK..','..KWWWWK..','..KWWWWK..','..KWWWWK..','..KWWWWK..','..KKKKKK..','..KKGGKK..','..KKKKKK..'],
mystery:['...KKKK...','..KKKKKK..','.KKKWWKKK.','.KKWKKWKK.','KKKKKKWKKK','KKKKKWKKKK','.KKKWKKKK.','.KKKKKKKK.','..KKWKKK..','...KKKK...'],
hanger:['....KK....','...K..K...','......K...','....KKK...','...KOOOK..','..KOKKKOK.','.KOK...KOK','KOOKKKKKOK','KKKKKKKKKK',E],
skull:['..KKKKKK..','.KWWWWWSK.','KWWWWWWWSK','KWKKWWKKSK','KWKKWWKKSK','KWWWKKWSSK','.KSWWWSSK.','..KWKKSK..','..KKKKKK..',E],
ghost:['..KKKKKK..','.KWWWWWSK.','KWWWWWWWSK','KWKKWWKKSK','KWKKWWKKSK','KWWWWWWWSK','KWWWKKWWSK','KWWWWWWSSK','KWKKSKKSSK','KK..K..KK.'],
/* (3 Dec 2026) the Ghost Pirate's HAUNT button (haunt.js): his tricorn over a ghost, tails at the bottom */
haunt:['..K.KK.K..','.KHKHHKHK.','KHHHHHHHHK','KKKKKKKKKK','.KWWWWWFK.','.KWKWWKFK.','.KWWWWWFK.','KWWWWWWWFK','KWFWWFWFFK','KK.KK.KKK.'],
bat:[E,'K........K','KK.K..K.KK','KHKKIHKKHK','KIHHHHHHhK','KHHRHHRHhK','.KHHHHhhK.','..KhKKhK..','...K..K...',E],
spider:['K...KK...K','.K.KIHK.K.','..KIHHHK..','KKKHRRHKKK','..KHHHhK..','.KKHHhhKK.','K..KhhK..K','...KKKK...','..K....K..',E],
boo:['..KKK.KKK.','..KTK.KTK.','..KRK.KRK.','..KRK.KRK.','..KrK.KrK.','..KKK.KKK.',E,'..KKK.KKK.','..KRK.KRK.','..KKK.KKK.'],
heart:[E,'.KKK..KKK.','KTRRKKRRRK','KTWRRRRRrK','KRRRRRRRrK','.KRRRRRrK.','..KRRrrK..','...KrrK...','....KK....',E],
coin:['...KKKK...','.KKGGYYKK.','.KGGGGGYK.','KGGAAaAGGK','KGAAGYAAGK','KGAAGGAAGK','KGGaAAAGGK','.KYGGGGGK.','.KKYGGGKK.','...KKKK...'],
chat:[E,'.KKKKKKKK.','KWWWWWWWSK','KWKWKWKWSK','KWWWWWWSSK','.KKKWSKKK.','...KSK....','...KK.....',E,E],
vote:['...KKKK...','...KWWK...','...KRWK...','KKKKWWKKKK','KOOKKKKOOK','KUOOOOOOoK','KOOOOOOOoK','KooooooooK','KKKKKKKKKK',E],
knife:['....KK....','...KSWK...','...KSWK...','...KSWK...','...KSWK...','.KKKSWKKK.','.KggggggK.','.KKKooKKK.','...KooK...','...KKKK...'],
door:['.KKKKKKKK.','.KUOOOOoK.','.KOKKKKoK.','.KOKooKoK.','.KOKKKKoK.','.KOOOOGoK.','.KOKKKKoK.','.KOKooKoK.','.KOKKKKoK.','.KKKKKKKK.'],
right:[E,'..KK......','..KGKK....','..KGGGKK..','..KGGGGGK.','..KgggggK.','..KgggKK..','..KgKK....','..KK......',E],
left:[E,'......KK..','....KKGK..','..KKGGGK..','.KGGGGGK..','.KgggggK..','..KKgggK..','....KKgK..','......KK..',E],   /* (25 Nov) the right arrow mirrored: the folded menu button */
check:[E,'........KK','.......KFK','......KFEK','.KK..KEEK.','KFEKKEEK..','KEEEEeK...','.KEeeK....','..KKK.....',E],
cross:[E,'.KK....KK.','KTRK..KTRK','.KRRKKRRK.','..KRRRRK..','..KRRrrK..','.KRrKKrrK.','KRrK..KrrK','.KK....KK.',E],
google:['...RRRR...','.RRRRRRRR.','RRR....RR.','GG........','GG...BBBBB','GG...BBBBB','EE......BB','EEE....BBB','.EEEEEEBB.','...EEEE...'],
bag:['................','.KKKKKKKKKKKKKK.','KRRRWWWRRWWWRRRK','KRRRWWWRRWWWRRRK','KrrrSSSrrSSSrrrK','.KrKKSKKKKSKKrK.','..KOhhhhhhhhOK..','..KOhhhhhhhhOK..','..KOhhhhhhhhOK..','.KKKKKKKKKKKKKK.','.KPPPPPPPPPPPPK.','.KOOOOGGGGOOOOK.','.KOOOOGYGGOOOOK.','.KooooggggooooK.','.KKKKKKKKKKKKKK.','................'],
shirt:['................','....KK....KK....','...KLBK..KBBK...','..KKLBBKKBBBKK..','.KLBBBBBBBBBBBK.','KLBBBBBBBBBBBBbK','KBBBBBBBBBBBBbbK','.KKKBBBBBBBbKKK.','...KBBBBBBBbK...','...KBBBBBBBbK...','...KBBBBBBBbK...','...KBBBBBBbbK...','...KbbbbbbbbK...','...KKKKKKKKKK...','................','................'],
help:[E,'...KKKK...','..KWWWSK..','.KWWKKWSK.','.KKK.KWSK.','....KWSK..','...KWSK...','...KKKK...','...KWSK...','...KKKK...'],
sound:[E,'....KK....','...KSK.L..','.KKSSK..L.','.KWSsK.L.L','.KSSsK.L.L','.KKssK..L.','...KsK.L..','....KK....',E],
/* a person: the player list (18 Nov 2026) */
players:['...PPPP...','..PPPPPP..','..PPPPPP..','..pPPPPp..','...pppp...',E,'.PPPPPPPP.','PPPPPPPPPP','PPPPPPPPPP','pppppppppp'],
menu:[E,'.PPPPPPPP.','.pppppppp.',E,'.PPPPPPPP.','.pppppppp.',E,'.PPPPPPPP.','.pppppppp.',E],
crossk:[E,'.KK....KK.','KKKK..KKKK','.KKKKKKKK.','..KKKKKK..','..KKKKKK..','.KKKKKKKK.','KKKK..KKKK','.KK....KK.',E],
skip:[E,E,'KK...KK...','KGKK.KGKK.','KGGGKKGGGK','KgggKKgggK','KgKK.KgKK.','KK...KK...',E,E],
sleep:['....BBBBBB','........BB','.......BB.','......BB..','.....BB...','....BBBBBB','BBBB......','..BB......','.BB.......','BBBB......'],
hourglass:['KKKKKKKKKK','.KWWWWWWK.','.KWGGGGWK.','..KWGGWK..','...KWWK...','...KWGK...','..KWWGWK..','.KWGGGGWK.','.KWGGGGWK.','KKKKKKKKKK'],
case:[E,'...KKKK...','...K..K...','KKKKKKKKKK','KUOOOOOOoK','KKKKYGKKKK','KOOOGgoooK','KooooooooK','KKKKKKKKKK',E],
rec:[E,E,'...KKKK...','..KTRRRK..','..KRWRRK..','..KRRRrK..','..KRrrrK..','...KKKK...',E,E],
/* the sea's round action buttons (1 Dec 2026, his note: "fix the anchor and the hammer ... make sure all icons look consistent with our style"): on this
   10 grid like the fist beside them, chunky, a light band on top and a dark one underneath. boat = get in your boat, jump = jump out, anchor = sail home, hammer = patch */
boat:['...KRK....','...KWK....','...KWWK...','...KWWSK..','...KWWSSK.','...KKKKKK.','KKKKKKKKKK','KUUUUUUUUK','.KOOOOOoK.','..KKKKKK..'],
jump:['..KK.KK...','..KBKKBK..','..KBBBbK..','...KBbK...','...KRrK...','.K.KRrK.K.','KLK.KK.KLK','.KWLWWLWK.','KBLBBBBLbK','KKKKKKKKKK'],
anchor:['...KKKK...','...KSsK...','...KKKK...','.KKKWSKKK.','.KSSSSssK.','.KKKWsKKK.','KK.KWsK.KK','KSKKWsKKsK','.KSSSSssK.','..KKKKKK..'],
rod:['.....KKK..','....KOoKL.','...KOoK.L.','..KOoK..L.','.KOoK...L.','KSoK..KKK.','KSsKK.KRK.','KssK..KWK.','.KK...KKK.',E],   /* (his note: "too far right") its weight sits in the middle of the grid now */   /* the fishing button (his ask: "fix the fishing rod to match") */
/* (2 Dec) a ship's wheel: take or leave her wheel (naval.js, her deck); a crowbar: break a barrel open (naval.js, the barrels) */
helm:['....KK....','.KK.KO.KK.','.KOKOOKoK.','..KOKKoK..','KKOKGGKoKK','KUOKGgKooK','..KoKKoK..','.KoKooKoK.','.KK.Ko.KK.','....KK....'],
crowbar:['......KKK.','.....KSSSK','....KSsKSK','...KRrK.KK','..KRrK....','.KRrK.....','KRrK......','KRK.......','KSK.......','.K........'],
hammer:[E,'.KKKKKKKK.','KWWWWWWWSK','KSSSSSSSsK','.KKKOoKKK.','...KOoK...','...KOoK...','...KOoK...','...KOoK...','...KKKK...'],
cannon:['..........','......KKKK','...KKKKWSK','..KSWWSSsK','.KSSSSSssK','KKSssssKKK','KoKKKOOK..','KOOOOOOoK.','KoKKKKKoK.','.KK...KK..'],   /* (1 Dec, batch 3) fire a broadside: naval.js */
};
// the other three arrows are the right arrow, turned
ICONS.left=ICONS.right.map(r=>[...r].reverse().join(''));
ICONS.down=ICONS.right.map((_,y)=>ICONS.right.map(r=>r[y]).join(''));
ICONS.up=[...ICONS.down].reverse();
/* THE COIN IS HIS OWN ART (27 Nov 2026, his ask: "replace all of the coin icons in the game" with mafia2-art/NEW-COIN.png, 20 x 19, kept here as a 20 x 20 picture
   and at assets/icons/coin.png). 'coin' and 'coinbig' both show it, always at a whole number of screen pixels per art pixel (20, 40, 60...) so it stays crisp.
   The old grid 'coin' above is still there for anything that reads the grids. */
const ART={coin:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAABtUlEQVR42q2Uv0sCYRjHv6dHCacmFVJDkpPW0BA6BA0NDdLUJI3R4FhTg2t/gGD/RNLUIE4NgkKEZ1AK4eKFS3n+4DhR8ECu4bjX9z3vtKhne++e9/N+n58cFtiaP6zT554qcfP8uUUguZTBRCiQ75v7j3PBnBPo8+UYAOAeizOXxHc/Ti5atmDOCpOUJoTaA8DfzE3FZDkG91hE8EBhoBwNk0sZBlTMLtnCjq405kxDeeZVoQD3eAqLJsK2wGJWItBWJQBAIf9cdKim5dO6IwwAookw8mmj+KG4AvF2m+SeKPQ0U6QA3o1lctl3egdPM0XOnbcB5TMNvT/0GTncWdnSX6sJAqNDNWHWSn81IgAATW0jFFdI6LHLD7hknbdtDavqRRaKK+gPfUYOzRet9lOYqXBVGMDVUyVu7/yZaQm+U3Nsm25ZY1TR4fZUieNpx/VDA1CvehFNGNUsZiVLhSMzypiiMI39FGCa2q51NLXNqOuWNexej+wbu1UJEEejcRtEgTVM0+pVL4CR8yzfnwVtx4udlGlukznZfpat28YJbMKSOXnxtpkHphX9ah/+dWP/u30DySLRzs5V+g4AAAAASUVORK5CYII='};ART.coinbig=ART.coin;const ART_N=20;
/* HIS MENU ICONS (27 Nov 2026: mafia2-art/buttons/*-icon-stroke.png, his versions with a dark outline, also at assets/buttons/ic-*.png): shop, collection, rewards, coin, social, his pencil (decorate / edit), and his close X ('cross': every close button in the game asks for that name, so they all show his).
   Each is cut to its own drawing and shown at 3 screen pixels a dot (2 at the smallest scale), the game's own pixel size, like his buttons. */
const ART16={aShop:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAKCAYAAACALL/6AAAA7UlEQVR42n2OsUoDQRRFz2iwENJt4sZCYrELoqRKF6tBqxR+gF+gP5R/0MpWxSpgkQVBLGSLJCi46KaJASMBuSnijIqrBwbm3TfnzTOScNQq8VfxjSxPjS8kIYkwiDS1LY0nbz/O1LYUBpHcuyU3edCo8heDRtX/bsIgUma3eR/lzM4uCoWVg30ANm9fKAGcd3uL9W76hYK5H37eVjGSqFViHTU/6CTLhYLrZXlqSi5s2zowLBTatk4neQTAC+PXGbvNdQDs8SGMrrk66fuewwvd5MmHW73TXxks1jWSiHf2mDw/iH8or22Y9O6SOemRbTIdFpkYAAAAAElFTkSuQmCC',w:12,h:10},aColl:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAKCAYAAACALL/6AAAArklEQVR42mP8//8/AwxIiqr9Z2BgYHj++hYjNj4DAwMDC7JivWO3UDQi82GaGP///w9XfPMFRLO6BISG8UW/vmR4EmvL8Pz1LUZGCRFVFMW4AM/uowxvpycyMDEQAQSvXmX4++YLA4qTGBgYGNjX3cJQLPz4HsOzfA8GmOeZGBgYGHjF5Rhxmf7v03cGZDUEnfTv608UPgu6x9DBXzQ+XAOvuBzj2+mJ/7HZguxkAMhmSoQzOdJ3AAAAAElFTkSuQmCC',w:12,h:10},aRewards:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAsElEQVR42o2POwrCUBBFz5OAWNhESdpYuAl3INa2WYBg517sLNyDlVsQJVEQbGLhh6gpFAsjwlgEH3lgIAcGLndOMYOI8BvH9uRfFhFM6TQWx/Yknw3RWOxGkobDLIe+lpWI4DZaArCfd1GfB+/nHYB2fwNAnERKObYnsd9DM6jB6wKTuq7c6QwLgNuV9HgAoEoHgDRYkadCSUqLFsB6EeiiuV1m15wTQzS+LiJOIvUFT+l2a8+0L94AAAAASUVORK5CYII=',w:10,h:10},aCoin:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAvklEQVR42mWQsQqCUBSGvyON2VSYEG669AQtEfQE7UJza3MP4tDYawjh0hzhcttCMJCWcL8NctOrZzrn8PH/5z+itcaUP4vaASgrJaYfdaGyUvBO6O0EQLTWzeJxhM+tK0hd5ITxl7JSIvNp2CjlewBUlgIQrbcW7AB/O5WlRIeCaHeiLnJL3aFf72RwghXG2NX3MwDjxdIC2zDX1UClG2YE4HqB+Jubfl4mFhjGX1wvEMva9QIJ45f1cAMB/AC51lDnXExHKgAAAABJRU5ErkJggg==',w:10,h:10},aSocial:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAkElEQVR42o2QMQ7CMAxFXyKOkEqUnYqTVOodek8YOARjlQM0oGSBpWKgZnLVQCR4m/2fLctGRACoq0YAQvSmVG+0Gfo2H1jVIXpjtm4voW95Pe4A2GniebuiDGOiSzOWFZ9Slv0jLeLldOYXRkSoq0aOznLYuSzU+0L0xuoLujQzjKkoLRsV3Qxk0pdYerTyBvIeXNrrQedPAAAAAElFTkSuQmCC',w:10,h:10},aPencil:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAApklEQVR42nXOMQrCQBBA0b/BKrYG3UKskjPYpLD3AGJjYSlY5D4WniZFMIiNELCQIEFWiaCmEtZCWEV2pxqGB3+E1hrbyCDSAJUqxHC0oOVC+Xhp9koVwrOhapcgkwyANJ4ig0h7NsQlhecZmWS8mjvAN/2PaHd5lHvizQ2TdqFw9kEAotcJ9WE9we8fnQjA/NiUAycycL6qqa+K09a3IpP+PdgQwBtEeWKg7Ig7VAAAAABJRU5ErkJggg==',w:10,h:10},cross:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAJCAYAAAALpr0TAAAAcklEQVR42o2QsQnAMAwEXyETxBCDixBP4P3HyAQGFwEXnuFTySgiRdTpdXpeEpKIIRMA+qgCU1ZfY8hsJc2Bwl4XdVTxuG4AgO37qCIk4R20FAKARcU+qqibh16gd2wlzWMm6DPanArLvp30wb+W5e8fH1XNWRP81BtSAAAAAElFTkSuQmCC',w:10,h:9}};
/* DRAWN:START (23 Dec 2026, his ask: "review all icons in this game ... make new ones to match the custom icons we made before and that style"). Drawn dot by dot in
   mafia2-art/icons/draw.py on his own buttons' recipe (8 dots of drawing in a 1 dot #181425 outline, no lines inside, light on top left, dark on the right and underneath);
   put.py there writes this block, so change the drawing there, not here. heart, giftbig, shirt, chat, players and menu ARE his drawings, lifted off his buttons. The grids above are
   still what the slot machine and the flip coin read. */
Object.assign(ART16,{
  mafia:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAAzLGvPKCdvYsSpnfUYFCX3QjtKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACLgiCbAAAAAXRSTlMAQObYZgAAAD5JREFUeNoFwbkRQEAAAMC9rwgF0IBcYOTMnPrUJaIDczmBXSApdTij9eqFMrXcRQ3Z6HvCfjPntHCEsvECP0BdCsJdG/UdAAAAAElFTkSuQmCC',w:10,h:10},
  tophat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAAzLGvPKCdvYsSpnfWcGiAYFCX3QjtKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAABQXGU+AAAAAXRSTlMAQObYZgAAAEBJREFUeNpjZEhjYJjFyGb7gVWDiYGBgYGBieEDAwMDhM3C4MLw+x0jmwwDszVTnKAgnxoLSygDQx8jWwIDwy8A+wwI7X00mDgAAAAASUVORK5CYII=',w:10,h:10},
  doctor:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAACm8IAqnUgYFCVP01oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBE3jNAAAAAXRSTlMAQObYZgAAAEBJREFUeNolyKERwCAQRcHHP40gBk0DTIb030No4AaJR8NEZOUa1vIUNS1kwK06KEs88A86jqN+EaL2cV7RU+QDVOkNSqs2zr0AAAAASUVORK5CYII=',w:10,h:10},
  civilian:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcS9fDzx8/b/cGuM7P/PKCfgo1oYFCXMz9iBSCL3Qjsfwv8AAAAAAAAAAADLahFhAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGDoYGBgZuBgjj7AwlBj/peBmYPVgkmZpcacgeEFC9NqBgYm5qP/yu4JMzGwB+xgYGGIZZjIwPLjPUNcBQBi4g4W+JNJWAAAAABJRU5ErkJggg==',w:10,h:10},
  detective:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDzx8/aM7P/go1pG2v+Kl7AYFCWBSCK4wtQfwv8AAAAAAAAAAAAAAADRRtJfAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYOjoYGBg5vjkpnuAqZprvwYDE/tfhgsMTAyqrAwMTH8ZAhgYGDnyGW7rsfwQZLh8jZGBgaFJjJmBgeG4AQCuKg3K40V4lQAAAABJRU5ErkJggg==',w:10,h:10},
  jester:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDOm8ID/55dvYsSpnfUqnUjZlhv/1F4YFCVP01pKQJIAAAAAAAAAAAAAAAA0AcBEAAAAAXRSTlMAQObYZgAAAEFJREFUeNpjYJjJMJOBgTNkptYEpp4Pkg03mf4zcDAwMDEUMBxgYGJ4/uc/AwvLj0sbGBg4JwpWTmBg4Jw5gQECABUQEFpCyYaoAAAAAElFTkSuQmCC',w:10,h:10},
  bodyguard:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////zuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIFf7OAAAAAXRSTlMAQObYZgAAADtJREFUeNpFxKENgDAQAMDjSavRlaSDMMor5iJhl3o2YI4qJCduqclc8ymjhBfhQPB/Ey3mZr+oPeHkAxrECA2yk4iuAAAAAElFTkSuQmCC',w:10,h:10},
  dice:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8YFCXMz9i4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABH+xkoAAAAAXRSTlMAQObYZgAAADJJREFUeNpFyLENgDAQBDDnlJ7fgMD+u/FigIgSlx5Z7Hk+XFFKtBaK0Pz/mrk5Rhb7AwsICLuvk467AAAAAElFTkSuQmCC',w:10,h:10},
  framer:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAC4OmbmYJP/mrsYFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABo0+vlAAAAAXRSTlMAQObYZgAAAD1JREFUeNoFwcENQEAQAMDZzb0lRAEXDWiBULZargXiL2cmnFxRVn2I4368abLIDqlpUpWi1Pp19nFGOTc/g0ULoB//wCMAAAAASUVORK5CYII=',w:10,h:10},
  eye:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8rfcRG2v8YFCXMz9gfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACpdlbFAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGBgYGBgZmBxknvAwOAoKMLAzPJe9YMZky0Tn48IEwMzwwEGpsO/5b68YWRwFfi/hpnhkcSXBwwMDAwMDABV0w3zZs0PbwAAAABJRU5ErkJggg==',w:10,h:10},
  eyeoff:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8rfcRG2v8YFCXMz9j3Qjsfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADUvRn0AAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGBgYHBgZGBxYFBgYbA9y/qHkYVXTe82ky0TP48IEwOL3AYGpsP/+b68YWRJ/PB/DYvTfYY/DAwsDAwMDABcnA4S4HcV7gAAAABJRU5ErkJggg==',w:10,h:10},
  eraser:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+4Ombx8/bmYJP/mrsYFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABbuLyXAAAAAXRSTlMAQObYZgAAAD9JREFUeNpjYGBgS2NgZGBIfc/DwsD24cMlJob4/wwMzGx/hL7pMCQLmqgxMP1jYrZiYGAzL2NgYPql/4oBCgCm8Qz4MDBZUAAAAABJRU5ErkJggg==',w:10,h:10},
  bucket:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcTx8/aM7P9fa4aKl7AYFCW4wtQfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAABq4Ek3AAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZmBL1r3AwhD/npGBkS1A4P9vllhVBoY+Jpb5H/4aMDEw/GdgYGJgYPjAwMhWyHCXh4Xh3nsGHpZfgoIMswDZcg/fV+ZO1gAAAABJRU5ErkJggg==',w:10,h:10},
  dropper:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcTx8/b/cGuM7P/PKCeKl7AYFCX3Qju4wtQfwv8AAAAAAAAAAAAAAAAAAAAhbn7uAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGBgKGdgZmBg99RhYmDIYXjOxMD+7a8kC0P29X8zmdg3JXAyMDGovZvAwJJrfJKBgenvyQkMDAzsDAwMDACKSQ3UAvT9LwAAAABJRU5ErkJggg==',w:10,h:10},
  undo:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGBlYGBgYvANYGBgZv0prXaDxffTe0YGJiYGhj8BzLcVBH+eZvrN+1uAgYGBNVTElJmB+QmjDgvDbxeG1QCRow7SrYjDHgAAAABJRU5ErkJggg==',w:10,h:10},
  turn:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcRG2v8YFCUfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABsmwalAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZGA2+MvAwqD/UZ6BmZlLgZGBSV/hPQMDE8N/RgYGJiaG8+/fMkuxCf57zPzykyI7GwODoaAwAzPDa03eFwB4pA4Z1MQV8AAAAABJRU5ErkJggg==',w:10,h:10},
  bin:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/Zfa4aKl7AYFCW4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwjybyAAAAAXRSTlMAQObYZgAAADtJREFUeNpjYGAIZWBgZA14L/ibyeegkuBXRtYABobfzMw/Ob+xMzEwMDAwIJMsDHJvGXhZfgsKMqwGAG/kCyJFGQ1GAAAAAElFTkSuQmCC',w:10,h:10},
  rain:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/ZG2v8YFCXMz9i4wtQfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC7N/f7AAAAAXRSTlMAQObYZgAAAEBJREFUeNoFwbEJgDAQAMBL8tiJCKkdwQ2EFFncPSwcwcJS1LtCX076XKUYpTVvqBGdKUXjya7PnbXQyjvsxwD8/LsJ9DYcYWcAAAAASUVORK5CYII=',w:10,h:10},
  moon:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////zuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIFf7OAAAAAXRSTlMAQObYZgAAAEdJREFUeNoBPADD/wAABmYAAAIAXc9gAAMGASGr/QFj8gsD/QIAAAbO9gQAAPo0+wICAMYBoAEGT/3SPAL6DdAioAMA1VIK0OGbEpNZJbgVAAAAAElFTkSuQmCC',w:10,h:10},
  sun:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////zuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIFf7OAAAAAXRSTlMAQObYZgAAAEdJREFUeNoBPADD/wAAAGYAAAIAZu9mAAMGIBH/LgIAC8/xAAFl/vLRAAIAAgAAAAPUMMUiKgQA8UT8/gL6ELwEoAAAAGYAAM+cEKAOJMU3AAAAAElFTkSuQmCC',w:10,h:10},
  notes:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///9fa4YYFCXMz9j3Qju4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIipWMAAAAAXRSTlMAQObYZgAAAD9JREFUeNpjZDZg+HuBRe8egxEDs6SJnNQ/FoY9DMwyLAyCDJ8YWBjeMzAzsDAI/v8MYzMbMzC9YmQ2YGA4CwCWSQzK+BnD8AAAAABJRU5ErkJggg==',w:10,h:10},
  lock:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////zuDP/55eKl7DZlhv/1F4YFCW4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAADhFCpZAAAAAXRSTlMAQObYZgAAAENJREFUeNoFwbENQEAUANB3/yRXKW4TiZhHr5IwIJ0NLCFRqCQK72VlHY4w1VMqdWyvAGl52INK4BPZvXXNd+ulMvP+Z0EM84svpdcAAAAASUVORK5CYII=',w:10,h:10},
  binoculars:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8rfcTx8/aM7P9fa4aKl7AYFCW4wtQfwv8AAAAAAAAAAAAAAAAAAAAAAAB0bOuBAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYChnKGdgZI8XfM/FlKPAcOk7EwPDPQYGJgYGBgYGFqbzSgwfmP58YdjvwGxj8pllOyN7AQPDTwYGBgYGBgCkvg4DXrfPZwAAAABJRU5ErkJggg==',w:10,h:10},
  sound:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/YYFCXMz9gfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABiRfe2AAAAAXRSTlMAQObYZgAAAD9JREFUeNolwSEOgDAQRcHHflNJOMEmdYh2738aJA2IakhaBDNAiAX59ppKH9nqgWMTwCBA157OVbP5cwMhfh9tWAxJk2J3XgAAAABJRU5ErkJggg==',w:10,h:10},
  mute:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/YYFCXMz9j3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPGOqfAAAAAXRSTlMAQObYZgAAADtJREFUeNotwbENgCAQAMCDp9cFqOwVZ3D/GUzoqSyN0cY7NLK4SLH2qmxnXpSXfhfaLMU+DcRB9gy/DzaiChij7SXGAAAAAElFTkSuQmCC',w:10,h:10},
  fist:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/b/cGvPKCecGiAYFCXMz9j3Qju4wtQAAAAAAAAAAAAAAAAAAAAAAACYg9AuAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZmBL1r3AxBB7SY2Bme1vyF85plgmBpZnTAyhFxgYmBgYGBgYmK/aSf35zcjGzZD2koVBkJWJgeWXC8PbBQC3RQ8duD9c/wAAAABJRU5ErkJggg==',w:10,h:10},
  hand:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD1tX3komgYFCX/0KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIsi+hAAAAAXRSTlMAQObYZgAAADxJREFUeNoFwbEJgDAQAMD7T1pBEcQxovsPEQewsrTRAQTvQqPXMtMSrgRVMOYG+fEp97v2JexPnOmYBj/hYQpGlrqyGAAAAABJRU5ErkJggg==',w:10,h:10},
  note:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcRG2v8YFCUfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABsmwalAAAAAXRSTlMAQObYZgAAAD5JREFUeNolwTENgDAQAMDr/0BYEMACqQFI6t9DFWCBVACBgbtC86Sc1jmoBO8tnIgchjj2vveSS702mub3ARVYCTcwFL4HAAAAAElFTkSuQmCC',w:10,h:10},
  wheel:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8rfcTzuDP/cGv/55cqnUhG2v//1F4YFCVP01rMz9j3Qju4wtQfwv8AAADREai+AAAAAXRSTlMAQObYZgAAAEdJREFUeNoBPADD/wAACZmQAAIAiyz5AAMJ/kDbTwSLOPwFqQIIAFMAAAT7IqLtMAIAAC0AAAEJ5fy86gAAkiZpAAAACZmQAAb2ERqakKuQAAAAAElFTkSuQmCC',w:10,h:10},
  phone:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcTx8/aM7P9fa4aKl7AYFCW4wtQfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAABq4Ek3AAAAAXRSTlMAQObYZgAAAEFJREFUeNoFwbsNQAAUAMDz/BqFGEJvETGCyjxqlVUsRDQSIuEuMbGkxdmVbXi3WjAQcgRmwU34rlGmP/YqnlOz/kHTDUBZeIztAAAAAElFTkSuQmCC',w:10,h:10},
  mystery:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///9vYsSpnfUYFCVKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADINLNjAAAAAXRSTlMAQObYZgAAAEdJREFUeNoBPADD/wMABEIe4AQAP+7yAAMEDuALLgI/4BDtFAL/EQAAAAIAAPAQAAIAABEAAAPjD+8MBAT8IxD/rAMA4hj04L/cEJVdum0eAAAAAElFTkSuQmCC',w:10,h:10},
  help:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8YFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADNFOXOAAAAAXRSTlMAQObYZgAAADZJREFUeNolxrERgCAABLDw2HtUlJ6O4P4zKROAhalS5dzH5niLGtJDmzLbCtJuwQMXVUof/z8OiAgAYM0D2AAAAABJRU5ErkJggg==',w:10,h:10},
  skull:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/YYFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABXj0J1AAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZmA2En/BwqB3j4mBkZmPgVGOSY+B4b8wE4MSgxIDEwMDAwMDE+M9pYcMjMxyH4zfsPwVEPh/gYnhEtNbBgAiVgzN5Fqz1AAAAABJRU5ErkJggg==',w:10,h:10},
  ghost:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/YYFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABXj0J1AAAAAXRSTlMAQObYZgAAAD1JREFUeNoFwbEJgDAABMDLx1YRUthZBGwt3H8IJ0gtOITeVfXansk5otRF2XPytei6gBiGoIlY1fdo9/wD6hEH7xp6N0EAAAAASUVORK5CYII=',w:10,h:10},
  bat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAAzLGtvYsSpnfUYFCX3QjtKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADxzRcsAAAAAXRSTlMAQObYZgAAADlJREFUeNoly7ERABAQRcHn5hciUIcT6H+uAqMBiQIQ2HzhEw3JU8acQTE2G2MR2M2qSIcZiE775wEKDAo2qnYCmwAAAABJRU5ErkJggg==',w:10,h:10},
  spider:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAABvYsSpnfUYFCX3QjtKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/gu5cAAAAAXRSTlMAQObYZgAAAENJREFUeNoFwcENgCAQRcHHh7MHG2ADDRAJ/XdAB2gHxng2G2eIdFoYfu+mmZ+yxIWjo/LWND+2JSyJMLycRqTTAOAH+sgOfz4PcuQAAAAASUVORK5CYII=',w:10,h:10},
  boo:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD/cGvPKCcYFCX3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADrFMuzAAAAAXRSTlMAQObYZgAAADpJREFUeNpjYDBmMGZgZBaUfyjDxMDAwMAAIw0YDBiYGP4x/GNgYDBmMGZgZtYUFORjZvrP+ZwdIgIAtvgHIm0IiYgAAAAASUVORK5CYII=',w:10,h:10},
  vote:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDzgo1oYFCXMz9iBSCL3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADc/7oAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZmBxknvAxGB7VoSBiYEhgYGBmUV+h5IYo/NDhX9KzEoMP37eZPn/noHBiYmBgYGBgYXFhYHhHyOLAwPDHwCVQQ31ODg22QAAAABJRU5ErkJggg==',w:10,h:10},
  knife:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDzzuDPgo1rZlhv/1F4YFCWBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAADsJS/eAAAAAXRSTlMAQObYZgAAAEFJREFUeNoFwbENQEAUANDnIv41CpVN7ISGhlFuK9Fer7aBxHsNYoZ9RAwlhSVXxzkU7ffmSkyFtPY3qXuujdhOfkL8DJg9VDxbAAAAAElFTkSuQmCC',w:10,h:10},
  door:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAC9fDzgo1r/1F4YFCWBSCIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCoR23AAAAAXRSTlMAQObYZgAAAD5JREFUeNotyLEVgCAQRMF/y2bmZkpCB7RwZVOLzxIoQB8mTjhBwgifrGrWNMIJAiB8zLYJ5/1P0Xtp99NhfC7lCtpXNzpwAAAAAElFTkSuQmCC',w:10,h:10},
  right:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAADZJREFUeNo1wcENgCAUBbDmRaZiBpM/qsOwhVe5SfBkqxVyziL2LGFPwVtHrHHHGl3W0y9a+X3mEA93+Cd/3QAAAABJRU5ErkJggg==',w:10,h:10},
  left:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAAD1JREFUeNolxbEJgDAQAMDzVbDNBhkgq6T8KS0dJOAoNhYiWHjNQZrI0UKOal7v+m5LvxAHxFOcwl6A/PMBWLgJ/DcU//IAAAAASUVORK5CYII=',w:10,h:10},
  down:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAAD1JREFUeNotwaENgDAQAMD7D/V4HBqLQrACYU2WKazBCE0TDHdRDq44q1yGnHVRdvebINvYN8kDZSW1ye8DWlsJ5j+4fpsAAAAASUVORK5CYII=',w:10,h:10},
  up:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAAEBJREFUeNoFwbEJgDAQAMBL4hdWgoO4gTsE13QUsXcKCwtBJOgdKkW8p6L205FplHjG7c4gLZc2dN8uzykqK/ADjiYM2jrJ29QAAAAASUVORK5CYII=',w:10,h:10},
  check:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAACm8IAqnUgYFCVP01oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBE3jNAAAAAXRSTlMAQObYZgAAAD9JREFUeNoFwbENwCAMRcEXf7c0YQ/k/ZfIBIiCPhItEk7uAAgB2g6024Qm3r6rDqPOLK6M0e1RFvy8qwMK+AFkHA9HpfaZDwAAAABJRU5ErkJggg==',w:10,h:10},
  skip:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADzuDP/55fZlhv/1F4YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPSqz6AAAAAXRSTlMAQObYZgAAAD1JREFUeNotwbENgDAMAMHXK57KFCyAxKjMgMQG2YI6pRMa7ggC2jGdlwwGslincvNI7ZWt+tZfTROC4PcBFkMPngW/JjsAAAAASUVORK5CYII=',w:10,h:10},
  sleep:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAArfcRG2v8YFCUfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABsmwalAAAAAXRSTlMAQObYZgAAAEJJREFUeNoFwcENgCAQRcEH32C8AUc78IZuCfZfhRdjQrCBjc4EMFxoXpeIlxfBs/UI+8eklv0KRx04OgFZyjfIgB+McwyfioVDdgAAAABJRU5ErkJggg==',w:10,h:10},
  hourglass:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDzgo1r/1F4YFCXMz9iBSCIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8A4ZHAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZA1gYPjN4nf3A0MwIyu/ARMX029bBvkNTAxbGF4zMDH4MIkyMLM+kxaUZWJg/veAgTnw//N3NoysAQwMvwG86Q/zVqen5AAAAABJRU5ErkJggg==',w:10,h:10},
  case:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAC9fDzzuDNfa4b/55fgo1r/1F4YFCWBSCIAAAAAAAAAAAAAAAAAAAAAAAAAAAC9cx1gAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjZmAvMT3BwpCzh4WBiZ3BhaGAJe/OAYYAJoYDDAwMLMzld1T+M5QKKgm2M/1heM/AwMJezsDwn5G9gIHhJwCxOQ8ldRWDcQAAAABJRU5ErkJggg==',w:10,h:10},
  rec:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD/////cGvPKCcYFCX3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcLcikAAAAAXRSTlMAQObYZgAAAD1JREFUeNolwcENQEAQAMC5vX36SMRTDaIAD5XTyWlAFCDiYQaocptaWM9BzXcpY0ivMCPQ5HPdZQ9H3/l9If0KYoSSPuwAAAAASUVORK5CYII=',w:10,h:10},
  car:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAACM7P8zLGtfa4ZvYsSpnfWKl7D/1F4YFCUfwv9KQJIAAAAAAAAAAAAAAAAAAADmnLKTAAAAAXRSTlMAQObYZgAAAEBJREFUeNpjYODoaGBgYag984WBmYNb38yYiYGBg4GBsXU/A0MK038GBoYLLGxpDAx1zIe5mE5ZMzB0MHQwQAAAcFsLWZXxUpQAAAAASUVORK5CYII=',w:10,h:10},
  ufo:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////x8/aM7P9fa4b/55eKl7D/1F4YFCVP01q4wtQfwv8AAAAAAAAAAAAAAACHf8JjAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGDoYGBgYOAwbmBgYqh+ZsHAxMDQwMDAzPHU86suS5MCA8sLll+nGBgeMB/zuqkswfLjL8OHDiaGZkMOBgCUOBBMRrfMtwAAAABJRU5ErkJggg==',w:10,h:10},
  bjhit:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+m8IAqnUgYFCVP01rMz9j3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSN+CgAAAAAXRSTlMAQObYZgAAAEFJREFUeNoFwakNgDAAAMDrI5A0QSIJGoeluxDmRLFHHQMgK7gL+dBvtZRTdCECtUyLLG3jHGnhS+tu6KmN3gcOPxd2Cj5ChNSyAAAAAElFTkSuQmCC',w:10,h:10},
  bjdouble:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8rfcT/cGvPKCdG2v8YFCX3Qjsfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAABkZbwGAAAAAXRSTlMAQObYZgAAAD1JREFUeNpjZGBgS/jFxMAQK/iMiYGBcRYDI1vCX5HzTPEyjLMYmP5O+J/GwMRcgGAzCDCeZWBkS2Bg+AUAxiQP7fcI9/kAAAAASUVORK5CYII=',w:10,h:10},
  bjsplit:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////zuDP/55fZlhv/1F4YFCXMz9j3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAC8Yn+mAAAAAXRSTlMAQObYZgAAAEdJREFUeNoBPADD/wMGY81mLQBhF2YRdgFoH98AEAL5kACrAAIAAAAAAAFnEO8R/wPT+Bj38wFj8gAA0QEGIED+/AAAYAAGAA5eEhaDJQHCAAAAAElFTkSuQmCC',w:10,h:10},
  boat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDzx8/bgo1oYFCXMz9iBSCL3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAABkE58PAAAAAXRSTlMAQObYZgAAAEVJREFUeNpjYGAIYGBgYmA1ZWBgYGAVDGBgZGDlYXnNyMDKw2rFxMDAFMDAwhqg8ICBMeQDA8ND5tt+x12YmP/JSL1fBwDBkwslisjplgAAAABJRU5ErkJggg==',w:10,h:10},
  hammer:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///+9fDxfa4bgo1qKl7AYFCWBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAABhZZRSAAAAAXRSTlMAQObYZgAAADxJREFUeNpjZEtgYPjFkCgoKNjGwl7OwHCO5e9ZhnvMjGwJd1R+MTCwOSUwMDEwMDAgSFMGBgYGhjQGBgCLkQol6XHGygAAAABJRU5ErkJggg==',w:10,h:10},
  bag:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAALBAMAAAC5XnFsAAAAMFBMVEUAAAD///+9fDzzuDP/cGvPKCf/55fgo1qcGiD/1F4YFCWBSCL3QjsAAAAAAAAAAABsYyshAAAAAXRSTlMAQObYZgAAAFZJREFUeNoFwaENgDAQQNHPUUOrarCswAQoBmGV2qp6QoJAnWULIGEPDI6kYHgPUAXBej8DS39slPaKvJ3gAGQCiILTfUA+1jFhKnImFTa0cJqnuaH+Aa/KE4VPQnQDAAAAAElFTkSuQmCC',w:12,h:11},
  heart:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD/cGvPKCf8Ylz+WVMYFCX3QjsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADUl6PBAAAAAXRSTlMAQObYZgAAAD1JREFUeNoFwbEVQDAUAMDLj5SKmCBPbQNDSJOJdVZgEwp3DINSR+35iNivkBphQSTIT2rfPL2b86asHQY/7CYIqke/WJoAAAAASUVORK5CYII=',w:10,h:10},
  giftbig:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAADxvUzmsUL/cGvSKCf/5pf/XFb/2nT/0l750m0WEiD2zWn3yVv4QToAAAAAAAAqzYAcAAAAAXRSTlMAQObYZgAAAEFJREFUeNpjYOBiWMDAwjCbdQMDMxfzd3sfJoZAjyIG5nk9/15dZGJexbBqARMDAwMDA4Rk+Zd+7wwbI9cCBoZvAK2JDzvAzG/QAAAAAElFTkSuQmCC',w:10,h:10},
  shirt:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAKBAMAAAByAqLJAAAAMFBMVEUAAAArfcQ0t+goabgypd1G2v8wl9QYFCUujM0fwv8AAAAAAAAAAAAAAAAAAAAAAACN+7TOAAAAAXRSTlMAQObYZgAAAE9JREFUeNpjYGAvYC9gYGLIe573nIGZXdr2ipU6Y6kKAwNDHRMDAwPDXwXms5oCDBsMmX4yMDAoTGBiYGBgUGBgYfhRwcDGwMjAXsDwcwIACPoOmxvHo1UAAAAASUVORK5CYII=',w:12,h:10},
  chat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD////4+Pn19fcYFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv4h/+AAAAAXRSTlMAQObYZgAAAEBJREFUeNoFwbERQDAUANCXn1TuFGlV2UCh1hnBuI4ljJERHN5LNo5URuZYcQeIhBa5qi2uJS09v9PwnZSd8HR+4BYJ+hqrKosAAAAASUVORK5CYII=',w:10,h:10},
  players:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAKBAMAAAByAqLJAAAAMFBMVEUAAAD////4+Pnx8vTZ2+LT1d0YFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACrz+zGAAAAAXRSTlMAQObYZgAAAENJREFUeNoFwaENgDAQAMBr07xBdQNGYQMGICFV9QzVldgBhcBh4A69Q9TaZBunDGSkRTEOl6LdQooJa9mfmS9Fw/sDINYKX81qA2cAAAAASUVORK5CYII=',w:12,h:10},
  menu:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKBAMAAAB/HNKOAAAAMFBMVEUAAAD///8YFCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP3x3AAAAAXRSTlMAQObYZgAAAB9JREFUeNpjYGBgYGBgZFJgYPjHIv+egYERP5sBCQAA++oHvqYVuk0AAAAASUVORK5CYII=',w:10,h:10},
  hanger:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAMBAMAAACgrpHpAAAAMFBMVEUAAAArfcQ0t+im8IAoabgypd0qnUhG2v8wl9QYFCVP01ofwv8AAAAAAAAAAAAAAAClK5zNAAAAAXRSTlMAQObYZgAAAGJJREFUeNoFwaENwkAUANDXK+aqjh1IkGBrampQSCQTMEvzFbUgWAP2QDchXQAFhPfIkYNkmIeZlKduakM1rnB8Jfhuo763xWV3qz/78pP6BZ7lukneB81pXclh+RjBOYDMH86MFs2ATTeDAAAAAElFTkSuQmCC',w:14,h:12}});
ART16.pencil=ART16.aPencil;
/* the round action buttons' pictures: 16 by 16 at 3 screen pixels a dot = 48 px, the dot of his own square buttons. ic(name, 4 or more) shows these; pick-wood ... pick-diamond are the mine's button */
const ART_BIG={
  fist:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD////x8/b/cGvPKCecGiAYFCXMz9j3Qju4wtQAAAAAAAAAAAAAAAAAAAAAAACYg9AuAAAAAXRSTlMAQObYZgAAAHVJREFUeNolxiEOggAUANDHFzBjZOMI3sB5CKtjGhyZIzG9gNnkBXRsXoAi1VmZwcBLL0Fj6ixoHptV1Yf8kYlRqn4ObMtgaCHyfol0jFrbQ3hbz2nhJ8zKuPDiLnH6fohbOCuKopTaX8kPUkkh21US+RFT9wfkfRodjsSAbAAAAABJRU5ErkJggg==',w:16,h:16},
  hammer:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDxfa4bgo1qKl7AYFCWBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAABhZZRSAAAAAXRSTlMAQObYZgAAAGlJREFUeNpNyrEJwkAYQOHvfo5L4SBWqY7UgpU72Fi5QnZJlRGySMQJbKxS2QcUiyBYPHgPXnIFQyo7aE75PPVwCz28RQPuUmlBm9fq8TwYUI77C2FD4POTgIxal63m6f/J6LqFzPoy8gVM4RO/Lsvq9gAAAABJRU5ErkJggg==',w:16,h:16},
  anchor:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD////x8/aKl7AYFCW4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAeZJcAAAAAXRSTlMAQObYZgAAAHlJREFUeNotwTEKwkAQQNE/s1OJLkaFQBqv4AXUDeyxg+QCFoIHCGlSiK4LsQvBJu8BxAg4MDmWHQaXXR5BWSjow29BsftXU8AgMgOOufqt5IYaDTQEPQcAG5UnQI1Rv8B8Eiuu733+bHQ6yUG8tI6+HFJedwIWmFr+10AeaSC3IpoAAAAASUVORK5CYII=',w:16,h:16},
  boat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDzx8/bPKCfgo1oYFCXMz9iBSCL3QjsAAAAAAAAAAAAAAAAAAAAAAABsdgbTAAAAAXRSTlMAQObYZgAAAHJJREFUeNo1wTEOwWAYANDXr81/ApuBiBM4QS/S+AcaZ5C4jetISsJgcABLJwtpmbwHqUWJ7WrSCZIPgsYBpfSdXh8vocGQBRhvInUVUeRQ1RbLWpGyGHlX6x6cq+EENnFMctLeC7s5xn3pMuv7/tn5+wE23x2241JPzwAAAABJRU5ErkJggg==',w:16,h:16},
  jump:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///8rfcT/cGuM7P/PKCcYFCUfT5aBSCL3Qjsfwv8AAAAAAAAAAAAAAAAAAAD1m4fJAAAAAXRSTlMAQObYZgAAAIlJREFUeNoFwTEOwXAUwOFfn+eNkiZNJylHMDWNTWJ3AIk85Q6MTRyhq6FX6GKzGxzAKAaDwe5P8H1gDuYoZQZlhtgQQFzCre82fjYCpOsKhD1t0X0gwLsChHCCWYNaeG044jr/AdhBuBuwILKe7D7n64BlMkniaZxKJ1/ltdUj/ToX861G5gCEP2ZTIHCw3y0zAAAAAElFTkSuQmCC',w:16,h:16},
  rod:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDzx8/b/cGtfa4bPKCfgo1qKl7AYFCXMz9iBSCL3Qju4wtQAAAAAAABmWk/rAAAAAXRSTlMAQObYZgAAAHNJREFUeNpdwSEKwmAYANC3fysf2C2mP3iGRUEEb7LqSYYoBpHdwSYWTyEsDMQkeALT0O57QGwl0L6VEHm2TtBeKBF5WUhoLxsSMTSoaHc9SpEn9/jmQjc866ruUtzOo3G1KA7zh2Y/fTldEUdJj09D+PMD2uAavnZJFCMAAAAASUVORK5CYII=',w:16,h:16},
  crowbar:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD/////cGvPKCeKl7AYFCX3Qju4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACzaWgYAAAAAXRSTlMAQObYZgAAAGtJREFUeNotyaEKwlAYgNGz/+4axSAGDYYNs8XuA0wUYU8r+AIGtZjEJxBkWQTDlr4PDsgtCfb1/JGQ3+vxrERTvZYCxccN8mqjVXCcXi8Efgsk+dudEXZbEINIgwjdBJRN9exndD8B+dD3D/RVFVWFpCSSAAAAAElFTkSuQmCC',w:16,h:16},
  cannon:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDxaLxZfa4bgo1qKl7D/1F4YFCWBSCK4wtQAAAAAAAAAAAAAAAAAAABYg0n8AAAAAXRSTlMAQObYZgAAAItJREFUeNpNwSEKwnAUwOHfHg98mmYUZMHmBWS32BHWzCZBUfgHw4IXsO0KNhHDwsKKgtUgQwRt2hTZxOr3AQAJHuaA4KRMOiOaS9T62Qq2XZ1V7FBQsq/woZBFcO2dL2XoYfP9oMo3gjscUw0R6pLW2yGWPqIXINO6vfYBYfwkdqCN+9C/ARiW8O8HzuAlBTUVn0kAAAAASUVORK5CYII=',w:16,h:16},
  harpoon:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDzx8/bgo1qKl7AYFCXMikKBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAAAIsF3cAAAAAXRSTlMAQObYZgAAAG5JREFUeNotzrEJwkAUANCXHz1QJBAI9k6kvXCYNawdJC7hFLYKBoRU7uAVauOb4FWQDgro23Zdw705fQPKjoD0oIb+Nn8HUpPPAvkylmUlHVbdkbC/diPqNKXFgFnZbp4QaaoHiPwaQXzywL8AfheAGdwtX5uKAAAAAElFTkSuQmCC',w:16,h:16},
  haunt:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+o7LgzLGtvYsSpnfUYFCVKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC5ADZOAAAAAXRSTlMAQObYZgAAAHVJREFUeNo9yaENwkAAAMD7z/OGhIAoi5AgKpgBU0VCqzpXfU03YAaCw+CQgKahwRDOHuQGUXa8ayR1eIR2KeVneFmcm1TffC6sU9yw5RTyYUBRxrfKbK+LfiK9cSDkuWocVrt/JfQCkUIhdUko4xSnK60s8wV2MRjKrurziwAAAABJRU5ErkJggg==',w:16,h:16},
  deliver:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD/cGszLGvPKCdvYsSpnfUYFCX3QjtKQJIAAAAAAAAAAAAAAAAAAAAAAAAAAACY/5PbAAAAAXRSTlMAQObYZgAAAF1JREFUeNplzaENwlAUQNHzXn+qEG+IejoCk5AvmIplGAKPwSKqCWkREAzH31y+Yuzg2Y43kBkFUbkF1JyWIgZpi+u+ZsmjtzvJ+MkIr4XksLt04jSBta1n0H4vf978GRF1D52idQAAAABJRU5ErkJggg==',w:16,h:16},
  sleep:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAArfcSM7P8YFCUfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADbmfJqAAAAAXRSTlMAQObYZgAAAGlJREFUeNoFwTsOgkAUAMDZfUi00Ky1HRcQP/e/gQFPoRRGYqXFBmcSoqc2OL5JDXLHEpjKdzMGlsdh1TYQZXglxGn7qQnXwtKg3sgpemNPTefZbkS+7zuQa1pGyFFmEJd1W56IqfwG+AOqDhx8TzVkEwAAAABJRU5ErkJggg==',w:16,h:16},
  chat:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD////x8/YYFCXMz9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABXj0J1AAAAAXRSTlMAQObYZgAAAGVJREFUeNpNzDEKwkAUANG3f1OLegG3sLEJ6xHE+0MuoFgqKASCWC1aRMQpB2aSXNGGTn9GSHkBNtEDU/gSokSJ4mfS/gLWXVqBkvLBaaru0UZ4D9lt+dqNzyvyts5hPs5D7eGfDyYZFI+lsB1rAAAAAElFTkSuQmCC',w:16,h:16},
  shovel:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDzgo1qKl7AYFCWBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACVA5ofAAAAAXRSTlMAQObYZgAAAGpJREFUeNo1yDEKwkAUQMHJT9Ymva0insBziAQhV/B4smDrFQKWYhHsrS1kES2irxpeReqUrGE32tBgBcFnHCaclvWDoJAJqafvhO15vV88BQdqwq8Jb8Lsf464tEK5G6qs5jZ/tVeQOnwBbCIWuYnU6DUAAAAASUVORK5CYII=',w:16,h:16},
  jetpack:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD////zuDP/cGvPKCf/55eKl7D/1F4YFCX3Qju4wtQAAAAAAAAAAAAAAAAAAABB8ZZsAAAAAXRSTlMAQObYZgAAAHRJREFUeNpjYODoYGDoaGBgZqhV0j1xSfoMI4fQhH2Smn9uMTHIv3/A9P4dAxMDFDAxMDAwPYAy4CL/FFBFHgoq/BMUYmD+U3lOsoP3UQ8Lw39+BoaPjAxMDEybGBikFRiYGBoZG34IcDAwMDA0MDBwMCAAAI4DGmuBgqHZAAAAAElFTkSuQmCC',w:16,h:16},
  turn:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAArfcRG2v8YFCUfwv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABsmwalAAAAAXRSTlMAQObYZgAAAHFJREFUeNolzjEOwjAMQNFvOwcg6lyRC7RN4QTcX5GqsiOhrkWBzBgxdH7LE7CM312w6a3nz1e4tATsai0BEMDbrwOd0loMUOjtdBBeYVEFSiEHAOyhChuMV8Ru3ngOVSxmwGvwHvD1BTbH2GXkaCz8AcXdIjXXM32LAAAAAElFTkSuQmCC',w:16,h:16},
  steer:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///+9fDzgo1qKl7D/1F4YFCWBSCK4wtQAAAAAAAAAAAAAAAAAAAAAAAAAAADFFoNuAAAAAXRSTlMAQObYZgAAAItJREFUeNoFwS0OwjAYgOF3X5cmGH4MCrE04QBkF5hgmhMsqarmRlTguMLEFI5kBkvQNatANcvK8xSgLclTQvfKP1DoTFwuo9BRn3mCrh04Y8tuTA5/2AtKP4xtEcSUo6kQIte5H5C8fFQ0FcKcvuK3qPf6WEzNKkhqethlL9zZnAgIqYXsEbhNU4A/BW0s3L4E1CIAAAAASUVORK5CYII=',w:16,h:16},
  helm:{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAC9fDz/55fgo1rZlhv/1F4YFCX/0KCBSCIAAAAAAAAAAAAAAAAAAAAAAAAAAAAbcPdmAAAAAXRSTlMAQObYZgAAAJBJREFUeNpjYGBgYEtgYGBgYGBjSBZjSGBgYYhl/suQdoGBme2/NN/7V7cjWH4ZC+x58C90FhMD438D5oANDExsDAf+OzAwJDAmX2D4pH8/YDPLvwf/XN7f+/eA+Vr4H/lPtkJCTL8YHvy/wMCwgImB+fcGJoUHDMxsvx3uFfwTkmH+68mqslCCvxduKQPMGQA3Zy7rFYpSLwAAAABJRU5ErkJggg==',w:16,h:16},
  'pick-wood':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAADINy+1cDqyby9PKRKgYC+PICPcnVAYFCX3z4p9RSJ0QBoAAAAAAAAAAAAAAADcjPT+AAAAAXRSTlMAQObYZgAAAJJJREFUeNolw6EKwlAUgOH/cg94EB1G08aGtgVBBIOYDEabL+BLyDbQIjP5Aqs+gwuG63sYljRoscoYBj/4AM1zFIPue83n2xiOXkV98UW9AhbtqdHRinE669p6k16H66plAI3C+CZAFjzfGNDId6dQIAvuDgQ9+6WCJevETgYvqw9bIHMr2yooSSZLDn1Ad/8AP26FIhBKj30PAAAAAElFTkSuQmCC',w:16,h:16},
  'pick-stone':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAABtOhrINy/s7/SpaC/go1pbYnmPICMYFCWLk6bMikK8w88AAAAAAAAAAAAAAAALfT0vAAAAAXRSTlMAQObYZgAAAJFJREFUeNolwyEKwlAcwOHf3nvgH4UFL2Bd8AaewWbVbDQOBjJe8XmDgZdYnMmFgWBYsAgGrStjSyKMqcEPPkCcQ/CQKJV53xmizPE5FFpeq6YZD6eGZcNDBWf1rsJwUoImR/xs0SnA1hvQIKPyeP8qsPUaMMjldhLQbAez3CStkWtRQY9nWz9m/0zYBYDE/wA/LQor+0AQdLMAAAAASUVORK5CYII=',w:16,h:16},
  'pick-iron':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAC0vtttOhrINy+paC/go1qPICNWX4AYFCXMikJ8h6g6QWAAAAAAAAAAAAAAAADHru5VAAAAAXRSTlMAQObYZgAAAI1JREFUeNolw6EKwlAAhtFv1xt+gxsz+gR2ESwGwUcw3KL4BGbHgndBWRGsewGb3WgcWBQW7IJxGAUZGDxwAOU5IkDJob1qvpakKGhOVaDuHAZlaFjE8fQ2xH60Zjt+0+KCwuPkaYCsXgKgWV+9s4GsdoBB15cHDGnkYF9a3asHWEwaOdh0PLsRIP8P8ANwkyGj2hk0AAAAAABJRU5ErkJggg==',w:16,h:16},
  'pick-steel':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAAD///9tOhrINy9qd5yls9CpaC/d5fLgo1qPICMYFCXMikIAAAAAAAAAAAAAAABKTDOXAAAAAXRSTlMAQObYZgAAAItJREFUeNolwyEKAkEUgOF/HoPhwQSvoNFoM1gEg0FMmycIBvtm72AQTDvsCjpH8AR7AsssKtjFJKbV4AcfoDGiWHS36sT2Ywi5p+1WRt0YemlumSzY3/vIe5plyycIHr3e5CxAaDZgQVN9dEOB0OSAoKn2gKF8Oa/rgdVHdYEvlNsCDjM4jQAt/gF+N4Ul3yonyS8AAAAASUVORK5CYII=',w:16,h:16},
  'pick-gold':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAADAehBtOhrzuDPINy//9sSpaC/go1qPICP/1F4YFCXMikIAAAAAAAAAAAAAAABTtovEAAAAAXRSTlMAQObYZgAAAJFJREFUeNolw6sKwmAYgOH3P3j6QC9Adh0mg9lmMcqSySRiNli8hVk2tqHMYvizWZAhGgwmQeOyoKAYfOABJMsQFLLc2t7npUhdh/fdGdHXPG9txqZUm7Tjx6Bin8M+qxFofOTYKAcaiIoZGBBvl1ZPGqJiCmjksPcBRXLzfFnUrZzdBb6QzEOIm7DuAhL+A/wARHwntsPBp0YAAAAASUVORK5CYII=',w:16,h:16},
  'pick-diamond':{u:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAMFBMVEUAAADw//8cfbttOhrINy+G8v+paC/go1qPICMYFCUuy/LMikIAAAAAAAAAAAAAAABr4nSHAAAAAXRSTlMAQObYZgAAAI9JREFUeNolwyEKwlAYwPH/Hp/gB2Nd8BAewWKwiO1Vm/XFHUBBWHFDmS9YLR7AAyx4AZlhQbCYHosqghj8wQ9Q71EEXaXiv++IfDGk068ijbdwnATDpm3T6Ql5PhzlcoDBobfup2eAIsxAQJv6EF8MFMECgjb1XsGQJRZGc9F7dYYXJkss5FfHbgzo+h/gB8bCJwV7Bz19AAAAAElFTkSuQmCC',w:16,h:16}};
/* DRAWN:END */
const URLS={};
function url(name){
  if(ART[name])return ART[name];if(URLS[name])return URLS[name];
  const g=ICONS[name],c=document.createElement('canvas');c.width=c.height=g.length;   // most icons are 10 by 10; the newer shaded ones are 16 by 16
 const x=c.getContext('2d');
  g.forEach((row,y)=>[...row].forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=PAL[ch]||'#f0f';x.fillRect(i,y,1,1);}));
  return URLS[name]=c.toDataURL();
}
const HIS_OWN={aShop:1,aColl:1,aRewards:1,aCoin:1,aSocial:1,aPencil:1,cross:1};   // only these carry data-a (theme.js styles the X by it; on the others it would clash with buttons that use data-a themselves)
// ic('lock') -> an <img> at button size; ic('skull',3) for headings; pass 'solo' or 'after' as the third argument
// for an icon on its own, or one that comes after its label
window.ic=function(name,scale,cls){const s=Math.max(2,scale||2);
  if((name==='coin'||name==='coinbig')&&s<=3)name='aCoin';   /* (27 Nov 2026, his ask) the SMALL coins everywhere (counters, prices, buttons) are his little coin icon; the big ones (the coin shop's cards) stay his large coin */
  const big=ART_BIG[name];if(big&&(s>=4||(s===3&&!ART16[name]))){const k=s>=4?3:2;return `<img class="ic${cls?' '+cls:''}" src="${big.u}" width="${big.w*k}" height="${big.h*k}" alt="">`;}
  if(ART16[name]){const A=ART16[name],k=s>=4&&!HIS_OWN[name]?s:s>=3?3:2;return `<img class="ic${cls?' '+cls:''}" src="${A.u}"${HIS_OWN[name]?` data-a="${name}"`:''} width="${A.w*k}" height="${A.h*k}" alt="">`;}
  if(!ICONS[name])return'';
  if(ART[name]){const want=ICONS[name].length>GRID?ICONS[name].length*Math.max(1,s-1):GRID*s,px=want<=24?20:want<=34?30:ART_N*Math.round(want/ART_N);   /* (his note) 40 was too big on the small buttons: those slots get 30. Big ones stay whole multiples (40, 60) */
    return `<img class="ic${cls?' '+cls:''}" src="${ART[name]}" width="${px}" height="${px}" alt="">`;}
  const n=ICONS[name].length,px=n>GRID?Math.max(1,s-1):s;   // a 16-grid icon at scale 3 is 32px (2px pixels), beside 30px for the 10-grid ones
  return `<img class="ic${cls?' '+cls:''}" src="${url(name)}" width="${n*px}" height="${n*px}" alt="">`;};
window.M2_ART={small:ART16,big:ART_BIG};window.M2_ICONS=ICONS;window.M2_PAL=PAL;window.M2_COIN=ART.coin;
})();
(()=>{
/* HIS COIN, DRAWN (31 Dec 2026): plain gold with one light dent in the middle, the same coin as the icon, at any size. coinArt(n) = the plain coin (tails),
   coinArt(n, 'h') = a chibi head in profile struck in the same gold (heads). Even left and right to the dot, but for the light from the top left. */
window.coinArt=(n,face)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),P=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,b,w||1,h||1);},m=(n-1)/2,rim=n>=28?3:2;
  for(let y=0;y<n;y++)for(let i=0;i<n;i++){const X=i-m,Y=y-m,d=Math.hypot(X,Y),r=n/2-d;if(r<0)continue;const s=X*.7+Y;
    P(r<1?'#181425':r<1+rim?(s<-n*.3?'#fff0a8':s<n*.22?'#ffd25e':s<n*.42?'#e8a032':'#c07a28'):r<2+rim?(s<0?'#d99618':'#fff0a8'):s<-n*.22?'#ffe184':s>n*.26?'#f3b833':'#ffd25e',i,y);}
  if(face==='h'){const H=n<28?COIN_HEAD_S:COIN_HEAD,w=H[0].length,h=H.length,ox=Math.floor((n-w)/2),oy=Math.floor((n-h)/2),C={o:'#8a4a1a',h:'#c9801e',l:'#eeb03a',s:'#fff0a8',d:'#f0bf4a',w:'#ffffff'};H.forEach((q,y)=>[...q].forEach((k,i)=>{if(C[k])P(C[k],ox+i,oy+y);}));return c;}
  const a=n&1?Math.round(n*.13)*2+1:Math.round(n*.14)*2,b=a+(n>=28?4:2),L=(n-a)/2,T=(n-b)/2,e=n>=28?2:1;   /* the dent: dark where the light does not reach, light on the far lip */
  P('#e8a032',L,T,a,b);P('#c98a1c',L,T,a,e);P('#c98a1c',L,T,e,b);P('#ffe184',L+e,T+e,a-2*e,b-2*e);P('#fff6cf',L+e,T+e,Math.ceil((a-2*e)/2),Math.ceil((b-2*e)/2));P('#fff0a8',L+1,T+b,a-2);
  for(const u of[0,1])for(const v of[0,1])P(v?'#f8c84a':'#ffd25e',u?L+a-1:L,v?T+b-1:T);return c;};
const COIN_HEAD_S=['..ooooo..','.olhhhho.','olhhhhhho','ohdshhhho','.ososhhho','osssssho.','.osssso..','..oddo...','.ollhho..','.ooooooo.'];
const COIN_HEAD=[
'.....ooooooo.......',
'...oolllhhhhoo.....',
'..olllhhhhhhhho....',
'.ollhhhhhhhhhhho...',
'.olhhhhhhhhhhhhho..',
'olhhhhhhhhhhhhhho..',
'ohhhhdhhdhhhhhhhho.',
'ohhddsddsdhhhhhhho.',
'.odsssssssdhhhhhho.',
'.osssssssssdhhhhho.',
'.osooosssssdhhhhho.',
'.osoossssssohhhhho.',
'ossoosssssdsohhho..',
'osssssssssdsohhho..',
'.ossssssssdohhho...',
'.osooossssssohho...',
'..osssssssdoooo....',
'...ooosssddo.......',
'....odddddddo......',
'...olllhhhhhho.....',
'..ooooooooooooo....'];
window.M2_COIN=coinArt(20).toDataURL();   /* the coins that rain, on the gift cards and on the letter */
})();
