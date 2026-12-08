"use strict";
const {Plugin, Theme, Style} = require("@opencode/plugin/gui");
const id = "obsidian-court-studio:obsidian-court";
const theme = /* THEME */ null;
const css = /* CSS */ null;
const targets = [
  ["welcome",'[data-component="new-session"]'],
  ["home",'[data-slot="home-panel"]'],
  ["gap",'[data-slot="session-header-gap"]'],
  ["landing",'main .bg-v2-background-bg-base:has(> .m-auto.text-center)']
];
const anchors=targets.map(([,selector])=>selector).join(",");
function shape(name, parent, text) {
  const element=document.createElement("span");
  element.className="oc-court-"+name;
  if(text) element.textContent=text;
  parent.append(element);
  return element;
}
function createScene(zone) {
  const scene=document.createElement("div");
  scene.className="oc-court-scene";
  scene.dataset.ocCourtZone=zone;
  scene.setAttribute("aria-hidden","true");
  scene.inert=true;
  if(zone==="gap"){shape("seal",scene);return scene;}
  shape("hall",scene);
  shape("floor",scene);
  for(const side of ["left","right"]){
    const wing=shape("wing",scene);
    wing.dataset.ocCourtSide=side;
    shape("standard",wing);
    shape("lamp",wing);
    for(let i=0;i<7;i++){
      const dust=shape("dust",wing);
      // Each wing has its own deterministic phases. Animation never moves into the input column.
      const n=i+(side==="left"?0:7);
      const styles={"--oc-x":(11+(n*31)%76)+"%","--oc-y":(20+(n*19)%65)+"%","--oc-life":(24+(n*13)%23)+"s",
        "--oc-phase":(-4-(n*7)%29)+"s","--oc-dx":((n%2?1:-1)*(6+(n*5)%19))+"px",
        "--oc-dy":(-12-(n*7)%30)+"px","--oc-alpha":String(.21+(n%5)*.066),"--oc-size":(n%4===0?2.4:1.6)+"px"};
      for(const [key,value] of Object.entries(styles))dust.style.setProperty(key,value);
    }
  }
  const identity=shape("identity",scene);
  shape("arms",identity);
  const legend=shape("legend",identity);
  shape("title",legend,"OBSIDIAN COURT");
  shape("subtitle",legend,"黑曜王庭 · 智能议会");
  shape("motto",scene,"KNOWLEDGE · AUTHORITY · ORDER");
  return scene;
}
function lifecycle() {
  const html=document.documentElement;
  const owned=new Map();
  // The artwork moves only a few pixels per second. Sample it at 12 Hz on
  // visible surfaces to avoid a style/compositing update per 240 Hz display frame.
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const forced=matchMedia("(forced-colors: active)");
  let tree, intersect, resize, timer, last=0, elapsed=0, animated=[];
  function step() {
    const now=performance.now();
    elapsed+=Math.min(now-last,160);
    last=now;
    for(const item of animated)item.currentTime=elapsed;
  }
  function pauseClock() {
    if(timer!==undefined)clearInterval(timer);
    timer=undefined;
    animated=[];
  }
  function visibility(){
    pauseClock();
    if(document.hidden||html.dataset.motion==="reduce"||reduced.matches||forced.matches)return;
    for(const {scene,visible} of owned.values()){
      if(!visible||!scene.isConnected||scene.dataset.ocCourtZone==="gap")continue;
      for(const item of scene.getAnimations({subtree:true})){
        if(!item.animationName?.startsWith("oc-court-"))continue;
        item.pause();
        item.currentTime=elapsed;
        animated.push(item);
      }
    }
    if(animated.length){last=performance.now();timer=setInterval(step,84);}
  }
  function mount(host,zone){
    if(!host.isConnected || owned.has(host))return;
    const scene=createScene(zone);
    const record={scene,visible:true};
    owned.set(host,record);
    host.append(scene);
    if(zone!=="gap"){intersect.observe(host);resize.observe(host);}
    
  }
  function scan(node){
    if(node.nodeType!==1 || node.closest(".oc-court-scene"))return;
    for(const [zone,sel] of targets){
      if(node.matches(sel))mount(node,zone);
      for(const host of node.querySelectorAll(sel))mount(host,zone);
    }
  }
  function stop(){
    pauseClock();
    tree?.disconnect();tree=undefined;
    resize?.disconnect();resize=undefined;
    reduced.removeEventListener("change",visibility);
    forced.removeEventListener("change",visibility);
    intersect?.disconnect();intersect=undefined;
    document.removeEventListener("visibilitychange",visibility);
    for(const {scene} of owned.values())scene.remove();
    owned.clear();
  }
  function select(){
    if(html.dataset.theme!==id){if(tree)stop();return;}
    if(tree){visibility();return;}
    if(!document.body)return;
    resize=new ResizeObserver(visibility);
    reduced.addEventListener("change",visibility);
    forced.addEventListener("change",visibility);
    intersect=new IntersectionObserver(entries=>{
      for(const entry of entries){const record=owned.get(entry.target);if(record)record.visible=entry.isIntersecting;}
      visibility();
    });
    tree=new MutationObserver(changes=>{
      if(html.dataset.theme!==id)return;
      let lost=false;
      for(const [host,{scene}] of owned){
        if(host.isConnected && scene.parentNode===host && host.matches(anchors))continue;
        intersect.unobserve(host); resize.unobserve(host); scene.remove(); owned.delete(host); lost=true;
      }
      if(lost)visibility();
      for(const change of changes){
        for(const node of change.addedNodes)scan(node);
        const target=change.target;
        if(target.nodeType===1 && !owned.has(target) && target.matches(anchors))scan(target);
      }
    });
    document.addEventListener("visibilitychange",visibility);
    tree.observe(document.body,{subtree:true,childList:true});
    scan(document.body);
  }
  // One root observer stays idle to hear the next native selection, including hover preview.
  const selector=new MutationObserver(select);
  selector.observe(html,{attributes:true,attributeFilter:["data-theme","data-motion"]});
  select();
  return ()=>{selector.disconnect();stop();};
}
module.exports=Plugin.define({setup(ctx){ctx.add(Theme,theme);ctx.add(Style,css);return lifecycle();}});
