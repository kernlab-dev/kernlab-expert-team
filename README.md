# expert-team

ZCode 通用专家团：14 个子代理、2 条固定流水线（开发 / 设计）、6 个斜杠命令。

源码是本仓库，运行时安装到 `~/.zcode`，所以在任意工作区都能用。安装副本不要手改，改仓库后重新安装。

## 快速安装

前置：Node.js 20+；ZCode 已安装。仓库公开时可直接下载 Release；private 时用 `gh release download` 或 `git clone`。

### 方式 A：让 Agent 安装（推荐）

把下面这段直接发给 Agent：

```text
请安装 ZCode 通用专家团：
1. 下载 https://github.com/kernlab-dev/kernlab-expert-team/releases/latest/download/expert-team.tar.gz 到临时目录并解压；
2. 运行 node expert-team/install.mjs；
3. 运行 node expert-team/install.mjs --check，确认 25 个文件 0 漂移；
4. 告诉我安装结果，并提醒我重启 ZCode。
如果仓库是 private，先用 gh release download <tag> --pattern expert-team.tar.gz --dir <临时目录> 下载，或 git clone 后执行 node install.mjs。
```

### 方式 B：公开仓库一键安装（bash）

```bash
tmp="$(mktemp -d)"
curl -fsSL https://github.com/kernlab-dev/kernlab-expert-team/releases/latest/download/expert-team.tar.gz | tar -xz -C "$tmp"
node "$tmp/expert-team/install.mjs"
node "$tmp/expert-team/install.mjs" --check
rm -rf "$tmp"
```

PowerShell：

```powershell
$tmp = Join-Path $env:TEMP ("expert-team-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
Invoke-WebRequest -Uri "https://github.com/kernlab-dev/kernlab-expert-team/releases/latest/download/expert-team.tar.gz" -OutFile "$tmp\expert-team.tar.gz"
tar -xzf "$tmp\expert-team.tar.gz" -C $tmp
node "$tmp\expert-team\install.mjs"
node "$tmp\expert-team\install.mjs" --check
Remove-Item -Recurse -Force $tmp
```

### 方式 C：手动安装（从源码）

```bash
git clone https://github.com/kernlab-dev/kernlab-expert-team.git
cd kernlab-expert-team
node install.mjs
node install.mjs --check
```

private 仓库需要先配置 Git 凭据或 `gh auth login`。

安装后重启 ZCode，子代理和 `/team:*` 命令才会被发现。`--check` 输出 `25 files, 0 changed` 即安装成功。安装器会自动拉取公开的组织规范快照；网络不可用时退回团队基线。

卸载：

```bash
node install.mjs --uninstall
```

## 定位与边界

- 通用：不绑定语言、框架或特定仓库，适用于 Go、.NET、Vue/Node、PHP、Python 等仓库。
- 命名隔离与通用边界：
  - 所有角色使用 `team-` 前缀；
  - 只写 `~/.zcode/agents`、`~/.zcode/workflows`、`~/.zcode/commands/team`；
  - 不注册插件，不改 `~/.zcode/cli/config.json`；
  - 目标仓库已有专用代理或规范时，以仓库约定为准；本团队只做通用编排。
- 安装范围是用户级（全局），所有工作区共享。

## 组织规范（单一正源）

- 组织标准正典是 `kernlab-dev/.github/standards`（L0 核心 + L1 语言包），本仓库不复制条文。
- 安装器优先从本地克隆同步快照到 `~/.zcode/expert-team/org-standards/`；没有本地快照时自动从公开的 `kernlab-dev/.github` 下载 `standards/`，也可以用 `KERNLAB_STANDARDS_DIR` 或 `KERNLAB_STANDARDS_URL` 覆盖。
- 规则优先级：仓库 `AGENTS.md`、`docs/rules`、CI 门禁（L2）> 组织 L1 语言包 > L0 核心 > 团队基线 > 角色提示词。
- `standards/team-baseline.md` 只写组织标准未覆盖的流程纪律：证据、范围、评审三态、P0–P3、测试底线、安全与性能底线；技术条文一律引用规则编号。
- 14 个角色启动时读取 `standards/INDEX.md` 与 `team-baseline.md`，按 INDEX 的角色清单读对应标准册；快照缺失时报告「组织规范未安装」。

## UI 设计标准

`standards/ui-design.md` 是团队默认 UI 规范，UI 勘察、设计与验收都必须引用规则编号：

- **容器判定**：Modal / Drawer / Full-screen Dialog / 独立页面的选择，由「任务独立性 + 是否依赖背景上下文 + 内容体量」决定，不由字段数单独决定（`UI-001`..`UI-010`）
- **交互与状态**：空/加载/错误/无权限/冲突/离线状态、危险操作、焦点与 Esc、表单、长任务、键盘、响应式、动效（`UI-011`..`UI-020`）
- **视觉**：token、对比度、字体、间距、图标、层级、禁止照搬模板（`UI-021`..`UI-027`）
- **可访问性**：WCAG 2.2 AA 基线、ARIA、读屏、触控、200% 缩放（`UI-028`..`UI-033`）
- **验收**：容器判定表、状态矩阵、可访问性；无法验证的项记 NO-GATE

## 组成

| 子代理 | 权限 | 职责 |
| --- | --- | --- |
| `team-arch-scout` | 只读 | 仓库结构、技术栈、构建测试命令、风险区、既有约定 |
| `team-planner` | 只读 | 拆工作项、并行范围、验收标准、依赖与验证计划 |
| `team-coder` | 可写 | 在指定 scope 内实现功能或修复缺陷，并自测 |
| `team-tester` | 可写 | 补测试、跑测试、复现失败、报告覆盖缺口 |
| `team-code-reviewer` | 只读 | 正确性、契约兼容、回归风险、可维护性 |
| `team-docs-writer` | 文档可写 | README、接口文档、变更说明、必要注释 |
| `team-security-auditor` | 只读 | 鉴权越权、注入、敏感信息、依赖与配置 |
| `team-perf-analyst` | 只读 | 复杂度、N+1、锁竞争、内存与 IO |
| `team-requirements-analyst` | 只读 | 把模糊想法澄清成需求简报：目标、非目标、假设、开放问题 |
| `team-design-writer` | 文档可写 | 按 `ARCH-001` 写设计文档 / ADR |
| `team-ui-designer` | 文档与原型可写 | 页面结构、交互、状态矩阵、可访问性、组件与 token、HTML 原型 |
| `team-ui-reviewer` | 只读（截图例外） | 真实浏览器多断点视觉验收，输出 PASS/FAIL/NO-GATE 与截图证据 |
| `team-ui-scout` | 只读 | 定位实际 UI 原型、页面、组件库、token 与设计文档路径，产出 UI 现状报告 |
| `team-thinker` | 只读 | 开放式讨论：复述、提问、多视角、反例、取舍，不产出需求/设计/计划 |

只读角色在 frontmatter 里禁用 `Write`、`Edit`；`Bash` 仍保留给 `git`、`rg` 等只读命令，角色提示词里明确禁止写文件和破坏性测试。

## 安装位置

```text
~/.zcode/agents/team-*.md
~/.zcode/workflows/team-dev.dwf.ts
~/.zcode/workflows/team-design.dwf.ts
~/.zcode/commands/team/*.md
~/.zcode/expert-team/standards/{INDEX.md,team-baseline.md}
~/.zcode/expert-team/org-standards/        # 组织标准快照
```

安装器会把 `{{EXPERT_TEAM_HOME}}` 渲染成当前机器的绝对路径；`node install.mjs --check` 校验的是渲染后的内容，因此仓库可以跨机器使用。安装步骤见上方快速安装。

## 用法

### 先讨论，不立项

```text
/team:talk 我在想给运维做一个告警收敛，但不确定值不值得做
```

这是一次纯讨论：不产出需求、设计文档或代码，也不拆任务；只做复述、提问、多视角和反例。想清楚了再走 `/team:discover` 或 `/team:dev`。

### 固定流水线

```text
/team:dev 给订单导出接口增加按状态筛选，并补上分页
```

等价于运行全局 workflow：

```text
CreateWorkflow saved: { name: "team-dev", args: { task: "..." } }
```

流水线阶段：

1. **侦察**：`team-arch-scout` 摸清仓库、构建根目录、真实命令、风险区。
2. **方案与独立评审**：`team-planner` 拆工作项，`team-code-reviewer` 以全新上下文评审；最多修正一轮。
3. **并行实现与逐项复核**：互不重叠的工作项并行实现；每项由独立评审员审查，阻断问题回给开发修复，最多两轮。
4. **构建与测试门禁**：按技术栈执行真实命令；失败时由修复员处理，最多三轮。未识别技术栈时不会假装通过。
5. **安全与性能审计**：`team-security-auditor` 与 `team-perf-analyst` 并行审查本次改动；高/中危发现由独立复核员按证据复核。
6. **文档与交付**：`team-docs-writer` 同步必要文档，产出交付报告。

参数：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `task` | string | 必填 | 要开发的功能或要修复的问题 |
| `scope` | string | 空 | 聚焦的路径或模块，留空表示整个仓库 |
| `maxItems` | number | 5 | 最多拆成几个并行工作项，1 到 8 |
| `stack` | string | `auto` | 强制门禁栈：`auto`、`go`、`dotnet`、`node`、`php`、`python` |

### 从模糊想法到设计文档

```text
/team:discover 我想给运维做一个告警收敛的东西，但还没想清楚
```

流程：`team-requirements-analyst` 一次问 3–5 个关键问题 → 2–3 个 `team-planner` 并行提方向 → 独立评委选型 → `team-design-writer` 写设计文档 → `team-code-reviewer` 独立评审；涉及界面时先用 `team-ui-scout` 定位现有 UI，再让 `team-ui-designer` 基于现状设计。

也可以用固定流水线：

```text
CreateWorkflow saved: { name: "team-design", args: { idea: "...", ui: true } }
```

`team-design` 参数：`idea`（必填）、`answers`（上一轮澄清回答）、`scope`、`maxOptions`（2–3）、`ui`（是否加 UI 阶段）。`ui=true` 时会依次做 UI 设计、独立视觉验收和修复循环；如果 blocking 问题没回答，流水线可能带着明确默认继续，并把待确认项写进设计文档的开放问题。

### UI/UX 设计

```text
/team:ui 订单详情页增加批量导出，需要空/加载/错误/无权限状态
```

`team-ui-scout` 先定位当前项目实际 UI 原型、页面、组件库、token 与设计文档，返回 `canonicalPath` 和证据。`team-ui-designer` 基于现状设计：有现有 UI 必须对齐，不得另造视觉语言或照搬通用模板；`greenfield` 必须说明新建理由与引用来源。设计说明必须包含 `UI-010` 容器判定表，并按 `standards/ui-design.md` 选择 Modal / Drawer / Full-screen / Page。

独立视觉验收由 `team-ui-reviewer` 执行：真实浏览器在 390/768/1024/1440 渲染原型，检查状态矩阵、键盘与可访问性，并核对是否对齐现有 UI，输出 **PASS / FAIL / NO-GATE** 和截图证据。NO-GATE 不算通过，必须明确列出未验证项。

### 只做方案

```text
/team:plan 重构支付回调，要求幂等并补测试
```

并行侦察（跨模块时多个 `team-arch-scout`）→ `team-planner` 出方案 → `team-code-reviewer` 独立评审。不改代码。

### 三路并行评审

```text
/team:review src/order/ 和本次分支相对 main 的差异
```

`team-code-reviewer`、`team-security-auditor`、`team-perf-analyst` 并行审查同一范围，统一按严重度汇总。

### 直接点名

```text
让 team-arch-scout 先摸清这个仓库，然后 team-planner 拆任务；
A、B 两个模块分别交给两个 team-coder 并行实现；
最后 team-code-reviewer 和 team-security-auditor 并行评审。
```

## 并行开发的硬约束

- 所有角色先勘察目标仓库实际资产（UI 原型/页面/组件/构建命令/规范），不假设标准路径或通用模板；UI 设计必须先定位 `canonicalPath`。
- 子代理共享同一个工作区。并行工作项的 `scope` 必须不重叠，规划师负责保证；无法拆开的项标 `independent=false` 串行执行。
- 开发子代理不执行 `git commit`、`git push` 或分支操作。
- 设计 / UI 角色只写文档与原型，不改生产代码；UI 原型不接真实数据，也不替代实现。
- 设计流水线不做机械门禁，结论是设计文档 + 独立评审，不冒充实现或测试验证。
- 门禁命令按技术栈固定：Go（`go build`、`go test`）、.NET（`dotnet build`、`dotnet test`）、Node（pnpm/npm/yarn 的 build/test）、Python（`pytest`）、PHP（`php -l` 改动文件）。其他栈会明确标记为「未覆盖」。

## 发布

发布使用 Git tag + GitHub Release，归档名固定为 `expert-team.tar.gz`，并排除 `verification/`，只包含运行所需文件。当前版本：`v0.1.5`；安装命令见上方快速安装。

组织规范快照优先从本地同步；没有本地快照时自动从公开的 `kernlab-dev/.github` 下载 `standards/`，网络不可用则只安装团队基线，角色会注明「组织规范未安装」。

## CI 发布

推送 `v*` tag 会触发 `.github/workflows/release.yml`：

1. 校验代理、命令、workflow 结构与 `install.mjs` 语法；
2. 构建 `expert-team.tar.gz`，确认包含 `install.mjs` 且不包含 `verification/`；
3. 创建或更新 GitHub Release，资产名固定为 `expert-team.tar.gz`。

手动触发（Actions → release → Run workflow）只构建并上传 workflow artifact，不创建 Release，便于先验证流水线。

发布新版本：

```bash
git tag -a v0.1.1 -m "v0.1.1"
git push origin v0.1.1
```

## 维护

1. 修改本仓库中的代理、workflow 或命令。
2. 重新运行 `node install.mjs`。
3. 重启 ZCode。

`node install.mjs --check` 用于确认安装副本没有漂移。

## 许可

MIT，见 [LICENSE](LICENSE)。