// Guardiões dos Direitos: lógica do jogo, interface e cerimónia de Paris
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='gdd3d-save-v2';
const S0=()=>({name:'',look:{k:1,s:'short',hc:0,sh:'#2f6fd0',p:'#2b3550',f:'#2a2a2a'},persp:null,arts:[],seeds:1,seedTaken:[],hints:{},q:{praca:0,biblio:0,jardins:0,patio:0,assembleia:0},ch:{},clue:{},conv:{},dil:[null,null,null,null],met:[],album:[],custom:[],pos:[1280,1740],done:{},codeOk:false,finished:false,promise:'',unlockAll:false});
let S=S0();
function save(){try{S.pos=[Math.round(P.x),Math.round(P.y)];localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function loadSave(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.name!==undefined)return Object.assign(S0(),d)}catch(e){}return null}
const has=n=>S.arts.includes(n);
const doneCount=()=>ZORDER.filter(z=>S.done[z]).length;
const zoneOpen=z=>z==='praca'||S.unlockAll||!!S.done[ZORDER[ZORDER.indexOf(z)-1]];

// ---------- som (Web Audio) ----------
const AU={c:null,on:true,cap:true,m:null,mus:null,nb:null,beat:0};
function auStart(){if(AU.c)return;try{AU.c=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}const c=AU.c;AU.m=c.createGain();AU.m.gain.value=AU.on?.55:0;AU.m.connect(c.destination);AU.mus=c.createGain();AU.mus.gain.value=.14;AU.mus.connect(AU.m);
 const n=c.sampleRate;AU.nb=c.createBuffer(1,n,n);const d=AU.nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;setInterval(musicTick,650)}
function tone(f,d=.2,type='sine',v=.2,t0=0,f2,out){const c=AU.c;if(!c)return;const t=c.currentTime+t0;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,d/3));g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out||AU.m);o.start(t);o.stop(t+d+.05)}
function noise(d=.2,v=.2,fq=1200,t0=0,type='bandpass'){const c=AU.c;if(!c)return;const t=c.currentTime+t0;const s=c.createBufferSource();s.buffer=AU.nb;const f=c.createBiquadFilter();f.type=type;f.frequency.value=fq;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(AU.m);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
function pad(f,d,v){const c=AU.c,t=c.currentTime;const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.2);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+d+.1)}
const CHD=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],CHN=[[220,261.6,329.6],[174.6,220,261.6],[130.8,164.8,196],[164.8,196,246.9]],PENT=[523.3,587.3,659.3,784,880,1046.5];
function musicTick(){if(!AU.c||!AU.on)return;const b=AU.beat++;const night=MODE==='paris'?.7:NIGHT;const ch=(night>.5?CHN:CHD)[Math.floor(b/8)%4];
 if(b%8===0)ch.forEach(f=>pad(f*(night>.5?.5:1),5.4,.05));if(b%2===0&&Math.random()<.55)tone(PENT[Math.floor(Math.random()*6)]*(night>.5?.5:1),.9,'sine',.035,0,0,AU.mus);if(b%4===0)tone(ch[0]/2,1.2,'sine',.05,0,0,AU.mus)}
const SFX={talk:()=>tone(520+Math.random()*140,.05,'triangle',.05),pick:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.13,i*.08)),seed:()=>{tone(880,.12,'sine',.12);tone(1320,.2,'sine',.1,.08)},
 ok:()=>[392,494,587,784].forEach((f,i)=>tone(f,.6,'triangle',.1,i*.06)),no:()=>{tone(320,.16,'sine',.09);tone(270,.24,'sine',.09,.12)},click:()=>tone(760,.04,'square',.03),door:()=>{noise(.7,.12,500);tone(196,.7,'sine',.1)},
 wave:()=>tone(900,.2,'sine',.08,0,1500),jump:()=>tone(300,.25,'square',.05,0,720),spin:()=>noise(.4,.12,2600),sneeze:()=>{tone(620,.12,'sine',.05,0,950);noise(.2,.22,3000,.16)},
 laugh:()=>{for(let i=0;i<4;i++)tone(620+i*45,.08,'triangle',.07,i*.09)},clap:()=>{for(let i=0;i<4;i++)noise(.06,.28,2200,i*.14,'highpass')},book:()=>{noise(.14,.3,300,.25,'lowpass');tone(110,.14,'sine',.12,.25)},
 nod:()=>tone(440,.12,'sine',.06,0,540),gavel:()=>{for(const t of[0,.35]){noise(.08,.45,400,t,'lowpass');tone(90,.22,'sine',.3,t)}},applause:()=>{for(let i=0;i<90;i++)noise(.05,.06+Math.random()*.08,1500+Math.random()*2200,Math.random()*3.8)},
 vote:()=>tone(660+Math.random()*200,.06,'sine',.05),hint:()=>{tone(1047,.4,'sine',.08);tone(1568,.5,'sine',.06,.1)}};
const CAPS={pick:'página recuperada',seed:'tilintar de semente',ok:'acorde alegre',no:'som suave: ainda não',door:'porta a abrir',wave:'assobio alegre',jump:'boing!',spin:'zuuum',sneeze:'atchim!',laugh:'risos',clap:'palmas',book:'livro a cair',nod:'hum-hum',gavel:'martelo do presidente',applause:'aplausos na sala',hint:'sino das pistas'};
function caption(t){const d=document.createElement('div');d.textContent='[♪ '+t+']';$('#cap').appendChild(d);setTimeout(()=>d.remove(),2600)}
function sfx(k){if(AU.c&&AU.on&&SFX[k])SFX[k]();if(AU.cap&&CAPS[k])caption(CAPS[k])}

// ---------- personagens ----------
const NPCDEF=[
 {id:'amara',n:'Amara',r:'Segurança da Casa Comum',L:{k:4,s:'cap',hc:5,sh:'#2d4a7a',p:'#24324e',a:['badge'],cap:'#24324e',h:1.12},d:[1000,1750],w:6,re:'wave'},
 {id:'kiri',n:'Kiri',r:'Visitante, 8 anos',L:{k:3,s:'curly',hc:5,sh:'#f08a3a',p:'#3a5a8a',h:.74},d:[1110,1630],w:10,re:'jump'},
 {id:'lani',n:'Lani Tane',r:'Visitante na fila',L:{k:3,s:'long',hc:5,sh:'#f4ecdc',p:'#5a4a6a',a:['scarf'],sc:'#f2c531',sk:'#5a4a6a',h:1.08},d:[1460,1560],w:0,re:'wave'},
 {id:'sione',n:'Sione Tane',r:'Visitante na fila',L:{k:3,s:'short',hc:5,sh:'#5a7ab0',p:'#2a3040',a:['beard','glasses'],h:1.15},d:[1510,1620],w:0,re:'nod'},
 {id:'lanim',n:'Lani Moreira',r:'Visitante na fila',L:{k:1,s:'long',hc:1,sh:'#e0533d',p:'#2a3550',a:['scarf'],sc:'#2f6fd1',h:1.06},d:[1370,1560],w:0,re:'laugh'},
 {id:'tavita',n:'Tavita Tane',r:'Visitante na fila',L:{k:4,s:'short',hc:5,sh:'#2f9a68',p:'#2a3040',a:['beard'],h:1.14},d:[1420,1620],w:0,re:'nod'},
 {id:'marta',n:'Marta Silva',r:'Visitante na fila',L:{k:0,s:'bun',hc:3,sh:'#8a4fc0',p:'#2a2a3a',a:['glasses'],sk:'#3a3550',h:1.05},d:[1560,1560],w:0,re:'sneeze'},
 {id:'leonor',n:'Leonor',r:'Bibliotecária',L:{k:1,s:'bun',hc:4,sh:'#b0486a',p:'#3a3550',a:['glasses'],sk:'#3a3550',h:1.08},d:[2080,1170],w:16,re:'book'},
 {id:'rosa',n:'Rosa',r:'Jardineira',L:{k:2,s:'curly',hc:1,sh:'#4a8a4a',p:'#3a4a3a',a:['apron'],ap:'#8a6a3a',h:1.08},d:[235,1700],nt:[2320,1345],nAt:2,w:24,re:'laugh'},
 {id:'tomas',n:'Tomás',r:'Jardineiro',L:{k:2,s:'cap',hc:1,sh:'#4a8a4a',p:'#3a4a3a',a:['apron','beard'],ap:'#8a6a3a',cap:'#2f6a3a',h:1.14},d:[450,1400],w:10,re:'sneeze'},
 {id:'rafael',n:'Rafael',r:'Aluno de visita, 11 anos',L:{k:4,s:'short',hc:5,sh:'#e0533d',p:'#2a3550',a:['aid'],h:.8},d:[560,1520],nt:[2180,790],nAt:4,w:36,re:'spin'},
 {id:'samira',n:'Samira',r:'Voluntária dos jardins',L:{k:3,s:'hijab',hj:'#2f8a6a',sh:'#f2b631',p:'#3a3550',sk:'#3a3550',h:1.05},d:[700,1066],w:20,re:'wave'},
 {id:'mei',n:'Mei',r:'Intérprete',L:{k:0,s:'pony',hc:5,sh:'#1fa3b8',p:'#2a3040',a:['glasses','badge'],h:1.06},d:[2000,520],nt:[1930,860],nAt:5,w:12,re:'laugh'},
 {id:'nour',n:'Nour',r:'Aluna recém-chegada, 11 anos',L:{k:2,s:'long',hc:0,sh:'#8a4fc0',p:'#2a3550',h:.78},d:[2160,700],w:18,re:'wave'},
 {id:'nadia',n:'Nadia',r:'Guia da exposição',L:{k:3,s:'curly',hc:4,sh:'#c86a4a',p:'#3a3040',sk:'#3a3040',a:['glasses'],h:1.04},d:[1850,850],w:10,re:'nod'},
 {id:'abebe',n:'Abebe',r:'Secretário da sessão',L:{k:5,s:'short',hc:5,sh:'#2a3550',p:'#222a3a',a:['tie','badge'],tc:'#c8a040',h:1.15},d:[1280,310],w:8,re:'clap'},
 {id:'ingrid',n:'Ingrid',r:'Delegada indecisa',L:{k:0,s:'long',hc:3,sh:'#6a3a5a',p:'#2a2a3a',sk:'#2a2a3a',a:['badge'],h:1.08},d:[1040,590],w:8,re:'nod'},
 {id:'kofi',n:'Kofi',r:'Delegado indeciso',L:{k:5,s:'bald',hc:5,sh:'#5a5a68',p:'#2a2a33',a:['glasses','tie','badge'],h:1.16},d:[1520,590],w:8,re:'laugh'},
 {id:'lucia',n:'Lucía',r:'Delegada indecisa',L:{k:2,s:'long',hc:1,sh:'#2a6a6a',p:'#2a3040',sk:'#2a3040',a:['badge'],h:1.06},d:[1285,520],nt:[1500,1200],nAt:3,w:8,re:'wave'},
 {id:'ana',n:'Ana',r:'Visitante, 13 anos',L:{k:1,s:'long',hc:6,sh:'#e07a3a',p:'#2a3550',wheel:1,h:.86},d:[1150,1080],nt:[1900,1350],nAt:2,w:60,re:'spin'},
 {id:'leo',n:'Leo',r:'Visitante, 9 anos',L:{k:5,s:'afro',hc:5,sh:'#f2b631',p:'#2f6fd0',h:.7},d:[1010,1300],nt:[2130,640],nAt:4,w:60,re:'jump'},
 {id:'yuki',n:'Yuki',r:'Jovem repórter, 12 anos',L:{k:0,s:'pony',hc:5,sh:'#2f6fd0',p:'#2a2a3a',a:['camera'],h:.8},d:[2200,1520],nt:[1170,1440],nAt:3,w:50,re:'book'},
 {id:'sofia',n:'Sofia',r:'Jornalista',L:{k:1,s:'short',hc:1,sh:'#c84a4a',p:'#2a2a33',a:['camera'],h:1.08},d:[1480,1010],nt:[1420,600],nAt:4,w:60,re:'wave'},
 {id:'ines',n:'Inês',r:'Delegada',L:{k:2,s:'bun',hc:0,sh:'#3a5a8a',p:'#2a3040',a:['badge'],sk:'#2a3040',h:1.07},d:[1200,790],nt:[960,250],nAt:4,w:30,re:'nod'},
 {id:'arjun',n:'Arjun',r:'Delegado',L:{k:3,s:'short',hc:5,sh:'#3a3a48',p:'#2a2a33',a:['glasses','tie','badge'],h:1.14},d:[1880,1700],nt:[1620,250],nAt:4,w:40,re:'book'},
 {id:'priya',n:'Priya',r:'Delegada',L:{k:3,s:'bun',hc:5,sh:'#f2b631',p:'#7a3a2a',a:['sari','badge'],sk:'#e07a3a',h:1.06},d:[1380,1110],w:50,re:'wave'},
 {id:'carlos',n:'Carlos',r:'Dono do quiosque',L:{k:1,s:'short',hc:4,sh:'#f4ecdc',p:'#3a3a48',a:['apron','moustache'],ap:'#ffffff',h:1.12},d:[1570,1320],w:10,re:'sneeze'}];
const STORY={
 ana:['Olá! Sou a Ana. Venho cá todos os anos ver as bandeiras.','Esta casa tem rampas em todas as portas. Quando um edifício pensa em todos, toda a gente entra.'],
 leo:['A minha avó diz que amanhã há bolo na cerimónia!','Tenho uma pergunta: porque é que os direitos são de todos? Ah, já sei. Porque todos somos pessoas!'],
 yuki:['Estou a escrever uma reportagem para o jornal da escola.','Uma boa jornalista confirma sempre as fontes. O artigo 19 dá-nos o direito de procurar e partilhar informação.'],
 sofia:['Sofia, jornalista. Amanhã vou fotografar a cerimónia.','Sem liberdade de imprensa, não saberíamos metade do que se passa no mundo.'],
 ines:['Boa tarde! Sou delegada e estou a preparar o discurso de amanhã.','À noite ensaiamos a votação na Assembleia. Se passares por lá, aparece.'],
 arjun:['Procuro um livro sobre a história da Declaração. A Leonor diz que tem um exemplar de 1949!','Ler é viajar sem sair da cadeira.'],
 priya:['Este sari era da minha avó. Ela também lutou pelos direitos das mulheres.','Uma palavra pode mudar muito. Pergunta à Leonor pela Hansa Mehta.'],
 carlos:['Um chá quentinho? É por conta da casa, Guardião!','Trabalho aqui há vinte anos. Já vi passar gente de todo o mundo, e toda a gente gosta de chá.'],
 samira:['Estou a plantar bolbos para a primavera.','Os jardins são de todos: cada pessoa planta uma coisa diferente, e o resultado é bonito.'],
 nadia:['Bem-vindo à exposição «Um lar longe de casa».','Há muitos anos também eu vivi numa tenda assim, depois de fugir da guerra. Hoje sou professora.','Quem é perseguido pode procurar refúgio noutro país: é o artigo 14.'],
 rafael:['Olá! Estou de visita com a minha turma.','Este aparelho ajuda-me a ouvir. Quando os colegas perguntam como funciona, gosto de explicar.'],
 lanim:['Esta fila nunca mais anda... Vim com uma excursão da escola.'],tavita:['Estou aqui em trabalho. Sou fotógrafo de paisagens.'],marta:['Atchim! O meu marido foi buscar um chá ao quiosque.'],
 lani:['Já não sei onde está o meu filho... estava aqui mesmo!'],sione:['A minha mulher e eu perdemos o nosso filho na fila. Tem caracóis e uma t-shirt laranja.']};
const POOL=['Boa tarde!','Já viste o vitral da Assembleia?','Amanhã é um grande dia.','Estou à procura do meu grupo.','Que bonito, o pôr do sol daqui.','Sabias que a Declaração já foi traduzida para mais de 500 línguas?','Gosto de ver as bandeiras ao vento.','Desculpa, sabes onde é a biblioteca?','Hoje à noite há ensaio na Assembleia.'];
const REACTS=['wave','jump','spin','sneeze','laugh','clap','book','nod'];
const NPCS=[],NB={},ROW=[];
const ZN=z=>ZONES[z]?ZONES[z].name:'corredores';const DE={praca:'da',biblio:'da',jardins:'dos',patio:'do',assembleia:'da'};
function zoneAt(x,y){for(const z of ZORDER){const r=ZONES[z].r;if(x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3])return z}return null}
function spawn(def,o={}){const c=makeChar(def.L,{seated:o.seated});scene.add(c.g);const ring=makeRing();c.g.add(ring.m);c.g.add(ring.mk);
 const n={def,c,x:def.d[0],y:def.d[1],tx:def.d[0],ty:def.d[1],wait:rnd()*3,ring,face:Math.PI*2*rnd(),home:def.d,extra:!!o.extra,seated:!!o.seated,line:o.line};
 c.g.position.set(wx(n.x),0,wz(n.y));if(o.seated){c.g.rotation.y=Math.PI;n.face=Math.PI}NPCS.push(n);if(def.id)NB[def.id]=n;return n}
function homeOf(n){const d=n.def;return d.nt&&doneCount()>=d.nAt?d.nt:d.d}
function spawnAll(){for(const d of NPCDEF)spawn(d);
 const ex=[['praca',[[1100,960],[1450,1300],[1250,1600],[1030,1450],[1450,905],[1180,1180]]],['biblio',[[2150,1550],[1820,1250]]],['jardins',[[520,1470],[610,1540],[480,1560]]],['patio',[[2210,650],[2120,760],[2240,740]]]];let i=0;
 for(const[z,pts]of ex)for(const p of pts){const kid=z==='jardins'&&i>=8||z==='patio'&&i<14&&i>=11;const L={k:Math.floor(rnd()*6),s:STYLES[Math.floor(rnd()*8)][0],hc:Math.floor(rnd()*6),sh:SHIRTS[Math.floor(rnd()*8)],p:['#2b3550','#3a3a48','#5a4a3a','#2a4a5a'][Math.floor(rnd()*4)],a:rnd()<.3?['glasses']:[],h:kid?.78:1.02+rnd()*.12};if(L.s==='hijab')L.hj=SHIRTS[Math.floor(rnd()*8)];
  spawn({id:null,n:kid?'Aluno de visita':'Visitante',r:'',L,d:p,w:40,re:REACTS[i%8]},{extra:1,line:POOL[i%POOL.length]});i++}
 const seats=[];for(const[x0,x1]of[[990,1230],[1340,1580]])for(let y=360;y<=540;y+=45)for(let x=x0;x<=x1;x+=40)seats.push([x,y]);
 for(let k=0;k<8;k++){const s=seats.splice(Math.floor(rnd()*seats.length),1)[0];const L={k:Math.floor(rnd()*6),s:['short','bun','bald','long','hijab','curly'][k%6],hc:Math.floor(rnd()*6),sh:['#2a3550','#3a3a48','#5a4a4a','#2d3b4a'][k%4],a:['badge'].concat(k%3?[]:['glasses']),h:1.08};if(L.s==='hijab')L.hj='#3a5a8a';
  spawn({id:null,n:'Delegado',r:'',L,d:[s[0],s[1]-4],w:0,re:REACTS[k%8]},{extra:1,seated:1,line:['Pronto para o ensaio!','Shhh, está quase a começar.','Já li a Declaração três vezes hoje.','Votar é uma responsabilidade bonita.'][k%4]})}
 for(const c of S.custom)spawnCustom(c)}
function spawnCustom(c){const p=[1100+rnd()*360,1150+rnd()*400];spawn({id:null,n:c.n,r:'Personagem criada pela turma',L:c.L,d:p,w:40,re:'wave'},{extra:1,line:`Olá! Sou ${c.n} e protejo o artigo ${c.a}: ${ART[c.a][0]}. ${c.t||''}`})}

// ---------- jogador, seguidor e companheiro ----------
const P={x:1280,y:1740,tx:null,ty:null,c:null,pend:null,face:Math.PI,trail:[]};
let FOL=null,COMP=null;
function buildPlayer(){if(P.c)scene.remove(P.c.g);P.c=makeChar(Object.assign({h:.95},S.look));P.c.g.traverse(o=>{if(o.isMesh&&o.material!==BLOBM)o.castShadow=true});scene.add(P.c.g);
 if(!COMP){const g=new THREE.Group();const pg=new THREE.Mesh(gPlane(.42,.54),new THREE.MeshBasicMaterial({map:pageTex(1),transparent:true,side:THREE.DoubleSide}));g.add(pg);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:0xfff0b0,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(1.1,1.1,1);g.add(gl);scene.add(g);COMP={g,pg,gl,a:0}}}
function setFollower(){if(FOL){FOL.follow=false}const n=NB[S.persp];if(!n)return;FOL=n;n.follow=true;n.x=P.x+40;n.y=P.y+30}

// ---------- colisões ----------
const SOL=[{c:[1280,1360,128]},{r:[930,1618,1072,1712]},{r:[1532,1220,1608,1282]},{c:[1480,1150,22]},{c:[1500,1470,22]},{c:[1606,812,16]},{r:[1318,1582,1574,1598]},
 {e:[560,960,184,118]},{c:[330,1280,108]},{c:[300,1525,30]},{r:[165,1652,450,1792]},{c:[740,1450,26]},{c:[180,860,10]},{c:[180,1100,40]},{c:[760,820,40]},{c:[760,1120,40]},{r:[640,1625,690,1680]},
 {r:[1762,1068,2018,1094]},{r:[2168,1068,2432,1094]},{r:[1768,1786,2412,1814]},{r:[2416,1118,2442,1762]},{r:[2158,1248,2402,1272]},{r:[2158,1408,2402,1432]},{r:[2158,1588,2402,1612]},
 {r:[1934,1200,2026,1282]},{r:[1934,1410,2026,1492]},{r:[1934,1620,2026,1702]},{r:[2288,1134,2372,1166]},{r:[2320,1288,2360,1312]},{c:[1830,1430,26]},{r:[2304,1698,2396,1742]},
 {r:[1776,668,1924,792]},{c:[2300,400,26]},{r:[1794,292,1926,310]},{r:[2085,240,2300,300]},
 {r:[998,148,1562,264]},{r:[1170,268,1210,296]},{r:[970,340,1250,558]},{r:[1320,340,1600,558]}];
for(let i=0;i<9;i++)SOL.push({c:[1000+i*62,858-Math.sin(i/8*Math.PI)*26,10]});
for(const[x,y]of[[940,1780],[1620,1780],[940,1140],[1620,1140]])SOL.push({r:[x-24,y-24,x+24,y+24]});
for(const[x,y]of[[160,780],[780,780],[160,1400],[780,1760],[480,1780],[420,760],[780,1560]])SOL.push({c:[x,y,12]});
const ALLOW=[[575,965,625,1110]];
function walkable(x,y,any){let ok=false;for(const z of ZORDER){if(!any&&!zoneOpen(z))continue;const r=ZONES[z].r;if(x>r[0]+22&&x<r[2]-22&&y>r[1]+22&&y<r[3]-22){ok=true;break}}
 if(!ok)for(const g of GATES){if(any||zoneOpen(g.z)){const r=g.r;if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]){ok=true;break}}}if(!ok)return false;
 for(const a of ALLOW)if(x>a[0]&&x<a[2]&&y>a[1]&&y<a[3])return true;
 for(const s of SOL){if(s.c){const dx=x-s.c[0],dy=y-s.c[1];if(dx*dx+dy*dy<s.c[2]*s.c[2])return false}else if(s.r){if(x>s.r[0]&&x<s.r[2]&&y>s.r[1]&&y<s.r[3])return false}else if(s.e){const dx=(x-s.e[0])/s.e[2],dy=(y-s.e[1])/s.e[3];if(dx*dx+dy*dy<1)return false}}return true}

// ---------- pontos de interesse ----------
const SPOTS=[
 {id:'placa',x:1150,y:1760,n:'Placa da Casa Comum',v:'Ler',f:()=>info('Casa Comum das Nações','Esta sede é fictícia, inspirada nas sedes das organizações internacionais. O emblema, um sol rodeado de círculos e de pessoas, quer dizer que esta é a casa de todos. Amanhã, 10 de dezembro, celebra-se aqui o Dia Internacional dos Direitos Humanos.')},
 {id:'eleanor',x:445,y:1280,n:'Homenagem a Eleanor Roosevelt',v:'Ler',f:()=>{album('eleanor');info('Homenagem a Eleanor Roosevelt','A estátua lembra Eleanor Roosevelt (1884–1962), que presidiu à comissão que escreveu a Declaração. Na placa lê-se uma frase real dela, de 1958:<br><b>«Onde começam, afinal, os direitos humanos universais? Em pequenos lugares, perto de casa…»</b><br><br>À volta da estátua crescem girassóis.')}},
 {id:'tenda',x:1850,y:815,n:'Tenda da exposição',v:'Ler',f:()=>info('Exposição «Um lar longe de casa»','Esta tenda mostra como vivem muitas pessoas refugiadas: um tapete, uma lanterna, uma mala com o que conseguiram trazer. Há milhões de pessoas no mundo obrigadas a deixar a sua casa. A Nadia, a guia, tem uma história para te contar.')},
 {id:'hansa',x:1768,y:1220,n:'Retrato de Hansa Mehta',v:'Falar',f:()=>hansa()},
 {id:'porta',x:938,y:300,n:'Porta da Sala da Declaração',v:'Abrir',f:()=>door()},
 {id:'ninho',x:180,y:900,n:'Casinha dos pássaros',v:'Espreitar',f:()=>info('Casinha dos pássaros','Só um ninho, com dois pardais a dormir. Os pássaros também gostam de sossego. Aqui não há nenhuma página.')},
 {id:'livros',x:1800,y:1715,n:'Pilha de livros',v:'Espreitar',f:()=>info('Pilha de livros','Livros à espera de voltar às estantes: um atlas, um dicionário de seis línguas e um livro de receitas. Nenhuma página do caderno, mas uma boa leitura.')},
 {id:'sofa',x:2350,y:1680,n:'Sofá azul',v:'Espreitar',f:()=>info('Sofá azul','Encontraste uma moeda antiga e uma meia perdida. A página não está aqui.')},
 {id:'p_eleanor',x:1622,y:210,n:'Retrato de Eleanor Roosevelt',v:'Falar',f:()=>drafterTalk('eleanor')},{id:'p_cassin',x:1622,y:290,n:'Retrato de René Cassin',v:'Falar',f:()=>drafterTalk('cassin')},
 {id:'p_chang',x:1622,y:370,n:'Retrato de P. C. Chang',v:'Falar',f:()=>drafterTalk('chang')},{id:'p_malik',x:1622,y:450,n:'Retrato de Charles Malik',v:'Falar',f:()=>drafterTalk('malik')},{id:'p_humphrey',x:1622,y:530,n:'Retrato de John Humphrey',v:'Falar',f:()=>drafterTalk('humphrey')}];
const PORTRAITS=[['hansa','mehta',1728,1220,Math.PI/2],['p_eleanor','eleanor',1653,210,-Math.PI/2],['p_cassin','cassin',1653,290,-Math.PI/2],['p_chang','chang',1653,370,-Math.PI/2],['p_malik','malik',1653,450,-Math.PI/2],['p_humphrey','humphrey',1653,530,-Math.PI/2]];
function buildPortraits(){for(const[id,k,x,y,ry]of PORTRAITS){const cv=document.createElement('canvas');cv.width=cv.height=256;portrait(DRAFTERS[k].L,cv,{sepia:1,bg1:'#e8dcc0',bg2:'#c8b48a'});const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;
 const X=wx(x)+Math.sin(ry)*.12,Z=wz(y)+Math.cos(ry)*.14;frame(X,1.75,Z,.9,.9,ry,t);const lb=signTex([DRAFTERS[k].n],512,90,'#f6efe0','#3a2a1a',false);signMesh(lb,1.05,.2,X+Math.sin(ry)*.06,1.08,Z+Math.cos(ry)*.06,ry)}}

// ---------- diálogo ----------
const DLG={q:[],cur:null,shown:0,done:null,open:false,speaker:null,pc:{}};
const PCACHE={};
function drawArt1(cv,open){const x=cv.getContext('2d'),W=cv.width;x.clearRect(0,0,W,W);const g=x.createLinearGradient(0,0,0,W);g.addColorStop(0,'#fff3c8');g.addColorStop(1,'#ffd9a0');x.fillStyle=g;x.fillRect(0,0,W,W);
 const ok=has(1);x.save();x.translate(W/2,W/2);x.rotate(-.08);x.fillStyle=ok?'#fffaf0':'#e9e2d2';x.strokeStyle=INK;x.lineWidth=6;x.fillRect(-60,-80,120,160);x.strokeRect(-60,-80,120,160);
 x.fillStyle=ok?'#1f6fd1':'#a8a090';x.font='800 64px Baloo 2, sans-serif';x.textAlign='center';x.fillText('1',0,-22);
 x.fillStyle=INK;for(const s of[-1,1]){x.beginPath();x.ellipse(s*20,12,6,9,0,0,TAU);x.fill()}x.strokeStyle=INK;x.lineWidth=4;
 if(open){x.fillStyle='#6a2232';x.beginPath();x.ellipse(0,42,9,8,0,0,TAU);x.fill()}else{x.beginPath();x.arc(0,32,12,.2*Math.PI,.8*Math.PI);x.stroke()}x.fillStyle='rgba(255,110,110,.4)';for(const s of[-1,1]){x.beginPath();x.ellipse(s*36,32,9,6,0,0,TAU);x.fill()}x.restore()}
function who(w){if(w==='art1')return{n:'Artigo 1',r:has(1)?'O teu companheiro de bolso':'O teu companheiro de bolso (meio apagado)',draw:drawArt1,key:'art1'+has(1)};
 if(w==='narr')return{n:'Nota histórica',r:'',draw:(cv)=>{const x=cv.getContext('2d');x.fillStyle='#1f6fd1';x.fillRect(0,0,cv.width,cv.width);drawEmblem(x,cv.width/2,cv.width/2,cv.width*.36)},key:'narr'};
 if(w==='me')return{n:S.name||'Guardião',r:'Tu',L:Object.assign({h:.95},S.look),key:'me'+JSON.stringify(S.look)};
 if(w==='pres')return{n:'Presidente da Assembleia',r:'Herbert Evatt, Austrália · 1948',L:PRESL,key:'pres',bg1:'#e8dcc0',bg2:'#a89070'};
 if(w.startsWith('dr:')||w.startsWith('dl:')){const k=w.slice(3),d=DRAFTERS[k];return{n:d.n,r:d.w,L:d.L,key:w,sepia:w[1]==='r',bg1:'#e8dcc0',bg2:'#c8b48a'}}
 const n=NB[w];return{n:n.def.n,r:n.def.r,L:n.def.L,key:'n'+w}}
function portraitFor(wh,open){const k=wh.key+(open?1:0);if(PCACHE[k])return PCACHE[k];const cv=document.createElement('canvas');cv.width=cv.height=224;if(wh.draw)wh.draw(cv,open);else portrait(wh.L,cv,{open,sepia:wh.sepia,bg1:wh.bg1,bg2:wh.bg2});return PCACHE[k]=cv}
function say(lines,done){DLG.q=lines.slice();DLG.done=done||null;DLG.open=true;$('#dlg').hidden=false;$('#act').hidden=true;nextLine(true)}
const sayA=lines=>new Promise(r=>say(lines,r));
function setTalk(on){const w=DLG.cur&&DLG.cur.w;let c=null;if(!w)return;if(MODE==='paris'&&PAR&&PAR.who[w])c=PAR.who[w];else if(NB[w])c=NB[w].c;else if(w==='me')c=P.c;if(c)c.talk=on;}
function nextLine(first){if(!first&&DLG.cur&&DLG.shown<DLG.cur.t.length){DLG.shown=DLG.cur.t.length;return}
 setTalk(false);if(DLG.cur&&DLG.cur.ch&&!first)return;
 if(!DLG.q.length){DLG.cur=null;DLG.open=false;$('#dlg').hidden=true;const d=DLG.done;DLG.done=null;if(d)d();return}
 DLG.cur=DLG.q.shift();DLG.shown=0;const wh=who(DLG.cur.w);DLG.wh=wh;$('#dname').textContent=wh.n;$('#drole').textContent=wh.r;$('#dtext').textContent='';
 const ch=$('#dch');ch.innerHTML='';$('#dnext').hidden=!!DLG.cur.ch;if(DLG.cur.ch){DLG.cur.ch.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';b.textContent=o.t;b.onclick=e=>{e.stopPropagation();sfx('click');DLG.cur.ch=null;o.f()};ch.appendChild(b)})}
 drawPort(false);setTalk(true);sfx('talk')}
function drawPort(open){const cv=$('#por');const x=cv.getContext('2d');x.drawImage(portraitFor(DLG.wh,open),0,0,cv.width,cv.height)}
function dlgTick(dt){if(!DLG.open||!DLG.cur)return;const L=DLG.cur.t.length;if(DLG.shown<L){DLG.shown=Math.min(L,DLG.shown+dt*58);$('#dtext').textContent=DLG.cur.t.slice(0,Math.floor(DLG.shown));const op=Math.floor(DLG.shown/3)%2===1;if(op!==DLG.lastOpen){DLG.lastOpen=op;drawPort(op)}if(DLG.shown>=L){drawPort(false);setTalk(false)}}}
$('#dlg').addEventListener('click',()=>{if(DLG.cur&&DLG.cur.ch&&DLG.shown>=DLG.cur.t.length)return;nextLine()});
$('#dnext').addEventListener('click',e=>{e.stopPropagation();nextLine()});
// escolha num diálogo: continua a fila
function choose(lines){DLG.q=lines.concat(DLG.q);DLG.cur=null;nextLine(true)}

// ---------- modais e avisos ----------
let MOD=null;
function modal(html,onClose,o={}){const m=$('#modal'),c=$('#mcard');c.innerHTML=html+(o.noClose?'':'<div class="row" style="justify-content:flex-end"><button class="btn" data-close>Fechar</button></div>');m.hidden=false;MOD={onClose,noClose:!!o.noClose};c.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModal());const f=c.querySelector('button,input,textarea');if(f)setTimeout(()=>f.focus(),30);return c}
function closeModal(){const m=$('#modal');if(m.hidden)return;m.hidden=true;const f=MOD&&MOD.onClose;MOD=null;if(f)f()}
function info(t,body){modal(`<h2>${esc(t)}</h2><p>${body}</p>`)}
const HB={t:-1e9,v:0};function hudBottom(){const now=performance.now();if(now-HB.t<400)return HB.v;HB.t=now;return HB.v=hudB()}
function hudB(){const h=$('#hud');if(h.hidden)return 10;let b=0;for(const e of h.children){if(e.hidden)continue;const r=e.getBoundingClientRect();if(r.height>2)b=Math.max(b,r.bottom)}return b}
function toast(html){$('#toasts').style.top=(hudB()+8)+'px';const d=document.createElement('div');d.className='toast';d.innerHTML=html;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),4200)}
function gain(n,quiet){if(has(n))return;S.arts.push(n);if(!quiet){sfx('pick');toast(`<span class="n">${n}</span><span>Artigo ${n} recuperado<br><small>${esc(ART[n][0])}</small></span>`);burst(V(wx(P.x),1.3,wz(P.y)))}hud();save()}
function album(k){if(!S.album.includes(k)){S.album.push(k);save()}}
function hud(){const n=S.arts.length;{const g=$('#goal');if(g){const o=(MODE==='hq'&&GAME)?objective():'';g.hidden=!o;g.innerHTML='<b>Próximo passo:</b> '+esc(o||'')}}$('#progtxt').textContent=`Artigos recuperados: ${n}/30`;$('#progbar').style.width=(n/30*100)+'%';$('#seedtxt').textContent=`🌱 ${S.seeds} ${S.seeds===1?'semente':'sementes'}`;
 const z=zoneAt(P.x,P.y);$('#zonetxt').textContent=(MODE==='paris'?'Paris · Palais de Chaillot · 10/12/1948':(z?ZN(z):'Casa Comum das Nações')+' · 9 de dezembro, '+HOURS[Math.min(5,doneCount()+(S.finished?1:0))])}

// ---------- objetivo e pistas ----------
function objective(){
 if(!S.q.praca)return 'Fala com a Amara, no posto de acolhimento da praça.';
 if(!S.ch.praca)return 'Ajuda o Kiri a encontrar os pais: fala com ele, junto ao posto da Amara.';
 if(!has(2))return 'Procura a página escondida junto às bandeiras.';
 if(!S.q.biblio)return 'Entra na Biblioteca, à direita da praça, e fala com a Leonor.';
 if(!S.ch.biblio)return 'Fala com o retrato de Hansa Mehta: entra na biblioteca e olha para a parede da esquerda, logo a seguir à porta. Tem um «!» por cima.';
 if(!has(19))return 'Procura a página que gira com o mundo, na biblioteca.';
 if(!S.q.jardins)return 'Vai aos Jardins, à esquerda da praça, e fala com o Tomás.';
 if(S.q.jardins===1)return 'Encontra a Rosa. Ao cair da noite, ela vai à biblioteca devolver livros.';
 if(!S.ch.jardins)return 'Volta aos jardins e conta ao Tomás que a Rosa já tem a lista.';
 if(!has(25))return 'Procura a página junto à árvore que dá fruta.';
 if(!S.q.patio)return 'Vai ao Pátio das Crianças, pela porta de cima da biblioteca, e fala com a Mei.';
 if(!S.ch.patio)return 'Fala com a Mei para descobrir as seis línguas.';
 if(!has(18))return 'Procura a página na árvore das fitas.';
 if(!S.q.assembleia)return 'Entra na Sala da Assembleia, ao fundo da praça, e fala com o Abebe.';
 if(!S.ch.assembleia){const f=['ingrid','kofi','lucia'].filter(k=>!S.conv[k]);return f.length?'Convence os delegados indecisos: '+f.map(k=>NB[k].def.n).join(', ')+'. A Lucía saiu para tomar um chá.':'Volta a falar com o Abebe para a votação.'}
 if(!has(30))return 'Procura a página no vitral da Assembleia.';
 if(!S.codeOk)return 'Abre a porta da Sala da Declaração, na parede da esquerda da Assembleia (tem um «!» por cima), com o código de 3 algarismos.';
 return 'Missão cumprida! Podes passear pela sede à noite.'}
function hints(){const act=ZORDER.filter(z=>S.clue[z]&&!has(ZONES[z].page));
 let h=`<h2>Pistas do Artigo 1</h2><p class="clue">${esc(objective())}</p>`;
 if(!act.length)h+='<p>Ainda não há enigmas abertos. Fala com as personagens-guia de cada zona: são elas que te contam onde estão as páginas.</p>';
 for(const z of act){const pg=ZONES[z].page,d=PAGES[pg],k=S.hints[pg]||0;h+=`<h3>${esc(ZN(z))}</h3><p><b>Enigma:</b> ${esc(d.rid)}</p>`;for(let i=0;i<k;i++)h+=`<p class="clue">Pista ${i+1}: ${esc(d.h[i])}</p>`;
  h+=k<3?`<button class="btn pri" data-h="${pg}" ${S.seeds?'':'disabled'}>Pedir a pista ${k+1} (🌱 1 semente)</button>`:'<p class="sub">Já tens todas as pistas. Segue o feixe de luz!</p>'}
 h+=`<p class="sub" style="margin-top:14px">Tens ${S.seeds} ${S.seeds===1?'semente':'sementes'}. Procura sementes brilhantes escondidas nos cenários.</p>`;
 const c=modal(h);c.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const pg=+b.dataset.h;if(!S.seeds)return;S.seeds--;S.hints[pg]=(S.hints[pg]||0)+1;sfx('hint');save();hud();updatePages();closeModal();hints()})}

// ---------- caderno ----------
let NBTAB='art';
function notebook(tab){if(tab)NBTAB=tab;const T=[['art','Artigos'],['enig','Enigmas'],['cod','Código'],['pers','Personagens'],['def','Defensores']];
 let h=`<h2>Caderno do Guardião</h2><p class="sub">${esc(S.name||'Guardião')} · Artigos recuperados: ${S.arts.length}/30</p><div class="tabs" role="tablist">${T.map(t=>`<button class="btn" role="tab" aria-selected="${NBTAB===t[0]}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
 if(NBTAB==='art'){h+='<div class="arts">';for(let i=1;i<=30;i++){const on=has(i);h+=`<div class="art ${on?'on':'off'}" tabindex="0"><div class="n">${i}</div>${on?`<b>${esc(ART[i][0])}</b><p>${esc(ART[i][1])}</p>`:'<p class="sub">Ainda apagado</p>'}</div>`}h+='</div>'}
 if(NBTAB==='enig'){for(const z of ZORDER){const pg=ZONES[z].page;h+=`<h3>${esc(ZN(z))}</h3>`;h+=S.clue[z]?`<p class="clue ${has(pg)?'done':''}">${has(pg)?'Resolvido: ':''}${esc(PAGES[pg].rid)}</p>`:'<p class="sub">Ainda não ouviste a personagem-guia desta zona.</p>'}}
 if(NBTAB==='cod'){h+='<p>A porta da Sala da Declaração, na Assembleia, abre-se com um código de três algarismos.</p><div class="code"><i class="e">?</i><i class="e">?</i><i class="e">?</i></div>';CODECLUES.forEach(c=>{h+=c.need()?`<p class="clue">${esc(c.t)}</p>`:'<p class="sub">Pista ainda por descobrir.</p>'});
  if(S.done.patio||S.q.assembleia)h+='<p class="clue">O Abebe diz: é o número da resolução que aprovou a Declaração, em 1948.</p>'}
 if(NBTAB==='pers'){h+='<p class="sub">As personagens mudam de sítio quando a noite cai. Aqui vês onde estão agora.</p><div class="people">';for(const id of S.met){const n=NB[id];if(!n)continue;const z=zoneAt(n.x,n.y);h+=`<div class="pers"><canvas data-p="${id}" width="128" height="128"></canvas><p><b>${esc(n.def.n)}</b><br>${esc(n.def.r)}<br><small>Agora em: ${esc(ZN(z))}</small></p></div>`}h+='</div>';if(!S.met.length)h+='<p>Ainda não conheceste ninguém.</p>'}
 if(NBTAB==='def'){h+='<p class="sub">Cromos das pessoas que escreveram ou defenderam a Declaração. Só a frase de Eleanor Roosevelt é uma citação textual; nos outros cromos lês o contributo de cada pessoa.</p><div class="album">';for(const k of ALBUM){const d=DRAFTERS[k],on=S.album.includes(k);h+=`<div class="cromo ${on?'':'off'}"><canvas data-d="${k}" width="200" height="200"></canvas><b>${esc(d.n)}</b><small>${esc(d.w)}</small>${on?`<p>${esc(d.q)}</p><i>${esc(d.src)}</i>`:'<p>Cromo por encontrar</p>'}</div>`}h+='</div>'}
 const c=modal(h);c.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sfx('click');closeModal();notebook(b.dataset.t)});
 c.querySelectorAll('[data-p]').forEach(cv=>{cv.getContext('2d').drawImage(portraitFor(who(cv.dataset.p),false),0,0,128,128)});
 c.querySelectorAll('[data-d]').forEach(cv=>portrait(DRAFTERS[cv.dataset.d].L,cv,{sepia:!S.album.includes(cv.dataset.d),bg1:'#f4e6c4',bg2:'#d8c090'}))}

// ---------- desafios ----------
function docsChallenge(done){let sel=new Set();const h=`<h2>Compara as fichas dos visitantes</h2><p>O Kiri disse: <b>a mãe usa um lenço amarelo e o pai tem barba e óculos. O apelido da família é Tane.</b> Escolhe as duas fichas certas. Não há pressa.</p><div class="opts" id="docs">${DOCS.map((d,i)=>`<button class="opt" data-i="${i}"><canvas width="160" height="160"></canvas><b>${esc(d.n)}</b><br><small>${esc(d.t)}</small></button>`).join('')}</div><div class="fb" id="fb"></div><div class="row"><button class="btn pri" id="ok">Confirmar</button></div>`;
 const c=modal(h,null);c.querySelectorAll('#docs .opt').forEach(b=>{const d=DOCS[+b.dataset.i];portrait(NB[d.id].def.L,b.querySelector('canvas'),{});b.onclick=()=>{sfx('click');const i=+b.dataset.i;if(sel.has(i))sel.delete(i);else{if(sel.size>=2)return;sel.add(i)}b.classList.toggle('sel',sel.has(i))}});
 c.querySelector('#ok').onclick=()=>{const fb=c.querySelector('#fb');const arr=[...sel];if(arr.length<2){fb.className='fb no';fb.textContent='Escolhe duas fichas: a da mãe e a do pai.';return}const bad=arr.find(i=>!DOCS[i].ok);
  if(bad!==undefined){sfx('no');const b=c.querySelector(`[data-i="${bad}"]`);b.classList.remove('sel');b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);sel.delete(bad);fb.className='fb no';fb.textContent=`O Kiri olha para a ficha de ${DOCS[bad].n} e abana a cabeça: «Não é. Lembra-te do que eu disse!»`;return}
  sfx('ok');arr.forEach(i=>c.querySelector(`[data-i="${i}"]`).classList.add('ok'));fb.className='fb ok';fb.textContent='São eles! Lani e Sione Tane.';setTimeout(()=>{MOD.onClose=null;closeModal();done()},1000)}}
function draftChallenge(done){const segs=['Todos os homens','nascem livres e iguais','em dignidade e em direitos.'];
 const c=modal(`<h2>Corrige o rascunho do artigo 1</h2><p>Toca na parte do rascunho que deixa pessoas de fora.</p><p class="draft">${segs.map((s,i)=>`<button data-s="${i}">${esc(s)}</button>`).join(' ')}</p><div id="rep"></div><div class="fb" id="fb"></div>`,null,{noClose:1});
 c.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const fb=c.querySelector('#fb');if(+b.dataset.s){sfx('no');fb.className='fb no';fb.textContent='Esta parte está certa. Procura a que deixa alguém de fora.';return}
  sfx('click');fb.textContent='';const op=[['Todos os cidadãos','«Cidadãos» deixaria de fora quem não tem nacionalidade. Tenta outra vez.'],['Todos os seres humanos',''],['Todos os adultos','«Adultos» deixaria de fora as crianças. Tenta outra vez.']];
  c.querySelector('#rep').innerHTML='<p><b>Por qual expressão a trocas?</b></p><div class="opts">'+op.map((o,i)=>`<button class="opt" data-o="${i}">${o[0]}</button>`).join('')+'</div>';
  c.querySelectorAll('[data-o]').forEach(q=>q.onclick=()=>{const o=op[+q.dataset.o];if(o[1]){sfx('no');q.classList.add('no');fb.className='fb no';fb.textContent=o[1];return}sfx('ok');q.classList.add('ok');c.querySelector('[data-s="0"]').textContent='Todos os seres humanos';fb.className='fb ok';fb.textContent='Perfeito! Agora ninguém fica de fora.';setTimeout(()=>{closeModal();timelineChallenge(done)},1300)})})}
function timelineChallenge(done){const ord=ORDER.map((o,i)=>i).sort(()=>rnd()-.5);let next=0;
 const c=modal(`<h2>Ordena a história da Declaração</h2><p>Toca nos acontecimentos pela ordem em que aconteceram, do mais antigo para o mais recente.</p><div id="placed"></div><div class="opts">${ord.map(i=>`<button class="opt" data-i="${i}"><b>${esc(ORDER[i][0])}</b><br>${esc(ORDER[i][1])}</button>`).join('')}</div><div class="fb" id="fb"></div>`,null,{noClose:1});
 c.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,fb=c.querySelector('#fb');if(i!==next){sfx('no');b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400);fb.className='fb no';fb.textContent='Ainda não. Qual destes aconteceu antes?';return}
  sfx('click');b.disabled=true;b.classList.add('ok');c.querySelector('#placed').insertAdjacentHTML('beforeend',`<p class="clue done">${next+1}. ${esc(ORDER[i][0])}: ${esc(ORDER[i][1])}</p>`);next++;fb.textContent='';if(next===4){sfx('ok');fb.className='fb ok';fb.textContent='Cronologia completa!';setTimeout(()=>{closeModal();done()},1200)}})}
function matchChallenge(done){let selS=null;const ok=new Set();const rights=[23,24,25,19];
 const c=modal(`<h2>Liga cada situação ao direito certo</h2><p>Toca numa situação e depois no direito que a protege.</p><div class="cols"><div id="sit">${MATCH.map((m,i)=>`<button class="opt" data-s="${i}" style="width:100%;margin-bottom:8px">${esc(m[0])}</button>`).join('')}</div><div id="rig">${rights.map(r=>`<button class="opt" data-r="${r}" style="width:100%;margin-bottom:8px"><b>Artigo ${r}</b><br>${esc(ART[r][0])}</button>`).join('')}</div></div><div class="fb" id="fb"></div>`,null,{noClose:1});
 const fb=c.querySelector('#fb');c.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(ok.has(+b.dataset.s))return;sfx('click');c.querySelectorAll('[data-s]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');selS=+b.dataset.s});
 c.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(selS===null){fb.className='fb no';fb.textContent='Primeiro escolhe uma situação, à esquerda.';return}const r=+b.dataset.r;const sb=c.querySelector(`[data-s="${selS}"]`);
  if(MATCH[selS][1]!==r){sfx('no');b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400);fb.className='fb no';fb.textContent='Hum, esse direito não encaixa bem aqui. Experimenta outro.';return}
  sfx('ok');ok.add(selS);sb.classList.remove('sel');sb.classList.add('ok');sb.textContent='✓ '+MATCH[selS][0]+' (artigo '+r+')';selS=null;fb.className='fb ok';fb.textContent='Certo!';if(ok.size===4){fb.textContent='A lista da Rosa está pronta!';setTimeout(()=>{closeModal();done()},1200)}})}
function langsChallenge(done){const ord=LANGS.map((l,i)=>i).sort(()=>rnd()-.5);let sel=null;const ok=new Set();
 const c=modal(`<h2>A mesma frase em seis línguas</h2><p>É o início do artigo 1, nas seis línguas oficiais das Nações Unidas. Toca numa frase e depois na língua.</p><p class="sub">Pistas da Mei: o árabe lê-se da direita para a esquerda; o russo usa o alfabeto cirílico; o chinês usa caracteres; o francês diz «êtres» e o espanhol diz «nacen».</p>
  <div class="opts">${ord.map(i=>`<button class="lang" data-i="${i}" ${i===5?'dir="rtl"':''}>${esc(LANGS[i][1])}<small></small></button>`).join('')}</div><div class="row" id="lb">${LANGS.map((l,i)=>`<button class="btn" data-l="${i}">${l[0]}</button>`).join('')}</div><div class="fb" id="fb"></div>`,null,{noClose:1});
 const fb=c.querySelector('#fb');c.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(ok.has(+b.dataset.i))return;sfx('click');c.querySelectorAll('[data-i]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.i});
 c.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(sel===null){fb.className='fb no';fb.textContent='Primeiro toca numa das frases.';return}const l=+b.dataset.l;if(l!==sel){sfx('no');fb.className='fb no';fb.textContent='Não é essa. Olha bem para as letras!';return}
  sfx('ok');ok.add(sel);const card=c.querySelector(`[data-i="${sel}"]`);card.classList.remove('sel');card.classList.add('ok');card.querySelector('small').textContent='✓ '+LANGS[sel][0];b.disabled=true;sel=null;fb.className='fb ok';fb.textContent='Certo!';if(ok.size===6){fb.textContent='Descobriste as seis línguas!';setTimeout(()=>{closeModal();done()},1200)}})}
function dilemma(i,done){const d=DIL[i];const c=modal(`<h2>${esc(d.t)}</h2><p class="sub">Uma situação da vida na escola. Não há castigos: escolhe o que farias de verdade.</p><p style="font-size:18px">${esc(d.q)}</p><div class="opts">${d.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`,null,{noClose:1});
 c.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.dil[i]=+b.dataset.k;save();sfx('click');c.innerHTML=`<h2>Escolha registada</h2><p>Guardámos a tua escolha no caderno. Na cerimónia vais ver o que aconteceu a seguir.</p><div class="row"><button class="btn pri" id="go">Continuar</button></div>`;c.querySelector('#go').onclick=()=>{closeModal();done&&done()};c.querySelector('#go').focus()})}
function keypad(){let v='';const c=modal(`<h2>Sala da Declaração</h2><p>Escreve o código de três algarismos. As pistas estão no separador «Código» do caderno.</p><div class="code" id="cd"><i class="e">?</i><i class="e">?</i><i class="e">?</i></div><div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="btn" data-n="${n}">${n}</button>`).join('')}<button class="btn" data-n="x" aria-label="Apagar">⌫</button><button class="btn" data-n="0">0</button><button class="btn pri" data-n="ok">OK</button></div><div class="fb" id="fb"></div>`);
 const draw=()=>{c.querySelector('#cd').innerHTML=[0,1,2].map(i=>v[i]?`<i>${v[i]}</i>`:'<i class="e">?</i>').join('')};
 c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n,fb=c.querySelector('#fb');sfx('click');if(n==='x')v=v.slice(0,-1);else if(n==='ok'){if(v==='217'){sfx('door');fb.className='fb ok';fb.textContent='A porta abre-se devagar... e há uma luz dourada do outro lado.';MOD.onClose=null;setTimeout(()=>{closeModal();enterParis()},1400)}else{sfx('no');fb.className='fb no';fb.textContent='A porta não se abre. Revê as pistas do código no caderno.';v=''}}else if(v.length<3)v+=n;draw()})}

// ---------- missões das zonas ----------
function meet(id){if(id&&!S.met.includes(id)){S.met.push(id);save()}}
function zoneDone(z){if(S.done[z]||!S.ch[z]||!has(ZONES[z].page))return;S.done[z]=true;save();const Z=ZONES[z];const nx=ZORDER[ZORDER.indexOf(z)+1];
 const L=[];if(z!=='assembleia'){Z.group[1].forEach(n=>gain(n,true));sfx('ok');L.push({w:'art1',t:`${Z.name} completa! Com estes artigos de volta, recuperaste também o grupo «${Z.group[0]}»: artigos ${Z.group[1].join(', ')}.`})}
 if(nx)L.push({w:'art1',t:`Ouviste? A porta ${DE[nx]} ${ZN(nx)} abriu-se. A noite começa a cair: algumas pessoas mudaram de sítio.`});
 if(S.persp&&PERSP[S.persp])L.push({w:S.persp,t:PERSP[S.persp].z[z]});
 relocate();refreshGates();hud();say(L)}
function relocate(){for(const n of NPCS){if(n.extra||n.follow)continue;const h=homeOf(n);if(h!==n.home){n.home=h;n.x=h[0];n.y=h[1];n.tx=h[0];n.ty=h[1];n.c.g.position.set(wx(n.x),0,wz(n.y))}}}
function talkNPC(id){const n=NB[id];meet(id);const q=S.q;
 if(id==='amara'){if(!q.praca){say([{w:'amara',t:'Boa tarde! Sou a Amara, da segurança. Hoje é 9 de dezembro, e amanhã celebramos aqui o Dia Internacional dos Direitos Humanos.'},{w:'amara',t:'Mas aconteceu uma coisa estranha: ao fim da tarde, os 30 artigos da Declaração apagaram-se do grande livro da Assembleia, um a um.'},{w:'art1',t:'Eu sou o que resta do Artigo 1. Os artigos voltam quando alguém os usa para ajudar outra pessoa!'},{w:'amara',t:'Então começa por aqui. O Kiri, aquele rapaz de caracóis, perdeu os pais na fila e não tem cartão para entrar. Ajudas-me a encontrá-los nas fichas dos visitantes?'},{w:'amara',t:'Ah, e vi uma página a brilhar perto das bandeiras. Pode ser um dos artigos.'}],()=>{q.praca=1;S.clue.praca=true;save();updatePages();toast('<span class="n">?</span><span>Novo enigma no caderno<br><small>Toca em «Pistas» para o ler</small></span>')});return}
  if(!S.ch.praca)return say([{w:'amara',t:'O Kiri está ali, ao pé do meu posto. Fala com ele e compara as fichas dos visitantes.'}]);
  return say([{w:'amara',t:has(2)?'A praça está outra vez cheia de direitos. Obrigada, Guardião!':'Obrigada por ajudares o Kiri! Ainda te falta a página das bandeiras?'}])}
 if(id==='kiri'){if(!q.praca)return say([{w:'kiri',t:'Estou à espera dos meus pais... A senhora da segurança disse que me ajudava.'}]);
  if(!S.ch.praca)return say([{w:'kiri',t:'Perdi a minha mãe e o meu pai na fila... O nosso apelido é Tane, como o meu.'},{w:'kiri',t:'A minha mãe usa um lenço amarelo. O meu pai tem barba e usa óculos.'},{w:'art1',t:'Compara as fichas dos visitantes com o que o Kiri disse.'}],()=>docsChallenge(()=>{
   const L=NB.lani,Si=NB.sione;L.home=[1215,1690];Si.home=[1150,1700];L.def.w=10;Si.def.w=10;
   say([{w:'lani',t:'Kiri! Estávamos tão preocupados contigo!'},{w:'amara',t:'Aqui tens o teu cartão de visitante, Kiri, com o teu nome escrito.'},{w:'amara',t:'Toda a gente tem o direito de ser reconhecida como pessoa, em qualquer lugar. É o artigo 6!'}],()=>{gain(6);S.ch.praca=true;save();zoneDone('praca')})}));
  return say([{w:'kiri',t:'Olha o meu cartão! Diz «Kiri Tane». Sou uma pessoa oficial!'}])}
 if(id==='lani'||id==='sione'){if(S.ch.praca)return say([{w:id,t:'Muito obrigado por nos ajudares a encontrar o Kiri.'}]);return say([{w:id,t:STORY[id][0]}])}
 if(id==='leonor'){if(!q.biblio){say([{w:'leonor',t:'Bem-vindo à biblioteca. Sou a Leonor. Fala baixinho, que os livros estão a descansar.'},{w:'leonor',t:'Tenho um problema: encontrei um rascunho antigo do artigo 1, mas tem um erro. E o retrato da Hansa Mehta, ali na parede da esquerda, ao lado da porta, não para de suspirar!'},{w:'art1',t:'É sobre mim! Sinto que me falta qualquer coisa...'},{w:'leonor',t:'E uma leitora jura que viu uma página a girar com o mundo, aqui na biblioteca.'}],()=>{q.biblio=1;S.clue.biblio=true;save();updatePages()});return}
  if(!S.ch.biblio)return say([{w:'leonor',t:'Fala com o retrato da Hansa Mehta, na parede da esquerda, mesmo ao pé da porta por onde entraste. Ela sabe o que está errado no rascunho.'}]);return say([{w:'leonor',t:'O Artigo 1 já está inteiro outra vez. Que bonito!'}])}
 if(id==='rosa'){if(q.jardins===1)return say([{w:'rosa',t:'O Tomás mandou-te? Que querido.'},{w:'rosa',t:'Amanhã vou falar com a direção. Ajudas-me a ligar cada situação ao direito certo? Assim levo uma lista bem feita.'}],()=>matchChallenge(()=>{album('uralova');say([{w:'rosa',t:'Perfeito! Amanhã levo isto à direção.'},{w:'dr:uralova',t:'Em 1948, defendi que mulheres e homens recebessem salário igual por trabalho igual. Ficou escrito no artigo 23.'},{w:'rosa',t:'Vai dizer ao Tomás que já tenho a lista!'}],()=>{q.jardins=2;save()})}));
  return say([{w:'rosa',t:q.jardins>=2?'Já tenho a minha lista. Obrigada, Guardião!':'Gosto de trabalhar nos jardins. Ao fim do dia venho sempre devolver os livros que levo.'}])}
 if(id==='tomas'){if(!q.jardins){say([{w:'tomas',t:'Atchim! Desculpa, é o pólen. Sou o Tomás, jardineiro.'},{w:'tomas',t:'A Rosa e eu fazemos o mesmo trabalho há os mesmos anos. Mas ela ganha menos do que eu. Não está certo.'},{w:'tomas',t:'Ela quer falar com a direção e precisa de saber que direitos tem. Ao cair da noite, a Rosa vai sempre à biblioteca devolver livros. Vai ter com ela!'},{w:'tomas',t:'Ah, e se andas à procura de números, conta os girassóis que guardam a homenagem a Eleanor Roosevelt.'},{w:'art1',t:'E sinto uma página aqui perto: comida na mesa, um teto e cuidados quando estamos doentes...'}],()=>{q.jardins=1;S.clue.jardins=true;save();updatePages()});return}
  if(q.jardins===1)return say([{w:'tomas',t:'A Rosa está na biblioteca. Vê no caderno, no separador «Personagens», onde a viram.'}]);
  if(!S.ch.jardins)return say([{w:'tomas',t:'Ela conseguiu? Então isso merece um artigo inteiro!'}],()=>{gain(23);say([{w:'tomas',t:'Olha, aquela turma de visita... ouvi uma coisa de que não gostei.'}],()=>dilemma(2,()=>{S.ch.jardins=true;save();zoneDone('jardins')}))});
  return say([{w:'tomas',t:'Salário igual por trabalho igual. Vou plantar um girassol só para celebrar!'}])}
 if(id==='mei'){if(!q.patio){say([{w:'mei',t:'Olá! Sou a Mei, intérprete. Traduzo discursos em seis línguas.'},{w:'mei',t:'Esta turma está de visita, e a Nour chegou há duas semanas. Ainda não fala português, e os colegas acham que ela não percebe nada.'},{w:'mei',t:'Tenho a mesma frase escrita nas seis línguas oficiais das Nações Unidas, que também são as desta casa. Se descobrires qual é qual, a Nour vai ver a língua dela no meio.'},{w:'art1',t:'E há uma página entre as fitas de alguma árvore, aposto!'}],()=>{q.patio=1;S.clue.patio=true;save();updatePages();langsGo()});return}
  if(!S.ch.patio)return langsGo();return say([{w:'mei',t:'Shukran quer dizer «obrigado» em árabe. A turma inteira já sabe dizer!'}])}
 if(id==='nour'){return say([{w:'nour',t:S.ch.patio?'Obrigada! Já sei dizer «olá» e «amigo» em português!':'(A Nour sorri, mas não percebe o que dizes. Talvez a Mei possa ajudar.)'}])}
 if(id==='abebe'){if(!q.assembleia){say([{w:'abebe',t:'Boa noite, Guardião. Sou o Abebe, secretário da sessão.'},{w:'abebe',t:'Esta noite ensaiamos a votação de amanhã, como em 1948. Mas três delegados estão indecisos: a Ingrid, o Kofi e a Lucía.'},{w:'abebe',t:'A Lucía saiu para tomar um chá. Vê no caderno onde a viram pela última vez.'},{w:'art1',t:'E repara no vitral... sinto lá uma página.'}],()=>{q.assembleia=1;S.clue.assembleia=true;save();updatePages()});return}
  if(!S.ch.assembleia){const f=['ingrid','kofi','lucia'].filter(k=>!S.conv[k]);if(f.length)return say([{w:'abebe',t:'Ainda faltam: '+f.map(k=>NB[k].def.n).join(', ')+'.'}]);
   return say([{w:'abebe',t:'Conseguiste convencê-los! Antes de votarmos, uma pergunta da vida real.'}],()=>dilemma(3,()=>say([{w:'abebe',t:'Agora sim. Delegados, a votação do ensaio está aberta.',ch:[{t:'Votar a favor',f:()=>{NPCS.forEach(n=>{if(zoneAt(n.x,n.y)==='assembleia'){n.c.react={k:'clap',t:0,d:1.4}}});sfx('clap');choose([{w:'abebe',t:'Aprovado por todos! Recuperaste o artigo 28: um mundo onde estes direitos se possam cumprir.'},{w:'abebe',t:'A porta da Sala da Declaração, à esquerda do palco, abre-se com um código de três algarismos: o número da resolução que aprovou a Declaração em 1948. As pistas estão no teu caderno.'}])}}]}],()=>{gain(28);S.ch.assembleia=true;save();zoneDone('assembleia')})))}
  return say([{w:'abebe',t:'O código está nas pistas do caderno. Junta os três algarismos!'}])}
 if(DOUBTS[id]){const d=DOUBTS[id];if(!q.assembleia)return say([{w:id,t:'Estou a pensar no meu voto de amanhã...'}]);if(S.conv[id])return say([{w:id,t:'Já decidi: voto a favor!'}]);
  const ask=()=>say([{w:id,t:d.q,ch:d.o.map((o,k)=>({t:o,f:()=>{if(k===d.a){sfx('ok');S.conv[id]=true;if(id==='lucia'){n.def.nt=null;n.home=n.def.d=[1285,520];n.tele=1}save();choose([{w:id,t:d.ok}])}else{sfx('no');choose([{w:id,t:'Hum... isso não me convence. Pensa outra vez.'}]);DLG.done=ask}}}))}]);ask();return}
 if(STORY[id]){return say(STORY[id].map(t=>({w:id,t})))}
 say([{w:id,t:'Olá!'}])}
function langsGo(){langsChallenge(()=>say([{w:'nour',t:'شكرًا! Obrigada!'},{w:'mei',t:'A Nour fala árabe, e agora os colegas já sabem dizer «obrigado» na língua dela: «shukran».'},{w:'mei',t:'A família da Nour teve de deixar o seu país e encontrou aqui refúgio. O artigo 14 protege quem procura asilo noutro país.'}],()=>{gain(14);dilemma(0,()=>{S.ch.patio=true;save();zoneDone('patio')})}))}
function hansa(){if(!S.q.biblio)return say([{w:'dr:mehta',t:'(O retrato suspira.) Fala primeiro com a Leonor, a bibliotecária.'}]);album('mehta');
 if(S.ch.biblio)return say([{w:'dr:mehta',t:DRAFTERS.mehta.say[1]}]);
 say([{w:'dr:mehta',t:'Olá, Guardião. Sou a Hansa Mehta. Em 1947 fazia parte da comissão que escrevia a Declaração.'},{w:'dr:mehta',t:DRAFTERS.mehta.say[0]+' Achas que isto inclui toda a gente?'}],()=>draftChallenge(()=>say([{w:'dr:mehta',t:'Todos os seres humanos. Agora sim, ninguém fica de fora.'},{w:'art1',t:'Estou inteiro outra vez! «Todos os seres humanos nascem livres e iguais em dignidade e em direitos.»'}],()=>{gain(1);PCACHE.art1false=null;COMP.pg.material.opacity=1;say([{w:'leonor',t:'Antes de ires, quero perguntar-te uma coisa que aconteceu na escola da minha neta.'}],()=>dilemma(1,()=>{S.ch.biblio=true;save();zoneDone('biblio')}))})))}
function drafterTalk(k){album(k);const d=DRAFTERS[k];say(d.say.map(t=>({w:'dr:'+k,t})).concat(k==='eleanor'?[{w:'dr:eleanor',t:'Um dia, mais tarde, hei de dizer: '+d.q}]:[]))}
function door(){if(!S.done.assembleia)return info('Porta trancada','A porta da Sala da Declaração tem um teclado com três algarismos. Primeiro tens de ajudar o Abebe e encontrar a página do vitral.');keypad()}
function findPage(pg){const z=PAGES[pg].z;if(!S.clue[z])return info('Há qualquer coisa aqui...','Sentes um brilho fraquinho, mas ainda não sabes o que procurar. Fala primeiro com a personagem-guia desta zona.');
 if(has(pg))return;gain(pg);updatePages();const L=[{w:'art1',t:`«${ART[pg][1]}» É o artigo ${pg}: ${ART[pg][0]}!`}];if(PAGES[pg].code)L.push({w:'art1',t:PAGES[pg].code});say(L,()=>zoneDone(z))}
function updatePages(){for(const pg in PAGES){const d=PAGES[pg],o=DYN.pages[pg];if(!o)continue;const vis=!!S.clue[d.z]&&!has(+pg);o.g.visible=vis;o.bm.visible=vis&&(S.hints[pg]||0)>=3}}
function refreshGates(){for(const g of WORLD.gate){const o=zoneOpen(g.z);g.m.visible=!o;g.lk.visible=!o}for(const d of DYN.doors)d.o=zoneOpen('assembleia')?1:0}

// ---------- interação ----------
function interList(){const L=[];if(MODE!=='hq')return L;
 for(const n of NPCS){if(!n.c.g.visible)continue;L.push({k:'npc',n,x:n.x,y:n.y,h:(n.def.L.h||1)*1.25,name:n.def.n,v:n.extra?'Cumprimentar':'Falar'})}
 for(const s of SPOTS)L.push({k:'spot',s,x:s.x,y:s.y,h:1.2,name:s.n,v:s.v});
 for(const pg in PAGES){const d=PAGES[pg];if(!has(+pg))L.push({k:'page',pg:+pg,x:d.x,y:d.y,h:1.2,name:S.clue[d.z]?'Página brilhante':'Algo a brilhar?',v:'Apanhar',hidden:!S.clue[d.z]})}
 SEEDS.forEach((s,i)=>{if(!S.seedTaken.includes(i))L.push({k:'seed',i,x:s[0],y:s[1],h:.5,name:'Semente',v:'Apanhar'})});
 for(const g of GATES)if(!zoneOpen(g.z)){const r=g.r;L.push({k:'gate',z:g.z,x:(r[0]+r[2])/2,y:(r[1]+r[3])/2,h:1.4,name:'Porta fechada',v:'Ver'})}
 return L}
function interact(it){if(!it)return;if(it.k==='npc'){const n=it.n;n.c.react={k:n.def.re||'wave',t:0,d:n.def.re==='book'?1.4:1.1};sfx(n.def.re||'wave');n.face=Math.atan2(P.x-n.x,P.y-n.y);n.wait=4;
  if(n.extra){bubble(n,n.line||POOL[0]);return}talkNPC(n.def.id);return}
 if(it.k==='spot')return it.s.f();if(it.k==='page')return findPage(it.pg);if(it.k==='seed')return takeSeed(it.i);
 if(it.k==='gate'){const i=ZORDER.indexOf(it.z);return info('Porta fechada',`A porta ${DE[it.z]} ${ZN(it.z)} abre-se quando recuperares os artigos ${DE[ZORDER[i-1]]} ${ZN(ZORDER[i-1])}.`)}}
function takeSeed(i){if(S.seedTaken.includes(i))return;S.seedTaken.push(i);S.seeds++;sfx('seed');DYN.seeds[i].visible=false;burst(DYN.seeds[i].position.clone(),0xb8ff90);toast('<span class="n">🌱</span><span>Encontraste uma semente!<br><small>Usa-a para pedir uma pista ao Artigo 1</small></span>');hud();save()}
const BUB=[];function bubble(n,t){const d=document.createElement('div');d.className='pill';d.style.cssText='position:fixed;z-index:3;pointer-events:none;transform:translate(-50%,-100%);max-width:260px;font-weight:700;font-size:14px;padding:6px 12px';d.textContent=t;document.body.appendChild(d);BUB.push({d,n,t:3.2})}
let NEAR=null;
function nearest(){let best=null,bd=1e9;for(const it of interList()){if(it.hidden)continue;const d=Math.hypot(it.x-P.x,it.y-P.y);if(d>=95)continue;let s=d;if(it.k==='npc'){if(it.n.follow)s+=200;else if(it.n.extra)s+=40;else if(hasClue(it.n))s-=60}else if(it.k==='page')s-=30;else if(it.k==='spot'&&SMK&&SMK.id===it.s.id)s-=60;if(s<bd){bd=s;best=it}}return best}

// ---------- entrada e câmara ----------
const CAMS={yaw:0,pitch:.82,dist:14,tgt:new THREE.Vector3(),auto:true};
const KEYS={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;const k=e.key.toLowerCase();
 if(!$('#modal').hidden){if(k==='escape'&&!(MOD&&MOD.noClose))closeModal();return}
 if(DLG.open){if(k===' '||k==='enter'||k==='e'){e.preventDefault();if(!(DLG.cur&&DLG.cur.ch))nextLine()}return}
 if(!GAME)return;KEYS[k]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
 if((k==='e'||k===' '||k==='enter')&&MODE==='hq'){interact(NEAR)}if(k==='n')notebook();if(k==='h')hints();if(k==='z')CAMS.yaw+=.4;if(k==='x')CAMS.yaw-=.4;if(k==='+'||k==='=')CAMS.dist=clamp(CAMS.dist-1.5,5,26);if(k==='-')CAMS.dist=clamp(CAMS.dist+1.5,5,26)});
addEventListener('keyup',e=>{KEYS[e.key.toLowerCase()]=false});
const PTR=new Map();let drag=null,pinch=0;
cvs.addEventListener('pointerdown',e=>{cvs.setPointerCapture(e.pointerId);PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});if(PTR.size===1)drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};else{drag=null;const a=[...PTR.values()];pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}auStart()});
cvs.addEventListener('pointermove',e=>{if(!PTR.has(e.pointerId))return;PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PTR.size===2){const a=[...PTR.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);CAMS.dist=clamp(CAMS.dist*(pinch/d),5,26);pinch=d;return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)drag.moved=true;if(drag.moved){CAMS.yaw-=dx*.006;CAMS.pitch=clamp(CAMS.pitch+dy*.004,.18,1.35);CAMS.auto=false}drag.x=e.clientX;drag.y=e.clientY}});
cvs.addEventListener('pointerup',e=>{PTR.delete(e.pointerId);if(drag&&!drag.moved&&GAME)tap(e.clientX,e.clientY);drag=null});
cvs.addEventListener('pointercancel',e=>{PTR.delete(e.pointerId);drag=null});
cvs.addEventListener('wheel',e=>{e.preventDefault();CAMS.dist=clamp(CAMS.dist*(1+Math.sign(e.deltaY)*.1),5,26)},{passive:false});
const _v=new THREE.Vector3();
function project(x,y,h){_v.set(wx(x),h,wz(y)).project(cam);return{x:(_v.x+1)/2*innerWidth,y:(1-_v.y)/2*innerHeight,ok:_v.z<1}}
function tap(sx,sy){if(MODE!=='hq'||DLG.open)return;if(COMP){const p=COMP.g.position.clone().project(cam);const X=(p.x+1)/2*innerWidth,Y=(1-p.y)/2*innerHeight;if(Math.hypot(X-sx,Y-sy)<34){sfx('hint');return hints()}}
 let best=null,bd=46;for(const it of interList()){if(it.hidden)continue;for(const hh of[it.h*.5,it.h]){const p=project(it.x,it.y,hh);if(!p.ok)continue;const d=Math.hypot(p.x-sx,p.y-sy);if(d<bd){bd=d;best=it}}}
 if(best){const d=Math.hypot(best.x-P.x,best.y-P.y);if(best.k==='npc'){best.n.c.react={k:best.n.def.re||'wave',t:0,d:1.1};sfx(best.n.def.re||'wave')}if(d<95){if(best.k==='npc')best.n.c.react=null;interact(best)}else{P.tx=best.x;P.ty=best.y;P.pend=best}return}
 const rc=new THREE.Raycaster();rc.setFromCamera({x:sx/innerWidth*2-1,y:-(sy/innerHeight)*2+1},cam);const o=rc.ray.origin,dd=rc.ray.direction;if(dd.y>=0)return;const t=-o.y/dd.y;const X=o.x+dd.x*t,Z=o.z+dd.z*t;P.tx=X/U+CX;P.ty=Z/U+CY;P.pend=null}
$('#cL').onclick=()=>{CAMS.yaw+=.5;CAMS.auto=false};$('#cR').onclick=()=>{CAMS.yaw-=.5;CAMS.auto=false};$('#cI').onclick=()=>CAMS.dist=clamp(CAMS.dist-2,5,26);$('#cO').onclick=()=>CAMS.dist=clamp(CAMS.dist+2,5,26);
$('#act').onclick=()=>interact(NEAR);
$('#bGfx').textContent='Gráficos: '+(REAL?'realistas':'simples');$('#bGfx').onclick=()=>{try{localStorage.setItem('gdd3d-gfx',REAL?'simples':'real')}catch(e){}location.reload()};$('#goal').onclick=()=>{sfx('click');hints()};$('#bBook').onclick=()=>{sfx('click');notebook()};$('#bHint').onclick=()=>{sfx('click');hints()};
$('#bSnd').onclick=()=>{auStart();AU.on=!AU.on;if(AU.m)AU.m.gain.value=AU.on?.55:0;$('#bSnd').textContent=AU.on?'Som ligado':'Som desligado';$('#bSnd').setAttribute('aria-pressed',!AU.on)};
$('#bCap').onclick=()=>{AU.cap=!AU.cap;$('#bCap').setAttribute('aria-pressed',AU.cap)};
$('#bProf').onclick=()=>teacher();$('#bProf2').onclick=()=>teacher();
const RAY=new THREE.Raycaster();
function updateCam(dt){const t=CAMS.tgt;if(CAMS.auto&&!GAME)CAMS.yaw+=dt*.06;
 const cp=Math.cos(CAMS.pitch);cam.position.set(t.x+Math.sin(CAMS.yaw)*cp*CAMS.dist,t.y+Math.sin(CAMS.pitch)*CAMS.dist,t.z+Math.cos(CAMS.yaw)*cp*CAMS.dist);cam.lookAt(t);
 if(MODE==='hq'){for(const u of FADES)u.hit=false;const dir=t.clone().sub(cam.position);const L=dir.length();RAY.set(cam.position,dir.normalize());RAY.far=L-.5;for(const h of RAY.intersectObjects(FMESH,false))h.object.userData.fu.hit=true;
  for(const u of FADES){const g=u.hit?.18:1;if(Math.abs(u.o-g)>.01){u.o=lerp(u.o,g,.15);const tr=u.o<.98;for(const m of u.mats){if(m.transparent!==tr||m.isLineBasicMaterial){m.transparent=true}m.opacity=m.isLineBasicMaterial?u.o*.6:u.o;m.depthWrite=u.o>.9}}}
  sun.position.copy(t).addScaledVector(SUNDIR,55);sun.target.position.copy(t)}}

// ---------- ciclo principal (sede) ----------
let GAME=false,MODE='hq',NV=0;const _f=new THREE.Vector3();
function clearPath(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<=n;i++){const t=i/n;if(!walkable(x0+(x1-x0)*t,y0+(y1-y0)*t,true))return false}return true}
function moveToward(o,tx,ty,sp,dt,coll){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<3)return 0;const st=Math.min(d,sp*dt);const nx=o.x+dx/d*st,ny=o.y+dy/d*st;
 const W=coll==='npc'?(a,b)=>walkable(a,b,true):walkable;if(!coll||W(nx,ny)){o.x=nx;o.y=ny}else if(W(nx,o.y))o.x=nx;else if(W(o.x,ny))o.y=ny;else return -1;o.face=Math.atan2(dx,dy);return st/dt}
const SEP=[];let SMK=null;function spotMarker(){if(!SMK){SMK=makeRing();scene.add(SMK.m);scene.add(SMK.mk);SMK.id=null}
 let s=null;if(GAME&&MODE==='hq'){if(S.q.biblio&&!S.ch.biblio)s=['hansa',1728,2.75];else if(S.done.assembleia&&!S.codeOk)s=['porta',908,4.0]}
 SMK.id=s?s[0]:null;SMK.m.visible=SMK.mk.visible=!!s;if(!s)return;const sp=SPOTS.find(o=>o.id===s[0]);const k=1+Math.sin(T*4)*.12;SMK.m.position.set(wx(sp.x),.04,wz(sp.y));SMK.m.scale.set(k,k,k);SMK.mk.position.set(wx(s[1]),s[2]+Math.sin(T*3)*.08,wz(sp.y))}
function updateHQ(dt){spotMarker();if(GAME&&!DLG.open&&$('#modal').hidden){let ix=0,iy=0;if(KEYS.arrowup||KEYS.w)iy+=1;if(KEYS.arrowdown||KEYS.s)iy-=1;if(KEYS.arrowleft||KEYS.a)ix-=1;if(KEYS.arrowright||KEYS.d)ix+=1;
  let sp=0;if(ix||iy){P.tx=null;P.pend=null;const y=CAMS.yaw,fx=-Math.sin(y),fz=-Math.cos(y),rx=Math.cos(y),rz=-Math.sin(y);let vx=fx*iy+rx*ix,vz=fz*iy+rz*ix;const l=Math.hypot(vx,vz);vx/=l;vz/=l;sp=moveToward(P,P.x+vx*40,P.y+vz*40,190,dt,true);if(sp<0)sp=0}
  else if(P.tx!==null){const lim=P.pend?70:0;const d=Math.hypot(P.tx-P.x,P.ty-P.y);if(d<=Math.max(lim,4)){P.tx=null;if(P.pend){const p=P.pend;P.pend=null;interact(p)}}else{sp=moveToward(P,P.tx,P.ty,190,dt,true);if(sp<0){P.tx=null;sp=0}}}
  P.sp=sp/190;if(sp>0){const l=P.trail[P.trail.length-1];if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>14){P.trail.push([P.x,P.y]);if(P.trail.length>40)P.trail.shift()}}}
 else P.sp=0;
 if(P.c){P.c.g.position.set(wx(P.x),0,wz(P.y));P.c.g.rotation.y=lerpAng(P.c.g.rotation.y,P.face,.25);animChar(P.c,dt,P.sp||0)}
 SEP.length=0;SEP.push(P);for(const o of NPCS)if(o.c.g.visible&&!o.seated)SEP.push(o);
 for(const n of NPCS){let mv=0;if(n.tele&&!DLG.open){n.tele=0;n.x=n.tx=n.home[0];n.y=n.ty=n.home[1]}
  if(n.follow){const tr=P.trail,tgt=tr.length>5?tr[tr.length-5]:null;if(Math.hypot(n.x-P.x,n.y-P.y)>420){n.x=P.x+30;n.y=P.y+40}if(tgt&&Math.hypot(n.x-P.x,n.y-P.y)>60)mv=Math.max(0,moveToward(n,tgt[0],tgt[1],200,dt,false))/120}
  else if(!n.seated&&n.def.w>0&&!(DLG.open&&DLG.cur&&DLG.cur.w===n.def.id)){n.wait-=dt;if(n.wait<=0){const h=n.home;for(let k=0;k<6;k++){const a=rnd()*TAU,r=rnd()*n.def.w;const x=h[0]+Math.cos(a)*r,y=h[1]+Math.sin(a)*r;if(walkable(x,y,true)&&clearPath(n.x,n.y,x,y)){n.tx=x;n.ty=y;break}}n.wait=2+rnd()*4}
   const ok=walkable(n.x,n.y,true);const r=moveToward(n,n.tx,n.ty,n.def.L.wheel?60:45,dt,ok?'npc':false);if(r<0){n.tx=n.x;n.ty=n.y;n.wait=.5}mv=r>0?r/90:0}
  else if(n.home&&(n.def.w===0||!n.seated)&&Math.hypot(n.home[0]-n.x,n.home[1]-n.y)>4){const r=moveToward(n,n.home[0],n.home[1],70,dt,false);mv=r>0?r/90:0}
  if(!n.seated&&!n.follow&&GAME&&!(DLG.open&&DLG.cur&&DLG.cur.w===n.def.id)){const ok0=walkable(n.x,n.y,true);for(const o of SEP){if(o===n)continue;const dx=n.x-o.x,dy=n.y-o.y,d=Math.hypot(dx,dy),mn=o===P?26:20;if(d<mn&&d>.01){const k=(mn-d)*.35,nx=n.x+dx/d*k,ny=n.y+dy/d*k;if(!ok0||walkable(nx,ny,true)){n.x=nx;n.y=ny}}}}
  if(DLG.open&&DLG.cur&&DLG.cur.w===n.def.id)n.face=Math.atan2(P.x-n.x,P.y-n.y);
  n.c.g.position.set(wx(n.x),0,wz(n.y));n.c.g.rotation.y=lerpAng(n.c.g.rotation.y,n.face,.12);animChar(n.c,dt,mv);
  const clue=!!(GAME&&hasClue(n));n.ring.m.visible=clue;n.ring.mk.visible=clue;if(clue){const s=1+Math.sin(T*4)*.12;n.ring.m.scale.set(s,s,s);n.ring.mk.position.y=(1.9+Math.sin(T*3)*.08)}}
 if(COMP&&P.c){COMP.a+=dt;const y=CAMS.yaw+.9;COMP.g.position.set(wx(P.x)+Math.sin(y)*.55,1.45+Math.sin(COMP.a*2.4)*.08,wz(P.y)+Math.cos(y)*.55);COMP.g.lookAt(cam.position);COMP.pg.material.opacity=has(1)?1:.55}
 if(GAME){for(const it of interList()){if(it.k==='seed'&&Math.hypot(it.x-P.x,it.y-P.y)<42)takeSeed(it.i);if(it.k==='page'&&!it.hidden&&!DLG.open&&$('#modal').hidden&&Math.hypot(it.x-P.x,it.y-P.y)<55)findPage(it.pg)}}
 const tgt=_f.set(wx(P.x),1.0,wz(P.y));CAMS.tgt.lerp(tgt,1-Math.exp(-dt*6));
 const nt=NOVR!==null?NOVR:S.finished?1:doneCount()/5*.92;NV=lerp(NV,nt,1-Math.exp(-dt*.8));if(Math.abs(NV-NIGHT)>.002)applyNight(NV);
 if(DYN.doorGlow)DYN.doorGlow.material.opacity=S.done.assembleia&&!S.codeOk?.5+Math.sin(T*3)*.25:0;
 NEAR=GAME&&!DLG.open?nearest():null;const a=$('#act');if(NEAR&&$('#modal').hidden){a.hidden=false;a.textContent=`${NEAR.v}: ${NEAR.name}`}else a.hidden=true;
 {const cc=$('#camctl'),v=DLG.open?'hidden':'';if(cc.style.visibility!==v)cc.style.visibility=v}const tg=$('#tag');if(NEAR&&$('#modal').hidden&&!DLG.open){const p=project(NEAR.x,NEAR.y,NEAR.h+.35);tg.hidden=!p.ok||p.y<hudBottom()+34||p.y>innerHeight-90;tg.style.left=Math.max(70,Math.min(innerWidth-70,p.x))+'px';tg.style.top=p.y+'px';tg.innerHTML=`${esc(NEAR.name)} <small>· E</small>`}else tg.hidden=true;
 for(let i=BUB.length-1;i>=0;i--){const b=BUB[i];b.t-=dt;const p=project(b.n.x,b.n.y,(b.n.def.L.h||1)*1.5);b.d.style.left=p.x+'px';b.d.style.top=p.y+'px';if(b.t<=0){b.d.remove();BUB.splice(i,1)}}
 hudT-=dt;if(hudT<0){hudT=.5;hud()}saveT-=dt;if(saveT<0&&GAME){saveT=6;save()}}
let hudT=0,saveT=6,NOVR=null;
function lerpAng(a,b,t){let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t}
function hasClue(n){const id=n.def.id,q=S.q;if(!id)return false;
 if(id==='amara')return!q.praca;if(id==='kiri')return q.praca&&!S.ch.praca;if(id==='leonor')return zoneOpen('biblio')&&!q.biblio;if(id==='tomas')return zoneOpen('jardins')&&(!q.jardins||q.jardins===2&&!S.ch.jardins);
 if(id==='rosa')return q.jardins===1;if(id==='mei')return zoneOpen('patio')&&!S.ch.patio;if(id==='abebe')return zoneOpen('assembleia')&&(!q.assembleia||!S.ch.assembleia&&['ingrid','kofi','lucia'].every(k=>S.conv[k]));
 if(DOUBTS[id])return q.assembleia&&!S.conv[id];return false}

// ---------- modo professor ----------
let TTAB='sol';
function teacher(tab){if(tab)TTAB=tab;const T=[['sol','Soluções'],['tq','Perguntas'],['cri','Criar personagem'],['at','Atalhos']];
 let h=`<h2>Modo professor</h2><div class="tabs">${T.map(t=>`<button class="btn" aria-selected="${TTAB===t[0]}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
 if(TTAB==='sol')h+=`<h3>Praça das Bandeiras</h3><p>Fichas certas: Lani Tane e Sione Tane (artigo 6). Página: aos pés do mastro mais alto, com a bandeira do emblema (artigo 2). Grupo: 15, 7, 8, 10, 11.</p>
 <h3>Biblioteca</h3><p>Trocar «Todos os homens» por «Todos os seres humanos». Ordem: 1946, 1947, setembro de 1948, 10 de dezembro de 1948 (artigo 1). Página: no globo (artigo 19). Grupo: 26, 27, 21.</p>
 <h3>Jardins</h3><p>A Rosa está na biblioteca à noite. Ligações: salário igual, artigo 23; descanso, artigo 24; centro de saúde, artigo 25; escrever ao jornal, artigo 19. Página: na laranjeira (artigo 25). Há 7 girassóis à volta da homenagem. Grupo: 24, 22, 17, 16.</p>
 <h3>Pátio das Crianças</h3><p>Seis línguas: inglês, francês, espanhol, russo (cirílico), chinês (caracteres) e árabe (da direita para a esquerda); artigo 14. Página: na árvore dos desejos (artigo 18). Grupo: 13, 20, 9, 12.</p>
 <h3>Sala da Assembleia</h3><p>Ingrid: artigo 28 e ideal comum. Kofi: artigo 30. Lucía, que está no quiosque da praça: artigo 2. Votar a favor (artigo 28). Página: no vitral (artigo 30). Código da porta: <b>217</b>, da resolução 217 A (III), aprovada em Paris a 10/12/1948 com 48 votos a favor, nenhum contra e 8 abstenções. Os artigos 3, 29, 4 e 5 voltam na cerimónia.</p>
 <h3>Dilemas</h3><p>Não há respostas erradas nem castigos. As consequências aparecem na cerimónia e servem para conversar em turma.</p>`;
 if(TTAB==='tq'){for(const z of ZORDER)h+=`<h3>${esc(ZN(z))}</h3><ol class="tq">${TQ[z].map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`;h+=`<h3>Depois do jogo</h3><p>${esc(ACTIVITY)}</p>`}
 if(TTAB==='cri'){h+=`<p>A turma cria uma personagem nova, com nome, aspeto e um direito. Ela aparece na Praça das Bandeiras e na cerimónia final.</p><label for="cn">Nome</label><input type="text" id="cn" maxlength="20" placeholder="Por exemplo, Marisol">
  <label for="ca" style="display:block;margin-top:10px">Direito que protege</label><select id="ca">${Object.keys(ART).map(n=>`<option value="${n}">Artigo ${n}: ${esc(ART[n][0])}</option>`).join('')}</select>
  <label for="ct" style="display:block;margin-top:10px">Uma frase da personagem</label><input type="text" id="ct" maxlength="90" placeholder="Por exemplo, Na minha escola todos podem jogar.">
  <p style="margin:10px 0 2px"><b>Pele</b></p><div class="swrow" id="cs">${SKINS.map((c,i)=>`<button class="sw" style="background:${c}" data-v="${i}" aria-label="Tom de pele ${i+1}" aria-pressed="${i===2}"></button>`).join('')}</div>
  <p style="margin:4px 0 2px"><b>Roupa</b></p><div class="swrow" id="cc">${SHIRTS.map((c,i)=>`<button class="sw" style="background:${c}" data-v="${c}" aria-label="Cor ${i+1}" aria-pressed="${i===0}"></button>`).join('')}</div>
  <p style="margin:4px 0 2px"><b>Cabelo</b></p><select id="cst">${STYLES.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select>
  <div class="row"><button class="btn pri" id="cgo">Criar personagem</button></div><div class="fb" id="cfb"></div>${S.custom.length?'<h3>Criadas pela turma</h3><p>'+S.custom.map(c=>`<span class="chip">${esc(c.n)} · artigo ${c.a}</span>`).join(' ')+'</p>':''}`}
 if(TTAB==='at')h+=`<p>Atalhos para demonstrações na aula.</p><div class="row"><button class="btn" id="ua">Abrir todas as zonas</button><button class="btn" id="uc">Saltar para a cerimónia</button><button class="btn" id="ur">Recomeçar o jogo</button></div><div class="fb" id="afb"></div>`;
 const c=modal(h);c.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{closeModal();teacher(b.dataset.t)});
 if(TTAB==='cri'){let sk=2,sh=SHIRTS[0];c.querySelectorAll('#cs .sw').forEach(b=>b.onclick=()=>{sk=+b.dataset.v;c.querySelectorAll('#cs .sw').forEach(x=>x.setAttribute('aria-pressed',x===b))});c.querySelectorAll('#cc .sw').forEach(b=>b.onclick=()=>{sh=b.dataset.v;c.querySelectorAll('#cc .sw').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  c.querySelector('#cgo').onclick=()=>{const n=c.querySelector('#cn').value.trim();if(!n){c.querySelector('#cfb').className='fb no';c.querySelector('#cfb').textContent='Escreve um nome.';return}const st=c.querySelector('#cst').value;const cu={n,a:+c.querySelector('#ca').value,t:c.querySelector('#ct').value.trim(),L:{k:sk,s:st,hc:Math.floor(rnd()*6),sh,p:'#2b3550',h:1.02,hj:sh}};S.custom.push(cu);save();spawnCustom(cu);sfx('ok');closeModal();teacher('cri')}}
 if(TTAB==='at'){c.querySelector('#ua').onclick=()=>{S.unlockAll=true;save();refreshGates();c.querySelector('#afb').className='fb ok';c.querySelector('#afb').textContent='Todas as zonas estão abertas.'};
  c.querySelector('#uc').onclick=()=>{S.conv={ingrid:true,kofi:true,lucia:true};S.codeOk=true;for(const z of ZORDER){S.q[z]=Math.max(S.q[z],2);S.ch[z]=true;S.clue[z]=true;S.done[z]=true;gain(ZONES[z].ch,true);gain(ZONES[z].page,true);if(z!=='assembleia')ZONES[z].group[1].forEach(n=>gain(n,true))}save();closeModal();if(!GAME)begin(false);enterParis()};
  let sure=false;c.querySelector('#ur').onclick=e=>{if(!sure){sure=true;e.target.textContent='Carrega outra vez para confirmar';return}try{localStorage.removeItem(KEY)}catch(x){}location.reload()}}}

// ---------- ecrã inicial ----------
const PRESL={k:0,s:'short',hc:4,sh:'#2a2d3a',p:'#22252f',a:['tie'],h:1.12};
function customUI(){const L=S.look;const box=$('#custom');
 box.innerHTML=`<p style="margin:10px 0 2px"><b>Pele</b></p><div class="swrow">${SKINS.map((c,i)=>`<button class="sw" data-g="k" data-v="${i}" style="background:${c}" aria-label="Tom de pele ${i+1}" aria-pressed="${L.k===i}"></button>`).join('')}</div>
 <p style="margin:4px 0 2px"><b>Cabelo</b></p><div class="swrow">${STYLES.map(s=>`<button class="stbtn" data-g="s" data-v="${s[0]}" aria-pressed="${L.s===s[0]}">${s[1]}</button>`).join('')}</div>
 <div class="swrow">${HAIRC.map((c,i)=>`<button class="sw" data-g="hc" data-v="${i}" style="background:${c}" aria-label="Cor do cabelo ${i+1}" aria-pressed="${L.hc===i}"></button>`).join('')}</div>
 <p style="margin:4px 0 2px"><b>Camisola</b></p><div class="swrow">${SHIRTS.map((c,i)=>`<button class="sw" data-g="sh" data-v="${c}" style="background:${c}" aria-label="Cor da camisola ${i+1}" aria-pressed="${L.sh===c}"></button>`).join('')}</div>`;
 box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;let v=b.dataset.v;if(g==='k'||g==='hc')v=+v;S.look[g]=v;if(g==='s'&&v==='hijab')S.look.hj=S.look.sh;if(g==='sh'&&S.look.s==='hijab')S.look.hj=v;sfx('click');customUI();prev()})}
function prev(){portrait(Object.assign({h:1},S.look),$('#prev'),{full:1,bg1:'#cfe3ff',bg2:'#fff1d6'})}
function begin(isNew){$('#start').hidden=true;$('#hud').hidden=false;$('#camctl').hidden=false;GAME=true;auStart();
 if(isNew){const nm=$('#pname').value.trim();S.name=nm||'Guardião';const ks=Object.keys(PERSP);S.persp=ks[Math.floor(Math.random()*ks.length)];S.pos=[1280,1740];save()}
 P.x=S.pos[0];P.y=S.pos[1];if(!walkable(P.x,P.y)){P.x=1280;P.y=1740}buildPlayer();setFollower();relocate();refreshGates();updatePages();
 SEEDS.forEach((s,i)=>{if(DYN.seeds[i])DYN.seeds[i].visible=!S.seedTaken.includes(i)});CAMS.auto=false;CAMS.yaw=0;CAMS.pitch=.72;CAMS.dist=13;CAMS.tgt.set(wx(P.x),1,wz(P.y));hud();
 if(isNew){const pn=NB[S.persp].def.n;say([{w:'art1',t:`Olá, ${S.name}! Eu sou o Artigo 1... ou o que resta de mim. Hoje é 9 de dezembro e o sol já vai baixo.`},{w:'art1',t:'Os 30 artigos da Declaração Universal dos Direitos Humanos apagaram-se. Um artigo só volta quando alguém o usa para ajudar outra pessoa.'},{w:S.persp,t:PERSP[S.persp].intro},{w:'art1',t:`Vais acompanhar ${S.persp==='leo'||S.persp==='rafael'?'o':'a'} ${pn} nesta missão. Começa por falar com a Amara, no posto de acolhimento. Se precisares de ajuda, toca em mim ou em «Pistas».`}])}
 else if(S.codeOk&&!S.finished)enterParis()}
$('#bGo').onclick=()=>{const keep={look:S.look};S=Object.assign(S0(),keep);begin(true)};
$('#bCont').onclick=()=>begin(false);

// ---------- Paris, 10 de dezembro de 1948 ----------
let PAR=null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function fade(t,p,mid){const f=$('#fade');$('#fadeT').textContent=t;$('#fadeP').textContent=p;f.classList.add('on');setTimeout(()=>{mid&&mid();setTimeout(()=>f.classList.remove('on'),2200)},1300)}
function buildParisFull(){const D=buildParis();const who={};const keys=['mehta','eleanor','cassin','chang','malik','humphrey'];
 keys.forEach((k,i)=>{const x=-5+i*2;const cv=document.createElement('canvas');cv.width=cv.height=256;portrait(DRAFTERS[k].L,cv,{sepia:1,bg1:'#e8dcc0',bg2:'#c8b48a'});const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;
  const fr=frame(x,1.55,-4.6,1.0,1.0,0,t,D.PS);const leg=new THREE.Mesh(gBox(.06,1.1,.06),M('#3a2a1a'));leg.position.set(x,.55,-4.75);D.PS.add(leg);
  const c=makeChar(Object.assign({},DRAFTERS[k].L,{h:1.15}));c.g.position.set(x,0,-3.9);c.g.scale.setScalar(.001);D.PS.add(c.g);who['dl:'+k]=c;who['dr:'+k]=c;D.easels.push({k,fr,leg,c,alive:0})});
 const pr=makeChar(PRESL);pr.g.position.set(0,.8,-10.0);D.PS.add(pr.g);who.pres=pr;
 const me=makeChar(Object.assign({h:.95},S.look));me.g.position.set(-.7,0,-.6);me.g.rotation.y=Math.PI;D.PS.add(me.g);who.me=me;
 if(S.persp){const pc=makeChar(NB[S.persp].def.L);pc.g.position.set(.7,0,-.6);pc.g.rotation.y=Math.PI;D.PS.add(pc.g);who[S.persp]=pc}
 D.who=who;D.walkers=[];return D}
function enterParis(){S.codeOk=true;save();GAME=true;fade('Paris, 10 de dezembro de 1948','Palais de Chaillot · a noite em que se votou a Declaração',()=>{if(!PAR)PAR=buildParisFull();MODE='paris';cvs.style.filter='sepia(.85) contrast(1.05) brightness(.95)';
 $('#act').hidden=true;$('#tag').hidden=true;CAMS.tgt.set(0,1.6,-3);CAMS.yaw=0;CAMS.pitch=.32;CAMS.dist=17;CAMS.auto=false;hud();setTimeout(parisSeq,2600)})}
function awaken(e){e.alive=1;burst(V(e.c.g.position.x,1.4,e.c.g.position.z),0xffe080,PAR.PS);sfx('hint')}
async function parisSeq(){const D=PAR;
 await sayA([{w:'art1',t:'A porta levou-nos ao passado! Estamos em Paris, no Palais de Chaillot, na noite de 10 de dezembro de 1948.'},{w:'narr',t:'Reconstituição: a Assembleia Geral das Nações Unidas reuniu-se em Paris, na sua terceira sessão, para votar a Declaração Universal dos Direitos Humanos.'},{w:'art1',t:'Olha para os retratos dos redatores... estão a ganhar vida!'}]);
 for(const e of D.easels){awaken(e);await wait(700);album(e.k);await sayA([{w:'dl:'+e.k,t:e.k==='mehta'?DRAFTERS.mehta.say[1]:DRAFTERS[e.k].say[0]}])}
 await sayA([{w:'pres',t:'Senhoras e senhores delegados, vamos votar a resolução 217 A (III): a Declaração Universal dos Direitos Humanos.'}]);
 sfx('gavel');await wait(700);$('#vote').style.top=(hudB()+10)+'px';$('#vote').hidden=false;const pres=D.dele.map((d,i)=>i).filter(i=>!D.dele[i].ab).sort(()=>Math.random()-.5);let f=0,a=0;
 for(let k=0;k<pres.length;k++){const d=D.dele[pres[k]];d.vote=k<48?1:2;d.go=1;D.plac.setColorAt(pres[k],C(d.vote===1?'#3aa86a':'#f4f0e6'));if(d.vote===1)f++;else a++;$('#vF').textContent=f;$('#vA').textContent=a;D.drawBoard(f,0,a);sfx('vote');await wait(k<48?85:260)}
 await wait(600);sfx('gavel');await sayA([{w:'pres',t:'Resultado: 48 votos a favor, nenhum contra e 8 abstenções. A Declaração Universal dos Direitos Humanos está aprovada!'}]);
 sfx('applause');cvs.style.filter='none';D.glow=1;for(const n of ZONES.assembleia.group[1])gain(n,true);album('bernardino');album('santacruz');hud();toast('<span class="n">30</span><span>A Declaração está restaurada!<br><small>Recuperaste os artigos 3, 29, 4 e 5</small></span>');
 await sayA([{w:'narr',t:'Dos 58 países que então faziam parte das Nações Unidas, 48 votaram a favor, nenhum votou contra, 8 abstiveram-se e 2 não participaram na votação.'},{w:'dl:eleanor',t:'Ontem disse aqui que esta Declaração pode bem tornar-se a Magna Carta internacional de todos os homens, em toda a parte.'},{w:'dl:mehta',t:'De todos os seres humanos, Eleanor!'},{w:'dl:eleanor',t:'(Ri-se.) Tens toda a razão, Hansa. De todos os seres humanos.'},{w:'narr',t:'A primeira frase de Eleanor Roosevelt é real: disse-a num discurso a 9 de dezembro de 1948. A resposta da Hansa é inventada para esta reconstituição.'}]);
 $('#vote').hidden=true;await helpedArrive();
 await sayA([{w:'art1',t:'E olha quem veio do futuro! As pessoas que ajudaste estão aqui, cada uma com o artigo que recuperaste.'}]);
 D.conf.cm.visible=true;sfx('applause');await wait(1200);consequences()}
async function helpedArrive(){const D=PAR;const L=[['kiri',6],['lani',6],['sione',6],['amara',6],['leonor',1],['rosa',23],['tomas',23],['rafael',2],['mei',14],['nour',14],['abebe',28],['ingrid',28],['kofi',30],['lucia',2]].filter(x=>x[0]!==S.persp);
 const extra=S.custom.map(c=>[null,c.a,c]);const all=L.concat(extra);all.forEach((h,i)=>{const n=all.length;const x=-5+i*(10/Math.max(1,n-1));const def=h[2]?{L:h[2].L}:NB[h[0]].def;const c=makeChar(def.L);const sx=x<0?-11:11;c.g.position.set(sx,0,-1);D.PS.add(c.g);
  const lb=labelSprite('Art. '+h[1],'#ffffff','#1f6fd1',.55);lb.position.y=(def.L.h||1)*1.5+.25;lb.scale.set(1.0,.25,1);c.g.add(lb);D.walkers.push({c,x0:sx,z0:-1,x1:x,z1:.9+Math.abs(x)*.04,t:-i*.2})});await wait(4200)}
function consequences(){let h='<h2>O que aconteceu depois</h2><p class="sub">As tuas escolhas nos dilemas tiveram consequências. Nenhuma é um castigo: são pontos de partida.</p>';
 DIL.forEach((d,i)=>{const k=S.dil[i];h+=`<h3>${esc(d.t)}</h3><p>${k===null?'Não chegaste a viver esta situação nesta partida.':esc(d.c[k])}</p>`});
 if(S.persp)h+=`<h3>A tua perspetiva</h3><p>${esc(PERSP[S.persp].end)}</p>`;
 h+='<div class="row"><button class="btn pri" id="go">Escrever a minha promessa</button></div>';const c=modal(h,null,{noClose:1});c.querySelector('#go').onclick=()=>{closeModal();promise()}}
function promise(){const sug=['Prometo incluir quem fica de fora.','Prometo não espalhar boatos.','Prometo ouvir quem pensa diferente de mim.','Prometo defender quem é gozado.'];
 const c=modal(`<h2>A promessa do Guardião</h2><p>Escreve uma promessa curta, para cumprires na escola, em casa ou na rua. Vai aparecer no teu certificado.</p><textarea id="pr" rows="3" maxlength="140" placeholder="Prometo..."></textarea><p>${sug.map(s=>`<button class="stbtn" data-s="${esc(s)}" style="margin:3px">${esc(s)}</button>`).join('')}</p><div class="row"><button class="btn pri" id="go">Ver o meu certificado</button></div>`,null,{noClose:1});
 const ta=c.querySelector('#pr');ta.value=S.promise||'';c.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ta.value=b.dataset.s;sfx('click')});c.querySelector('#go').onclick=()=>{S.promise=ta.value.trim()||sug[0];S.finished=true;save();closeModal();certificate()}}
function wrap(x,t,X,Y,w,lh){const ws=t.split(' ');let l='';for(const s of ws){const tt=l?l+' '+s:s;if(x.measureText(tt).width>w&&l){x.fillText(l,X,Y);Y+=lh;l=s}else l=tt}x.fillText(l,X,Y);return Y}
function certificate(){const cv=document.createElement('canvas');cv.width=1400;cv.height=990;const x=cv.getContext('2d');x.fillStyle='#fffaf0';x.fillRect(0,0,1400,990);x.strokeStyle='#1f6fd1';x.lineWidth=18;x.strokeRect(24,24,1352,942);x.strokeStyle='#c8a040';x.lineWidth=5;x.strokeRect(50,50,1300,890);
 x.fillStyle='#1f6fd1';x.beginPath();x.arc(700,150,72,0,TAU);x.fill();drawEmblem(x,700,150,58);x.textAlign='center';x.fillStyle='#0e2f66';x.font='800 58px Georgia';x.fillText('Certificado de Guardião dos Direitos',700,290);
 x.font='700 28px Nunito, sans-serif';x.fillStyle='#56688a';x.fillText('Atribuído a',700,350);x.font='800 76px Georgia';x.fillStyle='#13284d';x.fillText(S.name||'Guardião',700,435);
 x.font='700 27px Nunito, sans-serif';x.fillStyle='#13284d';wrap(x,'por ter recuperado os 30 artigos da Declaração Universal dos Direitos Humanos, na véspera do Dia Internacional dos Direitos Humanos, e por ter assistido à votação de 10 de dezembro de 1948.',700,495,1000,38);
 x.font='italic 700 32px Georgia';x.fillStyle='#7a2a1a';const y=S.promise?wrap(x,'«'+S.promise+'»',700,640,980,42):wrap(x,'Prometo usar os direitos para cuidar dos outros.',700,640,980,42);
 const av=document.createElement('canvas');av.width=av.height=220;portrait(Object.assign({h:1},S.look),av,{bg1:'#cfe3ff',bg2:'#fff1d6'});x.save();x.beginPath();x.arc(180,790,95,0,TAU);x.clip();x.drawImage(av,85,695,190,190);x.restore();x.strokeStyle='#c8a040';x.lineWidth=6;x.beginPath();x.arc(180,790,95,0,TAU);x.stroke();
 x.font='700 24px Nunito, sans-serif';x.fillStyle='#56688a';x.fillText('Casa Comum das Nações · 10 de dezembro de 2026',700,Math.max(y+70,800));if(S.persp)x.fillText('Com a companhia de '+NB[S.persp].def.n,700,Math.max(y+108,838));
 x.font='italic 26px Georgia';x.fillStyle='#13284d';x.fillText('Amara · Leonor · Tomás · Mei · Abebe',1110,890);x.strokeStyle='#13284d';x.lineWidth=2;x.beginPath();x.moveTo(900,860);x.lineTo(1320,860);x.stroke();
 const url=cv.toDataURL('image/png');const c=modal(`<h2>O teu certificado</h2><div class="cert"><img src="${url}" alt="Certificado de Guardião dos Direitos com o teu nome e a tua promessa" style="width:100%;border-radius:12px;border:2px solid #2a2140"></div><p class="sub">Para o guardar, carrega com o botão direito do rato na imagem (ou mantém o dedo em cima) e escolhe «Guardar imagem».</p><div class="row"><button class="btn" id="cp">Copiar a promessa</button><button class="btn" id="hq">Voltar à sede, à noite</button><button class="btn pri" id="again">Jogar outra vez</button></div><div class="fb" id="fb"></div>`,null,{noClose:1});
 c.querySelector('#cp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(`${S.name}: «${S.promise}»`).then(()=>{c.querySelector('#fb').className='fb ok';c.querySelector('#fb').textContent='Promessa copiada.'},()=>{c.querySelector('#fb').textContent='Não foi possível copiar aqui.'})};
 c.querySelector('#hq').onclick=()=>{closeModal();fade('Casa Comum das Nações','9 de dezembro, quase meia-noite. A Declaração está inteira.',()=>{MODE='hq';cvs.style.filter='none';PAR&&PAR.conf&&(PAR.conf.cm.visible=false);CAMS.pitch=.72;CAMS.dist=13;hud()})};
 c.querySelector('#again').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.reload()}}
function updateParis(dt){const D=PAR;if(!D)return;D.t+=dt;
 for(const e of D.easels){if(e.alive){const s=e.c.g.scale.x;e.c.g.scale.setScalar(lerp(s,1.15,.08));e.fr.scale.setScalar(Math.max(.001,1-e.alive));e.alive=Math.min(1,e.alive+dt);e.leg.visible=e.alive<1}animChar(e.c,dt,0)}
 for(const k in D.who)if(!k.startsWith('d'))animChar(D.who[k],dt,0);
 let ch=false;for(const d of D.dele){if(d.go&&d.up<1){d.up=Math.min(1,d.up+dt*3);ch=true}}if(ch||D.t<.1)D.layout();
 if(D.glow)D.scrollGlow.material.opacity=lerp(D.scrollGlow.material.opacity,.6+Math.sin(D.t*2)*.15,.05);
 for(const w of D.walkers){w.t+=dt*.35;const p=clamp(w.t,0,1);const x=lerp(w.x0,w.x1,p),z=lerp(w.z0,w.z1,p);w.c.g.position.set(x,0,z);w.c.g.rotation.y=p<1?Math.atan2(w.x1-w.x0,w.z1-w.z0):0;animChar(w.c,dt,p>0&&p<1?1:0);if(p>=1&&!w.r){w.r=1;w.c.react={k:'wave',t:0,d:1.2}}}
 if(D.conf.cm.visible){const o=D.o3;D.conf.cf.forEach((c,i)=>{c.y-=dt*c.v*1.6;if(c.y<0)c.y=12+Math.random()*4;c.r+=dt*3;o.position.set(c.x+Math.sin(D.t+i)*.3,c.y,c.z);o.rotation.set(c.r,c.r*.7,0);o.scale.setScalar(1);o.updateMatrix();D.conf.cm.setMatrixAt(i,o.matrix)});D.conf.cm.instanceMatrix.needsUpdate=true}
 const B=BURST;if(B.t<1.5){B.t+=dt;for(let i=0;i<B.n;i++){B.v[i*3+1]-=dt*3.5;B.p[i*3]+=B.v[i*3]*dt;B.p[i*3+1]+=B.v[i*3+1]*dt;B.p[i*3+2]+=B.v[i*3+2]*dt}B.s.geometry.attributes.position.needsUpdate=true;B.s.material.opacity=Math.max(0,1-B.t/1.5)}
 if(!drag)CAMS.yaw=lerp(CAMS.yaw,Math.sin(D.t*.08)*.35,.01)}

// ---------- arranque ----------
const WORLD=buildWorld();
SEEDS.forEach((s,i)=>makeSeed(i,s[0],s[1]));for(const pg in PAGES){const d=PAGES[pg];makePage(+pg,d.x,d.y,pg==30?2.0:1.2)}
spawnAll();buildPortraits();applyNight(0);
CAMS.tgt.set(wx(1280),1,wz(1360));CAMS.yaw=.5;CAMS.pitch=.55;CAMS.dist=24;
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let T=0,last=performance.now();
let FPS=0;function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);FPS=FPS*.9+.1/Math.max(.001,(now-last)/1000);last=now;T+=dt;
 if(MODE==='hq'){updateHQ(dt);worldTick(T,dt)}else updateParis(dt);dlgTick(dt);updateCam(dt);R.render(MODE==='paris'&&PAR?PAR.PS:scene,cam)}
requestAnimationFrame(loop);
{const sv=loadSave();if(sv){S=sv;$('#bCont').hidden=false;$('#pname').value=S.name||''}customUI();prev()}
window.__gdd={cons:()=>consequences(),cert:()=>certificate(),promise:()=>promise(),calls:()=>R.info.render.calls,night:v=>{NOVR=v;NV=v;applyNight(v)},helped:()=>{cvs.style.filter='none';PAR.glow=1;helpedArrive().then(()=>{PAR.conf.cm.visible=true})},fps:()=>FPS,get S(){return S},P,NPCS,NB,begin,talkNPC,notebook,teacher,closeModal,hints,enterParis,interact,interList,zoneDone,gain,
 teleport:(x,y)=>{P.x=x;P.y=y;CAMS.tgt.set(wx(x),1,wz(y))},setCam:(y,p,d)=>{CAMS.yaw=y;CAMS.pitch=p;CAMS.dist=d},next:()=>nextLine(),dlg:DLG,get MODE(){return MODE}};
