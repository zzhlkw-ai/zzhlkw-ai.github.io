(() => {
  const root = document.documentElement;
  function toggle(selector, className, on, off) {
    const button = $(selector);
    button.addEventListener("click", () => {
      const enabled = root.classList.toggle(className);
      button.title = enabled ? off : on;
      button.setAttribute("aria-label", button.title);
      if (className === "paused") render();
    });
  }
  toggle("#motion", "paused", localize("暂停动画", "Pause animation"), localize("播放动画", "Play animation"));

  // Build the flight in screen coordinates. The plane and its dashed wake share a curve.
  const air = $(".air");
  let alternate = false;
  function plotFlight() {
    const w = scene.clientWidth;
    const h = scene.clientHeight;
    const pt = (x,y) => Math.round(w*x) + " " + Math.round(h*y);
    const route = alternate
      ? `M -45 ${h*.58} C ${pt(.28,.45)} ${pt(.29,.65)} ${pt(.52,.55)} S ${pt(.81,.29)} ${w+80} ${h*.35}`
      : w/h < 1.25
      ? `M -54 ${h*.42} C ${pt(.24,.32)} ${pt(.5,.56)} ${pt(.79,.44)} S ${pt(1,.37)} ${w+100} ${h*.33}`
      : `M -80 ${h*.49} C ${pt(.13,.34)} ${pt(.22,.32)} ${pt(.38,.46)} S ${pt(.66,.6)} ${pt(.76,.39)} S ${pt(.92,.28)} ${w+130} ${h*.22}`;
    air.querySelectorAll("path").forEach(path => path.setAttribute("d", route));
    air.querySelector(".plane").style.offsetPath = 'path("' + route + '")';
  }
  new ResizeObserver(plotFlight).observe(scene);
  plotFlight();
  const plane = air.querySelector(".plane");
  function flightAnimations() {
    return air.getAnimations({subtree:true}).filter(a=>["glide","wake"].includes(a.animationName));
  }
  function setSpeed(rate) {
    for (const animation of flightAnimations()) animation.updatePlaybackRate(rate);
  }
  // Slow the moving target down under the cursor. A keyboard focus must remain in view.
  plane.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") setSpeed(.25); });
  plane.addEventListener("pointerleave", () => setSpeed(1));
  plane.addEventListener("focus", () => {
    if (!plane.matches(":focus-visible")) return;
    for (const animation of flightAnimations()) {
      animation.currentTime = animation.effect.getTiming().duration * .24;
      animation.pause();
    }
  });
  plane.addEventListener("blur", () => {
    for (const animation of flightAnimations()) animation.play();
  });
  plane.addEventListener("click", () => {
    alternate = !alternate;
    plotFlight();
    for (const animation of flightAnimations()) {
      animation.playbackRate = 1;
      animation.currentTime = animation.effect.getTiming().duration * (scene.clientWidth < 700 ? .145 : .099);
      animation.play();
    }
  });

  const sky = $(".sky");
  const smallSky = matchMedia("(max-width:760px), (pointer:coarse)").matches;
  for (let n=0; n<(smallSky ? 34 : 80); n++) {
    const point = document.createElement("i");
    const star = n >= (smallSky ? 10 : 21);
    if (star) point.className = "star";
    point.style.left = Math.random()*100 + "%";
    point.style.top = (star ? Math.random()*49 : 81 + Math.random()*19) + "%";
    point.style.setProperty("--time", 2 + Math.random()*4 + "s");
    point.style.setProperty("--delay", -Math.random()*8 + "s");
    point.style.setProperty("--size", (star ? 1 : 2) + Math.random()*1.9 + "px");
    sky.append(point);
  }

  // Avoid running offscreen loops. Never leave content hidden while waiting for a callback.
  const scenes = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle("asleep", !entry.isIntersecting);
  });
  document.querySelectorAll(".poster,.illustration,.landing").forEach(node => scenes.observe(node));

  const reveal = new IntersectionObserver(entries => {
    let step = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      reveal.unobserve(node);
      if (reducedMotion.matches || root.classList.contains("paused") || node.matches(":focus-within")) continue;
      node.style.setProperty("--wait", Math.min(step++,4)*65 + "ms");
      node.classList.add("entering");
      const done = event => {
        if (event.target !== node) return;
        node.classList.remove("entering");
        node.removeEventListener("animationend", done);
      };
      node.addEventListener("animationend", done);
    }
  }, { rootMargin:"0px 0px 38px 0px" });
  document.querySelectorAll(".illustration, .spread:not(.about) h2, .papers li, #projects li, #campus-results, #jobs li, #contact")
    .forEach(node => reveal.observe(node));
})();
