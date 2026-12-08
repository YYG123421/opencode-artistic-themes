/** Original architectural drawing. Rebuild with node art/draw-colonnade.mjs. */
import {writeFileSync} from 'node:fs';

const path=(d,fill,more='')=>`<path d="${d}" fill="${fill}" ${more}/>`;
const line=(d,color,width,opacity=1)=>path(d,'none',`stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round" stroke-linecap="round"`);
const use=(id,transform,opacity=1)=>`<use href="#${id}" transform="${transform}" opacity="${opacity}"/>`;
const gradient=(id,stops,x='x2="1" y2="0"')=>`<linearGradient id="${id}" ${x}>${stops.map(([at,col])=>`<stop offset="${at}" stop-color="${col}"/>`).join('')}</linearGradient>`;
const stop=(arr)=>arr.map((v,i)=>[i/(arr.length-1),v]);
const defs=[
gradient('shaft',[[0,'#10131a'],[.1,'#22242e'],[.29,'#191b24'],[.48,'#23252e'],[.62,'#30313d'],[.71,'#48434a'],[.8,'#2b2c35'],[1,'#14171f']]),
gradient('shaftThin',[[0,'#10131a'],[.16,'#24252f'],[.46,'#32323c'],[.62,'#504950'],[.72,'#36343f'],[1,'#171a23']]),
gradient('plinth',[[0,'#171820'],[.26,'#24242c'],[.55,'#323039'],[.76,'#39343d'],[.87,'#22232c'],[1,'#141720']]),
gradient('stoneGilt',[[0,'#27252b'],[.21,'#494049'],[.4,'#6c5c54'],[.55,'#493d3e'],[.72,'#7d6a59'],[.82,'#493d3c'],[1,'#25262d']]),
gradient('carving',[[0,'#28252c'],[.32,'#65554c'],[.47,'#453b3b'],[.79,'#766655'],[1,'#322c30']]),
gradient('stoneVeil',[[0,'#20212b'],[.26,'#2a2b37'],[.52,'#292832'],[.73,'#1b1f29'],[1,'#151923']],'x1="0" x2=".93" y1="0" y2=".72"'),
gradient('apseShade',stop(['#1a1a24','#21232e','#282535','#20232c','#171b24']),'x2=".83" y2=".8"'),
gradient('glass',stop(['#2b2b37','#403446','#423849','#333542','#292b35']),'x2=".67" y2=".92"'),
gradient('columnCap',stop(['#37333a','#514646','#746659','#393238','#26262e']),'x1="0" y1="0" x2=".27" y2="1"'),
gradient('copper',[[0,'#302a2b'],[.24,'#4d413b'],[.49,'#8b765d'],[.55,'#56483f'],[.78,'#6d5d4c'],[1,'#302b2e']]),
gradient('fire',stop(['#ccb48a','#c19a69','#9a724b','#6d4939']),'x2="0" y2="1"'),
`<linearGradient id="perspective-air" gradientUnits="userSpaceOnUse" x1="0" x2="695" y1="0" y2="0"><stop offset="0" stop-color="white"/><stop offset=".57" stop-color="white"/><stop offset=".7" stop-color="white" stop-opacity=".74"/><stop offset=".86" stop-color="white" stop-opacity=".52"/><stop offset="1" stop-color="white" stop-opacity=".29"/></linearGradient><mask id="recede" maskUnits="userSpaceOnUse" x="-150" y="-50" width="1000" height="1200"><rect x="-150" y="-50" width="1000" height="1200" fill="url(#perspective-air)"/></mask>`,
`<radialGradient id="light" cx=".49" cy=".63" r=".55"><stop stop-color="#b88854" stop-opacity=".13"/><stop offset=".45" stop-color="#a8754a" stop-opacity=".065"/><stop offset="1" stop-color="#b07851" stop-opacity="0"/></radialGradient>`,
`<pattern id="crosscut" width="13" height="11" patternUnits="userSpaceOnUse"><path d="m-1 8 4 3m8-13 4 3m-6 4 2 1m-8 1 1 .4" stroke="#b4a392" stroke-opacity=".12" stroke-width=".65" fill="none"/><circle cx="8" cy="9" r=".55" fill="#03060c" opacity=".3"/></pattern>`,
].join('\n');

// One acanthus leaf folds away from its central rib. Its carved lobes and
// pointed silhouette distinguish the capital from the bundled shafts below.
const leaf=`<g id="leaf">`+
path('M0 44C-3 31-5 23-11 18Q-17 12-17 6Q-14 8-11 9Q-18-1-14-8Q-10-4-7-3Q-10-10-6-18Q-2-12 0-9Q-2-23 5-28Q11-20 9-10Q14-15 17-15Q20-7 13 2Q17-1 21-2Q23 6 15 14Q19 13 21 13Q19 22 10 27Q3 32 0 44Z','url(#carving)')+
path('M1 39Q0 26-6 16Q-13 10-14 5Q-9 10-5 9Q-12-4-10-7Q-4 2-2 1Q-6-10-4-14Q0-8 2-5Q0-16 5-23L5-7Q5 5 1 16Q-1 25 1 39Z','#726052','opacity=".5"')+
line('M0 39Q1 26 4 16T5-23M3 19Q10 13 15 5M4 11Q6 4 12-4M1 22Q-6 18-10 13M3 12Q-2 9-6 1','#ab967a',.8,.58)+
line('M3 34Q7 28 12 25M-13 3Q-15 0-14-3','#1a1b22',1.3,.85)+'</g>';
const lamp=`<g id="lamp"><ellipse cx="0" cy="-11" rx="47" ry="63" fill="url(#light)"/>`+
path('M-10 34Q-13 27-7 18Q-5 12-8 7Q-2 15 0 10Q4 3 2-6Q9 4 7 9Q16 18 12 24Q9 31 2 34Z','url(#fire)')+
path('M-4 32Q-6 26-2 22Q0 20 1 16Q6 22 5 26Q5 31 1 33Z','#debd86','opacity=".84"')+
path('M-22 33Q-17 37 0 38Q16 37 22 33Q16 49 4 50L3 58L8 61L5 66L0 72L-5 66L-8 61L-3 58L-4 50Q-17 47-22 33Z','url(#copper)')+
line('M-21 34Q0 44 21 34M-11 46Q0 50 13 44M-4 60Q2 63 6 60','#b69a74',1,.77)+
line('M-4 58C-26 61-25 40-18 43Q-13 46-19 48M3 61Q14 66 13 76Q12 86 0 90','#645347',3)+
path('M-4 84L3 84L5 92L1 98L-5 91Z','url(#carving)')+'</g>';

const stations=[
  {x:100,top:300,base:1050,w:1},
  {x:320,top:360,base:860,w:.69},
  {x:485,top:395,base:755,w:.485},
  {x:583,top:423,base:704,w:.33},
  {x:650,top:453,base:675,w:.20},
];
const svg=[];
const nightGlass=[];
function pillar(bay,index){
  const {x,top,base,w}=bay,end=(base-top)/w;
  const slices=[];
  const f=(d,colour,attr)=>slices.push(path(d,colour,attr));
  const l=(d,colour,width,opacity)=>slices.push(line(d,colour,width,opacity));
  // Base molding and shaft share a curved, slightly projecting torus.
  const mould=(y,span,body,bevel,drop=5)=>{
    f(`M${-span} ${y}Q-19 ${y+6} 0 ${y+6}Q33 ${y+5} ${span} ${y-2}L${span-1} ${y+drop}Q0 ${y+drop+12} ${-span} ${y+drop+2}Z`,body);
    l(`M${-span+1} ${y+.4}Q-5 ${y+13} ${span-1} ${y-1}`,bevel,1.2,.7);
  };
  // A deep, ribbed counterfort behind the engaged pillar.
  f(`M-41 30L-22 19H44L56 42L50 ${end-75}L28 ${end-48}L-51 ${end-47}Z`,'url(#plinth)');
  const y0=68,y1=end-80;
  f(`M-31 ${y0}Q-17 ${y0-9} 0 ${y0-8}Q13 ${y0-11} 34 ${y0-1}L35 ${y1}Q1 ${y1+15} -35 ${y1+2}Z`,'url(#shaft)');
  for(const [cx,r] of [[-36,10],[-20,9],[0,16],[23,9],[39,7]]){
    const half=r*.82;
    f(`M${cx-r} ${y0}Q${cx} ${y0-7} ${cx+r} ${y0}L${cx+r+1} ${y1}Q${cx} ${y1+5} ${cx-r-1} ${y1}Z`,'url(#shaftThin)');
    l(`M${cx-half} ${y0+5}L${cx-half-.7} ${y1-2}`,'#0b1018',1.6,.85);
    l(`M${cx+r*.35} ${y0+7}L${cx+r*.28} ${y1-3}`,'#77717a',.85,.38);
    if(r>10){
      f(`M${cx-r+2} ${y0+19}L${cx+r-2} ${y0+10}V${y1-13}L${cx-r+2} ${y1-8}Z`,'url(#crosscut)','opacity=".27"');
      for(let n=1;n<6;n++){
        const yy=y0+(y1-y0)*(n+.05*(index%2))/6;
        l(`M${cx-r+1} ${yy}Q${cx-3} ${yy+2} ${cx+1} ${yy+1}L${cx+r-1} ${yy-1}`,'#161820',1,.9);
      }
    }
  }
  for(let i=0;i<3;i++){
    const y=(end-73)+(i*9);
    mould(y,46+i*3,'url(#plinth)',i===0?'#8a796c':'#5d5756',5);
  }
  f(`M-53 ${end-44}Q-7 ${end-33} 48 ${end-46}L57 ${end-28}Q1 ${end-11} -59 ${end-24}Z`,'url(#plinth)');
  l(`M-51 ${end-40}Q0 ${end-28} 48 ${end-41}`,'#72665f',1.2,.72);
  f(`M-61 ${end-28}L-39 ${end-34}Q1 ${end-24} 48 ${end-34}L69 ${end-25}L63 ${end-12}L4 ${end-2}L-59 ${end-12}Z`,'url(#plinth)');
  f(`M-64 ${end-12}L4 ${end-2}L63 ${end-13}L73 ${end-6}L74 ${end+1}L5 ${end+14}L-72 ${end+1}V${end-5}Z`,'url(#plinth)');
  l(`M-67 ${end-3}L4 ${end+8}L71 ${end-3}`,'#766a61',1.25,.72);
  // Sloped shoulder, two ranks of individually placed carved foliage,
  // square abacus with an overhanging drip and incised ovolo.
  f('M-52 -2Q-48 20-33 35Q-25 45-27 66Q0 74 29 64Q27 47 36 37Q55 17 56-3Z','url(#columnCap)');
  for(const [dx,dy,s,rot] of [[-37,13,.65,-43],[-24,17,.72,-33],[-6,18,.8,-8],[15,17,.79,20],[34,14,.65,42]]){
    slices.push(use('leaf',`translate(${dx} ${dy}) rotate(${rot}) scale(${s})`));
  }
  for(const [dx,dy,s,rot] of [[-27,32,.58,-31],[-11,36,.61,-18],[7,34,.65,6],[24,29,.59,30]]){
    slices.push(use('leaf',`translate(${dx} ${dy}) rotate(${rot}) scale(${s})`));
  }
  mould(55,37,'url(#stoneGilt)','#aa9172',4);mould(64,42,'url(#plinth)','#8c7865',5);
  f('M-61-13L-32-22L41-21L64-12L62-3L2 6L-61 0Z','url(#stoneGilt)');
  f('M-61-10L2-3L63-12L62-5L3 4L-61-3Z','url(#plinth)');
  l('M-60-3L2 5L62-4','#a18b71',1.35,.68);
  f('M-65-18L-31-28L42-26L68-16L2-6Z','#4c4546');
  f('M-65-18L2-6L68-16L65-11L2 0L-63-10Z','url(#stoneGilt)');
  l('M-64-16L2-5L67-15','#99826a',1.5,.58);
  if(index<3){
    for(let i=-6;i<7;i++){const xx=i*7,yy=-4+Math.abs(i)*-.44;
      f(`M${xx} ${yy}q2 -2 4 -.3q-.7 2 -1.6 3.1q-1.8 -.5 -2.4 -2.8z`,'#877763','opacity=".54"');}
  }
  return `<g transform="translate(${x} ${top}) scale(${w})">${slices.join('')}</g>`;
}

function arcade(a,b,idx){
  // A pointed arch seen obliquely is asymmetric in elevation. The pier
  // furthest from the viewer springs higher from the floor in perspective.
  const x0=a.x,x1=b.x,span=x1-x0,xa=x0+span*.58,capA=a.top+5*a.w,capB=b.top+5*b.w;
  const peak=Math.min(capA,capB)-span*(.94-idx*.04),t=16*a.w;
  const arch=(offset=0)=>`M${x0} ${capA+offset}Q${x0+span*.10} ${peak+60*a.w+offset} ${xa} ${peak+offset}Q${x1-span*.07} ${peak+60*b.w+offset} ${x1} ${capB+offset}`;
  let result=path(arch(0)+`L${x1} ${capB+t}Q${x1-span*.08} ${peak+64*b.w+t} ${xa} ${peak+t}Q${x0+span*.13} ${peak+63*a.w+t} ${x0} ${capA+t}Z`,'url(#stoneVeil)');
  result+=line(arch(1),'#a29485',1.7*a.w,.67)+line(arch(t*.47),'#39343d',3*a.w,.9)+line(arch(t*.66),'#82746d',1.4*a.w,.7);
  // The side wall recedes to (960,625); clustered pierced lancets sit
  // deeper than the lit face of the arcade.
  const floorA=a.base-a.w*51,floorB=b.base-b.w*51;
  let s=path(`M${x0} ${capA+3}Q${x0+span*.1} ${peak+65*a.w} ${xa} ${peak+20*a.w}Q${x1-span*.1} ${peak+60*b.w} ${x1} ${capB+9}L${x1} ${floorB}L${x0} ${floorA}Z`,'url(#apseShade)');
  for(let p=0;p<3;p++){
    const t0=.15+.247*p,wx=x0+span*t0,ww=span*(.18-.009*p),ww2=ww/2,yy=capA+(capB-capA)*t0-17*a.w,by=a.base+(b.base-a.base)*t0-155*a.w,arcHi=ww*.92;
    const d=`M${wx} ${by}V${yy+arcHi}q0 ${-arcHi*.64} ${ww2} ${-arcHi}q${ww2} ${arcHi*.54} ${ww2} ${arcHi}V${by-8*a.w}Z`;
    s+=path(d,'url(#glass)',`stroke="#121720" stroke-width="${7.4*a.w}"`);
    const aperture='lancet-'+idx+'-'+p;
    s+='<defs><clipPath id="'+aperture+'">'+path(d,'white')+'</clipPath></defs><g clip-path="url(#'+aperture+')">';
    // A twinned quarry pattern in smoked cranberry, violet, slate and straw.
    // The two slanted lead ribbons always meet at pane edges, including the sill.
    const px=wx+ww2, paneW=ww*.48, paneH=ww*.76;
    const colors=['#51485c','#625068','#51434e','#414751','#4a4654','#665458','#584958','#454654'];
    const lead=Math.max(.9,a.w*1.65);
    let n=0;
    for(let mid=yy+arcHi*.81;mid<by+paneH;mid+=paneH,n++){
      for(let col=-1;col<=1;col++){
        const cx=px+col*paneW,cy=mid+(Math.abs(col)%2)*paneH*.5;
        const gem=`M${cx} ${cy-paneH*.5}l${paneW} ${paneH*.5-ww*.04}l${-paneW} ${paneH*.5+ww*.04}l${-paneW} ${-paneH*.5+ww*.04}Z`;
        s+=path(gem,colors[(n*5+col+2+p*3+idx)%colors.length],`stroke="#22232c" stroke-width="${lead}"`);
        if(col===0&&n%3===1){
          // Slender amber lozenge and a pair of split glass sepals.
          s+=path(`M${cx} ${cy-paneH*.23}q${paneW*.14} ${paneH*.13} ${paneW*.29} ${paneH*.21}q${-paneW*.17} ${paneH*.105} ${-paneW*.29} ${paneH*.23}q${-paneW*.13} ${-paneH*.14} ${-paneW*.29} ${-paneH*.23}Z`,'#8c7259',`stroke="#343039" stroke-width="${lead*.65}"`);
          s+=line(`M${cx} ${cy+paneH*.16}q${paneW*.14} ${-paneH*.18} ${paneW*.58} ${-paneH*.2}q${-paneW*.03} ${paneH*.095} ${-paneW*.23} ${paneH*.14}M${cx} ${cy+paneH*.16}q${-paneW*.14} ${-paneH*.16} ${-paneW*.54} ${-paneH*.18}`,'#a48d71',lead*.71,.73);
        }
      }
    }
    // The head contains a separate pierced trefoil set in neutral stone.
    const fy=yy+arcHi*.73, u=ww2*.57;
    s+=path(`M${px} ${fy+u*.75}c${-u*.17} ${-u*.27} ${-u*.37} ${-u*.23} ${-u*.58} ${-u*.17}c${-u*.78} ${u*.16} ${-u*.99} ${-u*.82} ${-u*.32} ${-u*.94}q${u*.20} ${-u*.045} ${u*.37} ${u*.14}q${-u*.2} ${-u*.53} ${u*.53} ${-u*.97}q${u*.68} ${u*.42} ${u*.51} ${u*.98}q${u*.2} ${-u*.22} ${u*.44} ${-u*.17}c${u*.71} ${u*.17} ${u*.36} ${u*1.12} ${-u*.35} ${u*.96}q${-u*.42} ${-u*.1} ${-u*.60} ${u*.17}Z`,'#806672',`stroke="#282630" stroke-width="${1.9*a.w}"`);
    s+='</g>';
    s+=line(`M${wx-1.4*a.w} ${by+1.4*a.w}V${yy+arcHi+2*a.w}Q${wx-.4*a.w} ${yy+arcHi*.42} ${px} ${yy-1.5*a.w}Q${wx+ww*.95} ${yy+arcHi*.43} ${wx+ww+1.5*a.w} ${yy+arcHi+2*a.w}`,'#827779',1.65*a.w,.79);
    s+=line(`M${wx+ww+1.7*a.w} ${by-7*a.w}L${wx-1.2*a.w} ${by+1.8*a.w}M${wx+2.5*a.w} ${yy+arcHi}q0 ${-arcHi*.5} ${ww2-2.5*a.w} ${-arcHi+4*a.w}`,'#514c58',1.5*a.w,.89);
    nightGlass.push(path(d,'#162333','opacity=".24"'));
  }
  const seatA=floorA-38*a.w,seatB=floorB-38*b.w;
  s+=path(`M${x0} ${seatA}L${x1} ${seatB}v${34*b.w}L${x0} ${seatA+34*a.w}Z`,'url(#plinth)');
  s+=line(`M${x0} ${seatA+3*a.w}L${x1} ${seatB+3*b.w}M${x0} ${seatA+25*a.w}L${x1} ${seatB+25*b.w}`,'#847568',1.32*a.w,.63);
  const lampX=x0+span*.48,lampY=capA+(capB-capA)*.48+95*a.w;
  if(idx<3)s+=use('lamp',`translate(${lampX} ${lampY}) scale(${.63*a.w})`,.92-idx*.09);
  return s+result;
}

function upperRibs(b,idx){
  const topX=-145+idx*25, upper=b.top*.23, x=b.x, y=b.top-10*b.w;
  if(idx>2)return '';
  const axis=x*.70;
  const profile=`M${x-32*b.w} ${y}Q${x-31*b.w} ${upper+25*b.w} ${topX} -38L${topX+65*b.w} -40Q${axis+62*b.w} ${upper+11*b.w} ${x+35*b.w} ${y}Z`;
  return path(profile,'url(#stoneVeil)')+line(`M${x+8*b.w} ${y}Q${x-23*b.w} ${upper+10*b.w} ${topX+34*b.w} -38`,'#574e50',4*b.w,.7)+
    line(`M${x+10*b.w} ${y}Q${x-20*b.w} ${upper+10*b.w} ${topX+37*b.w} -38`,'#8b7d72',1.2*b.w,.6);
}
for(let i=stations.length-1;i>=0;i--){
  const b=stations[i];
  if(i<stations.length-1)svg.push(arcade(b,stations[i+1],i));
  svg.push(upperRibs(b,i),pillar(b,i));
}
const output=`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" fill="none"><title>黑曜王庭 · 侧廊与叶冠束柱</title><desc>前后五重廊柱与尖拱，内侧雕面受中庭侧光，哑铜灯托收于侧廊。中央留空。</desc>
<defs>${defs}${leaf}${lamp}<g id="colonnade" mask="url(#recede)">${svg.join('\n')}</g></defs>
<use href="#colonnade"/><use href="#colonnade" transform="translate(1920 0) scale(-1 1)"/><g transform="translate(1920 0) scale(-1 1)" mask="url(#recede)">${nightGlass.join('')}</g></svg>`;
writeFileSync(new URL('nave-colonnade.svg',import.meta.url),output);
