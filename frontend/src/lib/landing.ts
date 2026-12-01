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
    description: "An open framework that pairs a unified medical component ecosystem with a co-evolving harness composer to assemble, refine and reuse task-specific medical agents on demand. Search more than 10,000 audited domain resources and runtime controls, read each component's audit card, and plan the components for your agent.",
    browse: "Explore the component ecosystem", explore: "Explore the research path",
  },
  zh: {
    eyebrow: "上海人工智能实验室 · 通用医学 AI", title: "书生·青囊", titleAccent: "面向通用医学 AI 的统一组件生态与协同演化 Harness 组装器。",
    description: "一个开放框架：把统一医学组件生态与协同演化 Harness 组装器结合起来，按需组装、改进并复用特定任务的医学智能体。在一万多个经过审计的领域资源和运行控制中检索，查看每个组件的审计卡，为你的智能体规划组件。",
    browse: "浏览组件生态", explore: "探索医学研究路径",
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
  },
};
