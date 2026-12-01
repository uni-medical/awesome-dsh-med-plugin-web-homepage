// Community page: how to contribute, the team (paper authors), contact and acknowledgements.
// Authors, affiliation and the corresponding author's address are as printed in the paper.

/** Public repository of this site; the upstream catalogue repository is private, so contributions start here. */
export const SITE_REPOSITORY = "uni-medical/sage-med-harness-homepage";
export const CONTACT_EMAIL = "huangziyan@pjlab.org.cn";

export const issueUrl = (template: string) => `https://github.com/${SITE_REPOSITORY}/issues/new?template=${template}`;
export const ISSUES_URL = `https://github.com/${SITE_REPOSITORY}/issues`;
export const PULLS_URL = `https://github.com/${SITE_REPOSITORY}/pulls`;

export type ContributionKey = "component" | "paper" | "audit" | "site";

/** Ways to contribute, each opening an issue template in the site repository (or the pull requests page). */
export const CONTRIBUTION_WAYS: readonly { key: ContributionKey; template: string | null }[] = [
  { key: "component", template: "component-submission.yml" },
  { key: "paper", template: "runtime-control-paper.yml" },
  { key: "audit", template: "audit-card-correction.yml" },
  { key: "site", template: null },
];

/** Paper authors in order. `equal`: equal contribution; `corresponding`: corresponding author. */
export const AUTHORS: readonly { name: string; equal?: boolean; corresponding?: boolean }[] = [
  { name: "Jiashi Lin", equal: true },
  { name: "Jianghan Shen", equal: true },
  { name: "Chenyu Wang" },
  { name: "Jie Huang" },
  { name: "Yiling Zhou" },
  { name: "Junzhi Ning" },
  { name: "Shaocong Wei" },
  { name: "Yirong Chen" },
  { name: "Ziyan Huang", corresponding: true },
];

type Way = { title: string; text: string; steps: string[]; action: string };

export const communityCopy: Record<"en" | "zh", {
  eyebrow: string; title: string; intro: string;
  contributeTitle: string; contributeIntro: string;
  ways: Record<ContributionKey, Way>;
  admissionTitle: string; admissionSteps: string[]; admissionNote: string;
  teamTitle: string; affiliation: string; equalNote: string; correspondingNote: string;
  pullRequests: string;
  contactTitle: string; contactEmail: string; contactIssues: string; contactIssuesText: string;
  thanksTitle: string; thanks: string[];
}> = {
  en: {
    eyebrow: "COMMUNITY",
    title: "Build the ecosystem with us",
    intro: "Sage-Med-Harness grows through contributions: components from open-source projects, runtime controls from papers, and corrections from the people who use them. Every contribution goes through the same audit before it enters the ecosystem.",
    contributeTitle: "How to contribute",
    contributeIntro: "Each route opens a short form in the site repository on GitHub. A GitHub account is needed.",
    ways: {
      component: {
        title: "Submit a component",
        text: "A Skill, MCP tool, CLI or Harness Plugin that supports clinical care or biomedical research.",
        steps: ["Public source repository with a license", "Documentation of what it does, its inputs and outputs, and the credentials or network access it needs", "A clear medical or biomedical use"],
        action: "Submit a component",
      },
      paper: {
        title: "Suggest a runtime control from a paper",
        text: "A paper that describes an implemented medical agent with a substantive orchestration, context and memory, permission or evaluation design.",
        steps: ["Full text available", "The mechanism is described in enough detail to rebuild", "Paper2Plugin turns it into a Harness Plugin that must pass installation, behavioural and agent-turn checks"],
        action: "Suggest a paper",
      },
      audit: {
        title: "Correct an audit card or relation",
        text: "A wrong risk verdict, a missing function, a medical claim the documentation does not support, or a missing relation between components.",
        steps: ["Component ID (shown in the detail dialog)", "What is wrong and where you saw it", "A link to the source line or document that shows it"],
        action: "Report a correction",
      },
      site: {
        title: "Improve this site",
        text: "Bugs, wording, translations, accessibility or new features of this website.",
        steps: ["Open an issue describing the problem", "Or send a pull request to the site repository"],
        action: "Open an issue",
      },
    },
    admissionTitle: "From submission to the ecosystem",
    admissionSteps: ["Screen the source and pin a revision", "Static security checks and sandbox installation", "Model-assisted documentation review", "Rule-based audit card", "Admission and relation-graph links"],
    admissionNote: "An audit card is a recommendation under fixed rules, not a safety certification or medical validation.",
    teamTitle: "Team",
    affiliation: "Shanghai Artificial Intelligence Laboratory",
    equalNote: "Equal contribution",
    correspondingNote: "Corresponding author",
    pullRequests: "Pull requests",
    contactTitle: "Contact",
    contactEmail: "For collaboration and research questions, write to the corresponding author.",
    contactIssues: "GitHub issues",
    contactIssuesText: "For questions about components, audit cards or this site, open an issue so others can follow the answer.",
    thanksTitle: "Acknowledgements",
    thanks: [
      "The authors and maintainers of the 229 open-source repositories whose components make up the domain resources.",
      "The authors of the 150 papers whose agent designs became runtime controls.",
      "The Official MCP Registry and skills.sh, which helped us find components.",
      "DeepSeek Harness (DSH), the base harness of our prototype.",
      "Everyone who submits components, reports problems and improves the audit cards.",
    ],
  },
  zh: {
    eyebrow: "社区",
    title: "和我们一起共建生态",
    intro: "书生·青囊靠大家一起完善：开源项目里的组件、论文中的运行控制，以及使用者提出的修正。所有贡献都要经过同一套审计流程，才会进入生态。",
    contributeTitle: "如何参与贡献",
    contributeIntro: "每种方式都会打开网站仓库在 GitHub 上的一张简短表单，需要先登录 GitHub 账号。",
    ways: {
      component: {
        title: "提交组件",
        text: "能用于临床或生物医学研究的 Skill、MCP 工具、CLI 或 Harness 插件。",
        steps: ["公开的源码仓库，并附有许可证", "文档说明它做什么、输入输出，以及需要的凭据或网络访问", "有明确的医学或生物医学用途"],
        action: "提交组件",
      },
      paper: {
        title: "推荐论文中的运行控制",
        text: "论文描述了已实现的医学智能体，并且在编排、上下文与记忆、权限或评价方面有实质设计。",
        steps: ["可以获取全文", "机制描述足够详细，能够复现", "由 Paper2Plugin 转成 Harness 插件，并通过安装、行为和智能体回合三层检查"],
        action: "推荐论文",
      },
      audit: {
        title: "纠正审计卡或组件关系",
        text: "风险结论不对、功能遗漏、文档无法支持的医学描述，或者组件之间缺少关系。",
        steps: ["组件 ID（在详情弹窗里可以看到）", "哪里不对，在哪里看到的", "能说明问题的源码行或文档链接"],
        action: "提交修正",
      },
      site: {
        title: "改进本网站",
        text: "网站的问题、文案、翻译、无障碍或新功能建议。",
        steps: ["提一个 Issue 描述问题", "或者直接向网站仓库提交 Pull Request"],
        action: "提 Issue",
      },
    },
    admissionTitle: "从提交到进入生态",
    admissionSteps: ["筛选来源并固定版本", "静态安全检查与沙箱安装", "模型辅助的文档审阅", "按固定规则生成审计卡", "收录并接入组件关系图"],
    admissionNote: "审计卡是按固定规则给出的建议，不代表安全认证或医学有效性。",
    teamTitle: "团队",
    affiliation: "上海人工智能实验室",
    equalNote: "共同第一作者",
    correspondingNote: "通讯作者",
    pullRequests: "提交 Pull Request",
    contactTitle: "联系我们",
    contactEmail: "合作与研究相关的问题，请发邮件给通讯作者。",
    contactIssues: "GitHub Issues",
    contactIssuesText: "关于组件、审计卡或本网站的问题，欢迎在 GitHub 上提 Issue，方便其他人一起看到回复。",
    thanksTitle: "致谢",
    thanks: [
      "感谢 229 个开源仓库的作者和维护者，他们的组件构成了领域资源。",
      "感谢 150 篇论文的作者，他们的智能体设计成为了运行控制。",
      "感谢 Official MCP Registry 与 skills.sh，帮助我们发现组件。",
      "感谢 DeepSeek Harness（DSH），它是我们原型的基础 Harness。",
      "感谢每一位提交组件、反馈问题、改进审计卡的贡献者。",
    ],
  },
};
