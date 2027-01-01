"use strict";
const english = document.documentElement.lang === "en";
const localize = (zh, en) => english ? en : zh;
const currentLanguage = localize("zh","en");
const routes = new Map();
let sceneOnSwitch = null;

function shareLink(id) {
  const button = document.createElement("button");
  button.className = "share-link";
  const label = localize("复制链接","Copy link");
  button.textContent = label;
  button.setAttribute("aria-live","polite");
  button.onclick = async () => {
    const target = new URL(english ? "en.html" : "./?lang=zh",location.href);
    target.hash = id;
    if (location.protocol === "file:") target.pathname = location.pathname;
    try {
      await navigator.clipboard.writeText(target.href);
      button.textContent = localize("已复制","Copied");
      setTimeout(()=>button.textContent = label,1800);
    } catch {
      const box = document.createElement("input");
      box.value = target.href;
      box.readOnly = true;
      box.setAttribute("aria-label",label);
      button.replaceWith(box);
      box.select();
    }
  };
  return button;
}

function registerReader(id, section, modal, open) {
  const hash = "#"+id;
  routes.set(hash,{modal,section,open});
  modal.addEventListener("close",()=>{
    if (location.hash===hash) history.replaceState(null,"","#"+section);
  });
  return () => {
    if(location.hash!==hash) history.replaceState(null,"",hash);
    open();
  };
}
// Route old bookmarks to their original project or paper.
const oldLinks = {
  "#notes": "#research",
  "#note-click-time": "#taac-results",
  "#note-attention": "#paper-maskrec",
  "#note-subspaces": "#paper-fiuni"
};
function visitReader() {
  const target = oldLinks[location.hash];
  if (target) {
    history.replaceState(null,"",target);
    if (target === "#research") document.getElementById("research").scrollIntoView({behavior:"instant"});
  }
  const entry = routes.get(location.hash);
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
  if (!entry) return;
  document.getElementById(entry.section).scrollIntoView({behavior:"instant"});
  entry.open();
}
window.addEventListener("hashchange",visitReader);
document.addEventListener("DOMContentLoaded",()=>{
  if(routes.has(location.hash) || oldLinks[location.hash]) visitReader();
});

(() => {
  const url = new URL(location.href);
  const nav = document.querySelector("nav");
  const menu = document.getElementById("menu");
  const switcher = document.getElementById("language");
  const setMenu = open => {
    menu.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("opened",open);
  };
  menu.onclick = () => setMenu(!nav.classList.contains("opened"));
  document.addEventListener("click",e=>{
    if (!nav.contains(e.target) || e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && nav.classList.contains("opened")) {
      setMenu(false);
      menu.focus();
    }
  });
  nav.addEventListener("focusout",e=>{ if(!nav.contains(e.relatedTarget)) setMenu(false); });
  try {
    if (!english && url.searchParams.get("lang")!=="zh" && localStorage.getItem("zhz-language")==="en") {
      location.replace(new URL("en.html"+url.search+url.hash,url));
      return;
    }
    if (url.searchParams.get("lang")==="zh" || english) localStorage.setItem("zhz-language",currentLanguage);
    if (sessionStorage.getItem("zhz-switch")) {
      const state = sessionStorage.getItem("zhz-switch");
      sessionStorage.removeItem("zhz-switch");
      document.documentElement.classList.add("translated");
      sceneOnSwitch = JSON.parse(state);
      if (sceneOnSwitch?.paused) {
        document.documentElement.classList.add("paused");
        const motion = document.getElementById("motion");
        motion.title = localize("播放动画","Play animation");
        motion.setAttribute("aria-label",motion.title);
      }
    }
  } catch {}
  if ((!location.hash || location.hash==="#home") && !document.documentElement.classList.contains("translated")) {
    const root=document.documentElement;
    root.classList.add("opening");
    setTimeout(()=>root.classList.remove("opening"),3000);
  }
  switcher.addEventListener("click",e=>{
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const to = new URL(switcher.href);
    const active = document.querySelector('nav a[aria-current]');
    to.hash = routes.has(location.hash) ? location.hash : active?.hash || location.hash;
    try {
      localStorage.setItem("zhz-language",localize("en","zh"));
      const root = document.documentElement;
      sessionStorage.setItem("zhz-switch", JSON.stringify({
        paused:root.classList.contains("paused"),
        season:document.getElementById("auto-season").getAttribute("aria-pressed")==="false" ? root.dataset.season : null,
        night:root.classList.contains("night")
      }));
    } catch {}
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("paused");
    if (!quiet) document.body.classList.add("switching");
    setTimeout(()=>location.assign(to),quiet ? 0 : 135);
  });
  window.addEventListener("pageshow",()=>document.body.classList.remove("switching"));
})();