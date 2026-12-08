// Procedural engraving in radial coordinates. Both seals share the crown silhouette.
import { writeFileSync } from 'node:fs';
const defs=`<defs>
 <radialGradient id="stone" cx=".38" cy=".27" r=".86" gradientUnits="objectBoundingBox"><stop stop-color="#34323c"/><stop offset=".38" stop-color="#1c1c27"/><stop offset=".82" stop-color="#10131b"/><stop offset="1" stop-color="#312b31"/></radialGradient>
 <linearGradient id="bronze" x2=".84" y2=".74" gradientUnits="objectBoundingBox"><stop stop-color="#51433a"/><stop offset=".22" stop-color="#9e805a"/><stop offset=".39" stop-color="#d0b58b"/><stop offset=".52" stop-color="#8e7351"/><stop offset=".76" stop-color="#705940"/><stop offset="1" stop-color="#b29770"/></linearGradient>
 <linearGradient id="ridge" x2=".2" y2="1"><stop stop-color="#c4a67f"/><stop offset=".46" stop-color="#8a704f"/><stop offset=".77" stop-color="#403735"/><stop offset="1" stop-color="#b0946e"/></linearGradient>
 <linearGradient id="gem" x2=".6" y2="1"><stop stop-color="#a68494"/><stop offset=".32" stop-color="#5d4356"/><stop offset=".8" stop-color="#2e2738"/><stop offset="1" stop-color="#8a6c74"/></linearGradient>
 <path id="leaf" d="M0 0C-4-8-5-18-1-26C5-22 10-8 0 0Z" fill="url(#bronze)" stroke="#352d2b" stroke-width=".65"/>
 <g id="sprig"><use href="#leaf"/><path d="M0-1Q3-12-1-24M1-9l4-5M1-13l-4-5" fill="none" stroke="#574637" stroke-width=".86"/></g>
 <g id="lis"><path d="M0 4C-1-1-8-2-7-9Q-1-9 0-3Q-4-12 0-17Q5-12 1-3Q4-9 8-9Q8-3 1 2L2 5Z" fill="url(#bronze)" stroke="#6d5943" stroke-width=".65"/></g>
 <g id="tiara"><path d="M-53-3Q-57-15-62-29Q-56-28-51-22C-43-15-37-19-40-28Q-28-28-28-15C-15-13-8-29 0-46C9-27 15-13 28-15Q28-26 40-28C37-19 45-14 52-22Q59-29 62-29L52-2L48 15Q0 29-48 15Z" fill="url(#ridge)" stroke="#c0a37a" stroke-width="1.1"/>
 <path d="M-49-4C-47-27-39-44-23-44Q-7-45 0-58Q8-45 23-44C40-44 48-26 49-4M-40-10C-38-27-32-36-20-37Q-7-38 0-49Q8-38 20-37C34-36 39-20 40-10" fill="none" stroke="url(#bronze)" stroke-width="2.5"/>
 <path d="M-51-2Q0 11 51-2L48 14Q0 25-48 14Z" fill="#352c2c" stroke="url(#bronze)" stroke-width="1.6"/><path d="M-49 1Q0 14 49 1M-48 12Q0 24 48 12" fill="none" stroke="#ae9067" stroke-width="1"/>
 <path d="M0-42C-3-29-11-17-20-12Q-10-13 0-22Q10-13 20-12C11-17 4-29 0-42Z" fill="#5a463b"/>
 <path d="M-38-16Q-34-6-25-6M38-16Q34-6 25-6M-14-7Q-5-9 0-17Q5-9 14-7" fill="none" stroke="#dbc19b" stroke-width="1.3"/>
 <path d="M0-32L5-23L0-15L-5-23Z" fill="url(#gem)" stroke="#c3a780"/>
 <use href="#lis" transform="translate(0 -58) scale(.68)"/><use href="#lis" transform="translate(-58 -25) rotate(-25) scale(.56)"/><use href="#lis" transform="translate(58 -25) rotate(25) scale(.56)"/>
 ${[-38,-25,-12,0,12,25,38].map(x=>`<path d="M${x} ${5+4*(1-Math.abs(x)/40)}l3 -2.4 3 2.4 -3 3Z" fill="${x%2===0?'#987b65':'#786071'}" stroke="#c4a881" stroke-width=".75"/>`).join('')}
 </g></defs>`;
const mark=(angle,r1,r2,style)=>`<path transform="rotate(${angle} 144 126)" d="M144 ${126-r1}v${r1-r2}" ${style}/>`;
function wreath(sign) {
 const leaves=[];
 for(let i=0;i<11;i++){
  const a=(86+i*10.6)*Math.PI/180, x=144+sign*104*Math.sin(a), y=121-105*Math.cos(a);
  // Start at bottom and open away from the medallion, alternating the grain.
  const rot=sign*(175-(86+i*10.6));
  for(const [spread,scale] of [[-27,.68],[27,.83]]) leaves.push(`<use href="#sprig" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(sign*38+rot*-1+sign*spread).toFixed(2)}) scale(${scale*(1-.18*Math.abs(i-5)/5)})"/>`);
 }
 return `<g><path d="M144 233Q${144+sign*85} 222 ${144+sign*103} 137Q${144+sign*108} 104 ${144+sign*100} 86" fill="none" stroke="url(#bronze)" stroke-width="1.6"/>${leaves.join('')}</g>`;
}
const rings=[81,78.5,76,68,58].map((r,i)=>`<circle cx="144" cy="126" r="${r}" fill="none" stroke="${i===1?'#b2976f':'#745e46'}" stroke-width="${i===0?2:.8}" ${i===3?'stroke-dasharray="1 2.8"':''}/>`).join('');
const tracery=Array.from({length:16},(_,i)=>`<g transform="rotate(${i*22.5} 144 126)"><path d="M130 56Q133 49 144 52Q155 49 158 56Q150 52 144 60Q138 52 130 56Z" fill="none" stroke="#746148" stroke-width=".96"/><path d="M144 50l1.7 2-1.7 2-1.7-2z" fill="#967d5e"/></g>`).join('');
const ticks=Array.from({length:72},(_,i)=>mark(i*5,72.6,i%3?74:75,'stroke="#887051" stroke-width=".78"')).join('');
const full=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 28 288 217">${defs}<circle cx="144" cy="126" r="82" fill="url(#stone)"/>${rings}${tracery}${ticks}${wreath(-1)}${wreath(1)}
 <path d="M144 31l1.8 6.8L152 40l-6.2 2.1L144 48l-1.9-6L136 40l6.1-2.2Z" fill="url(#bronze)"/><g transform="translate(144 145) scale(.89)"><use href="#tiara"/></g>
 <path d="M118 172Q144 181 170 172M129 178Q144 183 159 178" fill="none" stroke="#8c7457" stroke-width=".8"/>
 <path d="M116 223q16 10 39-1l11-5q-6 11-22 13t-28-7Zm57 0q-16 10-39-1l-11-5q6 11 22 13t28-7Z" fill="url(#bronze)"/><path d="M144 228l3 4-3 4-3-4z" fill="#ae9470"/></svg>`;
const mini=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 38">${defs}<path d="M1 25h17m48 0h17M8 23h7m54 0h7" stroke="#76634b" stroke-width="1"/><circle cx="42" cy="19" r="16" fill="url(#stone)" stroke="#806b50"/><use href="#tiara" transform="translate(42 23) scale(.26)"/></svg>`;
for(const [name,svg] of Object.entries({'crest.svg':full,'seal.svg':mini})) writeFileSync(new URL(name,import.meta.url),svg);
