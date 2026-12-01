// Home-page carousel: the four stages of the co-evolving harness composer
// (Sage-Med-Harness paper, Section 2.3 and Figure 3).

type FrameText = { keyword: string; title: string; text: string };

export const JOURNEY_FRAMES: readonly { index: string; image: string; en: FrameText; zh: FrameText }[] = [
  {
    index: "01",
    image: "domains.jpg",
    en: { keyword: "ASSEMBLE", title: "Just-in-time harness assembly", text: "Reuse a verified specification from the agent library, or query the component relation graph for a minimal set of domain resources and only the runtime controls the task needs." },
    zh: { keyword: "组装", title: "即时组装 Harness", text: "优先复用智能体库里已验证的规格；没有合适的，就查询组件关系图，选出最小的领域资源组合，只为任务配置需要的运行控制。" },
  },
  {
    index: "02",
    image: "metadata.jpg",
    en: { keyword: "EVALUATE", title: "Iterative harness evolution", text: "The candidate agent runs in an isolated sandbox. A frozen, independent evaluator checks traces and outputs, and only the bottleneck layer is revised under gated acceptance." },
    zh: { keyword: "评估", title: "迭代演化 Harness", text: "候选智能体在隔离沙箱中运行，由固定且独立的评估器检查轨迹和结果；只修改瓶颈所在的那一层，改进达标才接受。" },
  },
  {
    index: "03",
    image: "sources.jpg",
    en: { keyword: "SYNTHESIZE", title: "On-demand component synthesis", text: "When a capability is missing, Paper2Plugin generates runtime controls from method papers, or tools are wrapped from papers and code. New components pass the same three-stage audit before use." },
    zh: { keyword: "合成", title: "按需合成组件", text: "缺少能力时，用 Paper2Plugin 从方法论文生成运行控制，或从论文和代码中封装工具；新组件要先通过同样的三阶段审计才能使用。" },
  },
  {
    index: "04",
    image: "market.jpg",
    en: { keyword: "CONSOLIDATE", title: "Ecosystem consolidation and reuse", text: "Verified agents are archived as version-pinned, model-agnostic specifications for direct reuse or warm start, and validated pairings and quarantined revisions update the relation graph." },
    zh: { keyword: "回存", title: "回存生态与复用", text: "验证通过的智能体存为固定版本、与模型无关的规格，可直接复用或作为起点；验证过的组合与被隔离的版本同步更新到关系图。" },
  },
];

export const journeyCopy = {
  en: {
    eyebrow: "CO-EVOLVING HARNESS COMPOSER",
    title: "How each medical agent is built and improved.",
    hint: "Four stages from the paper. Swipe or use the arrows to browse.",
    stageLabel: "Composer stages; use the left and right arrow keys",
    previous: "Previous stage",
    next: "Next stage",
    play: "Play",
    pause: "Pause",
    steps: "Stages",
    show: "Show",
  },
  zh: {
    eyebrow: "协同演化 Harness 组装器",
    title: "每个医学智能体如何被构建和改进。",
    hint: "论文中的四个阶段，左右滑动或点击箭头浏览。",
    stageLabel: "组装器阶段；使用左右方向键",
    previous: "上一个阶段",
    next: "下一个阶段",
    play: "播放",
    pause: "暂停",
    steps: "阶段",
    show: "显示",
  },
};
