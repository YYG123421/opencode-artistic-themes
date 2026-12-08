// Compose the original plates in paint order. Prefix local references so each
// engraving retains its own gradients, masks and reusable carving shapes.
import { readFileSync, writeFileSync } from 'node:fs';
const folder=new URL('./',import.meta.url);
const files=['vault','glass','marble','colonnade'];
const plate=files.map(name=>{
  const raw=readFileSync(new URL('nave-'+name+'.svg',folder),'utf8');
  let body=raw.slice(raw.indexOf('>')+1,raw.lastIndexOf('</svg>'));
  body=body.replace(/\bid="([^"]+)"/g,(_,value)=>'id="'+name+'-'+value+'"')
    .replace(/url\(#([^)]+)\)/g,(_,value)=>'url(#'+name+'-'+value+')')
    .replace(/\bhref="#([^"]+)"/g,(_,value)=>'href="#'+name+'-'+value+'"');
  return '<g id="oc-court-'+name+'">'+body+'</g>';
}).join('\n');
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><title>黑曜王庭 · 月下议事厅</title><desc>原创建筑版画。六段石穹、五列束柱、背光玫瑰窗和大理石地坪共用一个消失点。所有线与色面均为本地矢量。</desc>'+plate+'</svg>\n';
writeFileSync(new URL('obsidian-nave.svg',folder),svg);
