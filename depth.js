(() => {
  const root = document.documentElement;
  const world = $(".world");
  const land = $(".land");
  const effects = $(".effects");
  const cottage = $(".cottage");
  const nightSky = $(".sky-touch");
  const lamps = [...document.querySelectorAll(".sky .lit")];
  const bugs = [...document.querySelectorAll(".sky i:not(.star)")];
  const still = () => reducedMotion.matches || root.classList.contains("paused");
  const random = (a,b) => a + Math.random()*(b-a);

  // Reuse the decoded paper textures. The masks overlap in the open sky and fields.
  const originals = [...land.querySelectorAll("img")];
  function syncLayers() {
    if (portraitPhone.matches) {
      land.querySelectorAll(".horizon,.meadow").forEach(layer=>layer.remove());
      return;
    }
    if (land.querySelector(".horizon")) return;
    for (const plane of ["horizon","meadow"]) {
      const layer = document.createElement("div");
      layer.className = plane;
      layer.append(...originals.map(image=>image.cloneNode()));
      land.append(layer);
    }
  }
  syncLayers();
  portraitPhone.addEventListener("change",syncLayers);
  for (const lamp of lamps) {
    const halo = lamp.querySelector("path").cloneNode();
    halo.setAttribute("class","hero-glow");
    halo.style.filter="blur(9px)";
    lamp.prepend(halo);
  }
  function setLight(on) {
    world.classList.toggle("lights-on",on);
    cottage.setAttribute("aria-pressed",String(on));
  }
  cottage.addEventListener("click", () => setLight(!world.classList.contains("lights-on")));
  function syncLight() {
    setLight(root.classList.contains("night"));
  }
  function syncControls() {
    nightSky.hidden = still() || !root.classList.contains("night");
    for (const button of world.querySelectorAll(".grove,.sapling,.shrub")) button.hidden=still();
    if (still()) {
      effects.replaceChildren();
      moveCamera(0,0);
    }
  }
  poster.addEventListener("lightchange",syncLight);
  $("#auto-season").addEventListener("click",syncLight);
  new MutationObserver(syncControls).observe(root,{attributes:true,attributeFilter:["class"]});
  reducedMotion.addEventListener("change",syncControls);

  let pointer = null, queued = false, active = false;
  function moveCamera(x,y) {
    world.style.setProperty("--x", x.toFixed(4));
    world.style.setProperty("--y", y.toFixed(4));
  }
  function camera() {
    queued = false;
    if (portraitPhone.matches) return;
    const progress = clamp(scrollY / layout.duration);
    const moving = !still() && progress < 1;
    if (!moving && !active) return;
    active = moving;
    const rect = poster.getBoundingClientRect();
    const x = pointer ? (pointer.x-rect.left)/rect.width : .5;
    const y = pointer ? (pointer.y-rect.top)/rect.height : .5;
    const weight = moving ? Math.max(0,1-progress*2) : 0;
    const rise = moving ? Math.sin(Math.PI*progress) : 0;
    moveCamera((clamp(x)*2-1)*weight + rise*.25, (clamp(y)*2-1)*weight + rise);
    if (root.dataset.season !== "summer") return;
    const radius = Math.min(134,rect.width*.27);
    for (const bug of bugs) {
      const dx = (parseFloat(bug.style.left)/100-x)*rect.width;
      const dy = (parseFloat(bug.style.top)/100-y)*rect.height-17;
      const d = Math.max(1,Math.hypot(dx,dy));
      const push = pointer && d<radius ? weight*(radius-d)*.82/d : 0;
      bug.style.translate = push ? (dx*push)+"px "+(dy*push)+"px" : "";
    }
  }
  function schedule() {
    if (portraitPhone.matches || (!active && scrollY >= layout.duration)) return;
    if (!queued) { queued = true; requestAnimationFrame(camera); }
  }
  function release() { pointer=null; schedule(); }
  poster.addEventListener("pointermove", event => {
    if (still() || event.pointerType==="touch") return;
    pointer = { x:event.clientX,y:event.clientY };
    schedule();
  },{passive:true});
  poster.addEventListener("pointerleave",release);
  poster.addEventListener("pointercancel",release);
  poster.addEventListener("pointerup",event => { if(event.pointerType !== "mouse") release(); });
  window.addEventListener("blur",release);
  function syncCamera() {
    pointer = null;
    if (portraitPhone.matches) {
      window.removeEventListener("scroll",schedule);
      active = false;
      moveCamera(0,0);
    } else {
      window.addEventListener("scroll",schedule,{passive:true});
      schedule();
    }
  }
  portraitPhone.addEventListener("change",syncCamera);
  syncCamera();
  window.addEventListener("resize",release);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-season"]});

  // All short-lived effects are clipped by the poster, independently of the controls.
  function play(kind,x,y,width,height,frames,duration,delay=0) {
    if (still()) return;
    const node = document.createElement("i");
    node.className = kind;
    Object.assign(node.style,{left:x+"px",top:y+"px",width:width+"px",height:height+"px"});
    if (effects.childElementCount>=96) effects.firstElementChild.remove();
    effects.append(node);
    const animation = node.animate(frames,{duration,delay,fill:"both"});
    animation.onfinish = animation.oncancel = () => node.remove();
  }
  const degrees = angle => angle*180/Math.PI;
  function shoot(event) {
    if (still() || nightSky.hidden) return;
    const box = poster.getBoundingClientRect();
    const x = event.detail ? event.clientX-box.left : box.width*.74;
    const y = event.detail ? event.clientY-box.top : box.height*.19;
    const dx = (x>box.width*.5 ? -1 : 1)*Math.min(415,box.width*.51);
    const dy = Math.min(box.height*.22,Math.abs(dx)*.51);
    const angle = degrees(Math.atan2(dy,dx));
    const length = Math.abs(dx)*.54;
    const frames = [[0,-.26,.05,0],[.25,0,.85,1],[.72,.65,1,.92],[1,1,0,0]]
      .map(([offset,t,size,opacity])=>({offset,opacity,
        transform:`translate(${dx*t}px,${dy*t}px) rotate(${angle}deg) scaleX(${size})`}));
    play("meteor",x-length,y,length,2,frames,940);
    for (let i=0; i<12; i++) {
      const t=i/16;
      play("glint",x+dx*t,y+dy*t,2,2,
        [{opacity:0},{opacity:.96,offset:.14},{opacity:0,transform:"translateY(19px) scale(.25)"}],
        random(380,850),230+t*720);
    }
  }
  nightSky.addEventListener("click",shoot);

  // Launch with an impulse, then let air resistance, gravity and a breeze take over.
  function scatter(event) {
    if (still()) return;
    const bounds=poster.getBoundingClientRect();
    const tree=event.currentTarget.getBoundingClientRect();
    const kind={spring:"petal",summer:"firefly",autumn:"leaf",winter:"snow"}[root.dataset.season];
    const floats=kind==="firefly";
    const count=tree.width>95 ? 24 : 16;
    const unit=Math.min(1,bounds.width/650+.28);
    const fallSpeed = kind==="snow" ? 100 : kind==="petal" ? 131 : 150;
    for (let i=0; i<count; i++) {
      const x=tree.left-bounds.left+tree.width*random(.2,.8);
      const y=tree.top-bounds.top+tree.height*random(.2,.62);
      const size=(kind==="leaf" ? random(14,23) : kind==="petal" ? random(9,17) : random(3,7))*unit;
      const vx=random(-180,200)*unit, vy=random(32,150)*unit;
      const spin=random(-470,470), phase=random(0,6.28);
      const duration=random(1.65,3.1);
      const frames=[];
      for (let k=0;k<=24;k++) {
        const p=k/24, t=p*duration, drag=(1-Math.exp(-2.1*t))/2.1;
        const dx=vx*drag+(Math.sin(t*4+phase)-Math.sin(phase))*16*unit+18*t*unit;
        const dy=floats ? -vy*drag-22*t+12*Math.sin(t*4) : -vy*drag+(t-drag)*fallSpeed*unit;
        const roll=floats ? 0 : Math.sin(t*5+phase)*70;
        const opacity=Math.min(1,p*9,(1-p)*3)*(floats ? .7+.3*Math.sin(t*8+phase) : 1);
        frames.push({opacity,transform:`translate(${dx}px,${dy}px) rotate(${spin*p}deg) rotateX(${roll}deg)`});
      }
      play(kind,x,y,size,size,frames,duration*1000,random(0,155));
    }
  }
  world.querySelectorAll(".grove,.sapling,.shrub").forEach(tree=>tree.addEventListener("click",scatter));
  syncLight();
  syncControls();
})();
