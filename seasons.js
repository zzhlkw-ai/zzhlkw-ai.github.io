(() => {
  const year = ["spring", "summer", "autumn", "winter"];
  // Approximate daylight hours for northern mid-latitudes, in local minutes.
  const daylight = { spring:[360,1110], summer:[330,1170], autumn:[390,1080], winter:[420,1020] };
  function localScene(now) {
    const season = year[Math.floor(((now.getMonth()+10)%12)/3)];
    const minutes = now.getHours()*60 + now.getMinutes();
    const [dawn, dusk] = daylight[season];
    return { season, night:minutes < dawn || minutes >= dusk };
  }

  const root = document.documentElement;
  const seasonButtons = [...document.querySelectorAll("button[data-season]")];
  const auto = $("#auto-season");
  const theme = $("#theme");
  const landscape = $(".land");
  const weather = $(".weather");
  const svgNS = "http://www.w3.org/2000/svg";
  const compact = matchMedia("(max-width:760px)");

  // Tint foliage independently of the warmer sky and cottage. Keep the paper grain.
  const grades = {
    spring:[
      "0.88 0.12 0 0 .03   0 1 .03 0 .09   .22 0 .83 0 .06",
      ".94 0 0 0 .05   .07 .9 0 0 .01   .15 -.06 .98 0 .06"
    ],
    autumn:[
      ".62 .55 0 0 .23   .28 .74 0 0 -.04   .14 0 .42 0 .015",
      "1 .03 0 0 .01   .19 .84 0 0 -.035   .02 0 .77 0 .01"
    ],
    winter:[
      ".64 .42 .12 0 .13   .38 .66 .09 0 .25   .26 .55 .32 0 .34",
      "1.2 .61 .14 0 -.85   .28 .84 .12 0 -.04   .23 .44 .36 0 .24"
    ]
  };
  function svgNode(name, attrs, parent) {
    const node = document.createElementNS(svgNS,name);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    parent.append(node);
    return node;
  }
  for (const [season, [field,sky]] of Object.entries(grades)) {
    const filter = svgNode("filter", { id:"grade-"+season, x:0, y:0, width:"100%", height:"100%",
      "color-interpolation-filters":"sRGB" }, $(".symbols defs"));
    const matrix = (values,result) => svgNode("feColorMatrix", { in:"SourceGraphic", values, result },filter);
    matrix(field+" 0 0 0 1 0","land");
    matrix(sky+" 0 0 0 1 0","sky");
    matrix("0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 -6 0 0 -.48","warm");
    svgNode("feComposite",{in:"sky",in2:"warm",operator:"in",result:"dusk"},filter);
    svgNode("feComposite",{in:"dusk",in2:"land",operator:"over",result:"graded"},filter);
    if (season === "winter") {
      const frost = filter.cloneNode(true);
      frost.id="grade-frost";
      filter.after(frost);
      // Keep the sunset warm only during daylight.
      matrix("1 0 0 0 0  0 1 0 0 .11  0 0 1 0 .09  8 -8 0 0 -4.17","sun");
      svgNode("feComposite",{in:"sun",in2:"graded",operator:"over"},filter);
    }
  }

  // Place paper blossoms and leaves on the trees in both compositions.
  const blossom = "M0 -3C-15 -22 -24 2 -8 1C-25 14 -2 21 0 8C7 25 23 6 9 3C28 -4 12 -21 5 -7C8 -21 -11 -21 0 -3Z";
  const maple = "M-1 19 -1 10 -13 12 -10 7 -19 -2 -11 -1 -12 -8 -5 -4 0 -18 5 -5 12 -9 11 -1 19 -3 10 7 13 12 1 10 1 19Z";
  const trees = [
    [$(".horizontal .canopy"),[[213,609,122,85],[1461,657,28,37],[1720,628,38,52]]],
    [$(".vertical .canopy"),[[132,1178,96,77],[676,1219,27,36],[868,1178,37,52]]]
  ];
  for (const [group, shapes] of trees) {
    for (const [index,[x,y,rx,ry]] of shapes.entries()) {
      const branch = svgNode("g", {class:["near-tree","little-tree","far-tree"][index]}, group);
      const count = rx>80 ? 64 : 13;
      for (let n=0; n<count; n++) {
        const angle = n*2.4, r = Math.sqrt((n+.5)/count);
        const cx=x + Math.cos(angle)*rx*r, cy=y + Math.sin(angle)*ry*r;
        const size=(rx>80 ? .82 : .44)*(.49+.73*Math.random());
        svgNode("path", {d:blossom,
          transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${n*41}) scale(${size.toFixed(2)})`},branch);
      }
    }
  }

  function particles(season) {
    weather.replaceChildren();
    if (season==="summer" || reducedMotion.matches) return;
    const snow = season==="winter";
    const count = compact.matches ? (snow ? 22 : 12) :
      (snow ? 82 : season==="spring" ? 38 : 27);
    const fragment = document.createDocumentFragment();
    for (let i=0; i<count; i++) {
      const flake = document.createElement("i");
      const depth = Math.random();
      const seconds = (snow ? 18 : 15) - depth*8 + Math.random()*3;
      const size = (snow ? 2+depth*4 : 8+depth*11) * (compact.matches ? .77 : 1);
      flake.style.left = Math.random()*112-10 + "%";
      flake.style.setProperty("--diameter",size.toFixed(1)+"px");
      flake.style.setProperty("--duration",seconds.toFixed(1)+"s");
      flake.style.setProperty("--delay",(-Math.random()*seconds).toFixed(1)+"s");
      flake.style.setProperty("--sway",(12+Math.random()*47).toFixed(1)+"px");
      flake.style.setProperty("--weight",(.32+.59*depth).toFixed(2));
      fragment.append(flake);
    }
    weather.append(fragment);
  }

  let manual = year.includes(sceneOnSwitch?.season)
    ? {season:sceneOnSwitch.season, night:!!sceneOnSwitch.night} : null;
  let lastGrade;
  function update() {
    const {season,night} = manual || localScene(new Date());
    const grade = season==="winter" && night ? "frost" : season;
    if (lastGrade !== grade) {
      if (lastGrade && !reducedMotion.matches && !root.classList.contains("paused") && landscape.animate) {
        const before = landscape.cloneNode(true);
        landscape.after(before);
        before.animate([{opacity:1},{opacity:0}],{duration:650,easing:"ease-in-out"}).onfinish = () => before.remove();
      }
      landscape.style.filter = season==="summer" ? "none" : "url(#grade-"+grade+")";
      lastGrade = grade;
    }
    if (root.dataset.season !== season) {
      root.dataset.season = season;
      if (season==="spring" || season==="autumn") {
        document.querySelectorAll(".canopy path").forEach(node => node.setAttribute("d",season==="spring" ? blossom : maple));
      }
      particles(season);
      for (const button of seasonButtons)
        button.setAttribute("aria-pressed",String(button.dataset.season === season));
    }
    const changed = root.classList.contains("night") !== night;
    root.classList.toggle("night", night);
    if (changed) poster.dispatchEvent(new Event("lightchange"));
    theme.title = night ? localize("切换到白天", "Switch to daylight") : localize("切换到星夜", "Switch to night");
    theme.setAttribute("aria-label",theme.title);
    auto.setAttribute("aria-pressed",String(!manual));
  }
  function select(change) {
    manual = {season:root.dataset.season,night:root.classList.contains("night"),...change};
    update();
  }
  seasonButtons.forEach(button => button.addEventListener("click", () => select({season:button.dataset.season})));
  theme.addEventListener("click", () => select({night:!root.classList.contains("night")}));
  auto.addEventListener("click", () => { manual=null; update(); });
  const refresh = () => particles(root.dataset.season);
  compact.addEventListener("change",refresh);
  reducedMotion.addEventListener("change",refresh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) update(); });
  setInterval(() => { if (!manual && !document.hidden) update(); }, 30000);
  update();
})();
