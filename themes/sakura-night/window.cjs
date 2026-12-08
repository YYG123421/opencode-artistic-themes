"use strict";
// Builds into one GUI-only contribution. No server hooks, file reads, network or persistent storage.
const { Plugin, Style, Theme } = require("@opencode/plugin/gui");
const nightTheme = /* THEME_DATA */ null;
const nightCss = /* CSS_DATA */ null;
const sites = [
  ["home", '[data-slot="home-panel"]'],
  ["welcome", '[data-component="new-session"]'],
  ["landing", 'main .bg-v2-background-bg-base:has(> .m-auto.text-center)'],
  ["gap", '[data-slot="session-header-gap"]'],
];
const anchorSelector = sites.map(site => site[1]).join(",");

function createWindClock() {
  // Both empty margins share the same clock. Slow ambient motion does not
  // need to wake the renderer at a monitor's full 240 Hz.
  const regions = new Map();
  // The lower welcome margin yields to long drafts, zoom and drop-down controls.
  // Measure the composer's outside edge on resize, never inside the animation tick.
  const contentRegions = new Map();
  const contentSize = new ResizeObserver(entries => {
    const changed = new Set();
    for (const entry of entries) {
      const region = contentRegions.get(entry.target);
      if (region) changed.add(region);
    }
    for (const region of changed) fitLower(region);
  });
  function fitLower(region) {
    const data = regions.get(region);
    if (!data?.content || !region.isConnected) return;
    const host = region.parentElement;
    const end = Math.ceil(data.content.getBoundingClientRect().bottom - host.getBoundingClientRect().top + 18);
    region.style.setProperty("--sn-content-end", end + "px");
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = matchMedia("(forced-colors: active)");
  let timer;
  let elapsed = 0;
  let last = 0;

  function suspend() {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
  }
  function tick() {
    const now = performance.now();
    elapsed += Math.min(now - last, 150);
    last = now;
    let count = 0;
    for (const [region, data] of regions) {
      if (!region.isConnected) { forget(region); continue; }
      for (const animation of data.animations) {
        animation.currentTime = elapsed;
        count++;
      }
    }
    if (!count) suspend();
  }
  function refresh() {
    suspend();
    const enabled = !document.hidden && !reduced.matches && !forced.matches &&
      document.documentElement.dataset.motion !== "reduce";
    let count = 0;
    for (const [region, data] of regions) {
      if (!region.isConnected) { forget(region); continue; }
      data.animations = enabled && data.visible
        ? region.getAnimations({ subtree: true }).filter(item => item.animationName?.startsWith("sn-"))
        : [];
      for (const animation of data.animations) {
        animation.pause();
        animation.currentTime = elapsed;
        count++;
      }
    }
    if (count) { last = performance.now(); timer = setInterval(tick, 75); }
  }
  const resize = new ResizeObserver(refresh);
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const data = regions.get(entry.target);
      if (data) data.visible = entry.isIntersecting;
    }
    refresh();
  });
  function forget(region) {
    const data = regions.get(region);
    if (data?.content) {
      for (const target of [data.content, data.host]) {
        contentSize.unobserve(target);
        contentRegions.delete(target);
      }
    }
    regions.delete(region);
    resize.unobserve(region);
    visibility.unobserve(region);
  }
  reduced.addEventListener("change", refresh);
  forced.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  return {
    add(region) {
      if (region.dataset.site === "gap") return;
      const host = region.parentElement;
      let content;
      if (region.dataset.site === "welcome" && region.dataset.zone === "lower") {
        const composer = host.querySelector('[data-slot="new-session-composer"]');
        if (composer) {
          content = composer;
          while (content.parentElement && content.parentElement !== host) content = content.parentElement;
        }
      }
      regions.set(region, { visible: false, animations: [], content, host });
      if (content) {
        for (const target of [content, host]) {
          contentRegions.set(target, region);
          contentSize.observe(target);
        }
        fitLower(region);
      }
      resize.observe(region);
      visibility.observe(region);
    },
    refresh,
    dispose() {
      suspend();
      resize.disconnect();
      contentSize.disconnect();
      contentRegions.clear();
      visibility.disconnect();
      regions.clear();
      reduced.removeEventListener("change", refresh);
      forced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    },
  };
}

function addArtZone(host, site, zone, clock) {
  const art = document.createElement("div");
  art.className = "sn-art";
  art.dataset.site = site;
  art.dataset.zone = zone;
  art.setAttribute("aria-hidden", "true");
  art.inert = true;
  const branch = document.createElement("span");
  branch.className = zone === "lower" ? "sn-branch-lower" : "sn-branch";
  art.append(branch);
  if (site !== "gap") {
    const petals = document.createElement("span");
    petals.className = "sn-petals";
    const count = zone === "lower" ? 4 : 12;
    for (let i = 0; i < count; i++) petals.append(document.createElement("i"));
    art.append(petals);
  }
  host.append(art);
  clock.add(art);
}

function addArt(host, site, clock) {
  if (host.querySelector(":scope > .sn-art")) return;
  addArtZone(host, site, "upper", clock);
  if (site !== "gap") addArtZone(host, site, "lower", clock);
}

function mountRegion(root, clock) {
  if (root.nodeType !== 1 || root.closest(".sn-art")) return;
  for (const [site, selector] of sites) {
    if (root.matches(selector)) addArt(root, site, clock);
    if (root.firstElementChild) root.querySelectorAll(selector).forEach(host => addArt(host, site, clock));
  }
}

function attachDecorations() {
  const html = document.documentElement;
  let active = false;
  let clock;
  // Scan only added elements. Streaming plain text never schedules a document-wide scan.
  const tree = new MutationObserver(changes => {
    for (const change of changes) {
      for (const node of change.addedNodes) mountRegion(node, clock);
      if (change.target.nodeType === 1 && change.target.matches(anchorSelector)) {
        for (const [site, selector] of sites) if (change.target.matches(selector)) addArt(change.target, site, clock);
      }
    }
  });
  function stop() {
    tree.disconnect();
    clock?.dispose();
    clock = undefined;
    document.querySelectorAll(".sn-art").forEach(node => node.remove());
    active = false;
  }
  function sync() {
    const selected = html.dataset.theme === "sakura-night-studio:sakura-night";
    if (!selected) { if (active) stop(); return; }
    if (active) { clock.refresh(); return; }
    if (!document.body) return;
    active = true;
    clock = createWindClock();
    mountRegion(document.body, clock);
    tree.observe(document.body, { childList: true, subtree: true });
  }
  const selection = new MutationObserver(sync);
  selection.observe(html, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });
  sync();
  return () => { selection.disconnect(); stop(); };
}

module.exports = Plugin.define({
  setup(ctx) {
    ctx.add(Theme, nightTheme);
    ctx.add(Style, nightCss);
    return attachDecorations();
  },
});
