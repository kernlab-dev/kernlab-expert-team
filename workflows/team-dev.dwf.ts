/* zcode-workflow
description: 通用专家团并行开发流水线：侦察 → 方案与独立评审 → 并行实现与逐项复核 → 构建/测试门禁 → 安全与性能审计 → 文档与交付报告。
whenToUse: 需要在任意仓库里按固定专家团流程完成一个开发或修复任务，并要求方案评审、并行实现、机械门禁和审计结论时使用；不用于纯问答、单文件小改或只做代码评审。
args:
  maxItems:
    type: number
    description: 最多拆成几个并行工作项，1 到 8，默认 5。
    default: 5
  scope:
    type: string
    description: 聚焦的路径或模块，留空表示整个仓库。
    default: ""
  stack:
    type: string
    description: 强制指定门禁技术栈，可选 auto、go、dotnet、node、php、python；默认 auto 由侦察员判断。
    default: auto
  task:
    type: string
    description: 要开发的功能或要修复的问题，写清楚验收目标。
    required: true
*/
interface Survey {
  /** 主要技术栈，根据仓库根实际文件判断。 */
  stack: "go" | "dotnet" | "node" | "php" | "python" | "mixed" | "unknown";
  /** Node 项目的包管理器。 */
  nodeManager: "pnpm" | "npm" | "yarn" | "none";
  /** 一句话说明仓库用途。 */
  purpose: string;
  /** 关键入口或模块，格式“路径 — 作用”。 */
  entryPoints: string[];
  /** 仓库里写明的构建、测试、检查命令原文。 */
  knownCommands: string[];
  /** 改动容易引发回归的区域。 */
  riskyAreas: string[];
  /** 本仓 AGENTS.md、docs/rules 与 CI 的硬门槛，按规则编号列出；没有写 none。 */
  conventions: string;
  /** 根目录是否有可运行的构建脚本。 */
  hasBuildScript: boolean;
  /** 根目录是否有可运行的测试脚本。 */
  hasTestScript: boolean;
  /** 测试文件或目录的相对路径，没有给空数组。 */
  testPaths: string[];
  /** go.mod 或解决方案所在目录，根目录写 "."。 */
  buildRoot: string;
}

interface PlanItem {
  /** 唯一短标识，kebab-case，用于给子代理命名。 */
  id: string;
  /** 这项工作交付什么。 */
  title: string;
  /** 允许改动的路径或模块。 */
  scope: string[];
  /** 可逐条核对的验收标准。 */
  acceptance: string[];
  /** 是否与其他项完全独立、可以并行。 */
  independent: boolean;
}

interface Plan {
  /** 整体实现顺序与依赖说明。 */
  summary: string;
  /** 拆出的工作项，按依赖排序。 */
  items: PlanItem[];
  /** 预计要跑的验证命令。 */
  verification: string[];
}

interface Critique {
  /** 是否批准方案。 */
  approved: boolean;
  /** 会导致返工的问题，逐条给证据。 */
  blocking: string[];
  /** 不阻塞但值得改的建议。 */
  suggestions: string[];
}

interface ItemResult {
  /** 对应 PlanItem.id。 */
  id: string;
  /** 改了哪些文件。 */
  files: string[];
  /** 做了什么，以及对调用方和数据的影响。 */
  summary: string;
  /** 自测命令与真实结果。 */
  checks: string[];
}

interface ReviewFinding {
  /** 文件与行号，格式“path:line”。 */
  where: string;
  /** 一句话问题。 */
  problem: string;
  /** 触发条件、实际影响与证据。 */
  evidence: string;
  /** high 只留给数据丢失、崩溃、错误结果或安全漏洞。 */
  severity: "high" | "medium" | "low";
}

interface ItemReview {
  /** 对应 PlanItem.id。 */
  id: string;
  /** 是否通过，即没有 high 或 medium 问题。 */
  passed: boolean;
  /** 必须修的问题。 */
  blocking: ReviewFinding[];
}

interface ItemOutcome {
  item: PlanItem;
  result: ItemResult;
  review: ItemReview;
}

interface DocResult {
  /** 更新的文档文件。 */
  files: string[];
  /** 改了什么，或为什么不需要更新。 */
  summary: string;
}

interface Finding {
  /** 文件与行号。 */
  where: string;
  /** 一句话问题。 */
  what: string;
  /** 证据。 */
  evidence: string;
  /** verified 表示独立复核或机械检查确认，unconfirmed 表示尚未确认。 */
  status: "verified" | "unconfirmed";
  /** 严重度。 */
  severity: "high" | "medium" | "low";
}

interface Confirmation {
  /** 证据是否足以复现该问题。 */
  confirmed: boolean;
  /** 复核依据，一句话。 */
  reason: string;
}

interface WorkflowReport {
  /** 两到三句话回答任务完成到什么程度。 */
  conclusion: string;
  /** 本次发现的问题。 */
  findings: Finding[];
  /** 实际执行并决定了结果的检查。 */
  verified: string[];
  /** 没有检查或无法检查的部分及原因。 */
  notCovered: string[];
}

const task = String(args.task ?? "").trim();
if (task === "") {
  throw new Error("缺少 args.task：请描述要开发的功能或要修复的问题。");
}
const focus = String(args.scope ?? "").trim();
const focusText = focus === "" ? "整个仓库" : focus;
const rawMax = Number(args.maxItems ?? 5);
const maxItems = Number.isFinite(rawMax) ? Math.max(1, Math.min(8, Math.floor(rawMax))) : 5;

const rulesRole = [
  "规范优先级：目标仓库的 AGENTS.md、docs/rules 与 CI 门禁（L2）> kernlab-dev 组织标准（L0 核心 + L1 语言包）> 团队基线 > 本提示词。",
  "开始前读取 {{EXPERT_TEAM_HOME}}/standards/INDEX.md 与 team-baseline.md，再按 INDEX 中本角色的必读清单读取组织标准；引用规则编号（如 DEV-001、REV-014、TEST-003）。",
  "组织规范快照缺失时按团队基线执行，并在结果里注明「组织规范未安装」。",
].join("\n");

const scoutRole = [
  "你是通用专家团的只读架构侦察员。",
  "只读，禁止修改任何文件，禁止运行格式化、代码生成、迁移或安装依赖。",
  "先看仓库根与构建文件，再用 rg、fd 定位入口、模块边界、公共契约、数据写入点。",
  "结论必须可定位到 path:line、命令原文或配置键；没有证据的写“未确认”。",
  "不替规划师做取舍，不写实现。仓库已有 AGENTS.md 或团队规范时，以仓库约定为准。",
].join("\n") + "\n" + rulesRole;

const plannerRole = [
  "你是通用专家团的方案规划师，不写代码。",
  "把任务拆成可并行、scope 不重叠的工作项；每项给唯一 id、验收标准、依赖和风险。",
  "无法并行的项标 independent=false；按依赖顺序排列。",
  "只引用有证据的仓库事实；缺失信息写“待确认”。",
  "方案被评审驳回时，只按阻断项修正，不夹带无关改动。",
].join("\n") + "\n" + rulesRole;

const reviewerRole = [
  "你是通用专家团的代码评审员，只读，禁止修改任何文件。",
  "先读需求与方案，再读 diff、受影响调用方和测试。",
  "每条问题给 path:line、触发条件、影响、证据和严重度；证据不足标“待确认”。",
  "没有问题时说明已核查范围和未验证项，不为凑数提问题。",
].join("\n") + "\n" + rulesRole;

const coderRole = [
  "你是通用专家团的开发工程师。",
  "只改分配给你的 scope；需要越界时先停下来说明原因。",
  "先读后改，保持公共契约稳定，不重构无关代码，不引入无关依赖。",
  "不执行 git commit、git push 或分支操作，除非任务明确要求。",
  "完成后运行与改动相关的最小验证集，如实报告命令、退出码和输出；没运行就写“未运行”。",
  "仓库已有 AGENTS.md 或团队规范时，严格遵循。",
].join("\n") + "\n" + rulesRole;

const securityRole = [
  "你是通用专家团的安全审计员，只读，禁止修改文件或执行破坏性测试。",
  "只审计本次改动及其直接影响面：鉴权与越权、注入、敏感信息、SSRF、文件上传、依赖与配置。",
  "每条问题给可利用路径、证据和严重度；没有可利用路径的理论问题标 low 或待确认。",
  "仓库已有安全规范时，以仓库约定为准。",
].join("\n") + "\n" + rulesRole;

const perfRole = [
  "你是通用专家团的性能分析员，只读，禁止修改文件或压测生产环境。",
  "只分析本次改动及其直接路径：复杂度、N+1、缺索引、锁竞争、内存、IO、前端渲染。",
  "区分实测与推断；没有测量的结论要写明依据。",
  "不为优化而优化，没有明确收益的建议标 low。",
].join("\n") + "\n" + rulesRole;

const docsRole = [
  "你是通用专家团的文档工程师。",
  "只更新与本次改动相关的文档和注释，保持仓库既有文风与术语。",
  "以代码、proto 和实际行为为准，不编造未实现的能力，不写营销语。",
  "注释只解释当前契约和原因，不复述代码。",
  "没有需要更新的文档时，明确说明理由。",
].join("\n") + "\n" + rulesRole;

const findings: Finding[] = [];

phase("侦察仓库与既有约定");
const scout = agent("仓库侦察员", scoutRole);
const survey = await scout.ask<Survey>(
  `任务：${task}\n聚焦范围：${focusText}\n\n请只读调查这个工作区，回答：\n1. 技术栈是什么，构建和测试应该从哪个目录执行（buildRoot，根目录写 "."）。\n2. 仓库里真实可运行的构建、测试、检查命令有哪些（给原文和来源）。\n3. 入口与关键模块、公共契约、数据写入点、并发或定时任务在哪。\n4. 这次任务会碰到哪些高风险区域。\n5. 仓库有哪些必须遵守的编码、提交、生成物约定。\n不要修改任何文件，不要安装依赖。`,
);
report({
  phase: "survey",
  stack: survey.stack,
  purpose: survey.purpose,
  buildRoot: survey.buildRoot,
  riskyAreas: survey.riskyAreas,
});

phase("制定方案并独立评审");
const planner = agent("方案规划师", plannerRole);
let plan = await planner.ask<Plan>(
  `任务：${task}\n聚焦范围：${focusText}\n\n侦察结果：\n${JSON.stringify(survey)}\n\n请把任务拆成最多 ${maxItems} 个工作项。要求：\n- 每个工作项有唯一 id、标题、scope（路径或模块）、可逐条核对的验收标准。\n- 可并行的工作项 scope 不得重叠；无法并行的标 independent=false。\n- 按依赖排序，给出验证计划和风险。\n- 工作项数量取实际需要的最小集合。`,
);
const planReviewer = agent("方案评审员", reviewerRole);
let planApproved = false;
for (let round = 1; round <= 2; round += 1) {
  const critique = await planReviewer.ask<Critique>(
    `独立评审下面的方案。重点看：需求是否被完整覆盖、工作项 scope 是否真的不重叠、验收标准是否可核对、依赖顺序是否正确、有没有遗漏的契约或回归风险。\n任务：${task}\n方案：${JSON.stringify(plan)}\n\n请明确给出 approved；不通过时把必须修正的点写进 blocking。不要修改文件。`,
  );
  if (critique.approved && critique.blocking.length === 0) {
    planApproved = true;
    break;
  }
  plan = await planner.ask<Plan>(
    `方案评审未通过。请逐条修正下面这些阻断问题，保持工作项数量不超过 ${maxItems}，不要夹带无关改动。\n阻断问题：${JSON.stringify(critique.blocking)}\n当前方案：${JSON.stringify(plan)}`,
  );
}
report({
  phase: "plan",
  approved: planApproved,
  summary: plan.summary,
  items: plan.items.map((item) => item.id),
});

phase("并行实现并逐项复核");
const seenIds = new Set<string>();
const items: PlanItem[] = plan.items.slice(0, maxItems).map((item, index) => {
  const rawId = item.id.trim() === "" ? `item-${index + 1}` : item.id.trim();
  const id = seenIds.has(rawId) ? `${rawId}-${index + 1}` : rawId;
  seenIds.add(id);
  return { ...item, id };
});

async function runItem(item: PlanItem): Promise<ItemOutcome> {
  const coder = agent(`开发工程师-${item.id}`, coderRole);
  const result = await coder.ask<ItemResult>(
    `任务：${task}\n工作项：${item.title}\n只允许改这些路径：${JSON.stringify(item.scope)}\n验收标准：${JSON.stringify(item.acceptance)}\n仓库约定：${survey.conventions}\n\n请实现这个工作项，完成后运行与改动相关的最小验证集。不要改其他工作项的范围，不要执行 git 提交。返回改动的文件、行为变化、自测命令与真实结果。`,
  );
  const reviewer = agent(`代码评审员-${item.id}`, reviewerRole);
  let review = await reviewer.ask<ItemReview>(
    `审查工作项“${item.title}”的实现。\n验收标准：${JSON.stringify(item.acceptance)}\n开发报告：${JSON.stringify(result)}\n\n请只读审查实际改动与受影响调用方。passed 只有在没有 high 或 medium 问题时才为 true；阻断问题写进 blocking，每条给 where、problem、evidence、severity。不要修改文件。`,
  );
  for (let round = 1; round <= 2 && !review.passed; round += 1) {
    await coder.ask(
      `评审发现阻断问题。请逐条修复，只改本工作项 scope 内的文件，不要扩大范围：\n${JSON.stringify(review.blocking)}`,
    );
    review = await reviewer.ask<ItemReview>(
      `开发已按上一轮意见修复。请复查同一工作项，确认阻断问题是否真的消除，并检查修复有没有引入新问题。\n验收标准：${JSON.stringify(item.acceptance)}\n上一轮阻断问题：${JSON.stringify(review.blocking)}\n仍只读。passed 只有在没有 high 或 medium 问题时才为 true。`,
    );
  }
  report({
    phase: "implement",
    id: item.id,
    title: item.title,
    passed: review.passed,
    files: result.files,
    blocking: review.blocking.length,
  });
  return { item, result, review };
}

const independentItems = items.filter((item) => item.independent);
const dependentItems = items.filter((item) => !item.independent);
const outcomes: ItemOutcome[] = await Promise.all(
  independentItems.map((item) => runItem(item)),
);
for (const item of dependentItems) {
  outcomes.push(await runItem(item));
}
for (const outcome of outcomes) {
  for (const finding of outcome.review.blocking) {
    findings.push({
      where: finding.where,
      what: finding.problem,
      evidence: finding.evidence,
      status: "unconfirmed",
      severity: finding.severity,
    });
  }
}
const failedItemCount = outcomes.filter((outcome) => !outcome.review.passed).length;

phase("运行构建与测试门禁");
let gateStack: string = survey.stack;
const stackOverride = String(args.stack ?? "auto").trim();
if (stackOverride !== "" && stackOverride !== "auto") {
  gateStack = stackOverride;
}
const fixer = agent("构建修复员", `${coderRole}\n你只处理构建或测试失败，不扩大改动范围，不顺手重构。`);
let gateAttempted = false;
let gateOk = false;
let gateName = "未识别技术栈，没有可机械执行的构建或测试命令";
let lastGateError = "";
for (let attempt = 0; attempt <= 2; attempt += 1) {
  if (attempt > 0 && lastGateError !== "") {
    await fixer.ask(
      `上一轮门禁失败。请定位根因并修复，只改必要文件；修完不要重复跑完整门禁，脚本会再跑一遍。\n失败输出：\n${lastGateError.slice(0, 12000)}`,
    );
  }
  lastGateError = "";
  gateAttempted = false;
  if (gateStack === "go") {
    gateAttempted = true;
    const root = survey.buildRoot.trim() === "" ? "." : survey.buildRoot.trim();
    gateName = `go build ${root}`;
    const build = await world.run("go", ["-C", root, "build", "./..."], {
      timeoutMs: 600000,
      output: { tail: 16384 },
    });
    if (build.exitCode !== 0) {
      lastGateError = `go build 失败（exit ${build.exitCode}）\n${build.stderr}`;
    } else {
      gateName = `go test ${root}`;
      const test = await world.run("go", ["-C", root, "test", "./..."], {
        timeoutMs: 900000,
        output: { tail: 16384 },
      });
      if (test.exitCode !== 0) {
        lastGateError = `go test 失败（exit ${test.exitCode}）\n${test.stderr}`;
      }
    }
  } else if (gateStack === "dotnet") {
    gateAttempted = true;
    gateName = "dotnet build";
    const build = await world.run("dotnet", ["build", "--nologo"], {
      timeoutMs: 900000,
      output: { tail: 16384 },
    });
    if (build.exitCode !== 0) {
      lastGateError = `dotnet build 失败（exit ${build.exitCode}）\n${build.stderr}`;
    } else {
      gateName = "dotnet test";
      const test = await world.run("dotnet", ["test", "--nologo"], {
        timeoutMs: 900000,
        output: { tail: 16384 },
      });
      if (test.exitCode !== 0) {
        lastGateError = `dotnet test 失败（exit ${test.exitCode}）\n${test.stderr}`;
      }
    }
  } else if (gateStack === "node") {
    const manager = survey.nodeManager;
    if (manager === "pnpm" || manager === "npm" || manager === "yarn") {
      if (survey.hasBuildScript) {
        gateAttempted = true;
        if (manager === "pnpm") {
          gateName = "pnpm build";
          const build = await world.run("pnpm", ["build"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (build.exitCode !== 0) {
            lastGateError = `pnpm build 失败（exit ${build.exitCode}）\n${build.stderr}`;
          }
        } else if (manager === "npm") {
          gateName = "npm run build";
          const build = await world.run("npm", ["run", "build"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (build.exitCode !== 0) {
            lastGateError = `npm run build 失败（exit ${build.exitCode}）\n${build.stderr}`;
          }
        } else {
          gateName = "yarn build";
          const build = await world.run("yarn", ["build"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (build.exitCode !== 0) {
            lastGateError = `yarn build 失败（exit ${build.exitCode}）\n${build.stderr}`;
          }
        }
      }
      if (lastGateError === "" && survey.hasTestScript) {
        gateAttempted = true;
        if (manager === "pnpm") {
          gateName = "pnpm test";
          const test = await world.run("pnpm", ["test"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (test.exitCode !== 0) {
            lastGateError = `pnpm test 失败（exit ${test.exitCode}）\n${test.stderr}`;
          }
        } else if (manager === "npm") {
          gateName = "npm test";
          const test = await world.run("npm", ["test"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (test.exitCode !== 0) {
            lastGateError = `npm test 失败（exit ${test.exitCode}）\n${test.stderr}`;
          }
        } else {
          gateName = "yarn test";
          const test = await world.run("yarn", ["test"], {
            timeoutMs: 900000,
            output: { tail: 16384 },
          });
          if (test.exitCode !== 0) {
            lastGateError = `yarn test 失败（exit ${test.exitCode}）\n${test.stderr}`;
          }
        }
      }
      if (!gateAttempted) {
        gateName = "Node 项目未发现构建或测试脚本";
      }
    } else {
      gateName = "未识别 Node 包管理器";
    }
  } else if (gateStack === "python") {
    if (survey.hasTestScript || survey.testPaths.length > 0) {
      gateAttempted = true;
      gateName = "python -m pytest -q";
      const test = await world.run("python", ["-m", "pytest", "-q"], {
        timeoutMs: 900000,
        output: { tail: 16384 },
      });
      if (test.exitCode !== 0) {
        lastGateError = `pytest 失败（exit ${test.exitCode}）\n${test.stderr}`;
      }
    } else {
      gateName = "Python 项目未发现测试";
    }
  } else if (gateStack === "php") {
    const changedPhp = (await git.changedFiles().catch(() => [])).filter((path) =>
      path.endsWith(".php"),
    );
    if (changedPhp.length > 0) {
      gateAttempted = true;
      gateName = "php -l 本次改动的文件";
      for (const file of changedPhp.slice(0, 20)) {
        const lint = await world.run("php", ["-l", file], {
          timeoutMs: 60000,
          output: { tail: 4096 },
        });
        if (lint.exitCode !== 0) {
          lastGateError = `php -l ${file} 失败（exit ${lint.exitCode}）\n${lint.stderr}`;
          break;
        }
      }
    } else {
      gateName = "没有需要 lint 的 PHP 文件";
    }
  }
  if (!gateAttempted) {
    break;
  }
  if (lastGateError === "") {
    gateOk = true;
    break;
  }
}
report({
  phase: "gate",
  stack: gateStack,
  gate: gateName,
  attempted: gateAttempted,
  passed: gateOk,
  error: lastGateError.slice(0, 2000),
});

phase("安全、性能审计与问题复核");
const auditPaths = new Set<string>();
for (const outcome of outcomes) {
  for (const file of outcome.result.files) {
    auditPaths.add(file);
  }
}
const changedFiles = await git.changedFiles().catch(() => [] as string[]);
for (const file of changedFiles) {
  auditPaths.add(file);
}
const auditScope =
  auditPaths.size > 0
    ? Array.from(auditPaths).slice(0, 40).join("\n")
    : items.map((item) => item.scope.join(", ")).join("\n");
const auditResults = await Promise.all([
  agent("安全审计员", securityRole).ask<ReviewFinding[]>(
    `只审计本次改动直接相关的文件，不要全仓漫游。\n任务：${task}\n改动文件或范围：\n${auditScope}\n\n按严重度返回问题；没有发现问题就返回空数组。每条给 where、problem、evidence、severity。只读。`,
  ),
  agent("性能分析员", perfRole).ask<ReviewFinding[]>(
    `只分析本次改动及其直接路径，不要全仓漫游。\n任务：${task}\n改动文件或范围：\n${auditScope}\n\n按影响排序返回问题；没有发现问题就返回空数组。每条给 where、problem、evidence、severity，并在 evidence 里注明实测还是推断。只读。`,
  ),
]);
const securityFindings = auditResults[0];
const perfFindings = auditResults[1];
for (const finding of securityFindings) {
  findings.push({
    where: finding.where,
    what: finding.problem,
    evidence: finding.evidence,
    status: "unconfirmed",
    severity: finding.severity,
  });
  report({ audit: "security", ...finding });
}
for (const finding of perfFindings) {
  findings.push({
    where: finding.where,
    what: finding.problem,
    evidence: finding.evidence,
    status: "unconfirmed",
    severity: finding.severity,
  });
  report({ audit: "performance", ...finding });
}
const pendingConfirmations = findings
  .filter((finding) => finding.status === "unconfirmed" && finding.severity !== "low")
  .slice(0, 8);
let confirmedCount = 0;
await Promise.all(
  pendingConfirmations.map(async (finding, index) => {
    const verifier = agent(`问题复核员-${index + 1}`, reviewerRole);
    const verdict = await verifier.ask<Confirmation>(
      `请只依据证据独立复核这条评审发现，不要修改文件，不要为了通过而附和。\n发现：${JSON.stringify(finding)}\n\n如果证据足以复现问题，confirmed=true；如果证据不足或与代码不符，confirmed=false，并说明原因。`,
    );
    finding.status = verdict.confirmed ? "verified" : "unconfirmed";
    if (verdict.confirmed) {
      confirmedCount += 1;
    }
    report({
      phase: "confirm",
      where: finding.where,
      what: finding.what,
      confirmed: verdict.confirmed,
      reason: verdict.reason,
    });
  }),
);

phase("同步文档并汇总交付");
const docsWriter = agent("文档工程师", docsRole);
let docResult: DocResult = { files: [], summary: "未执行" };
if (gateOk) {
  docResult = await docsWriter.ask<DocResult>(
    `本次改动已经通过构建与测试门禁。请只更新与这些改动相关的文档和注释。\n任务：${task}\n方案：${JSON.stringify(plan.summary)}\n改动文件：\n${auditScope}\n\n没有需要更新的文档时返回空 files 并说明理由。不要改业务代码。`,
  );
} else {
  docResult = await docsWriter.ask<DocResult>(
    `构建或测试门禁没有通过，请暂时不要修改任何文件。只列出本次改动需要同步的文档清单、对应位置和原因，供门禁修复后再更新。\n任务：${task}\n改动文件：\n${auditScope}`,
  );
}

const gateSentence = gateOk
  ? `构建与测试门禁 ${gateName} 通过。`
  : gateAttempted
    ? `构建与测试门禁 ${gateName} 在 3 轮修复后仍未通过，不建议合并。`
    : "没有可机械执行的构建或测试门禁，结果只经过人工评审。";
const itemSentence =
  failedItemCount === 0
    ? `共完成 ${outcomes.length} 个工作项，逐项评审通过。`
    : `共完成 ${outcomes.length} 个工作项，其中 ${failedItemCount} 项仍有未消除的评审阻断问题。`;
const conclusion = `${itemSentence}${gateSentence}`;

const verified: string[] = [
  "每个工作项由独立评审员审查，修复后再次复查",
  "安全与性能审计只读取本次改动直接相关的文件",
];
if (gateOk) {
  verified.push(`${gateName} 由脚本实际执行，退出码为 0`);
}
if (confirmedCount > 0) {
  verified.push(`${confirmedCount} 条高或中危问题由独立复核员按证据复现确认`);
}

const notCovered: string[] = [
  "安全与性能审计只覆盖本次改动直接相关的路径，未覆盖全仓历史问题",
  "没有人工验收的交互、部署或真实数据场景",
];
if (!gateAttempted) {
  notCovered.push(`未识别出可机械执行的构建或测试命令（${gateName}）`);
} else if (!gateOk) {
  notCovered.push(`门禁未通过：${gateName}，失败输出见运行结果`);
}
if (findings.some((finding) => finding.status === "unconfirmed")) {
  notCovered.push("仍有未确认的评审发现，需人工复核");
}
if (docResult.files.length === 0) {
  notCovered.push("文档未更新，原因见文档工程师结论");
}

const reportLines: string[] = [];
reportLines.push(`# 专家团交付报告`);
reportLines.push("");
reportLines.push(`**任务**：${task}`);
reportLines.push("");
reportLines.push(`**结论**：${conclusion}`);
reportLines.push("");
reportLines.push(`## 仓库与方案`);
reportLines.push("");
reportLines.push(`- 技术栈：${survey.stack}`);
reportLines.push(`- 方案是否通过独立评审：${planApproved ? "是" : "否，已按阻断项修正后继续"}`);
reportLines.push(`- 方案摘要：${plan.summary}`);
reportLines.push("");
reportLines.push(`## 工作项`);
reportLines.push("");
for (const outcome of outcomes) {
  reportLines.push(
    `- ${outcome.item.id}（${outcome.review.passed ? "评审通过" : "仍有阻断问题"}）：${outcome.item.title}`,
  );
}
reportLines.push("");
reportLines.push(`## 门禁`);
reportLines.push("");
reportLines.push(`- ${gateName}`);
reportLines.push(`- 是否实际执行：${gateAttempted ? "是" : "否"}`);
reportLines.push(`- 结果：${gateOk ? "通过" : "未通过"}`);
reportLines.push("");
reportLines.push(`## 发现`);
reportLines.push("");
if (findings.length === 0) {
  reportLines.push("- 本次没有发现需要记录的问题。");
} else {
  for (const finding of findings) {
    reportLines.push(
      `- [${finding.severity}][${finding.status}] ${finding.where} — ${finding.what}`,
    );
  }
}
reportLines.push("");
reportLines.push(`## 验证`);
reportLines.push("");
for (const line of verified) {
  reportLines.push(`- ${line}`);
}
reportLines.push("");
reportLines.push(`## 未覆盖`);
reportLines.push("");
for (const line of notCovered) {
  reportLines.push(`- ${line}`);
}
reportLines.push("");
reportLines.push(`## 文档`);
reportLines.push("");
reportLines.push(`- ${docResult.summary}`);
if (docResult.files.length > 0) {
  reportLines.push(`- 更新文件：${docResult.files.join(", ")}`);
}
await artifact.markdown("report", reportLines.join("\n"), {
  title: "专家团交付报告",
  description: `任务：${task}`,
  primary: true,
});

const finalReport: WorkflowReport = {
  conclusion,
  findings,
  verified,
  notCovered,
};
return finalReport;