"use strict";
(() => {
  const notes = [
    {
      id:"click-time", topic:localize("推荐系统","Recommendation"),
      title:localize("同样点了三次，隔了多久？","Three clicks, two very different histories"),
      summary:localize("把点击顺序固定下来，看看时间间隔能多告诉模型什么。","Keep the order fixed and change only the gaps between events."),
      paragraphs:localize([
        "假设两个人都先后点开了相机、镜头和存储卡。一个人在一分钟内浏览完，另一个人每周看一件。如果只记录商品和先后顺序，这两条序列完全相同。",
        "位置编码能告诉模型存储卡排在镜头之后，却没有写下两次点击之间过了多久。在 TAAC 复赛方案里，我们把时间间隔也作为特征。这样模型就有机会把一段密集浏览和几次零散的访问分开。",
        "时间短就意味着更可能购买吗？这个例子推不出这样的结论。有人会花几周做功课，也有人只是随手连点。间隔给模型多提供了一条线索，具体怎么用，还要结合商品和用户的其他行为。",
        "想单独衡量时间特征的作用，可以固定其余设置，只去掉这一组特征。MaskRec 论文中这项对照的测试 AUC 从 0.834640 变为 0.834468。这里去掉了整组时间特征，不能把差值全部归给点击间隔。"
      ],[
        "Imagine two people opening the same three listings in sequence. First a camera, then a lens, then a memory card. One person looks at all three in a minute. The other looks at one each week. If we keep only item IDs and order, the histories are identical.",
        "Positional encodings can tell us that the memory card followed the lens. They leave out the time between the two clicks. In our second-round TAAC model we included time gaps so the model could distinguish a short burst of activity from separate visits.",
        "Does a shorter gap mean a purchase is more likely? A careful buyer may spend weeks researching a camera. A casual visitor may click through in seconds. The gap is one clue among many.",
        "To measure its contribution we need a controlled comparison. In the MaskRec paper, removing the temporal features changed test AUC from 0.834640 to 0.834468. That experiment removed the whole feature group, so the difference cannot be attributed to click gaps alone."
      ]),
      art:'<path d="M10 20H126M10 49H126" stroke="currentColor"/>'+[15,27,39,15,66,117].map((x,i)=>'<circle cx="'+x+'" cy="'+(i<3?20:49)+'" r="4" fill="var(--rust)"/>').join(""),
      related:"taac-results", action:localize("看实验数据","Explore the scores"),
      source:"https://arxiv.org/html/2608.27005v1#S4",ref:localize("MaskRec 论文 · 表 1","MaskRec · Table 1")
    },
    {
      id:"attention", topic:"MaskRec",
      title:localize("注意力图里，少一条线意味着什么？","What does a missing attention edge mean?"),
      summary:localize("从一条历史行为出发，分清直接连接和跨层传递。","Trace an event through direct connections and memory tokens."),
      paragraphs:localize([
        "打开 MaskRec 演示，选中「行为 A」。在全注意力模式里，它可以直接读取其余八个节点。切换到 TopoMask，图里只剩三条线，分别来自全局记忆、查询 A 和记忆 A。",
        "少掉的连线表示这一层里不能直接读。假如「行为 B」很重要，它仍有机会影响后面的计算。比如第一层里全局记忆读取了行为 B，下一层行为 A 再去读取更新后的全局记忆。两层之间就出现了一条间接路径。",
        "这也解释了一个容易忽略的细节。同一层的节点是一起更新的，行为 A 这一步读到的全局记忆还没有吸收这一层的新信息。",
        "图里只画了两个场景，各取一次较早的行为，也省略了自连接。连线表示允许读取，实际权重要由模型根据输入计算。"
      ],[
        "Select Event A in the MaskRec demo. With full attention it can read the other eight nodes. Switch to TopoMask and three lines remain, from global memory, Query A and Memory A.",
        "A missing edge rules out a direct read in this layer. Event B can still affect a later step. Global memory can read Event B in one layer. Event A can read that updated global memory in the next layer.",
        "The timing matters. Tokens in a layer update together. Event A reads the global memory that entered this layer, before it has absorbed any new information from the other tokens.",
        "The diagram shows one earlier event from each of two domains and omits self-connections. A line means that a read is allowed. Its actual attention weight depends on the input."
      ]),
      art:'<path d="M14 49L66 12L119 49" stroke="var(--blue)"/><path d="M14 49H119" stroke="currentColor" stroke-dasharray="4 6"/><circle cx="14" cy="49" r="6" fill="var(--rust)"/><circle cx="66" cy="12" r="6" fill="var(--gold)"/><circle cx="119" cy="49" r="6" fill="var(--blue)"/>',
      related:"paper-maskrec", action:localize("打开交互演示","Open demo"),
      source:"https://arxiv.org/html/2608.27005v1#S3",ref:localize("MaskRec 论文 · 方法","MaskRec · Method")
    },
    {
      id:"subspaces",topic:"FiUni",
      title:localize("连续学习中，什么时候该另开一个子空间？","When should a model open a new subspace?"),
      summary:localize("没有任务标签时，FiUni 怎么在复用和更新之间做选择。","How FiUni decides what to reuse without knowing the task boundary."),
      paragraphs:localize([
        "把不同任务的数据接成一条流，再拿掉中间标明任务切换的分隔符。模型每次只能看到一批新样本。这时要先解决一个问题，它们和之前学过的内容有多少重合？",
        "FiUni 从一小批样本估计 Fisher 信息的主要方向，再与历史子空间比较。直观地说，我们关心的是模型的哪些参数变化会对这批数据产生较大影响。",
        "如果主要方向很相似，就沿用已有子空间。只重合了一部分，就留下重合的方向，把新的部分补进去。如果方向相差很大，才另建一个子空间。",
        "这样，判断任务变化和更新模型可以共用同一组方向。前者看它们是否重合，后者用它们约束低秩更新。论文里的几何示意图把这三种情况放在了一起。"
      ],[
        "Imagine a stream of training examples from several tasks with the dividers removed. The model sees a batch at a time. How much does the new batch have in common with what it has already learned?",
        "FiUni estimates the leading directions of Fisher information from a small sample and compares them with stored subspaces. Intuitively, these directions describe parameter changes to which the model is particularly sensitive on the incoming data.",
        "With a close match, the model reuses an existing subspace. With partial overlap, it keeps the shared directions and adds the new ones. When the directions differ substantially, it opens a separate subspace.",
        "The same directions serve two purposes. Their overlap helps detect a change of task, and their geometry constrains the low-rank update. The paper illustrates how these choices work for different degrees of similarity."
      ]),
      art:'<g fill-opacity=".13"><ellipse cx="49" cy="34" rx="39" ry="17" transform="rotate(-26 49 34)" stroke="var(--blue)" fill="var(--blue)"/><ellipse cx="84" cy="34" rx="39" ry="17" transform="rotate(26 84 34)" stroke="var(--rust)" fill="var(--rust)"/></g>',
      related:"paper-fiuni",action:localize("查看论文详情","Read the overview"),
      source:"https://aclanthology.org/2026.findings-emnlp.721/",ref:"ACL Anthology"
    }
  ];
  const reader=element("dialog","");
  reader.className="reader notebook";
  reader.setAttribute("aria-labelledby","note-title");
  const close=$("#close").cloneNode(true);
  close.id="note-close";
  close.onclick=()=>reader.close();
  const page=element("article","");
  reader.append(close,page);
  document.body.append(reader);
  reader.onclick=e=>{if(e.target===reader)reader.close();};
  for (const note of notes) {
    const id="note-"+note.id;
    const li=element("li","");
    const button=element("button","");
    button.setAttribute("aria-haspopup","dialog");
    const drawing=element("span","");
    drawing.className="margin-art";
    drawing.innerHTML='<svg viewBox="0 0 135 68" aria-hidden="true">'+note.art+'</svg>';
    const heading=element("span","");
    heading.append(element("small",note.topic),element("b",note.title),element("span",note.summary));
    button.append(drawing,heading);
    li.append(button);
    $(".entries").append(li);
    button.onclick=registerReader(id,"notes",reader,()=>{
      const title=element("h2",note.title);
      title.id="note-title";
      const actions=element("div","");
      actions.className="paper-actions";
      const link=element("a",note.ref);
      link.href=note.source;
      link.target="_blank";
      link.rel="noopener noreferrer";
      const related=element("a",note.action);
      related.href="#"+note.related;
      actions.append(link,related,shareLink(id));
      page.replaceChildren(element("small",note.topic),title,drawing.cloneNode(true),...note.paragraphs.map(p=>element("p",p)),actions);
      reader.showModal();
      reader.scrollTop=0;
    });
  }
})();