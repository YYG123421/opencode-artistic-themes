import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import './art/compose-nave.mjs';
const file=name=>new URL(name, import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const theme=JSON.parse(read('theme/obsidian-court.json'));
const styles=read('interface.css').replace(/url\("art\/([\w-]+\.svg)"\)/g,(_,name)=>{
  const svg=read('art/'+name);
  if(/<image\b|<foreignObject\b|<script\b|data:image\/(?!svg)/i.test(svg))throw new Error('Expected standalone vector artwork: '+name);
  return 'url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'")';
});
if(/url\(/i.test(styles.replace(/url\("data:image\/svg\+xml;base64,[^"]+"\)/g,'')))throw new Error('Unexpected non-vector resource in the theme style');
const scoped='@scope (html[data-theme="obsidian-court-studio:obsidian-court"]) {\n'+styles+'\n}\n';
mkdirSync(file('dist/'),{recursive:true});
writeFileSync(file('dist/obsidian-court.css'),scoped);
writeFileSync(file('gui-experimental.cjs'),read('window.cjs').replace('/* THEME */ null',()=>JSON.stringify(theme)).replace('/* CSS */ null',()=>JSON.stringify(scoped)));
