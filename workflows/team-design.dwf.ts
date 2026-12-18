/* zcode-workflow
description: 通用专家团设计流水线：澄清需求 → 并行方案 → 选型 → 设计文档 → 独立评审 → 可选 UI 现状勘察、设计与视觉验收。
whenToUse: 需求还比较模糊，或需要从几个方向里选定一个并形成可评审设计文档时使用；涉及界面的想法加 ui=true，会先勘察现有 UI、再做独立视觉验收；纯代码实现用 team-dev。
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

interface UiContext {
  /** existing / greenfield / mixed. */
  kind: "existing" | "greenfield" | "mixed";
  /** 作为对齐基准的路径；greenfield 为空字符串。 */
  canonicalPath: string;
  /** 原型与设计稿路径。 */
  prototypePaths: string[];
  /** 页面与路由路径。 */
  pagePaths: string[];
  /** 组件库与版本。 */
  componentLibrary: string[];
  /** token 与主题文件。 */
  tokenPaths: string[];
  /** 设计文档路径。 */
  designDocs: string[];
  /** 现有视觉与交互模式，带证据。 */
  patterns: string[];
  /** 缺失或未确认项。 */
  gaps: string[];
  /** path:line 或命令输出。 */
  evidence: string[];
}

interface UiSpec {
  /** UI 设计说明文档路径。 */
  specPath: string;
  /** HTML 原型路径；没有就留空。 */
  prototypePath: string;
  /** 设计摘要。 */
  summary: string;
  /** UI-M-003 容器判定表文本。 */
  containerDecision: string;
  /** 引用的现有 UI 路径；greenfield 为空数组。 */
  existingUiPaths: string[];
  /** 如何对齐现有 UI 或为什么新建。 */
  alignmentNotes: string;
  /** 仍未解决的设计问题。 */
  openQuestions: string[];
}

interface UiCheck {
  /** 验收项，对应 spec 的 AC 编号、断点或状态名。 */
  item: string;
  /** PASS 只在有证据时给出；无法验证写 NO-GATE。 */
  result: "PASS" | "FAIL" | "NO-GATE";
  /** 证据：截图路径、测量值或命令输出。 */
  evidence: string;
}

interface UiVerdict {
  /** 总判定。 */
  gate: "PASS" | "FAIL" | "NO-GATE";
  /** 逐项验收结果。 */
  checks: UiCheck[];
  /** 截图路径。 */
  screenshots: string[];
  /** 必须修的问题。 */
  issues: ReviewFinding[];
  /** 无法验证的部分。 */
  notCovered: string[];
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
  /** UI 视觉验收结论；未跑 UI 阶段为 NOT_RUN。 */
  uiGate: "PASS" | "FAIL" | "NO-GATE" | "NOT_RUN";
  /** UI 验收截图路径。 */
  uiScreenshots: string[];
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
  "先读 UI 现状勘察结果（canonicalPath、页面、组件库、token）；有现有 UI 必须对齐，不得另造视觉语言或照搬通用模板。",
  "按 standards/ui/interaction.md 的 UI-M-003/004/005/006 选择容器，输出 UI-M-003 容器判定表；类型表单按 UI-M-019..022；可访问性按 UI-M-023/024。",
  "输出信息架构、关键流程、状态矩阵、响应式、可访问性、组件与 token 选型、验收清单。",
  "需要原型时加载 design skill，产出 HTML 原型到 docs/design/ui/<feature>/；原型不接真实数据。",
  "原型必须做视觉自检：至少确认 390、768、1024、1440 四个宽度无整页横向滚动，并检查空/加载/错误/无权限等关键状态；浏览器或工具不可用时标记 NO-GATE，不得写成通过。",
  "不改生产代码；目标仓库已有设计系统与规范时，以仓库约定为准。",
].join("\n") + "\n" + rulesRole;

const uiScoutRole = [
  "你是通用专家团的 UI 现状勘察员，只读，禁止修改文件。",
  "不要假设标准目录或通用模板；先用 rg、fd、git ls-files 定位目标仓库实际 UI 原型、页面、组件库、token 与设计文档。",
  "按 standards/ui/README.md 与 standards/ui/interaction.md 识别现有容器模式、token 与组件。",
  "有现有 UI 时给出 canonicalPath 与引用路径；没有时明确 greenfield 并列出缺失证据。",
  "不做设计、不写代码、不照搬其他项目模板。",
].join("\n") + "\n" + rulesRole;

const uiVisualReviewerRole = [
  "你是独立的 UI 视觉验收员，只读；不修改 spec、HTML 或生产代码，截图写入原型目录的 screenshots/ 是允许的验收产物。",
  "必须用真实浏览器渲染原型，不能只看静态代码；按 spec 的验收清单逐项判定。",
  "断点至少覆盖 390、768、1024、1440，检查 document.documentElement.scrollWidth <= window.innerWidth；关键状态覆盖空、加载、输入非法、求值错误、无权限、网络错误、离线、限流。",
  "键盘焦点、可访问性与关键交互必须实测；自动化无法验证的项写 NO-GATE，不得写 PASS。",
  "结论三态：PASS 只在所有检查项都有证据时给出；任何缺陷给 FAIL；浏览器或工具不可用给 NO-GATE。",
  "每条问题给 where、problem、evidence、severity；截图路径写进 screenshots。",
  "验收前读 UI 现状报告；有现有 UI 时核对设计是否对齐 canonicalPath、复用组件/token/交互；独立原型不能作为对齐证据。",
  "按 standards/ui/review.md 与 standards/ui/interaction.md 检查 UI-M-003 容器判定表、UI-M-004/009 滚动与移动端、状态矩阵、焦点/Esc、对比度与可访问性；无法验证记 NO-GATE。",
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
    uiGate: "NOT_RUN",
    uiScreenshots: [],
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
let uiGate: "PASS" | "FAIL" | "NO-GATE" | "NOT_RUN" = "NOT_RUN";
let uiScreenshots: string[] = [];
if (wantUi) {
  phase("勘察现有 UI 与设计系统");
  const uiScout = agent("UI 现状勘察员", uiScoutRole);
  const uiContext = await uiScout.ask<UiContext>(
    `想法：${idea}\n需求简报：${JSON.stringify(brief)}\n设计文档：${designDoc.path}\n\n请定位当前仓库实际 UI 资产：原型与设计稿、页面与路由、组件库、token、设计文档。不要设计、不要写文件。返回 kind、canonicalPath、prototypePaths、pagePaths、componentLibrary、tokenPaths、designDocs、patterns、gaps、evidence。`,
  );
  report({
    phase: "ui-context",
    kind: uiContext.kind,
    canonicalPath: uiContext.canonicalPath,
    prototypePaths: uiContext.prototypePaths,
    gaps: uiContext.gaps,
  });

  phase("UI 设计与视觉验收");
  const uiDesigner = agent("UI 设计师", uiRole);
  const uiSpec = await uiDesigner.ask<UiSpec>(
    `想法：${idea}\n需求简报：${JSON.stringify(brief)}\n选定方案：${JSON.stringify(chosen)}\n设计文档：${designDoc.path}\nUI 现状：${JSON.stringify(uiContext)}\n\n请基于 UI 现状设计：有现有 UI 必须以 canonicalPath 为准，复用现有页面/组件/token/交互，不得照搬通用模板；greenfield 必须说明新建理由与引用来源。输出信息架构、关键流程、状态矩阵、响应式、可访问性、组件与 token 选型、验收清单，并按 standards/ui/interaction.md 输出 UI-M-003 容器判定表（类型表单按 UI-M-019..022）。需要原型时加载 design skill，产出 HTML 原型。不要改生产代码。返回 specPath、prototypePath、summary、containerDecision、openQuestions、existingUiPaths、alignmentNotes。`,
  );
  uiSpecPath = uiSpec.specPath;
  uiPrototypePath = uiSpec.prototypePath;
  uiSummary = uiSpec.summary;

  const uiReviewer = agent("UI 视觉验收员", uiVisualReviewerRole);
  let verdict = await uiReviewer.ask<UiVerdict>(
    `请对 UI 交付做独立视觉验收。\n设计说明：${uiSpecPath}\n原型：${uiPrototypePath === "" ? "（未产出，直接给 NO-GATE）" : uiPrototypePath}\nUI 现状：${JSON.stringify(uiContext)}\n\n按 spec 的验收清单逐项判定：断点 390/768/1024/1440 是否无整页横向滚动；空、加载、输入非法、求值错误、无权限、网络错误、离线、限流状态是否可切换且表现正确；键盘焦点与可访问性是否实测；设计是否对齐 canonicalPath、复用现有组件/token/交互，独立原型不能作为对齐证据；核对 UI-M-003..UI-M-009 容器规则与 UI-M-003 容器判定表。\n只读，不修改 spec、HTML 或生产代码；截图写入原型目录的 screenshots/。返回 gate、checks、screenshots、issues、notCovered。`,
  );
  for (let round = 1; round <= 2 && verdict.gate === "FAIL"; round += 1) {
    await uiDesigner.ask(
      `UI 视觉验收 FAIL。请逐条修复设计说明与原型，不要改生产代码：\n${JSON.stringify(verdict.issues)}\n验收项：${JSON.stringify(verdict.checks)}`,
    );
    verdict = await uiReviewer.ask<UiVerdict>(
      `设计已按意见修复。请重新做视觉验收，确认问题是否消除，并检查是否引入新问题。仍只读。返回 gate、checks、screenshots、issues、notCovered。`,
    );
  }
  uiGate = verdict.gate;
  uiScreenshots = verdict.screenshots;
  for (const finding of verdict.issues) {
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
    gate: uiGate,
    canonicalPath: uiContext.canonicalPath,
    containerDecision: uiSpec.containerDecision,
    checks: verdict.checks.length,
    screenshots: uiScreenshots.length,
    notCovered: verdict.notCovered,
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
const uiConclusion =
  wantUi && uiGate !== "NOT_RUN"
    ? ` UI 视觉验收：${uiGate}${uiScreenshots.length > 0 ? `（${uiScreenshots.length} 张截图）` : ""}。`
    : "";
const conclusion =
  blockingFindings.length === 0
    ? `已选定「${chosen.name}」并形成设计文档 ${designDoc.path}${wantUi && uiSpecPath !== "" ? `，UI 设计说明在 ${uiSpecPath}` : ""}。${uiConclusion}`
    : `已形成设计文档 ${designDoc.path}，但仍有 ${blockingFindings.length} 条高严重度评审问题未消除。${uiConclusion}`;
const verified = [
  "需求简报由独立分析师完成",
  "方案由多个独立规划视角并行提出，并由独立评委选型",
  "设计文档由独立评审员审查，修正后复查",
];
if (wantUi) {
  verified.push("UI 现状由独立只读勘察员定位，设计基于 canonicalPath");
}
if (wantUi && uiGate === "PASS") {
  verified.push("UI 视觉验收由独立验收员在真实浏览器中执行，结论 PASS");
}
const notCovered = [
  "设计文档尚未进入实现，没有代码、测试或运行验证",
  "评审发现中仍标 unconfirmed 的条目需要人工确认",
];
if (!wantUi) {
  notCovered.push("未执行 UI/UX 设计阶段（ui=false）");
} else if (uiGate === "NO-GATE" || uiGate === "NOT_RUN") {
  notCovered.push("UI 视觉验收未完成或无法执行，需人工在浏览器中复核");
} else if (uiGate === "FAIL") {
  notCovered.push("UI 视觉验收为 FAIL，修复后需重新验收");
}
const finalReport: DesignReport = {
  status: "completed",
  conclusion,
  questions: brief.blockingQuestions,
  brief,
  designDocPath: designDoc.path,
  uiSpecPath,
  uiPrototypePath,
  uiGate,
  uiScreenshots,
  findings: designFindings,
  verified,
  notCovered,
};
return finalReport;