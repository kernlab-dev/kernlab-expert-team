# E2E 验证 · 2026-12-17

隔离夹具上真实跑通专家团的证据留存：4 个角色冒烟、`team-design` 全链路、`team-dev` 全链路。

## 目录

| 路径 | 内容 |
| --- | --- |
| `fixture/` | 初始输入夹具：`go.mod`、`calc.go`（仅 `Add`）、`calc_test.go`（仅 `TestAdd`）、`_review/buggy.ts`（评审夹具） |
| `result/` | `team-dev` 运行后的结果：`calc.go`（`Add` + `Multiply`）、`calc_test.go`（`TestAdd` + `TestMultiply`） |
| `docs/design/expression-eval.md` | `team-design` 产出的设计文档（36KB，`team-design` 主交付物） |
| `docs/design/ui/expression-playground/spec.md` | UI 设计说明（52KB） |
| `docs/design/ui/expression-playground/expression-playground.html` | 自包含 HTML 原型（81KB） |
| `docs/design/ui/expression-playground/acceptance-report.md` | 手动独立视觉验收报告 |
| `docs/design/ui/expression-playground/screenshots/` | 113 张截图（手动验收 v1/v2 + 独立 UI 验收员 `va2-*` 28 张） |

临时运行状态 `.zcode/`（workflow drafts/runs）没有入库，属于机器本地产物。

## 验证结果

### 角色冒烟

- `team-arch-scout`：识别 `stack=go`、`buildRoot=.`、模块路径、可运行命令；实跑 `go build` / `gofmt -l` / `go vet` / `go test`；`go test -race` 因 CGO 禁用记 NO-GATE，没有写成通过。
- `team-requirements-analyst`：只给 3 个 blocking 问题，每个带 a/b/c 选项与默认建议，另给 3 个候选方向。
- `team-code-reviewer`：对 `_review/buggy.ts` 给 FAIL + 2 条 P1（token 入日志、HTTP 状态未校验）+ 6 条 P2/P3，按 `REV-012/014` 定级并附探针证据。
- `team-ui-designer`：产出规格与原型；首次浏览器验证因 `database is locked` 失败，静态收尾后补齐 401/超时/5xx/未就绪并修复 429 卡死。

### team-design

- 链路：澄清 → 3 个并行方案 → 评委选型 → 设计文档 → 独立评审 → UI 设计与视觉验收。
- 设计文档：`docs/design/expression-eval.md`（15 节，8 条决策，7 个开放问题，引用 ARCH/DEV/CODE/GO/REV 编号）。
- UI 验收：独立 `team-ui-reviewer` 真实浏览器执行，**PASS**（63 项检查、28 张截图）；读屏、200% 缩放、10 秒可用性、真实网络事件、Chromium 外浏览器等记 NO-GATE。
- 设计评审：6 条 low、`unconfirmed` 发现（一元链用例缺失、导出计数不一致、Q6 前置门不一致、哨兵与“零包级可变状态”冲突、A7 否决理由不成立、根 README 缺类型标注）。
- 澄清早停未触发：分析师把 Q1–Q4 降为 non-blocking 并带默认假设继续，待确认项写进设计文档开放问题。

### team-dev

- 任务：为 `calc` 包增加 `Multiply(a, b int) int` 并补 `TestMultiply`；范围只允许 `calc.go`、`calc_test.go`。
- 结果：2 个工作项（`impl-multiply`、`test-multiply`）均评审通过；门禁 `go test .` 退出码 0。
- 独立复核：`gofmt -l .`、`go vet ./...`、`go test ./... -count=1`、`go build ./...` 全部 exit 0；`Add` 未改。

## 复现

基线（仅 `Add`）：

```bash
cd fixture
go test ./...
```

`team-dev` 结果（`Add` + `Multiply`）：

```bash
cp result/calc.go result/calc_test.go fixture/
cd fixture && go test ./...
```

在 ZCode 中重跑流程：

```text
/team:discover <想法>
/team:dev <任务描述>
```

或：

```text
CreateWorkflow saved: { name: "team-design", args: { idea: "...", ui: true } }
CreateWorkflow saved: { name: "team-dev", args: { task: "...", scope: "calc.go, calc_test.go", stack: "go" } }
```

## 已知边界

- `go test -race` 在本机因 `CGO_ENABLED=0` 不可执行，记 NO-GATE。
- 原型是状态模拟，不接真实接口、真实 401/403/429/offline 事件。
- 设计文档是草案，实现前需 owner 确认 Q1/Q4/Q6。
- 截图同时包含手动验收（v1/v2）与独立验收员（va2）两组，`acceptance-report.md` 描述的是手动 v2 验收。