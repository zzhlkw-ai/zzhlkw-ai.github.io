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

// Measure the final illustration box again if the viewport or type changes.
const scene = $(".scene");
const poster = $(".poster");
const target = $(".target");
const bio = $(".bio");
const scrollLink = $(".scroll");
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = x => Math.max(0, Math.min(1, x));
let endBox, frame;
function measure() {
  const box = target.getBoundingClientRect();
  const screen = scene.getBoundingClientRect();
  endBox = [box.top - screen.top, screen.right - box.right, screen.bottom - box.bottom, box.left - screen.left];
  render();
}

function render() {
  frame = null;
  const progress = clamp(window.scrollY / Math.max(1, $("#about").offsetTop));
  const t = reducedMotion.matches || document.documentElement.classList.contains("paused")
    ? Number(progress > 0.5) : progress * progress * (3 - 2 * progress);
  poster.style.inset = endBox.map(d => d*t + "px").join(" ");
  poster.style.setProperty("--t", t);
  poster.style.setProperty("--fade", clamp(1 - t*3.5));
  poster.style.setProperty("--mix", clamp((t - 0.53)*2.2));
  bio.style.setProperty("--show", clamp((t - 0.65)/0.35));
  bio.inert = t < 0.72;
  scrollLink.inert = t > 0.26;
  $("#motion").inert = scrollLink.inert;
  $(".seasons").inert = scrollLink.inert;
  $(".controls").inert = scrollLink.inert;
  $(".air").inert = scrollLink.inert;
  $(".brand").style.setProperty("--progress", 100 * clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + "%");
  const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? links.at(-1) : links.findLast(link =>
    $(link.hash).getBoundingClientRect().top <= innerHeight * 0.44);
  for (const link of links) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(render); }, { passive: true });
window.addEventListener("resize", measure);
reducedMotion.addEventListener("change", render);
new ResizeObserver(measure).observe(scene);
measure();
