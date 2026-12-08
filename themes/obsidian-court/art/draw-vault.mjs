// Editable measured drawing of the Court nave in one-point perspective.
// Run with Node. The resulting SVG uses paths and gradients exclusively.
import { writeFileSync } from 'node:fs';
const out = new URL('./nave-vault.svg', import.meta.url);
const cx = 960, horizon = 625;
const bays = [1.32, 1.015, .774, .592, .459, .364, .301];
const defs = [], drawing = [];
const n = v => Number(v.toFixed(2));
const p = (x,y) => [x,y];
const pair = a => a.map(n).join(' ');
const lerp = (a,b,t) => a.map((x,i)=>x+(b[i]-x)*t);
const P = (x,y,s) => p(cx+x*s,horizon+y*s);
const el = (name, attrs, inside='') => '<'+name+' '+Object.entries(attrs).map(([key,value])=>key+'="'+value+'"').join(' ')+'>'+inside+'</'+name+'>';
const path = (d,fill,rest={}) => el('path',{d,fill,...rest});
const pen = (d,color,width,opacity=1) => path(d,'none',{stroke:color,'stroke-width':n(width),opacity,'stroke-linecap':'round','stroke-linejoin':'round'});
const poly = (points,fill) => path('M'+points.map(pair).join(' L')+'Z',fill);
const curve = a=>'C'+a.slice(1).map(pair).join(' ');
const line = a=>'M'+pair(a[0])+' '+curve(a);
const reverse=a=>[...a].reverse();
const url=id=>'url(#'+id+')';
const grad=(id,stops,attrs={})=>{
  defs.push(el('linearGradient',{id,x1:'0%',x2:'100%',y1:'0%',y2:'70%',...attrs},
    stops.map(([o,c])=>el('stop',{offset:o,'stop-color':c})).join('')));
  return url(id);
};
const radial=(id,stops,attrs={})=>{
  defs.push(el('radialGradient',{id,...attrs},stops.map(([o,c,a=1])=>el('stop',{offset:o,'stop-color':c,'stop-opacity':a})).join('')));
  return url(id);
};
// Warm highlights arrive from the clerestory on the right. The left return surfaces
// only receive bounced indigo light. None of these finishes requires a blur filter.
const darkAir=radial('air',[['0%','#393440'],['56%','#262331'],['100%','#0f1219']],{cx:'56%',cy:'48%',r:'76%'});
for(const [name,stops] of Object.entries({
  back:[['0%','#151923'],['22%','#242633'],['58%','#39323f'],['85%','#2c2936'],['100%','#1b1c27']],
  lowwall:[['0%','#20232c'],['52%','#34303a'],['100%','#161921']],
  west:[['0%','#0d1119'],['35%','#191d28'],['71%','#24232f'],['100%','#39303c']],
  east:[['0%','#202330'],['35%','#36303d'],['68%','#262633'],['100%','#141922']],
  webW:[['0%','#191d28'],['32%','#2b2b3a'],['68%','#342f40'],['100%','#252633']],
  webE:[['0%','#302b3a'],['34%','#43404d'],['72%','#303240'],['100%','#202431']],
  foldW:[['0%','#141923'],['34%','#202431'],['76%','#2e2939'],['100%','#38323e']],
  foldE:[['0%','#282a38'],['45%','#393543'],['83%','#373441'],['100%','#232631']],
  coping:[['0%','#373540'],['34%','#58515c'],['62%','#3b3742'],['100%','#252631']],
  moulding:[['0%','#151821'],['20%','#454452'],['37%','#6d626a'],['60%','#3b3846'],['82%','#23232e'],['100%','#151a23']],
  inlay:[['0%','#292531'],['27%','#645446'],['42%','#9a8260'],['63%','#605144'],['100%','#3b3234']],
  throne:[['0%','#231f2a'],['26%','#49404a'],['49%','#302937'],['79%','#29232f'],['100%','#594b47']],
  velvet:[['0%','#302536'],['47%','#533746'],['71%','#392a3a'],['100%','#211d2a']],
  tread:[['0%','#262733'],['42%','#55505a'],['65%','#5c535d'],['100%','#35333d']],
  riser:[['0%','#171b24'],['30%','#292936'],['64%','#36313c'],['100%','#20232c']]
})) grad(name,stops);
const stray=radial('glass-wash',[['0%','#79687c',.17],['43%','#776879',.06],['100%','#61566c',0]]);
let seed=281218;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
// Tiny discontinuous, directional grain and single fissures, drawn as vectors.
let grain='';
for(let i=0;i<190;i++){
 const x=rand()*209,y=rand()*163,w=.3+rand()*4;
 grain+=pen('M'+pair(p(x,y))+'q'+pair(p(w*.5,-w*.22))+' '+pair(p(w,-w*.25)),i%3?'#a3989f':'#03060c',.46,.16+rand()*.12);
}
grain+=pen('M-4 115q12-10 22-11l10-6 12-2 4-4m-13 5 4-5m112-57 7-8 10-4m-11 6 1-4','#96909c',.62,.18);
defs.push(el('pattern',{id:'mineral',width:209,height:163,patternUnits:'userSpaceOnUse'},grain));
const cubic=(a,t)=>lerp(lerp(lerp(a[0],a[1],t),lerp(a[1],a[2],t),t),lerp(lerp(a[1],a[2],t),lerp(a[2],a[3],t),t),t);
const sub=(a,t0,t1)=>{
  const A=cubic(a,t0),D=cubic(a,t1);
  const tangent=t=>[0,1].map(i=>3*((1-t)**2*(a[1][i]-a[0][i])+2*(1-t)*t*(a[2][i]-a[1][i])+t*t*(a[3][i]-a[2][i])));
  return [A,A.map((x,i)=>x+tangent(t0)[i]*(t1-t0)/3),D.map((x,i)=>x-tangent(t1)[i]*(t1-t0)/3),D];
};
const arch=(side,s)=>[[1080,-216],[1059,-845],[391,-1106],[0,-1340]].map(([x,y])=>P(side*x,y,s));
const groin=(side,startScale,bossScale)=>{
 const a=arch(side,startScale),b=arch(side,bossScale);
 return [a[0],lerp(a[1],b[1],.25),lerp(a[2],b[2],.73),b[3]];
};
function ribs(a,scale,type,lit) {
 const d=line(a), light=lit?'#756d76':'#5c5968';
 // Paired hollow and roll mouldings in cross-section. Narrow stone joints
 // curve with the rib; highlights follow the south light, not a neon outline.
 const factor=type==='cross'?1:.55;
 let result=pen(d,'#101620',29*scale*factor,.89)+pen(d,'#2b2b38',24*scale*factor)+pen(d,'#514b57',18*scale*factor)+pen(d,'#262a36',14*scale*factor)+pen(d,light,10*scale*factor,.93)+pen(d,'#373541',6.6*scale*factor)+pen(d,'#554e58',2.7*scale*factor,.72);
 let cuts='';
 for(let i=1;i<25;i++){
   const t=i/25,e=cubic(a,t),f=cubic(a,t+.001),len=Math.hypot(f[0]-e[0],f[1]-e[1]),w=9.2*scale*factor;
   const x=-(f[1]-e[1])*w/len,y=(f[0]-e[0])*w/len;
   cuts+='M'+pair(p(e[0]+x,e[1]+y))+'l'+pair(p(-2*x,-2*y));
 }
 return result+pen(cuts,'#1c202a',.9*scale,.8);
}
function stoneCourses(a,b,sc,weight){
 let result='';
 for(let j=0;j<14;j++){
   const t=(j+1)/16,A=cubic(a,t),B=cubic(b,t);
   const M=lerp(A,B,.5);M[1]-=9*sc*Math.sin(Math.PI*t);
   result+=pen('M'+pair(A)+'Q'+pair(M)+' '+pair(B),'#171923',Math.max(.55,1.5*sc),weight);
   if(j%3!==1){
     const u=j%2?.34:.68,k=sub(a,t,t+1/16).map((q,i)=>lerp(q,sub(b,t,t+1/16)[i],u));
     result+=pen(line(k),'#191c26',.93*sc,weight*.7);
   }
 }
 return result;
}
function urn(x,y,s) {
 return el('g',{transform:'translate('+pair(p(x,y))+') scale('+n(s)+')'},path('M-7 0q1-3 4-5v-4q-5-2-5-7l4-7 2-7 4 7 4 4q3 8-5 12v5l4 3Z',url('inlay'))+pen('M-3-15q-1-4 2-9','#aa936b',1));
}
function windowArch(x,peak,width,base,ink) {
 const h=base-peak,sh=peak+h*.57,l=x-width/2,r=x+width/2;
 return path('M'+pair(p(l,base))+'V'+n(sh)+'Q'+pair(p(l,sh-h*.28))+' '+pair(p(x,peak))+'Q'+pair(p(r,sh-h*.28))+' '+pair(p(r,sh))+'V'+n(base)+'Z',ink);
}
function rearLancet(x){
 let v=windowArch(x,366,103,610,'#212330')+windowArch(x,371,98,609,url('moulding'))+windowArch(x,377,90,607,'#191d28')+windowArch(x,382,83,606,url('coping'))+windowArch(x,388,76,605,'#222430')+windowArch(x,393,68,603,url('moulding'))+windowArch(x,398,61,602,'#111722')+windowArch(x,404,54,598,url('velvet'));
 for(const j of [-15,0,15]){
   v+=windowArch(x+j,456-Math.max(0,12-Math.abs(j))*.6,13,595,url('velvet'));
   for(let k=0;k<7;k++){
     const y=466+k*17;
     v+=poly([p(x+j,y-7),p(x+j+5,y),p(x+j,y+7),p(x+j-5,y)],['#4e424e','#534557','#423d50','#5d4d57'][(k+15+j)%4]);
     v+=pen('M'+pair(p(x+j-6,y+8))+'l6 6 6-6','#242735',1.12,.9);
   }
   v+=pen('M'+n(x+j-6.7)+' 469v126','#706072',1.05,.8);
 }
 v+=pen('M'+n(x-25)+' 451q14-18 25-40 8 22 24 40m-45 6q11-13 21-22 11 9 20 22','#797080',1.7,.78);
 for(const s of [-1,1]){
   const z=x+s*50;
   v+=path('M'+pair(p(z-5,609))+'V490l1-2v-19l4-6 4 6v19l1 2v119Z',url('moulding'));
   v+=pen('M'+pair(p(z-7,477))+'h14m-15 122h16m-17 6h18','#776878',1.35,.8);
 }
 v+=path('M'+pair(p(x-56,608))+'h112l-2 5H'+n(x-54)+'Z',url('coping'));
 return v;
}
function tabernacle(x,base,s) {
 // A blind wall shrine: slender attached shafts, cusped belfry and carved
 // fleurons. Relief is built from the shaded facets of the stone mouldings.
 let r=path('M-18 0l3-7v-76l-3-10 9-11 3-12 3 4 3-20 3 20 3-4 3 12 9 11-3 10v76l3 7Z',url('moulding'));
 r+=path('M-10-10v-68q0-7 10-18 10 11 10 18v68Z','#24242f');
 r+=path('M-6-13v-62q0-7 6-15 6 8 6 15v62Z',url('lowwall'));
 r+=pen('M-10-78q6-15 10-24 4 10 10 24m-19-14 9-15 9 15m-11-18 2-9 2 9','#716574',1.15,.82);
 r+=pen('M-13-8v-72m26 0v72m-30 5h34m-30-5h26','#736975',1,.76);
 return el('g',{transform:'translate('+pair(p(x,base))+') scale('+n(s)+')'},r);
}
function background(){
 let r=path('M0 0H1920V1080H0Z',darkAir)+path('M460 148H1460V743H460Z',url('back'));
 const backway='M520 678V471Q606 356 680 294Q764 164 960 162Q1158 164 1240 294Q1315 356 1400 471V678Z';
 r+=path(backway,url('back'))+path(backway,url('mineral'));
 // The central opening, x810..1110, stays clear for the autonomous window artwork.
 let joints='';
 for(let row=0;row<14;row++){
   const y=302+row*26;
   for(const side of [-1,1]) {
    const start=side<0?622:1122,end=side<0?798:1298;
    joints+='M'+start+' '+y+'H'+end;
    for(let x=start+13+(row%2)*31;x<end;x+=65) joints+='M'+x+' '+y+'v26';
   }
 }
 r+=pen(joints,'#111722',1,.39);
 for(const x of [743,1177]) r+=rearLancet(x);
 for(const x of [663,1257]) r+=tabernacle(x,616,.82);
 for(const x of [799,1121]) r+=tabernacle(x,624,.53);
 r+=path('M459 639Q692 637 808 633H1111Q1256 635 1460 639V757H459Z',url('lowwall'));
 for(let dy of [0,3,10]) r+=pen('M586 '+(643+dy)+'Q788 '+(634+dy)+' 865 '+(635+dy)+'H1055Q1198 '+(634+dy)+' 1334 '+(643+dy),dy===3?'#48424b':'#24242e',dy===3?2:1.5);
 for(const side of [-1,1])for(let i=0;i<4;i++){
   const x=side<0?705+i*33:1116+i*33;
   r+=windowArch(x,652,24,698,'#111722')+windowArch(x,655,20,696,url('lowwall'));
 }
 return r;
}
function sideWall(side,near,far) {
 const w=side<0?'west':'east',a=P(side*1080,-216,near),b=P(side*1080,-216,far),c=P(side*1080,449,far),d=P(side*1080,449,near);
 let r=poly([a,b,c,d],url(w))+poly([a,b,c,d],url('mineral'));
 const along=(t,level)=>P(side*1080,level,near+(far-near)*t);
 let joints='';
 for(let row=0;row<17;row++){
   const y=-210+row*40;
   joints+='M'+pair(along(0,y))+'L'+pair(along(1,y));
   for(let t=(row%2?.13:.29);t<1;t+=.39) joints+='M'+pair(along(t,y))+'L'+pair(along(t,y+40));
 }
 r+=pen(joints,'#141822',1.1*near,.39);
 // A carved blind arcade turns into the long wall. It sits below the vault
 // and above the dado, leaving the foreground columns to a separate artist.
 for(let i=0;i<3;i++){
   const u=.065+i*.315,v=u+.252,m=(u+v)/2,pt=(t,h)=>pair(along(t,h));
   const rib='M'+pt(u,148)+'L'+pt(u,-37)+'Q'+pt(u,-137)+' '+pt(m,-217)+'Q'+pt(v,-137)+' '+pt(v,-37)+'L'+pt(v,148);
   r+=path(rib+'Z',url(w))+pen(rib,'#191c28',12.1*near)+pen(rib,'#4a4653',7.2*near)+pen(rib,'#252936',4.8*near)+pen(rib,'#625b67',1.45*near,.78);
   for(const k of [.32,.66]) r+=pen('M'+pt(u+(v-u)*k,144)+'L'+pt(u+(v-u)*k,-74)+'Q'+pt(u+(v-u)*k,-106)+' '+pt(m,-163),'#3b3845',1.7*near);
   r+=pen('M'+pt(u,-9)+'Q'+pt(u+.045,-48)+' '+pt(m,-70)+'Q'+pt(v-.036,-49)+' '+pt(v,-9),'#504958',1.8*near);
   for(let j=0;j<3;j++){
     const y=-55+j*65;
     r+=pen('M'+pt(u+.012,y)+'L'+pt(v-.012,y),'#1b1e28',1.3*near,.76);
   }
   const rosette=along(m,-121);
   r+=el('ellipse',{cx:n(rosette[0]),cy:n(rosette[1]),rx:n(4.7*near),ry:n(9*near),fill:url('moulding')});
   r+=pen('M'+pt(u,112)+'L'+pt(v,112),'#403c47',2.2*near,.8);
 }
 for(const [h,col,wid] of [[155,'#181b25',10],[160,'#5d5561',2.1],[167,'#2f303c',4],[202,'#433e4a',3.1],[369,'#151922',6],[375,'#4a454e',2.4]]){
   r+=pen('M'+pair(along(0,h))+'L'+pair(along(1,h)),col,wid*near,.96);
 }
 return r;
}
function vaultBay(side,near,far){
 const a=arch(side,near),b=arch(side,far),mid=(near+far)*.5;
 const g=groin(side,near,mid),h=groin(side,far,mid),suffix=side<0?'W':'E';
 let r='';
 const whole=line(a)+'L'+pair(b[3])+' '+curve(reverse(b))+'Z';
 const sideCell=line(g)+' '+curve(reverse(h))+'Z';
 r+=path(whole,url('web'+suffix))+path(sideCell,url('fold'+suffix))+path(whole,url('mineral'));
 r+=stoneCourses(a,b,near,.36);
 r+=ribs(g,near*.87,'groin',side>0)+ribs(h,far*.94,'groin',side>0);
 r+=pen('M'+pair(a[3])+'L'+pair(b[3]),'#5a535e',4.9*near,.86);
 const boss=g[3];
 r+=el('ellipse',{cx:n(boss[0]),cy:n(boss[1]),rx:n(10*mid),ry:n(5.6*mid),fill:url('inlay')});
 return r;
}
function impost(side,s){
 const at=P(side*1080,-216,s),x=at[0],y=at[1];
 let r=path('M-29-4q7 19 15 23l2 16q7 11 12 13 5-2 12-13l2-16q11-7 15-23Z',url('moulding'));
 r+=path('M-35-8q14 4 35 4t35-4v6q-14 6-35 6t-35-6Z',url('coping'));
 for(let i=-2;i<=2;i++) r+=pen('M'+(i*10)+' 3q-3 10 '+(-i*2)+' 14','#827468',1.5,.85);
 return el('g',{transform:'translate('+pair(p(x,y))+') scale('+n(s)+')'},r);
}
function stairs(){
 let v='';
 const flights=[[684,733,144,220],[735,768,244,293],[772,813,320,392]];
 for(const [top,bot,backWidth,frontWidth] of flights){
   const steps=4;
   for(let i=0;i<steps;i++){
     const t=i/steps,t2=(i+1)/steps;
     const y=top+(bot-top)*t,Y=top+(bot-top)*t2,w=backWidth+(frontWidth-backWidth)*t,W=backWidth+(frontWidth-backWidth)*t2;
     const td=Math.max(2,(Y-y)*.47);
     v+=poly([p(cx-w,y),p(cx+w,y),p(cx+W,Y-td),p(cx-W,Y-td)],url('tread'));
     v+=poly([p(cx-W,Y-td),p(cx+W,Y-td),p(cx+W,Y),p(cx-W,Y)],url('riser'));
     v+=pen('M'+pair(p(cx-W,Y-td))+'H'+n(cx+W),'#79717a',.83,.73);
     for(let k=-2;k<=2;k++) v+=pen('M'+pair(p(cx+k*w/2.83,y+.3))+'l'+pair(p(k*(W-w)/2.83,Y-y-td-.3)),'#1f212a',.8,.74);
   }
 }
 return v;
}
function royalSeat(){
 // A modest carved faldstool at the end of the hall. This is a piece of
 // furniture within the space, not the independent screen-centre UI crest.
 let v=path('M-35 68q9-12 9-41V12l4-5V-8l5 10q9-6 17-22 8 16 17 22l5-10V7l4 5v15q0 26 9 41Z',url('throne'));
 v+=path('M-20 44V13q13-6 20-19 6 13 20 19v31Z',url('velvet'));
 v+=pen('M-21 43V11Q-9 5 0-10Q9 4 21 11V43','#88735b',1.8);
 v+=pen('M-16 42V15Q-4 8 0 1Q4 8 16 15V42','#705c61',1.1);
 for(let k=-3;k<=3;k++)v+=pen('M'+(k*4.4)+' 38q3-7 0-17','#28222f',.9,.84);
 for(const side of [-1,1]){
   let b=path('M19 44l5-10 10 1 3 5-10 4-2 16 6 9h-7l-5-11Z',url('inlay'));
   b+=path('M19 65h7l1 11 3 2h-9l-2-12Z',url('throne'))+urn(24,12,.45);
   b+=pen('M22 24v16m4-4 6-1','#b19a79',.8);
   v+=el('g',{transform:'scale('+side+' 1)'},b);
 }
 v+=path('M-24 46q24-4 48 0l4 6q-27 5-56 0Z',url('velvet'));
 v+=path('M-28 52q28 4 56 0v4q-28 5-56 0Z',url('inlay'));
 return el('g',{transform:'translate(960 625) scale(.91)'},v);
}
drawing.push(background());
for(let i=bays.length-2;i>=0;i--){
 const near=bays[i],far=bays[i+1];
 for(const side of [-1,1])drawing.push(sideWall(side,near,far),vaultBay(side,near,far),ribs(arch(side,far),far,'cross',side>0),impost(side,far));
}
for(const side of [-1,1]) drawing.push(ribs(arch(side,bays[0]),bays[0],'cross',side>0));
drawing.push(el('ellipse',{cx:1452,cy:334,rx:344,ry:333,fill:stray}));
drawing.push(stairs(),royalSeat());
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><title>黑曜王庭中殿 · 尖拱石穹与御座</title><defs>'+defs.join('')+'</defs>'+drawing.join('\n')+'</svg>\n';
writeFileSync(out,svg);
