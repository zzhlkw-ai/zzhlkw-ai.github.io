"use strict";
const $ = selector => document.querySelector(selector);
const dialog = $("dialog");

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

document.title = profile.name + " · " + profile.role;
document.querySelectorAll("[data-name]").forEach(node => node.textContent = profile.name);
const mailto = "mailto:" + profile.email;
$(".email").href = mailto;
$(".email").title = profile.email;
$("[data-email]").href = mailto;
$("[data-email]").textContent = profile.email;
$("#focus").textContent = profile.role;
$(".github").href = profile.github;
$("#year").textContent = new Date().getFullYear();
$("#intro").textContent = profile.intro;
$("#school").append(profile.school, element("span", profile.college));
for (const item of profile.education) {
  const li = document.createElement("li");
  li.append(element("span", item.degree), element("span", item.period));
  if (item.note) li.append(element("small", item.note));
  $("#degrees").append(li);
}

for (const job of profile.internships) {
  const title = element("h3", job.company);
  if (job.team) title.append(element("span", job.team));
  title.append(element("small", job.period));
  const li = document.createElement("li");
  li.append(title, element("p", job.description));
  $("#jobs").append(li);
}

for (const project of projects) {
  const item = document.createElement("li");
  const title = element("h3", project.title);
  title.append(element("span", project.venue));
  const results = document.createElement("div");
  results.className = "results";
  results.append(element("strong", project.award), ...project.stages.map(text => element("span", text)));
  const links = document.createElement("div");
  links.className = "links";
  const more = element("button", localize("实验结果", "Results"));
  more.setAttribute("aria-haspopup", "dialog");
  more.onclick = () => showExperiments(project);
  const repo = element("a", localize("项目代码", "Code"));
  repo.href = project.repo;
  repo.target = "_blank";
  repo.rel = "noopener noreferrer";
  links.append(more, repo);
  item.append(title, element("p", project.summary), element("p", project.method), results, links);
  $("#projects").append(item);
}

function showExperiments(project) {
  $("#detail-title").textContent = project.title + localize(" · 实验结果", " · Results");
  $("[data-readme]").href = project.repo + localize("/blob/main/README_zh.md", "/blob/main/README_en.md");
  $("tbody").replaceChildren();
  $("dl").replaceChildren();
  for (const exp of project.experiments) {
    const row = document.createElement("tr");
    row.append(element("th", exp.model), element("td", exp.valid ?? "—"), element("td", exp.test));
    $("tbody").append(row);
    $("dl").append(element("dt", exp.model), element("dd", exp.detail));
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

let feedbackTimer;
$("#copy").onclick = async () => {
  const feedback = $("#feedback");
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(profile.email);
    feedback.textContent = localize("邮箱地址已复制", "Email copied");
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("#contact [data-email]"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = localize("已选中邮箱地址，请手动复制", "Email selected. Copy it manually.");
  }
  feedbackTimer = setTimeout(() => feedback.textContent = "", 3200);
};

// Scroll uses document coordinates measured only when the layout changes.
const scene = $(".scene");
const poster = $(".poster");
const target = $(".target");
const bio = $(".bio");
const brand = $(".brand");
const controls = [...poster.querySelectorAll(".scroll,#motion,.seasons,.controls,.air")];
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = links.map(link => $(link.hash));
const route = $(".route");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const portraitPhone = matchMedia("(max-width:760px) and (orientation:portrait)");
const clamp = x => Math.max(0, Math.min(1, x));
let layout, frame, lastT, currentLink, lastReveal, lastPercent;

function measure() {
  const box = target.getBoundingClientRect();
  const screen = scene.getBoundingClientRect();
  const y = window.scrollY;
  const phone = portraitPhone.matches;
  const scale = box.width / screen.width;
  layout = {
    phone, scale,
    duration: Math.max(1, $("#about").offsetTop),
    insets: [box.top-screen.top, screen.right-box.right, screen.bottom-box.bottom, box.left-screen.left],
    crop: Math.max(0, screen.height - box.height/scale),
    tops: sections.map(node => node.getBoundingClientRect().top + y),
    routeTop: route.getBoundingClientRect().top + y,
    height: document.documentElement.scrollHeight
  };
  lastT = undefined;
  poster.classList.toggle("mobile-frame", phone);
  if (phone) {
    poster.style.removeProperty("inset");
    poster.style.removeProperty("--t");
    poster.style.removeProperty("--mix");
  } else {
    poster.style.removeProperty("transform");
    poster.style.removeProperty("clip-path");
  }
  render();
}

function drawHero(t) {
  if (t === lastT) return;
  lastT = t;
  const {phone, insets, scale, crop} = layout;
  if (phone) {
    // Keep the filtered painting at a constant resolution. Crop around the cottage.
    const zoom = 1 + (scale-1)*t;
    const cut = crop*t/zoom*scale;
    const upper = cut*.76;
    const dy = insets[0]*t - upper*zoom;
    poster.style.transform = `translate3d(${insets[3]*t}px,${dy}px,0) scale(${zoom})`;
    poster.style.clipPath = `inset(${upper}px 0 ${cut-upper}px round ${22*t/zoom}px)`;
  } else {
    poster.style.inset = insets.map(d => d*t + "px").join(" ");
    poster.style.setProperty("--t",t);
    poster.style.setProperty("--mix",clamp((t-.53)*2.2));
  }
  poster.style.setProperty("--fade",clamp(1-t*3.5));
  const show = clamp((t-.72)/.28);
  bio.toggleAttribute("inert", show === 0);
  bio.style.opacity = show;
  bio.style.transform = show > 0 && show < 1 ? `translateY(${24*(1-show)}px)` : "none";
  if (controls[0].inert !== (t > .26)) {
    for (const control of controls) control.inert = t > .26;
  }
}

function render() {
  const y = window.scrollY;
  const h = window.innerHeight;
  const progress = clamp(y/layout.duration);
  const t = reducedMotion.matches || document.documentElement.classList.contains("paused")
    ? Number(progress > .5) : progress*progress*(3-2*progress);
  drawHero(t);
  const percent = Math.round(100*clamp(y/Math.max(1,layout.height-h)));
  if (lastPercent !== percent) {
    lastPercent = percent;
    brand.style.setProperty("--progress", percent+"%");
  }
  const reveal = clamp((y+h-layout.routeTop)/(h*.65));
  if (reveal !== lastReveal) {
    lastReveal = reveal;
    route.style.setProperty("--reveal",reveal);
  }
  const active = y+h >= layout.height-2 ? links.at(-1) :
    links.findLast((_,i) => layout.tops[i] <= y+h*.44);
  if (active !== currentLink) {
    currentLink?.removeAttribute("aria-current");
    active?.setAttribute("aria-current","location");
    currentLink = active;
  }
}
function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(() => {
    frame = null;
    render();
  });
}
// A restored page can still have a pending frame from before navigation.
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  cancelAnimationFrame(frame);
  frame = null;
  measure();
  scheduleRender();
});
window.addEventListener("scroll",scheduleRender,{passive:true});
window.addEventListener("scrollend",scheduleRender);
// Browser toolbars can resize the visual viewport without changing the 100svh scene.
window.addEventListener("resize",scheduleRender);
portraitPhone.addEventListener("change",measure);
reducedMotion.addEventListener("change",scheduleRender);
const layoutObserver = new ResizeObserver(measure);
for (const node of [document.body, scene, target, bio, route, ...document.querySelectorAll("main > section")]) {
  layoutObserver.observe(node);
}
measure();
