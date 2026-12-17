/* zcode-workflow
description: 通用专家团设计流水线：澄清需求 → 并行方案 → 选型 → 设计文档 → 独立评审 → 可选 UI 设计。
whenToUse: 需求还比较模糊，或需要从几个方向里选定一个并形成可评审设计文档时使用；纯代码实现用 team-dev。
args:
  answers:
    type: string
    description: 对上一轮澄清问题的回答；没有就留空，流水线会先返回需要澄清的问题。
    default: ""
  idea:
    type: string
    description: 还不成熟的想法、方向或需求描述。
    required: true
  maxOptions:
    type: number
    description: 并行提出的方案数量，2 到 3，默认 3。
    default: 3
  scope:
    type: string
    description: 聚焦的仓库、模块或路径，留空表示整个工作区。
    default: ""
  ui:
    type: boolean
    description: 是否需要 UI/UX 设计阶段。
    default: false
*/
interface Brief {
  /** 一句话说清问题与背景。 */
  problem: string;
  /** 目标用户或角色。 */
  users: string[];
  /** 可验证的目标。 */
  goals: string[];
  /** 明确不做什么。 */
  nonGoals: string[];
  /** 技术、合规、时间、团队约束。 */
  constraints: string[];
  /** 待验证的假设。 */
  assumptions: string[];
  /** 不定就无法设计的 blocking 问题。 */
  blockingQuestions: string[];
  /** 可以先假设、后续验证的问题。 */
  nonBlockingQuestions: string[];
  /** 成功标准，可逐条核对。 */
  successCriteria: string[];
  /** 候选方向与取舍。 */
  directions: string[];
}

interface Proposal {
  /** 方案短名。 */
  name: string;
  /** 方案摘要。 */
  summary: string;
  /** 主要改动面。 */
  changes: string[];
  /** 取舍与被拒理由。 */
  tradeoffs: string[];
  /** 主要风险。 */
  risks: string[];
  /** 粗略工作量。 */
  effort: "small" | "medium" | "large";
}

interface Pick {
  /** 选中方案在提案数组中的下标，从 0 开始。 */
  index: number;
  /** 选择理由，对照约束与验收标准。 */
  rationale: string;
  /** 未选方案及原因。 */
  rejected: string[];
}

interface DesignDoc {
  /** 设计文档在工作区内的相对路径。 */
  path: string;
  /** 文档摘要。 */
  summary: string;
  /** 仍未解决的问题。 */
  openQuestions: string[];
}

interface UiSpec {
  /** UI 设计说明文档路径。 */
  specPath: string;
  /** HTML 原型路径；没有就留空。 */
  prototypePath: string;
  /** 设计摘要。 */
  summary: string;
  /** 仍未解决的设计问题。 */
  openQuestions: string[];
}

interface ReviewFinding {
  /** 文档位置或章节。 */
  where: string;
  /** 一句话问题。 */
  problem: string;
  /** 证据或影响。 */
  evidence: string;
  /** high 只留给会导致返工或方向错误的问题。 */
  severity: "high" | "medium" | "low";
}

interface Finding {
  /** 文档位置或章节。 */
  where: string;
  /** 一句话问题。 */
  what: string;
  /** 证据或影响。 */
  evidence: string;
  /** verified 表示独立复核确认，unconfirmed 表示尚未确认。 */
  status: "verified" | "unconfirmed";
  /** 严重度。 */
  severity: "high" | "medium" | "low";
}

interface DesignReport {
  /** needs_clarification 表示需要用户先回答问题。 */
  status: "needs_clarification" | "completed";
  /** 两到三句话说明当前进展。 */
  conclusion: string;
  /** 需要用户回答的 blocking 问题。 */
  questions: string[];
  /** 需求简报。 */
  brief: Brief;
  /** 设计文档路径；未形成时为空。 */
  designDocPath: string;
  /** UI 设计说明路径；没有 UI 阶段时为空。 */
  uiSpecPath: string;
  /** HTML 原型路径；没有时为空。 */
  uiPrototypePath: string;
  /** 设计评审发现。 */
  findings: Finding[];
  /** 实际执行并决定了结果的检查。 */
  verified: string[];
  /** 没有检查或无法检查的部分。 */
  notCovered: string[];
}

const idea = String(args.idea ?? "").trim();
if (idea === "") {
  throw new Error("缺少 args.idea：请描述你的想法或方向。");
}
const answers = String(args.answers ?? "").trim();
const focus = String(args.scope ?? "").trim();
const focusText = focus === "" ? "整个工作区" : focus;
const rawOptions = Number(args.maxOptions ?? 3);
const optionCount = Number.isFinite(rawOptions)
  ? Math.max(2, Math.min(3, Math.floor(rawOptions)))
  : 3;
const uiValue = args.ui;
const wantUi = uiValue === true || String(uiValue ?? "").toLowerCase() === "true";

const rulesRole = [
  "规范优先级：目标仓库的 AGENTS.md、docs/rules 与 CI 门禁（L2）> kernlab-dev 组织标准（L0 核心 + L1 语言包）> 团队基线 > 本提示词。",
  "开始前读取 {{EXPERT_TEAM_HOME}}/standards/INDEX.md 与 team-baseline.md，再按 INDEX 中本角色的必读清单读取组织标准；引用规则编号（如 ARCH-001、DOC-002、REV-014）。",
  "组织规范快照缺失时按团队基线执行，并在结果里注明「组织规范未安装」。",
].join("\n");

const analystRole = [
  "你是通用专家团的需求澄清分析师，只读，禁止修改任何文件。",
  "把模糊想法变成可决策的需求简报：问题、用户、目标、非目标、约束、假设、开放问题、成功标准、候选方向。",
  "一次最多问 3 到 5 个高价值问题；区分 blocking 与 non-blocking；不臆造用户与数据。",
  "answers 已覆盖的问题不要再列为 blocking；只有确实无法设计时才保留 blocking。",
].join("\n") + "\n" + rulesRole;

const plannerRole = [
  "你是通用专家团的方案规划师，不写代码。",
  "基于需求简报提出可落地的方案：改动面、取舍、风险、粗略工作量；不写实现流水账。",
  "只引用有证据的事实；缺失信息写“待确认”。",
].join("\n") + "\n" + rulesRole;

const judgeRole = [
  "你是独立的方案评委，只读，禁止修改文件。",
  "按目标、非目标、约束、风险与验收标准比较方案，选出一个并说明被拒方案的原因。",
  "不按方案篇幅或语气打分；没有证据的判断标“待确认”。",
].join("\n") + "\n" + rulesRole;

const designRole = [
  "你是通用专家团的设计文档工程师，只写设计文档，不改业务代码。",
  "按 ARCH-001 写设计文档：状态、目标、非目标、约束、现状、方案选项、推荐决策、接口与数据、状态所有权、失败与降级、安全、可观测、容量、验收、风险与回滚、开放问题。",
  "文档落到仓库的 docs/design/ 或 docs/decisions/；不写日期与过程叙事（DOC-002）。",
].join("\n") + "\n" + rulesRole;

const reviewerRole = [
  "你是独立的设计评审员，只读，禁止修改文件。",
  "按 ARCH-001、DOC-001、DOC-002 检查设计文档：目标与非目标是否清楚、替代方案是否真实、接口与数据是否完整、失败与降级、安全、验收与回滚是否缺失。",
  "每条问题给章节、影响与证据；没有问题时说明已核查范围。",
].join("\n") + "\n" + rulesRole;

const uiRole = [
  "你是通用专家团的 UI/UX 设计师。",
  "先读设计系统、组件库、token 与现有页面；不要另造视觉语言。",
  "输出信息架构、关键流程、状态矩阵、响应式、可访问性、组件与 token 选型、验收清单。",
  "需要原型时加载 design skill，产出 HTML 原型到 docs/design/ui/<feature>/；原型不接真实数据。",
  "不改生产代码；目标仓库已有设计系统与规范时，以仓库约定为准。",
].join("\n") + "\n" + rulesRole;

const uiReviewerRole = [
  "你是独立的 UI 设计评审员，只读，禁止修改文件。",
  "检查页面结构、流程完整性、状态矩阵、响应式、可访问性、组件与 token 一致性、验收清单。",
  "每条问题给位置、影响与证据；没有问题时说明已核查范围。",
].join("\n") + "\n" + rulesRole;

phase("澄清需求与约束");
const analyst = agent("需求澄清分析师", analystRole);
const brief = await analyst.ask<Brief>(
  `想法：${idea}\n范围：${focusText}\n用户对上一轮问题的回答：${answers === "" ? "无" : answers}\n\n请先读相关仓库与现有契约，把想法整理成需求简报。\n- blockingQuestions 只放“不定就无法设计”的问题；用户回答已覆盖的不要再列。\n- 给出 2 到 3 个候选方向与取舍，不替用户拍板。\n- 不修改任何文件。`,
);
report({
  phase: "brief",
  problem: brief.problem,
  blockingQuestions: brief.blockingQuestions,
  nonBlockingQuestions: brief.nonBlockingQuestions,
  goals: brief.goals,
  nonGoals: brief.nonGoals,
});

if (brief.blockingQuestions.length > 0) {
  const clarificationText = [
    "# 需要先澄清的问题",
    "",
    `**想法**：${idea}`,
    "",
    `**当前理解**：${brief.problem}`,
    "",
    "## Blocking 问题",
    "",
    ...brief.blockingQuestions.map((question, index) => `${index + 1}. ${question}`),
    "",
    "## 可以先假设的问题",
    "",
    ...brief.nonBlockingQuestions.map((question) => `- ${question}`),
    "",
    "回答上面的 blocking 问题后，把答案填进 `answers` 重新运行；流水线会继续出方案和设计文档。",
  ].join("\n");
  await artifact.markdown("design", clarificationText, {
    title: "需要先澄清的问题",
    primary: true,
  });
  const earlyReport: DesignReport = {
    status: "needs_clarification",
    conclusion: `需求还有 ${brief.blockingQuestions.length} 个 blocking 问题，先回答后再进入方案与设计文档。`,
    questions: brief.blockingQuestions,
    brief,
    designDocPath: "",
    uiSpecPath: "",
    uiPrototypePath: "",
    findings: [],
    verified: ["需求简报由独立分析师完成，已区分 blocking 与 non-blocking"],
    notCovered: ["尚未生成方案与设计文档；等 blocking 问题回答后重新运行"],
  };
  return earlyReport;
}

phase("并行提出方案");
const lenses = ["最小改动", "长期演进与平台化", "体验与简单性"].slice(0, optionCount);
const proposals = await Promise.all(
  lenses.map((lens, index) =>
    agent(`方案设计师-${index + 1}`, plannerRole).ask<Proposal>(
      `想法：${idea}\n需求简报：${JSON.stringify(brief)}\n\n请从“${lens}”的视角提出一个方案。给出改动面、取舍、风险与粗略工作量；不要写代码，不要写设计文档。`,
    ),
  ),
);
report({ phase: "proposals", count: proposals.length, names: proposals.map((proposal) => proposal.name) });

phase("评估并选定方向");
const judge = agent("方案评委", judgeRole);
const pick = await judge.ask<Pick>(
  `需求简报：${JSON.stringify(brief)}\n候选方案：${JSON.stringify(proposals)}\n\n请按目标、非目标、约束、风险与验收标准选出一个方案。index 从 0 开始；给出选择理由与每个被拒方案的原因。不要修改文件。`,
);
const chosenIndex =
  Number.isInteger(pick.index) && pick.index >= 0 && pick.index < proposals.length
    ? pick.index
    : 0;
const chosen = proposals[chosenIndex];
report({
  phase: "pick",
  chosen: chosen.name,
  rationale: pick.rationale,
  rejected: pick.rejected,
});

phase("写设计文档");
const designWriter = agent("设计文档工程师", designRole);
let designDoc = await designWriter.ask<DesignDoc>(
  `想法：${idea}\n需求简报：${JSON.stringify(brief)}\n选定方案：${JSON.stringify(chosen)}\n被拒方案与原因：${JSON.stringify(pick.rejected)}\n\n请按 ARCH-001 写设计文档，落到当前仓库的 docs/design/ 或 docs/decisions/。不要改业务代码。返回文档路径、摘要与仍存在的开放问题。`,
);
report({ phase: "design", path: designDoc.path, summary: designDoc.summary });

phase("独立评审设计文档");
const designReviewer = agent("设计评审员", reviewerRole);
let designFindings: Finding[] = [];
for (let round = 1; round <= 2; round += 1) {
  const found = await designReviewer.ask<ReviewFinding[]>(
    `请只读审查设计文档 ${designDoc.path}，并对照仓库现状检查它是否可落地。重点：目标与非目标、替代方案是否真实、接口与数据、状态所有权、失败与降级、安全、验收标准、风险与回滚。\n需求简报：${JSON.stringify(brief)}\n选定方案：${JSON.stringify(chosen)}\n\n每条给 where、problem、evidence、severity；没有问题时返回空数组。不要修改文件。`,
  );
  designFindings = found.map((finding) => ({
    where: finding.where,
    what: finding.problem,
    evidence: finding.evidence,
    status: "unconfirmed",
    severity: finding.severity,
  }));
  if (designFindings.length === 0) {
    break;
  }
  const revised = await designWriter.ask<DesignDoc>(
    `设计评审发现以下问题，请逐条修正文档，不要夹带无关内容，不要改业务代码：\n${JSON.stringify(designFindings)}\n当前文档：${designDoc.path}\n返回修正后的路径、摘要与剩余开放问题。`,
  );
  designDoc = revised;
}
report({
  phase: "design-review",
  path: designDoc.path,
  findings: designFindings.length,
  blocking: designFindings.filter((finding) => finding.severity === "high").length,
});

let uiSpecPath = "";
let uiPrototypePath = "";
let uiSummary = "";
if (wantUi) {
  phase("UI 设计与评审");
  const uiDesigner = agent("UI 设计师", uiRole);
  const uiSpec = await uiDesigner.ask<UiSpec>(
    `想法：${idea}\n需求简报：${JSON.stringify(brief)}\n选定方案：${JSON.stringify(chosen)}\n设计文档：${designDoc.path}\n\n请先读目标仓库的设计系统、组件库与现有页面，再输出 UI 设计说明：信息架构、关键流程、状态矩阵、响应式、可访问性、组件与 token 选型、验收清单。需要原型时加载 design skill，产出 HTML 原型。不要改生产代码。返回 specPath、prototypePath、summary 与 openQuestions。`,
  );
  uiSpecPath = uiSpec.specPath;
  uiPrototypePath = uiSpec.prototypePath;
  uiSummary = uiSpec.summary;
  const uiReviewer = agent("UI 设计评审员", uiReviewerRole);
  let uiFindings = await uiReviewer.ask<ReviewFinding[]>(
    `请只读评审 UI 设计说明 ${uiSpecPath} 与原型 ${uiPrototypePath === "" ? "（无）" : uiPrototypePath}。检查流程完整性、状态矩阵、响应式、可访问性、组件与 token 一致性、验收清单。每条给 where、problem、evidence、severity；没有问题时返回空数组。不要修改文件。`,
  );
  for (let round = 1; round <= 2 && uiFindings.length > 0; round += 1) {
    await uiDesigner.ask(
      `UI 评审发现以下问题，请逐条修正设计说明与原型，不要改生产代码：\n${JSON.stringify(uiFindings)}`,
    );
    uiFindings = await uiReviewer.ask<ReviewFinding[]>(
      `设计已按意见修正。请复查 ${uiSpecPath} 与原型 ${uiPrototypePath === "" ? "（无）" : uiPrototypePath}，确认问题是否消除，并检查是否引入新问题。仍只读。`,
    );
  }
  for (const finding of uiFindings) {
    designFindings.push({
      where: finding.where,
      what: finding.problem,
      evidence: finding.evidence,
      status: "unconfirmed",
      severity: finding.severity,
    });
  }
  report({
    phase: "ui",
    specPath: uiSpecPath,
    prototypePath: uiPrototypePath,
    remainingFindings: uiFindings.length,
  });
}

const designContent = await files.read(designDoc.path).catch(() => "");
const designMarkdown =
  designContent === ""
    ? `# 设计文档\n\n${designDoc.summary}`
    : designContent;
await artifact.markdown("design", designMarkdown, {
  title: "设计文档",
  description: `想法：${idea}`,
  primary: true,
});
if (wantUi && uiSpecPath !== "") {
  const uiContent = await files.read(uiSpecPath).catch(() => "");
  if (uiContent !== "") {
    await artifact.markdown("ui", uiContent, {
      title: "UI 设计说明",
      description: `原型：${uiPrototypePath === "" ? "未产出" : uiPrototypePath}`,
    });
  }
}

const blockingFindings = designFindings.filter((finding) => finding.severity === "high");
const conclusion =
  blockingFindings.length === 0
    ? `已选定「${chosen.name}」并形成设计文档 ${designDoc.path}${wantUi && uiSpecPath !== "" ? `，UI 设计说明在 ${uiSpecPath}` : ""}。`
    : `已形成设计文档 ${designDoc.path}，但仍有 ${blockingFindings.length} 条高严重度评审问题未消除。`;
const verified = [
  "需求简报由独立分析师完成",
  "方案由多个独立规划视角并行提出，并由独立评委选型",
  "设计文档由独立评审员审查，修正后复查",
];
if (wantUi) {
  verified.push("UI 设计说明由独立 UI 评审员审查");
}
const notCovered = [
  "设计文档尚未进入实现，没有代码、测试或运行验证",
  "评审发现中仍标 unconfirmed 的条目需要人工确认",
];
if (!wantUi) {
  notCovered.push("未执行 UI/UX 设计阶段（ui=false）");
}
const finalReport: DesignReport = {
  status: "completed",
  conclusion,
  questions: brief.blockingQuestions,
  brief,
  designDocPath: designDoc.path,
  uiSpecPath,
  uiPrototypePath,
  findings: designFindings,
  verified,
  notCovered,
};
return finalReport;