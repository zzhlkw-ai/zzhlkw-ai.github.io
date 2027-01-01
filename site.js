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
const contactLinks = $(".bio .links");
const heroTitle = $(".heading");
const brand = $(".brand");
const controls = [...poster.querySelectorAll(".scroll,#motion,.seasons,.controls,.air")];
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = links.map(link => $(link.hash));
const route = $(".route");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const portraitPhone = matchMedia("(max-width:760px) and (orientation:portrait)");
const clamp = x => Math.max(0, Math.min(1, x));
function smoothStep(from, to, value) {
  const x = clamp((value-from)/(to-from));
  return x*x*(3-2*x);
}

let layout, frame, lastProgress, lastTime, currentLink, lastReveal, lastPercent;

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
  lastProgress = undefined;
  poster.classList.toggle("mobile-frame", phone);
  if (phone) {
    poster.style.removeProperty("inset");
    poster.style.removeProperty("--t");
    poster.style.removeProperty("--mix");
  } else {
    heroTitle.style.removeProperty("translate");
    poster.style.removeProperty("transform");
    poster.style.removeProperty("clip-path");
  }
  render();
}

function drawHero(progress) {
  if (progress === lastProgress) return;
  lastProgress = progress;
  const t = smoothStep(0, 1, progress);
  const {phone, insets, scale, crop} = layout;
  if (phone) {
    // Keep the filtered painting at a constant resolution. Crop around the cottage.
    const zoom = 1 + (scale-1)*t;
    const cut = crop*t/zoom*scale;
    const upper = cut*.76;
    const dy = insets[0]*t - upper*zoom;
    // Keep the name clear of the moving crop while it fades.
    heroTitle.style.translate = "0 " + upper*.65 + "px";
    poster.style.transform = `translate3d(${insets[3]*t}px,${dy}px,0) scale(${zoom})`;
    poster.style.clipPath = `inset(${upper}px 0 ${cut-upper}px round ${22*t/zoom}px)`;
  } else {
    poster.style.inset = insets.map(d => d*t + "px").join(" ");
    poster.style.setProperty("--t",t);
    poster.style.setProperty("--mix",smoothStep(.53, .98, t));
  }
  const fade = 1 - smoothStep(0, .32, progress);
  poster.style.setProperty("--fade",fade);
  heroTitle.style.opacity = 1 - smoothStep(.04, .4, progress);
  if (controls[0].inert !== (fade === 0)) {
    for (const control of controls) control.inert = fade === 0;
  }

  // On phones the text follows the lower edge of the painting, never behind it.
  const show = phone ? smoothStep(.4, .89, progress) : smoothStep(.64, .98, progress);
  const offset = phone ? insets[2]*(1-t) : 24*(1-show);
  bio.toggleAttribute("inert", show === 0);
  bio.style.opacity = show;
  bio.style.transform = show > 0 && offset > 0 ? `translateY(${offset}px)` : "none";
  const linksVisible = smoothStep(phone ? .59 : .7, 1, progress);
  contactLinks.toggleAttribute("inert", linksVisible === 0);
  contactLinks.style.opacity = linksVisible;
}

function render(now) {
  const y = window.scrollY;
  const h = window.innerHeight;
  const progress = clamp(y/layout.duration);
  const still = reducedMotion.matches || document.documentElement.classList.contains("paused");
  let position = still ? Number(progress > .5) : progress;
  if (layout.phone && !still && now && lastProgress != null && progress !== lastProgress) {
    // Damp uneven touch samples for ~32 ms. Pull the lag to zero at both anchors.
    const dt = lastTime == null ? 16 : Math.min(50, now-lastTime);
    const limit = Math.min(.08, progress, 1-progress);
    const lag = (lastProgress-progress)*Math.exp(-dt/32);
    if (Math.abs(lag) > .0005 && limit > 0) {
      position += Math.max(-limit, Math.min(limit, lag));
      scheduleRender();
    }
  }
  lastTime = now;
  drawHero(position);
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
  if (!frame) frame = requestAnimationFrame(now => {
    frame = null;
    render(now);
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
