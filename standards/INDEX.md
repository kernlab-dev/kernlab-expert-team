# 专家团规则入口

> 团队侧索引，不复制组织规范正文。组织标准的唯一正典是 `kernlab-dev/.github/standards`。

## 1. 优先级

| 级别 | 来源 | 位置 | 说明 |
| --- | --- | --- | --- |
| L2 仓域 | 目标仓库 | `AGENTS.md`、`docs/rules/`、CI 门禁、语言约定 | 最高，覆盖下层 |
| L1 语言包 | kernlab-dev 标准 | `org-standards/lang/<stack>/` | 语言落地细节 |
| L0 核心 | kernlab-dev 标准 | `org-standards/core/` | 语言无关底线 |
| UI 设计标准 | 本目录 | `ui/README.md` | 方向、交互、容器、无障碍、内容、评审 |
| 团队基线 | 本目录 | `team-baseline.md` | 流程与输出纪律 |
| 角色提示词 | `agents/*.md` | | 只补充，不覆盖以上 |

冲突时按 **L2 > L1 > L0 > UI 设计标准 > 团队基线 > 角色提示词** 处理。无法判断时停下来报告，不自行取舍。

## 2. 规范词与编号

- **必须 / MUST**：不满足即不合入。
- **禁止 / MUST NOT**：任何情况下不得出现。
- **应当 / SHOULD**：默认遵守，例外需说明并获得 owner 认可。
- **可 / MAY**：允许的选择，不构成义务。

规则编号格式 `<AREA>-<NNN>`，全组织唯一、永不复用。引用规则时写编号，不复述条文。

## 3. 角色必读

| 角色 | L0 核心 | L1 语言包 |
| --- | --- | --- |
| `team-arch-scout` | `core/architecture.md`、`core/development.md`、`core/coding.md`、`core/branching.md` | `lang/<stack>/README.md` |
| `team-planner` | `core/architecture.md`、`core/development.md`、`core/testing.md`、`core/review.md` | 按技术栈选读 |
| `team-coder` | `core/development.md`、`core/coding.md`、`core/testing.md` | `lang/<stack>/coding.md`、`testing.md` |
| `team-tester` | `core/testing.md` | `lang/<stack>/testing.md` |
| `team-code-reviewer` | `core/review.md`、`core/coding.md`、`core/development.md`、`core/testing.md` | 按技术栈选读 |
| `team-docs-writer` | `core/documentation.md` | 无 |
| `team-security-auditor` | `core/security.md`、`core/development.md`（DEV-008） | 按技术栈选读 |
| `team-perf-analyst` | `core/performance.md`、`core/development.md`（DEV-003、DEV-008） | 按技术栈选读 |
| `team-requirements-analyst` | `core/architecture.md`、`core/development.md`、`core/review.md`、`core/documentation.md` | 按技术栈选读 |
| `team-design-writer` | `core/architecture.md`、`core/documentation.md`、`core/review.md` | 按技术栈选读 |
| `team-ui-designer` | `ui/README.md`、`ui/direction.md`、`ui/interaction.md`、`ui/accessibility.md`、`ui/content.md`、`ui/review.md`、`core/documentation.md`、`core/architecture.md` | `lang/typescript/README.md`（前端仓库） |
| `team-ui-reviewer` | `ui/README.md`、`ui/interaction.md`、`ui/accessibility.md`、`ui/review.md`、`core/review.md`、`core/testing.md`、`core/documentation.md`、`core/development.md`（DEV-008） | `lang/typescript/README.md`（前端仓库） |
| `team-ui-scout` | `ui/README.md`、`ui/direction.md`、`ui/interaction.md`、`core/documentation.md`、`core/architecture.md` | `lang/typescript/README.md`（前端仓库） |
| `team-thinker` | `core/architecture.md`、`core/development.md`、`core/documentation.md` | 按需 |

## 4. 读取方式

1. 先读本文件与 `team-baseline.md`。
2. 按上表读取 `{{EXPERT_TEAM_HOME}}/org-standards/` 下的对应册。
3. 进入目标仓库后先读该仓 `AGENTS.md` 与仓库专用角色/规范。
4. 组织规范快照缺失时，在输出里注明「组织规范未安装」，按团队基线与仓库规则执行。

## 5. 语言包选择

| 技术栈 | 语言包 |
| --- | --- |
| `go` | `lang/go/` |
| `dotnet` | `lang/csharp/` |
| `node`、`typescript`、`vue` | `lang/typescript/` |
| `python` | `lang/python/` |
| `php` | 无语言包，按 L0 核心 + 仓库规则执行，并在输出里注明 |
| `mixed` 或 `unknown` | 先读 L0 核心，再按仓库实际文件选择语言包 |

## 6. 维护

组织标准更新时，更新 `kernlab-dev/.github` 后重新运行 `node install.mjs`，安装器会重新同步 `org-standards/` 快照。禁止在 expert-team 仓库或安装副本里手改组织标准正文。