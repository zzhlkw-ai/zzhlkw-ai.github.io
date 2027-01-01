// 主页资料。实习按开始时间从近到远排列。
const profile = {
  name: "Zhihao Zhu",
  email: "zzhlkw@gmail.com",
  github: "https://github.com/zzhlkw-ai",
  role: "算法工程师",
  school: "山东大学",
  college: "控制科学与工程学院",
  intro: "我在山东大学读研，研究方向是推荐系统。现在在快手实习，主要做搜索、广告和推荐的精排模型。",
  education: [
    { degree: "硕士", period: "2024.09 — 2027.03", note: "预计毕业" },
    { degree: "本科", period: "2020.09 — 2024.06" }
  ],
  recruitment: {
    year: 2027,
    role: "算法工程师",
    companies: ["京东", "拼多多", "华为", "百度", "快手", "腾讯"],
    ssp: 4
  },
  internships: [
    {
      company: "快手", team: "快 Star", period: "2026.10 — 至今",
      description: "在精排模型里，把用户的历史行为序列和用户、物品的属性放在一起建模。"
    },
    {
      company: "京东", period: "2026.04 — 2026.08",
      description: "AI 基础设施（AI Infra）"
    },
    {
      company: "华为", period: "2025.07 — 2025.11",
      description: "AI 工程师，智能运维（AIOps）"
    }
  ]
};

const projects = [{
  title: "点击后转化率预测",
  venue: "TAAC 2026 · 学术赛道",
  repo: "https://github.com/zzhlkw-ai/TAAC2026",
  award: "统一模块创新奖",
  stages: ["初赛第 1 名", "复赛第 17 名"],
  summary: "初赛时，我用 Transformer 处理用户的历史行为。到了复赛，我又加上了时间间隔。比如，同样是两次点击，相隔几秒和相隔几天，模型能分得出来。",
  method: "我还试了 MaskRec，把不同场景下的行为序列和用户、物品的属性放进同一个模型，用注意力掩码指定哪些特征可以互相影响。",
  experiments: [
    { model: "初赛方案", valid: null, test: "0.835843", detail: "用标准 Transformer 编码用户行为序列。" },
    { model: "复赛方案", valid: "0.842206", test: "0.835598", detail: "加入行为时间间隔和 ID 出现频率，用 DualQ 分别从用户和候选物品两侧提取交互信息。" },
    { model: "MaskRec", valid: "0.841253", test: "0.834640", detail: "用 TopoMask Attention 限定不同特征之间的连接。每个场景有自己的记忆 token，另设一组全局记忆 token 汇总所有场景的信息。" }
  ]
}];
