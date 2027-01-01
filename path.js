"use strict";
(() => {
  const campus = profile.school;
  const school = profile.education;
  const jobs = profile.internships;
  const stops = [
    [school[1].degree, school[1].period, campus, profile.college],
    [school[0].degree, school[0].period, campus, profile.college + localize(" · 推荐系统"," · Recommender systems")],
    ...jobs.slice().reverse().map(job=>[job.company,job.period,
      job.company+(job.team ? " · "+job.team : ""), job.description]),
    [localize("预计毕业","Graduation"),"2027.07",localize("硕士预计毕业","Expected graduation"),campus+" · "+profile.college]
  ];
  const drawings=[
    '<path fill="#e5a06d" d="M20 73V43H100V73Z"/><path fill="#ab4b32" d="M14 46L24 33H96L106 46Z"/><path fill="#ffe3ad" d="M37 73V38L60 21L83 38V73Z"/><path fill="#b95237" d="M31 41L60 19L89 41Z"/><circle cx="60" cy="33" r="4" fill="#fff3d0"/><path fill="#545466" d="M53 73V57A7 7 0 0 1 67 57V73ZM26 52h5v10h-5zM89 52h5v10h-5z"/><path d="M44 46v23m32-23v23M60 18V6l13 4-13 4"/>',
    '<path fill="#c78149" d="M21 60Q41 55 57 64Q73 52 99 60L94 73H26Z"/><path fill="#fff1c9" d="M60 68Q46 59 23 63L18 20Q43 17 60 28Q78 17 102 20L97 63Q76 60 60 68Z"/><path fill="none" d="M60 28V68M28 31q14-1 23 5M29 40q14-1 22 5M30 49q13-1 21 5M69 36q12-6 23-5M69 45q10-5 22-5M69 54q10-5 21-5"/><path fill="#dd6844" d="M80 19v30l6-5 5 3 2-30Z"/>',
    '<path fill="#88a6a1" d="M29 73V30L53 22V73ZM68 73V39L94 28V73Z"/><path fill="#ffcd8b" d="M46 73V15L71 9V73Z"/><path d="M51 24l14-3M51 33l14-3M51 42l14-3M51 51l14-3M35 41v22M40 40v23M78 43v20M86 40v23"/><path fill="#cd5b44" d="M54 73V60H64V73Z"/>',
    '<path fill="#e6a273" d="M15 72V37L60 17L105 37V72Z"/><path fill="#fdf1ca" d="M24 72V40H96V72Z"/><path fill="#a44e37" d="M10 37L60 13L110 37L108 42L60 22L12 42Z"/><path fill="#779796" d="M32 72V46H86V72Z"/><path d="M32 52H86M32 58H86M32 64H86"/><path fill="#ffd07c" d="M67 54H86V72H67ZM86 60H99V72H86Z"/><path d="M76 54V60M93 61V65"/>',
    '<path fill="#f7b675" d="M27 70V33Q27 25 35 25H74Q82 25 82 33V70ZM82 41L103 32V65L82 56Z"/><circle cx="40" cy="20" r="13" fill="#e1724c"/><circle cx="68" cy="20" r="13" fill="#dd6240"/><path fill="#fff2cc" d="M48 36L66 47L48 58Z"/><circle cx="40" cy="20" r="4" fill="#fee1a7"/><circle cx="68" cy="20" r="4" fill="#fee1a7"/>',
    '<path fill="#517572" d="M31 33V56Q58 73 89 56V33Z"/><path fill="#374b59" d="M10 30L60 10L110 30L60 51Z"/><path stroke="#cc753e" d="M60 29L98 37V57"/><path fill="#ed9b45" d="M98 53L92 69H104Z"/><path fill="#fce5ae" d="M23 63L61 58Q69 58 68 69L27 74Q22 74 23 63Z"/><path stroke="#ca5034" stroke-width="4" d="M43 62L45 71"/>'
  ];
  const smallTrees = '<path fill="#718667" stroke="none" d="M6 75L12 50L18 75ZM102 75L110 45L118 75Z"/><path fill="#adad71" stroke="none" d="M0 75L5 60L10 75ZM99 75L104 55L109 75Z"/>';
  const track = $(".route"), line = $(".ribbon"), detail = $(".milestone");
  const steps = stops.map(([label,date],i)=>{
    const btn=element("button","");
    btn.className="stop";
    btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 84"><ellipse stroke="none" fill="var(--line)" cx="60" cy="75" rx="58" ry="5"/>'+smallTrees+drawings[i]+'</svg><i></i>';
    btn.append(element("b",label),element("span",date.slice(0,7)));
    btn.addEventListener("click",()=>choose(i));
    btn.addEventListener("keydown",e=>{
      const delta = {ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      if(!delta) return;
      e.preventDefault();
      const next = (i+delta+stops.length)%stops.length;
      steps[next].focus();
      choose(next);
    });
    track.append(btn);
    return btn;
  });
  function choose(i){
    for(const [j,btn] of steps.entries()) btn.setAttribute("aria-pressed",String(j===i));
    const [,date,title,caption]=stops[i];
    const heading=element("h3",title);
    heading.append(element("small",date));
    detail.replaceChildren(heading,element("p",caption));
    if (!reducedMotion.matches && !document.documentElement.classList.contains("paused"))
      detail.animate([{opacity:.25,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:280});
  }
  choose(4);
  function draw(){
    const mobile=matchMedia("(max-width:760px)").matches;
    const locations = mobile ? [[18,21],[50,29],[82,19],[82,70],[50,80],[18,71]] :
      [[8,43],[24.8,61],[41.6,39],[58.4,59],[75.2,40],[92,54]];
    const px=track.clientWidth/100, py=track.clientHeight/100;
    let d="";
    locations.forEach(([x,y],i)=>{
      steps[i].style.left=x+"%";
      steps[i].style.top=y+"%";
      if(!i) d="M"+x*px+" "+y*py;
      else {
        const [a,b]=locations[i-1], mx=(x+a)*px/2;
        d+=mobile&&i===3 ? "C"+[103*px,(b+6)*py,103*px,(y-6)*py,x*px,y*py].join(" ") :
          "C"+[mx,b*py,mx,y*py,x*px,y*py].join(" ");
      }
    });
    line.querySelectorAll("path").forEach(p=>p.setAttribute("d",d));
    tick();
  }
  function tick(){
    const r=track.getBoundingClientRect();
    const reveal=clamp((innerHeight-r.top)/(innerHeight*.65));
    track.style.setProperty("--reveal",reveal);
  }
  new ResizeObserver(draw).observe(track);
  window.addEventListener("scroll",tick,{passive:true});
  draw();
})();