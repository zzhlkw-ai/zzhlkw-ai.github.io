// 主页资料。实习按开始时间从近到远排列。秋招信息直接在 index.html 的 campus-results 中编辑。
const profile = {
  name: "Zhihao Zhu",
  email: "zzhlkw@gmail.com",
  github: "https://github.com/zzhlkw-ai",
  role: localize("算法工程师", "Algorithm Engineer"),
  school: localize("山东大学", "Shandong University"),
  college: localize("控制科学与工程学院", "School of Control Science and Engineering"),
  intro: localize("我在山东大学读研，研究方向是推荐系统。现在在快手实习，主要做搜索、广告和推荐的精排模型。", "I’m a master’s student at Shandong University working on recommender systems. At Kuaishou, I work on ranking models for search, ads and recommendations."),
  education: [
    { degree: localize("硕士", "Master’s"), period: "2024.09 — 2027.07", note: localize("预计毕业", "Expected") },
    { degree: localize("本科", "Bachelor’s"), period: "2020.09 — 2024.06" }
  ],
  internships: [
    {
      company: localize("快手", "Kuaishou"), team: localize("快 Star", "Kuai Star"), period: localize("2026.10 — 至今", "2026.10 — Present"),
      description: localize("在精排模型里，把用户的历史行为序列和用户、物品的属性放在一起建模。", "I work on a ranking model that learns jointly from user behavior sequences, user attributes and item features.")
    },
    {
      company: localize("京东", "JD.com"), period: "2026.04 — 2026.08",
      description: localize("AI 基础设施（AI Infra）", "AI infrastructure")
    },
    {
      company: localize("华为", "Huawei"), period: "2025.07 — 2025.11",
      description: localize("AI 工程师，智能运维（AIOps）", "AI engineer working on intelligent IT operations (AIOps)")
    }
  ]
};

const projects = [{
  title: localize("点击后转化率预测", "Post-click conversion prediction"),
  venue: localize("TAAC 2026 · 学术赛道", "TAAC 2026 · Academic Track"),
  repo: "https://github.com/zzhlkw-ai/TAAC2026",
  award: localize("统一模块创新奖", "Unified Module Innovation Award"),
  stages: [localize("初赛第 1 名", "Round 1 · 1st"), localize("复赛第 17 名", "Round 2 · 17th")],
  summary: localize("初赛时，我用 Transformer 处理用户的历史行为。到了复赛，我又加上了时间间隔。比如，同样是两次点击，相隔几秒和相隔几天，模型能分得出来。", "I started with a Transformer over click histories, then added the time between clicks in the second round."),
  method: localize("我还试了 MaskRec，把不同场景下的行为序列和用户、物品的属性放进同一个模型，用注意力掩码指定哪些特征可以互相影响。", "In MaskRec, I put behavior sequences from multiple domains alongside user and item features. An attention mask defines which tokens can read one another."),
  experiments: [
    { model: localize("初赛方案", "Round 1"), valid: null, test: "0.835843", detail: localize("用标准 Transformer 编码用户行为序列。", "A standard Transformer encodes the sequence of user actions.") },
    { model: localize("复赛方案", "Round 2"), valid: "0.842206", test: "0.835598", detail: localize("加入行为时间间隔和 ID 出现频率，用 DualQ 分别从用户和候选物品两侧提取交互信息。", "I added time gaps and ID frequency, then used DualQ to capture interactions from both the user and candidate item perspectives.") },
    { model: "MaskRec", valid: "0.841253", test: "0.834640", detail: localize("用 TopoMask Attention 限定不同特征之间的连接。每个场景有自己的记忆 token，另设一组全局记忆 token 汇总所有场景的信息。", "TopoMask Attention controls which tokens interact. Each domain has its own memory tokens, while global memory tokens collect information across domains.") }
  ]
}];
