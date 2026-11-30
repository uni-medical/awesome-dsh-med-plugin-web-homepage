import { MECHANISM_ROLES, type ComponentType } from "./components";
import { MECHANISM_ORDER } from "./componentCopy";

export interface ComponentCatalogSummary {
  total: number;
  evaluated: number;
  byType: Partial<Record<ComponentType, number>>;
  byMechanism?: Partial<Record<string, number>>;
  layers?: { domainResources: number; runtimeControls: number; baseControls?: number };
  upstream: Record<string, { branch: string; commit: string; committedAt: string }>;
}

export function getLandingEvidence(summary: ComponentCatalogSummary) {
  const dates = Object.values(summary.upstream).map(source => source.committedAt).filter(Boolean).sort();
  return {
    // Components as the paper counts them: domain resources plus runtime control plugins.
    total: summary.layers ? summary.layers.domainResources + summary.layers.runtimeControls : summary.total,
    domainResources: summary.layers?.domainResources ?? 0,
    evaluated: summary.evaluated,
    types: (Object.keys(summary.byType) as ComponentType[]).filter(type => (summary.byType[type] ?? 0) > 0).sort(),
    mechanisms: MECHANISM_ORDER.filter(role => (summary.byMechanism?.[role] ?? 0) > 0),
    mechanismTotal: MECHANISM_ROLES.reduce((sum, role) => sum + (summary.byMechanism?.[role] ?? 0), 0),
    snapshotAt: dates[dates.length - 1] ?? "",
  };
}

export const landingCopy = {
  en: {
    eyebrow: "SHANGHAI AI LAB · GENERALIST MEDICAL AI",
    title: "Sage-Med-Harness",
    titleAccent: "A unified component ecosystem and co-evolving harness composer for generalist medical AI.",
    description: "This site is the component ecosystem of Sage-Med-Harness: audited domain resources (Skills, MCP tools, CLIs) and runtime controls generated from papers (execution orchestration, context and memory, permission governance, evaluation and feedback). Search by task, read each component's evaluation card, and assemble a plan for a task-specific medical agent.",
    browse: "Browse components", explore: "Explore the research path", snapshot: "CATALOGUE SNAPSHOT",
    records: "Catalogued components", recordsHint: "An open directory. A source behind every record.",
    medical: "With evaluation cards", medicalHint: "Security, function, quality and medical content from automated review.",
    types: "Resources and controls", typesHint: "Domain resources plus four classes of runtime controls, composed in one harness.",
    date: "Upstream snapshot", dateHint: "Pinned upstream commits, ready to inspect.",
    path: "DISCOVER / COMPARE / TRACE", principles: "A clearer path to the source.",
    discover: "Discover by research task", discoverText: "Start with a medicine or life-science task and find the components around it.",
    compare: "Read the evaluation card", compareText: "See security risk, function, a five-axis quality profile and medical content together.",
    trace: "Trace the research source", traceText: "Open the repository and inspect the definition file before reuse.",
  },
  zh: {
    eyebrow: "上海人工智能实验室 · 通用医学 AI", title: "书生·青囊", titleAccent: "面向通用医学 AI 的统一组件生态与协同演化 Harness 组装器。",
    description: "本站是书生·青囊（Sage-Med-Harness）的组件生态：经过审计的领域资源（Skill、MCP、CLI），以及从论文生成的运行控制（执行编排、上下文与记忆、权限治理、评价反馈）。按任务检索，查看每个组件的评估卡，为特定任务的医学智能体组装方案。",
    browse: "浏览组件生态", explore: "探索医学研究路径", snapshot: "医疗目录快照",
    records: "已收录组件", recordsHint: "开放的目录，每条记录都有来源。",
    medical: "已挂接评估卡", medicalHint: "安全、功能、质量与医学内容，来自自动化评审。",
    types: "资源与控制", typesHint: "领域资源加四类运行控制，在同一个框架中按需组合。",
    date: "上游快照", dateHint: "固定的上游提交，随时回到来源检查。",
    path: "发现 / 比较 / 追溯", principles: "通向来源的清晰路径。",
    discover: "按研究任务发现", discoverText: "从医学或生命科学研究任务开始，寻找相关组件。",
    compare: "查看评估卡", compareText: "并列查看安全风险、功能、五轴质量画像和医学相关内容。",
    trace: "追溯研究来源", traceText: "打开来源仓库，在复用前检查定义文件。",
  },
};

/** "How it works" section: the paper's agent decomposition, its two layers and the composer loop. */
export const metaHarnessCopy = {
  en: {
    eyebrow: "CO-EVOLVING META-HARNESS",
    title: "How Sage-Med-Harness builds a medical agent",
    intro: "A medical agent is split into three parts. The language model and the base harness stay fixed; medical components are chosen per task, then refined through independent evaluation.",
    formula: [
      { term: "Medical agent", note: "" },
      { term: "LLM", note: "Understanding, reasoning and tool use" },
      { term: "Base harness", note: "Loop execution, context and sandboxing (DSH)" },
      { term: "Medical components", note: "Domain resources R + runtime controls C" },
    ],
    ecosystemTitle: "Unified medical component ecosystem",
    ecosystemText: "Open-source tools and runtime controls from papers, put into one format, audited one by one and linked in a component relation graph.",
    domainResources: "Domain resources",
    runtimeControls: "Runtime control plugins",
    formats: "Formats",
    browse: "Browse the ecosystem",
    composerTitle: "Co-evolving harness composer",
    composerText: "Given a clinical or research objective, it retrieves components, assembles a task-specific sub-agent, evaluates it independently, refines it and saves verified configurations back.",
    steps: [
      { title: "Find components", text: "Follow the component relation graph to compatible resources and controls.", link: "Capability map", to: "/graph" },
      { title: "Assemble a sub-agent", text: "Pick a minimal set of domain resources R and runtime controls C.", link: "Plan", to: "/marketplace" },
      { title: "Execute and evaluate", text: "Run in a sandbox; an independent evaluator checks the trajectory and the outputs.", link: "", to: "" },
      { title: "Consolidate", text: "Verified configurations join the agent library; new components enter the ecosystem after audit.", link: "", to: "" },
    ],
    loop: "Below target, it iterates: reconfigure controls, replace faulty resources or add missing ones.",
    footnote: "This site covers the component ecosystem and the first two steps; execution and evaluation run in the harness.",
  },
  zh: {
    eyebrow: "协同演化 META-HARNESS",
    title: "书生·青囊如何构建医学智能体",
    intro: "医学智能体由三部分组成。大模型和基础 Harness 保持不变，医学组件按任务挑选组合，再经过独立评估不断改进。",
    formula: [
      { term: "医学智能体", note: "" },
      { term: "大模型", note: "理解、推理与工具调用" },
      { term: "基础 Harness", note: "循环执行、上下文与沙箱（DSH）" },
      { term: "医学组件", note: "领域资源 R + 运行控制 C" },
    ],
    ecosystemTitle: "统一医学组件生态",
    ecosystemText: "把开源仓库里的工具和论文中的运行控制整理成统一格式，逐个审计，并用组件关系图连接起来。",
    domainResources: "领域资源",
    runtimeControls: "运行控制插件",
    formats: "组件格式",
    browse: "浏览组件生态",
    composerTitle: "协同演化 Harness 组装器",
    composerText: "给定临床或科研目标，从生态中检索组件，组装出特定任务的子智能体，独立评估后改进，并把验证过的配置回存生态。",
    steps: [
      { title: "检索组件", text: "沿组件关系图找到兼容的资源和控制。", link: "能力星图", to: "/graph" },
      { title: "组装子智能体", text: "选出最小的领域资源 R 与运行控制 C 组合。", link: "方案", to: "/marketplace" },
      { title: "执行与评估", text: "在沙箱中运行，由独立评估器检查轨迹和结果。", link: "", to: "" },
      { title: "回存生态", text: "验证过的配置进入智能体库，新组件通过审计后加入生态。", link: "", to: "" },
    ],
    loop: "未达标时迭代改进：调整控制、替换有问题的资源或补充缺失的资源。",
    footnote: "本站覆盖组件生态和前两步；执行与评估在 Harness 中完成。",
  },
};
