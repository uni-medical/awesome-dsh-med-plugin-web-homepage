// Community page: how to contribute, acknowledgements and contact.
// Contributions go to the Sage-Med-Harness repository; each route opens a
// pre-filled issue, so it works without issue templates in that repository.

export const UPSTREAM_REPOSITORY = "uni-medical/Sage-Med-Harness";
/** People to contact: the co-first author who maintains the project, then the project lead. */
export const CONTACTS: readonly { name: string; email: string; role: { en: string; zh: string } }[] = [
  { name: "Jiashi Lin", email: "linjiashi01@outlook.com", role: { en: "Co-first author", zh: "共同第一作者" } },
  { name: "Ziyan Huang", email: "huangziyan@pjlab.org.cn", role: { en: "Project lead", zh: "项目负责人" } },
];

export const ISSUES_URL = `https://github.com/${UPSTREAM_REPOSITORY}/issues`;
export const PULLS_URL = `https://github.com/${UPSTREAM_REPOSITORY}/pulls`;

export type ContributionKey = "component" | "paper" | "audit" | "site";
export const CONTRIBUTION_KEYS: readonly ContributionKey[] = ["component", "paper", "audit", "site"];

type Way = { title: string; text: string; steps: string[]; action: string; issueTitle: string; issueFields: string[] };

/** New-issue URL with the title and a checklist of the fields to fill in. */
export function issueUrl(way: Way): string {
  const body = way.issueFields.map(field => `**${field}**\n\n`).join("\n");
  return `${ISSUES_URL}/new?${new URLSearchParams({ title: way.issueTitle, body }).toString()}`;
}

export const communityCopy: Record<"en" | "zh", {
  eyebrow: string; title: string; intro: string;
  contributeTitle: string; contributeIntro: string;
  ways: Record<ContributionKey, Way>;
  pullRequests: string;
  thanksTitle: string; thanks: string[];
  contactTitle: string; contactEmail: string; contactIssues: string; contactIssuesText: string;
}> = {
  en: {
    eyebrow: "COMMUNITY",
    title: "Build the ecosystem with us",
    intro: "Sage-Med-Harness grows through contributions: components from open-source projects, runtime controls from papers, and corrections from the people who use them.",
    contributeTitle: "How to contribute",
    contributeIntro: "Each route opens a new issue in the Sage-Med-Harness repository on GitHub. A GitHub account is needed.",
    ways: {
      component: {
        title: "Submit a component",
        text: "A Skill, MCP tool, CLI or Harness Plugin that supports clinical care or biomedical research.",
        steps: ["Public source repository with a license", "Documentation of what it does, its inputs and outputs, and the credentials or network access it needs", "A clear medical or biomedical use"],
        action: "Submit a component",
        issueTitle: "[Component] ",
        issueFields: ["Source repository", "Component type (Skill, MCP tool, CLI or Harness Plugin)", "Path in the repository", "What it does and its medical or biomedical use", "Credentials, network access or patient data it needs", "License"],
      },
      paper: {
        title: "Suggest a runtime control from a paper",
        text: "A paper that describes an implemented medical agent with a substantive orchestration, context and memory, permission or evaluation design.",
        steps: ["Full text available", "The mechanism is described in enough detail to rebuild"],
        action: "Suggest a paper",
        issueTitle: "[Paper] ",
        issueFields: ["Paper link (DOI, arXiv, bioRxiv, medRxiv or PubMed)", "Runtime control category", "The mechanism and where the paper describes it", "Code repository, if any"],
      },
      audit: {
        title: "Correct an audit card or relation",
        text: "A wrong risk verdict, a missing function, a medical claim the documentation does not support, or a missing relation between components.",
        steps: ["Component ID (shown in the detail dialog)", "What is wrong and where you saw it", "A link to the source line or document that shows it"],
        action: "Report a correction",
        issueTitle: "[Correction] ",
        issueFields: ["Component ID", "What is wrong", "What it should be", "Link to the source line or document"],
      },
      site: {
        title: "Improve this site",
        text: "Bugs, wording, translations, accessibility or new features of this website.",
        steps: ["Open an issue describing the problem", "Or send a pull request"],
        action: "Open an issue",
        issueTitle: "[Website] ",
        issueFields: ["Page", "What happened", "What you expected"],
      },
    },
    pullRequests: "Pull requests",
    thanksTitle: "Acknowledgements",
    thanks: [
      "The authors and maintainers of the 229 open-source repositories whose components make up the domain resources.",
      "The authors of the 150 papers whose agent designs became runtime controls.",
      "The Official MCP Registry and skills.sh, which helped us find components.",
      "DeepSeek Harness (DSH), the base harness of our prototype.",
      "Everyone who submits components, reports problems and improves the audit cards.",
    ],
    contactTitle: "Contact",
    contactEmail: "For collaboration and research questions, write to:",
    contactIssues: "GitHub issues",
    contactIssuesText: "For questions about components, audit cards or this site, so others can follow the answer.",
  },
  zh: {
    eyebrow: "社区",
    title: "和我们一起共建生态",
    intro: "书生·青囊靠大家一起完善：开源项目里的组件、论文中的运行控制，以及使用者提出的修正。",
    contributeTitle: "如何参与贡献",
    contributeIntro: "每种方式都会在 GitHub 上的 Sage-Med-Harness 仓库里新建一个 Issue，需要先登录 GitHub 账号。",
    ways: {
      component: {
        title: "提交组件",
        text: "能用于临床或生物医学研究的 Skill、MCP 工具、CLI 或 Harness 插件。",
        steps: ["公开的源码仓库，并附有许可证", "文档说明它做什么、输入输出，以及需要的凭据或网络访问", "有明确的医学或生物医学用途"],
        action: "提交组件",
        issueTitle: "[组件] ",
        issueFields: ["源码仓库", "组件类型（Skill、MCP 工具、CLI 或 Harness 插件）", "组件在仓库中的路径", "功能与医学用途", "需要的凭据、网络访问或患者数据", "许可证"],
      },
      paper: {
        title: "推荐论文中的运行控制",
        text: "论文描述了已实现的医学智能体，并且在编排、上下文与记忆、权限或评价方面有实质设计。",
        steps: ["可以获取全文", "机制描述足够详细，能够复现"],
        action: "推荐论文",
        issueTitle: "[论文] ",
        issueFields: ["论文链接（DOI、arXiv、bioRxiv、medRxiv 或 PubMed）", "运行控制类别", "机制内容及论文中的位置", "代码仓库（如有）"],
      },
      audit: {
        title: "纠正审计卡或组件关系",
        text: "风险结论不对、功能遗漏、文档无法支持的医学描述，或者组件之间缺少关系。",
        steps: ["组件 ID（在详情弹窗里可以看到）", "哪里不对，在哪里看到的", "能说明问题的源码行或文档链接"],
        action: "提交修正",
        issueTitle: "[修正] ",
        issueFields: ["组件 ID", "哪里不对", "应该是什么", "源码行或文档链接"],
      },
      site: {
        title: "改进本网站",
        text: "网站的问题、文案、翻译、无障碍或新功能建议。",
        steps: ["提一个 Issue 描述问题", "或者直接提交 Pull Request"],
        action: "提 Issue",
        issueTitle: "[网站] ",
        issueFields: ["页面", "遇到的问题", "期望的效果"],
      },
    },
    pullRequests: "提交 Pull Request",
    thanksTitle: "致谢",
    thanks: [
      "感谢 229 个开源仓库的作者和维护者，他们的组件构成了领域资源。",
      "感谢 150 篇论文的作者，他们的智能体设计成为了运行控制。",
      "感谢 Official MCP Registry 与 skills.sh，帮助我们发现组件。",
      "感谢 DeepSeek Harness（DSH），它是我们原型的基础 Harness。",
      "感谢每一位提交组件、反馈问题、改进审计卡的贡献者。",
    ],
    contactTitle: "联系我们",
    contactEmail: "合作与研究相关的问题，请联系：",
    contactIssues: "GitHub Issues",
    contactIssuesText: "关于组件、审计卡或本网站的问题，方便其他人一起看到回复。",
  },
};
