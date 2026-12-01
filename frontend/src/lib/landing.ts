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
    titleAccent: "Scaling Medical Agents with a Co-Evolving Component Ecosystem",
    description: "An open framework that builds medical agents on demand by pairing a unified component ecosystem with a co-evolving harness composer. The ecosystem standardizes over 10,000 medical components, audits each one for runnability and safety, and links dependencies, compatibility and alternatives in a relation graph. Search it, read each audit card, and plan the components for your agent.",
    browse: "Explore the component ecosystem", explore: "Explore the research path",
  },
  zh: {
    eyebrow: "上海人工智能实验室 · 通用医学 AI", title: "书生·青囊", titleAccent: "以协同演化的组件生态规模化构建医学智能体",
    description: "一个开放框架：把统一组件生态与协同演化 Harness 组装器结合起来，按需构建医学智能体。生态把一万多个医学组件统一成标准格式，逐个审计可运行性与安全性，并用关系图连接依赖、兼容和替代关系。在这里检索组件、查看审计卡，为你的智能体规划组件。",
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
    ecosystemText: "Domain resources from 229 open-source repositories and runtime controls from 150 papers, standardized into one catalogue across 14 clinical and biomedical domains, audited one by one and linked in a component relation graph of 75,182 nodes and 139,016 edges.",
    domainResources: "Domain resources",
    runtimeControls: "Runtime control plugins",
    formats: "Formats",
    browse: "Browse the ecosystem",
    composerTitle: "Co-evolving harness composer",
    composerText: "For each task it reuses a verified specification or queries the relation graph to assemble a candidate agent; an independent evaluator reviews trial runs to guide revisions, and verified configurations return to the ecosystem for reuse.",
    steps: [
      { title: "Find components", text: "Follow the component relation graph to compatible resources and controls.", link: "Capability map", to: "/graph" },
      { title: "Assemble an agent", text: "Pick a minimal set of domain resources R and configure only the runtime controls C the task needs.", link: "Plan", to: "/marketplace" },
      { title: "Execute and evaluate", text: "Run in an isolated sandbox; a frozen, independent evaluator checks the traces and the outputs.", link: "", to: "" },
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
    ecosystemText: "来自 229 个开源仓库的领域资源和 150 篇论文中的运行控制，统一成一个覆盖 14 个临床与生物医学领域的目录，逐个审计，并用 75,182 个节点、139,016 条边的组件关系图连接起来。",
    domainResources: "领域资源",
    runtimeControls: "运行控制插件",
    formats: "组件格式",
    browse: "浏览组件生态",
    composerTitle: "协同演化 Harness 组装器",
    composerText: "每个任务先复用已验证的规格，或查询关系图组装出候选智能体；独立评估器检查试运行结果并指导修改，验证通过的配置回存生态供以后复用。",
    steps: [
      { title: "检索组件", text: "沿组件关系图找到兼容的资源和控制。", link: "能力星图", to: "/graph" },
      { title: "组装智能体", text: "选出最小的领域资源 R 组合，只配置任务需要的运行控制 C。", link: "方案", to: "/marketplace" },
      { title: "执行与评估", text: "在隔离沙箱中运行，由固定且独立的评估器检查轨迹和结果。", link: "", to: "" },
      { title: "回存生态", text: "验证过的配置进入智能体库，新组件通过审计后加入生态。", link: "", to: "" },
    ],
    loop: "未达标时迭代改进：调整控制、替换有问题的资源或补充缺失的资源。",
  },
};
