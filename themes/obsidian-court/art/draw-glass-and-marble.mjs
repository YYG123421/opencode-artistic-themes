// Draw the apse glazing and the polished stone floor in the vault's perspective.
import {writeFileSync} from 'node:fs';
const round=n=>Number(n.toFixed(2));
const pt=(x,y)=>round(x)+' '+round(y);
const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>';
const use=(id,transform)=>'<use href="#'+id+'" transform="'+transform+'"/>';
const circle=(r,attrs)=>'<circle cx="0" cy="0" r="'+r+'" '+attrs+'/>';
const petals=['#6b586f','#655b73','#806777','#625672','#777086','#665165','#635970','#776275','#695f75','#6d596d','#71607a','#74677d'];
let seed=58371;
function rng(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const border='stroke="#272634" stroke-width="1.35" stroke-linejoin="round"';
const defs=`<defs>
 <linearGradient id="window" x1=".04" y1=".95" x2=".88" y2=".06"><stop stop-color="#504355"/><stop offset=".33" stop-color="#715971"/><stop offset=".66" stop-color="#88829b"/><stop offset="1" stop-color="#60586c"/></linearGradient>
 <linearGradient id="mullion" x2=".97" y2=".2"><stop stop-color="#20232c"/><stop offset=".35" stop-color="#4e4652"/><stop offset=".6" stop-color="#706473"/><stop offset=".69" stop-color="#46424e"/><stop offset="1" stop-color="#252935"/></linearGradient>
 <linearGradient id="engraved" x1=".06" y1=".9" x2=".94" y2=".1"><stop stop-color="#4d4141"/><stop offset=".49" stop-color="#80705e"/><stop offset=".7" stop-color="#aa9072"/><stop offset="1" stop-color="#706655"/></linearGradient>
 <clipPath id="ogive"><path d="M-36 220V54Q-36 24 0 0Q36 24 36 54V220Z"/></clipPath>
 <g id="lancet">
 <path d="M-44 224V55Q-43 18 0-12Q43 18 44 55V224Z" fill="#171a23" stroke="#45414b" stroke-width="3"/>
 <path d="M-39 222V54Q-39 21 0-4Q39 21 39 54V222Z" fill="url(#mullion)"/>
 <g clip-path="url(#ogive)"><rect x="-39" width="78" height="222" fill="url(#window)"/>
 ${Array.from({length:10},(_,row)=>Array.from({length:5},(_,col)=>{
  const x=-53+col*22+(row%2)*11,y=row*26-14;
  const p=path('M'+pt(x,y)+'l11 -13 11 13 -11 13Z','fill="'+petals[Math.floor(rng()*petals.length)]+'" '+border);
  return p+path('M'+pt(x+1,y-1)+'l10 -11','fill="none" stroke="#b5a4b6" opacity=".28" stroke-width=".85"');
 }).join('')).join('')}
 <g fill="none" stroke="#3e3541" stroke-width="4"><path d="M0 218V74M0 154C-16 145-22 133-26 123M0 178Q16 164 26 150M0 122Q13 114 20 98"/></g>
 <g fill="#928296" stroke="#49414e" stroke-width="1.25"><path d="M0 171Q-24 165-21 148Q-5 152 0 171ZM0 153Q20 145 21 130Q9 132 0 153ZM0 118Q-14 115-17 101Q-6 102 0 118Z"/></g>
 <path d="M0 112C-1 101-16 90-14 82Q-6 81-3 89Q-9 72 0 64Q9 73 3 88Q8 81 14 82Q16 90 0 112Z" fill="#b09a8a" stroke="#544950" stroke-width="1.6"/>
 <path d="M-25 210V62Q-24 44-12 33M25 210V62Q24 44 12 33M-35 195H36M-35 136H36M-35 55H36" fill="none" stroke="#3c353f" stroke-width="2.4"/>
 </g><path d="M-36 218V53Q-34 23 0 1Q34 23 36 53V218M-33 219H34" fill="none" stroke="#8e8292" stroke-width="1.15"/><path d="M-42 222H42l-4 5h-77z" fill="url(#mullion)"/>
 </g></defs>`;
function rose(){
 let frames='';
 for(let i=0;i<12;i++){
  const wedge='<g transform="rotate('+i*30+')">'+
    path('M0-9C-4-18-15-26-14-39C-13-50-5-57 0-67C5-57 13-50 14-39C15-26 4-18 0-9Z','fill="'+petals[i]+'" '+border)+
    path('M0-15C-4-25-10-32-8-41Q-7-48 0-54Q8-46 8-39Q9-32 0-15Z','fill="'+(i%3===0?'#a597a5':'#887d93')+'" '+border)+
    path('M0-18V-52M-7-38L0-32L7-38','fill="none" stroke="#564954" stroke-width="1"')+
    path('M-11-59Q-7-65 0-69Q6-66 11-59L6-68L0-72L-6-68Z','fill="#888196" '+border)+
    path('M-15-38C-15-52-6-59 0-69','fill="none" stroke="#b2a4ad" stroke-width="1.1" opacity=".7"')+'</g>';
  frames+=wedge;
 }
 return '<g id="rose">'+circle(80,'fill="#242531" stroke="#45424e" stroke-width="4"')+
 circle(76,'fill="url(#mullion)"')+circle(71,'fill="#363343"')+frames+
 circle(10,'fill="#655566" stroke="#382f37" stroke-width="2"')+
 path('M0-9L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z','fill="#b5a18c"')+
 circle(73,'fill="none" stroke="#9a8a8d" stroke-width="1.25"')+'</g>';
}
function aisleWindow(x,y,scale){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+use('lancet','translate(-23 3) scale(.57 .78)')+use('lancet','translate(23 3) scale(.57 .78)')+use('rose','translate(0 -21) scale(.28)')+'</g>';
}
const centralArch='M-147 189V-4Q-144-97 0-174Q144-97 147-4V189';
const glass=defs+'<defs>'+rose()+'</defs>'+aisleWindow(711,420,.69)+aisleWindow(1209,420,.69)+
 '<g transform="translate(960 456)">'+path(centralArch+'Z','fill="#252532" stroke="#514955" stroke-width="6"')+
 path(centralArch,'fill="none" stroke="url(#mullion)" stroke-width="10"')+
 path('M-138 188V-3Q-137-89 0-165Q137-89 138-3V188','fill="none" stroke="#786a73" stroke-width="1.5"')+
 use('rose','translate(0 -65) scale(.86)')+
 use('lancet','translate(-80 9) scale(.86 .78)')+
 use('lancet','translate(0 4) scale(.94 .805)')+
 use('lancet','translate(80 9) scale(.86 .78)')+
 [-1,1].map(sign=>'<g transform="scale('+sign+' 1)">'+path('M44 2Q65-25 78-43Q97-30 114 4Q95-12 81-9Q62-9 44 2Z','fill="#60566d" stroke="#373542" stroke-width="3"')+
 path('M71-15Q81-12 89-17M81-34V-10','fill="none" stroke="#958396" stroke-width="1.2"')+'</g>').join('')+'</g>';
function doc(content){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">'+content+'</svg>\n';}
writeFileSync(new URL('./nave-glass.svg',import.meta.url),doc(glass));
const flooring=[];
const floorDefs=`<defs><linearGradient id="floorbed" x1="0" y1="0" x2=".08" y2="1"><stop stop-color="#34303a"/><stop offset=".25" stop-color="#252630"/><stop offset=".60" stop-color="#1a1d27"/><stop offset="1" stop-color="#12151d"/></linearGradient>
<linearGradient id="silver" x1=".04" y1=".14" x2=".86" y2=".9"><stop stop-color="#877887" stop-opacity=".03"/><stop offset=".40" stop-color="#857a89" stop-opacity=".18"/><stop offset=".59" stop-color="#4d515c" stop-opacity=".12"/><stop offset="1" stop-color="#3b3943" stop-opacity="0"/></linearGradient>
<linearGradient id="gilt" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#615255"/><stop offset=".55" stop-color="#6d5b53"/><stop offset="1" stop-color="#403b3c"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="black"/><stop offset=".08" stop-color="white"/></linearGradient>
<mask id="threshold"><rect x="0" y="800" width="1920" height="280" fill="url(#fade)"/></mask></defs>`;
const X=(at,x)=>960+(x-960)*(at-625)/455;
const slabs=[800,817,840,869,905,950,1008,1080];
const stone=['#27303a','#33323a','#272b37','#33333b','#242732','#36333a','#272b35'];
for(let row=0;row<slabs.length-1;row++){
 const y=slabs[row], yy=slabs[row+1];
 for(let index=-6;index<7;index++){
  const base=960+index*265+(row%2?132:0);
  const shape='M'+pt(X(y,base),y)+'L'+pt(X(y,base+265),y)+' '+pt(X(yy,base+265),yy)+' '+pt(X(yy,base),yy)+'Z';
  flooring.push(path(shape,'fill="'+stone[Math.floor(rng()*stone.length)]+'" opacity=".36" stroke="#13151d" stroke-width="1.25"'));
  if(index%2===0){
   const left=X(yy,base),right=X(yy,base+265), w=right-left, h=yy-y;
   let x=left+w*.14, v=y+h*(.22+rng()*.48);
   let vein='M'+pt(x,v);
   for(let j=0;j<9;j++){x+=w*(.048+rng()*.047);v+=(rng()-.51)*h*.35;vein+='l'+pt(w*.014,-.7)+'L'+pt(x,v);}
   flooring.push(path(vein,'fill="none" stroke="#7c7480" stroke-width=".85" opacity=".28"'));
  }
 }
 flooring.push(path('M0 '+y+'H1920','fill="none" stroke="#8d7e80" opacity=".18" stroke-width=".85"'));
}
for(const edge of [330,352,1568,1590])flooring.push(path('M'+pt(X(800,edge),800)+'L'+pt(edge,1080),'fill="none" stroke="url(#gilt)" stroke-width="'+(edge%10===0?2.7:1.1)+'" opacity=".72"'));
for(let i=0;i<18;i++){
 const x=360+i*73+Math.sin(i*1.9)*24;
 const w=11+i%5*5;
 flooring.push(path('M'+pt(X(799,x),799)+'q'+pt(-w,62)+' '+pt((x-960)*.43-w/3,237)+'q'+pt(w,2)+' '+pt(w*1.5,-5)+'Q'+pt(X(860,x),850)+' '+pt(X(799,x)+w/2,799)+'Z','fill="url(#silver)"'));
}
writeFileSync(new URL('./nave-marble.svg',import.meta.url),doc(floorDefs+'<g mask="url(#threshold)"><rect x="0" y="800" width="1920" height="280" fill="url(#floorbed)"/>'+flooring.join('')+'</g>'));
