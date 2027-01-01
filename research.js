"use strict";
(() => {
  const papers = [
    {
      name: "MaskRec", field: localize("推荐系统", "Recommender systems"),
      lead: localize("同一个模型里，哪些行为能互相看见？", "Which actions can see each other in a shared model?"),
      abstract: localize("预测一次点击会不会带来转化，需要同时看用户、候选物品和多个场景里的历史行为。MaskRec 把这些信息都转成 token，放进同一个 Transformer 里。", "A post-click conversion model needs to account for the user, the candidate item and past actions across several domains. MaskRec turns these inputs into tokens for a single Transformer."),
      method: localize("DualQ 从用户和候选物品两个角度构造查询。TopoMask 再规定每个 token 可以读取哪些信息。各场景有各自的记忆，全局记忆负责汇总。", "DualQ builds queries from the perspectives of the user and the candidate item. TopoMask controls which tokens each query can read. Domain memories collect local signals and global memory brings them together."),
      result: localize("在相同的特征处理和输入构造下，换掉 HyFormer 风格的骨干后，测试集 AUC 从 0.824902 提升到 0.834640。", "With identical features and input construction, replacing the HyFormer-style backbone with MaskRec raised test AUC from 0.824902 to 0.834640."),
      source: localize("论文表 1 · 骨干对照实验", "Table 1 · Backbone comparison"), url: "https://arxiv.org/html/2608.27005v1#S4",
      bib: ["article", "zhu2026topology", "Zhu, Zhihao and Han, Dezheng and Xia, Jikang and Guo, Shuaishuai",
        {journal:"arXiv preprint arXiv:2608.27005", year:2026, eprint:"2608.27005", archivePrefix:"arXiv", url:"https://arxiv.org/abs/2608.27005"}]
    },
    {
      name: "FiUni", field: localize("持续学习", "Continual learning"),
      lead: localize("FiUni 从每批数据里判断任务变化，再决定复用哪些知识。", "FiUni detects task changes one batch at a time and decides what to reuse."),
      abstract: localize("连续到来的训练数据里，任务切换的时间往往未知。FiUni 比较新一批数据和历史任务的 Fisher 主子空间，判断它们有多相似。", "When training data arrives in a stream, the boundaries between tasks may be unknown. FiUni compares the principal Fisher subspace of the incoming batch with those of previous tasks."),
      method: localize("如果两者相近，就复用已有子空间。部分重合时，保留共享方向，再补进新的方向。差异很大时，单独建立子空间。这些方向也用于约束 LoRA 的参数更新。", "For a close match, FiUni reuses an existing subspace. For partial overlap, it keeps shared directions and adds new ones. For a poor match, it creates a separate subspace. These directions guide LoRA updates."),
      result: localize("在 T5-Large 上，FiUni 在标准持续学习基准（SC）和长序列基准（LS）的平均得分分别为 75.0 和 68.3。训练时没有提供任务边界。", "On T5-Large, FiUni averaged 75.0 on the Standard CL benchmark and 68.3 on the Long Sequence benchmark, without task boundaries during training."),
      source: localize("预印本表 1 · 三组随机种子的平均结果", "Preprint, Table 1 · Mean across three seeds"), url: "https://arxiv.org/html/2608.27070v1#S4",
      bib: ["inproceedings","han-etal-2026-unifying","Han, Dezheng and Zhang, Anbang and Zhu, Zhihao and Guo, Shuaishuai",
        {booktitle:"Findings of the Association for Computational Linguistics: EMNLP 2026", year:2026, pages:"15153--15177", publisher:"Association for Computational Linguistics", doi:"10.18653/2026.findings-emnlp.721", url:"https://aclanthology.org/2026.findings-emnlp.721/"}]
    },
    {
      name: localize("心磁图", "Magnetocardiography"), field: localize("医学信号处理", "Biomedical signals"),
      lead: localize("我们把心磁波形和频谱结合起来，研究冠脉狭窄。", "We combine waveforms and spectra to study coronary artery stenosis."),
      abstract: localize("研究纳入单中心的 906 名受试者，探索能否通过心磁图区分冠状动脉狭窄超过 70% 的患者与体检对照人群。", "This single-center study used magnetocardiograms from 906 participants to distinguish patients with more than 70% coronary artery stenosis from health screening controls."),
      method: localize("两个分支都保留 6 × 6 传感器的空间布局。一路用三维卷积和 LSTM 读取原始波形，另一路提取傅里叶变换后的频谱特征，再按样本调整两路信息的权重。", "Both branches preserve the 6 × 6 sensor layout. One uses 3D convolutions and an LSTM to process the raw signals. The other extracts Fourier features. The model adjusts the weight of each branch for each participant."),
      result: localize("按受试者分层做五折交叉验证，AUC 为 0.9607 ± 0.0100。对照组未统一接受 CTA 或 CAG 检查。结果仅反映本研究两组的内部区分能力，临床应用仍需独立验证。", "Subject-level five-fold cross-validation yielded an AUC of 0.9607 ± 0.0100. Controls did not undergo systematic CTA or CAG verification. These results describe discrimination within this study. Clinical use requires independent validation."),
      source: localize("PubMed · 研究摘要", "PubMed · Abstract"), url: "https://pubmed.ncbi.nlm.nih.gov/43110862/",
      bib: ["article","zhu2027magnetocardiography","Zhu, Zhihao and Han, Xiaole and Bu, Peili and Xiang, Min",
        {journal:"Computer Methods and Programs in Biomedicine", year:2027, volume:289, pages:109695, doi:"10.1016/j.cmpb.2026.109695"}]
    }
  ];

  const make = (tag, cls, value = "") => {
    const n = element(tag, value);
    n.className = cls;
    return n;
  };
  function action(label, cls, fn) {
    const b = make("button", cls, label);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function external(label, url) {
    const link = make("a", "reference", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }
  const svg = (markup, box = "0 0 144 96") =>
    '<svg aria-hidden="true" viewBox="' + box + '">' + markup + '</svg>';
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="var(--sheet)" stroke-width="1.8"/>';
  const rust = "var(--rust)", blue = "var(--blue)", gold = "var(--gold)";
  const wave = "M8 32Q15 30 20 32T32 32L37 27L40 36L44 13L49 48L53 27L59 32Q66 31 70 31";
  const plots = [
    '<g stroke="currentColor" stroke-width="1.4"><path d="M16 28Q52 16 71 47T129 69M16 68Q50 80 71 47T129 27M16 28L46 48L16 68M129 27L99 48L129 69M46 48H99M71 47V15M71 47V81"/><path stroke-dasharray="3 4" d="M16 28L71 15L129 27M16 68L71 81L129 69"/></g>' +
      [[16,28,rust],[16,68,rust],[46,48,rust],[129,27,blue],[129,69,blue],[99,48,blue],[71,15,gold],[71,81,gold],[71,47,gold]].map(([x,y,c],i)=>dot(x,y,i===8?10:6,c)).join(""),
    '<path stroke="currentColor" d="M12 48H51Q69 48 80 24T124 17M43 48H124M51 48Q69 48 80 72T124 79"/>' +
      [0,1,2].map((n)=>'<ellipse cx="'+(31+n*6)+'" cy="48" rx="12" ry="26" transform="rotate(28 34 48)" stroke="'+blue+'" fill="'+blue+'" fill-opacity=".12"/>').join("")+
      [rust,gold,blue].map((c,i)=>dot(124,17+31*i,7,c)).join(""),
    '<path d="'+wave+'" stroke="'+rust+'"/><path d="M71 31Q90 31 98 48Q90 68 71 68M98 48H127" stroke="currentColor"/>'+
      [5,13,7,18,30,18,9,16,12,6,10,5].map((h,i)=>'<path d="M'+(12+i*5)+' 79v-'+h+'" stroke="'+blue+'" stroke-width="3"/>').join("") +dot(98,48,6,gold)+dot(127,48,9,rust)
  ];
  function sketch(index) {
    const figure = make("span","sketchbook plot-"+index);
    figure.innerHTML = svg(plots[index]);
    return figure;
  }
  function bibtex(p) {
    const [type,key,author,extra] = p.bib;
    const fields = {title:"{"+p.title+"}", author, ...extra};
    return "@"+type+"{"+key+",\n" + Object.entries(fields).map(([k,v])=>"  "+k+" = {"+v+"}").join(",\n")+"\n}";
  }
  function cite(p) {
    const btn = action(localize("复制 BibTeX", "Copy BibTeX"),"citation",async () => {
      const code = bibtex(p);
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = localize("已复制", "Copied");
        setTimeout(()=>btn.textContent=localize("复制 BibTeX", "Copy BibTeX"),2000);
      } catch {
        const parent = btn.closest("article,li");
        let box = parent.querySelector("textarea");
        if (!box) {
          box = make("textarea","manual");
          box.readOnly = true;
          box.setAttribute("aria-label",localize("BibTeX 引用", "BibTeX citation"));
          parent.append(box);
        }
        box.value = code;
        box.focus();
        box.select();
        btn.textContent = localize("请手动复制", "Copy manually");
      }
    });
    btn.setAttribute("aria-live","polite");
    return btn;
  }

  const reader = make("dialog","reader");
  reader.setAttribute("aria-labelledby","reading-title");
  const close = $("#close").cloneNode(true);
  close.id = "reader-close";
  close.onclick = () => reader.close();
  const page = make("article","paper-detail");
  reader.append(close,page);
  document.body.append(reader);
  reader.onclick = e => { if (e.target===reader) reader.close(); };
  reader.onclose = () => page.replaceChildren();

  function read(p,i) {
    const title = make("h2","",p.lead);
    title.id = "reading-title";
    page.replaceChildren(make("div","byline",p.name+"  ·  "+p.field),title);
    if (!i) page.append(network());
    else {
      const scheme = make("div","scheme");
      scheme.append(sketch(i));
      const legend = make("div","legend");
      (i===1?[localize("相似度高　复用已有方向", "Close match · Reuse"),localize("部分重合　扩展子空间", "Partial match · Expand"),localize("相似度低　新建子空间", "Low similarity · Create")]:[localize("时空分支　原始心磁波形", "Time · Raw waveform"),localize("自适应融合　按样本加权", "Fusion · Adaptive weights"),localize("频空分支　傅里叶频谱", "Frequency · Spectrum")]).forEach(t=>legend.append(element("span",t)));
      scheme.append(legend);
      page.append(scheme);
    }
    for(const [k,v] of [[localize("摘要", "Overview"),p.abstract],[localize("方法与贡献", "Method"),p.method],[localize("实验结果", "Results"),p.result]]) {
      page.append(element("h3",k),element("p",v));
    }
    page.append(external(p.source,p.url));
    const foot = make("div","paper-actions");
    foot.append(external(localize("论文原文", "Paper"),p.link),...p.links.map(l=>l.cloneNode(true)),cite(p));
    page.append(foot);
    reader.showModal();
    reader.scrollTop = 0;
  }

  document.querySelectorAll(".papers li").forEach((li,i)=>{
    const p = papers[i];
    if(!p) return;
    const h = li.querySelector("h3");
    const source = h.querySelector("a");
    p.title = source.textContent;
    p.link = source.href;
    p.links = [...li.querySelectorAll(".venue a")];
    const id = ["paper-maskrec","paper-fiuni","paper-mcg"][i];
    const show = registerReader(id, "publications", reader, () => {
      read(p,i);
      page.querySelector(".paper-actions").append(shareLink(id));
    });
    const preview = action("","miniature",show);
    preview.setAttribute("aria-label",localize("查看", "View ")+p.name+localize("模型示意图", " diagram"));
    preview.setAttribute("aria-haspopup","dialog");
    preview.append(sketch(i));
    const heading = make("div","paper-heading");
    const caption = make("div","caption");
    const lead = make("button","lead",p.lead);
    lead.onclick = show;
    lead.setAttribute("aria-haspopup","dialog");
    li.prepend(heading);
    caption.append(h);
    heading.append(caption,preview);
    const actions = make("div","paper-actions");
    const more = action(i ? localize("研究详情", "Read more") : localize("交互演示", "Interactive demo"),"study",show);
    more.setAttribute("aria-haspopup","dialog");
    actions.append(more,...p.links,cite(p));
    for(const n of [lead,actions]) n.lang=document.documentElement.lang;
    heading.after(lead);
    li.append(actions);
  });

  // One historical token outside the recent window in each of two domains.
  // Grouped from _build_domain_memory_mask in the public TAAC implementation.
  function network() {
    const nodes = [
      [localize("用户", "User"),18,11,"feature"],[localize("全局记忆", "Global"),50,11,"mem"],[localize("物品", "Item"),82,11,"feature"],
      [localize("查询 A", "Query A"),15,37,"a"],[localize("查询 B", "Query B"),85,37,"b"],
      [localize("行为 A", "Event A"),15,63,"a"],[localize("行为 B", "Event B"),85,63,"b"],
      [localize("记忆 A", "Mem A"),30,89,"a"],[localize("记忆 B", "Mem B"),70,89,"b"]
    ];
    const all = nodes.map((_,i)=>i);
    const common = [0,1,2,3,4,7,8];
    const rules = [common, all, common, [...common,5], [...common,6],
      [1,3,5,7], [1,4,6,8], [1,3,5,7,8], [1,4,6,7,8]];
    const wrap = make("div","network");
    const stage = make("div","nodes");
    const paths = document.createElementNS("http://www.w3.org/2000/svg","svg");
    paths.setAttribute("viewBox","0 0 500 300");
    paths.setAttribute("preserveAspectRatio","none");
    paths.setAttribute("aria-hidden","true");
    stage.append(paths);
    const bar = make("div","mode");
    const note = make("div","reading");
    const count = make("span","count");
    const switches = make("div","switches");
    const message = make("div","explain");
    message.setAttribute("aria-live","polite");
    let selected = 5, hover = null, full = false;
    const buttons = nodes.map(([name,x,y,group],i)=>{
      const b = action(name,"token "+group,()=>{selected=i; hover=null; paint();});
      b.style.left = x+"%";
      b.style.top = y+"%";
      b.onpointerenter = e => {if(e.pointerType==="mouse"){hover=i;paint();}};
      b.onpointerleave = () => {if(hover!==null){hover=null;paint();}};
      b.onfocus = () => {if(b.matches(":focus-visible")){selected=i;hover=null;paint();}};
      stage.append(b);
      return b;
    });
    const modes = ["TopoMask","Full Attention"].map((label,i)=>action(label,"",()=>{full=!!i;paint();}));
    switches.append(...modes);
    bar.append(switches,count);
    note.append(message,make("div","hint",localize("点选节点，查看它能读取的信息。示意图按公开代码简化，A、B 各取一条近期窗口外的行为，省略自连接。", "Select a node to see what it can read. This simplified view shows one event outside the recent window in each of two domains. Self-connections are omitted.")));
    wrap.append(bar,stage,note);
    function paint(){
      const at = hover ?? selected;
      const keys = (full?all:rules[at]).filter(i=>i!==at);
      const [label,x,y] = nodes[at];
      modes.forEach((m,i)=>m.setAttribute("aria-pressed",String(full===!!i)));
      count.textContent = keys.length+" / "+(nodes.length-1)+localize(" 条", " links");
      buttons.forEach((b,i)=>{
        b.setAttribute("aria-pressed",String(i===at));
        b.classList.toggle("blocked",i!==at&&!keys.includes(i));
      });
      paths.innerHTML = keys.map((i,n)=>{
        const [,a,b,group]=nodes[i];
        let mx=(a+x)*2.5, my=(b+y)*1.5;
        if(Math.abs(y-b)<2) my+=y<50?75:-75;
        else if(Math.abs(x-a)<6) mx+=(x<50?1:-1)*(Math.abs(y-b)>30?135:52);
        else mx+=(a<x?1:-1)*22;
        const d="M"+a*5+" "+b*3+" Q"+mx+" "+my+" "+x*5+" "+y*3;
        return '<g class="'+group+'"><path d="'+d+'"/><path class="pulse" pathLength="100" style="animation-delay:-'+(n*.27)+'s" d="'+d+'"/></g>';
      }).join("");
      message.textContent=(label+localize(" 可读取", " can read ")+keys.map(i=>nodes[i][0]).join(localize("、", ", "))+localize("。", ".")).replace(/ ([AB])/g,"\u00a0$1");
    }
    paint();
    return wrap;
  }

  function chart(project){
    const chart = $("#scores");
    const tabs = make("div","switches");
    const plot = make("div","auc-plot");
    plot.setAttribute("aria-live","polite");
    const series = ["test","valid"];
    const toggles = [localize("测试集", "Test"),localize("验证集", "Validation")].map((label,i)=>action(label,"",()=>renderScores(i)));
    tabs.append(...toggles);
    const head = make("div","mode");
    head.append(element("strong","AUC"),tabs);
    chart.replaceChildren(head,plot);
    function renderScores(index){
      toggles.forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
      const key=series[index];
      plot.replaceChildren();
      const lo=.834, hi=.843;
      for(const exp of project.experiments){
        const value=exp[key];
        const row=make("div","auc-row");
        const line=make("div","axis");
        if(value!=null) {
          const marker=make("span","point");
          marker.style.left=(Number(value)-lo)/(hi-lo)*100+"%";
          line.append(marker);
        }
        row.append(element("span",exp.model),line,element("span",value??localize("未报告", "N/A")));
        plot.append(row);
      }
      const scale=make("div","auc-scale");
      scale.append(...["0.834","0.837","0.840","0.843"].map(v=>element("span",v)));
      plot.append(scale);
    }
    renderScores(0);
  }
  const table=$("dialog table");
  const raw=make("details","raw-results");
  table.before(raw);
  raw.append(element("summary",localize("完整数值表", "Full results")),table);
  document.querySelectorAll("#projects li").forEach((li,i)=>{
    const project=projects[i];
    const results=li.querySelector(".results");
    results.querySelector("strong").insertAdjacentHTML("afterbegin",svg('<path d="M7 4h10v4c0 4-2 7-5 7s-5-3-5-7zM7 6H3q0 6 6 6M17 6h4q0 6-6 6M12 15v5m-4 0h8"/>',"0 0 24 24"));
    li.querySelector("h3").after(results);
    const steps=make("div","stages");
    const text=make("p","stage-text");
    text.setAttribute("aria-live","polite");
    const descriptions=[
      localize("初赛时，我用 Transformer 编码用户的点击记录，保留每次点击的先后顺序。", "I started with a Transformer that keeps track of the order in which a user clicked on items."),
      localize("两次点击相隔几秒和相隔几天，含义可能不同。复赛加入了时间间隔和 ID 出现频率，再用 DualQ 从用户和候选物品两侧提取信息。", "Two clicks seconds apart may mean something different from clicks days apart. In round two, I added time gaps and ID frequency, then used DualQ to model the interaction from both sides."),
      project.method
    ];
    const stages=project.experiments.map((exp,j)=>action([localize("初赛", "Round 1"),localize("复赛", "Round 2"),"MaskRec"][j],"",()=>select(j)));
    function select(j) {
      stages.forEach((b,k)=>b.setAttribute("aria-pressed",String(j===k)));
      text.textContent=descriptions[j];
    }
    stages.forEach(b=>steps.append(b));
    li.querySelectorAll("p").forEach(n=>n.remove());
    results.after(steps,text);
    select(0);
    const more=li.querySelector(".links button");
    more.textContent=localize("对比实验结果", "Compare results");
    more.insertAdjacentHTML("afterbegin",svg('<path d="M3 3v16q0 2 2 2h16M8 15v-4m5 4V5m5 10V8" stroke-width="2.2"/>',"0 0 24 24"));
    li.querySelector(".links a").prepend($(".bio .github svg").cloneNode(true));
    more.onclick=registerReader("taac-results","research",dialog,()=>{chart(project);showExperiments(project);});
  });
})();
