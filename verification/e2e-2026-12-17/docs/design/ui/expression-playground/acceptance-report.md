# UI 视觉验收报告 · 表达式试算

> 对象：`spec.md` + `expression-playground.html`（静态收尾后的 v2）
> 日期：2026-12-17
> 方式：真实浏览器（ZCode IAB / Chromium）渲染，本地 HTTP 服务，非静态阅读
> 结论：**PASS（布局与状态矩阵）；NO-GATE（键盘焦点环、200% 缩放、读屏、真实网络/计时器）**

## 1. 断点

| 宽度 | 页面 scrollWidth | 是否横向溢出 | 主容器 | 结果字号 | 判定 |
| --- | --- | --- | --- | --- | --- |
| 390 | 375 | 否 | 375 | 35.1px | PASS |
| 768 | 753 | 否 | 753 | 48px | PASS |
| 1024 | 1009 | 否 | 1009 | 48px | PASS |
| 1440 | 1425 | 否 | 1180 | 56px | PASS |

验收项对应 AC-01；四个宽度均实测 `document.documentElement.scrollWidth <= window.innerWidth`。

## 2. 状态矩阵

| 状态 | 触发方式 | 实测证据 | 判定 |
| --- | --- | --- | --- |
| 空 | 状态栏「空」 | `emptyVisible=true`，`resultVisible=false`，标题/解释完整 | PASS |
| 加载 | 状态栏「加载」 | `aria-busy=true`，按钮「求值中…」，`aria-disabled=true`，骨架可见 | PASS |
| 输入非法 | 状态栏「输入非法」 | `aria-invalid=true`，`aria-describedby=expr-hint expr-error`，错误含字符与列号 | PASS |
| 求值错误 | 状态栏「求值错误」 | `E_PARSE` + 原因 + 插入符，结果数字隐藏 | PASS |
| 无权限 | 状态栏「无权限」 | 表达式区替换为权限面板，结果隐藏，历史可读 | PASS |
| 登录过期 | 状态栏「登录过期」 | 登录面板、表达式保留提示、重新登录/稍后 | PASS |
| 网络错误 | 状态栏「网络错误」 | `E_NETWORK`、输入保留、重试/复制错误 | PASS |
| 超时 | 状态栏「超时」 | `E_TIMEOUT`、60s 中止说明、输入保留、重试 | PASS |
| 服务异常 | 状态栏「服务异常」 | `E_SERVER`、输入保留、重试/错误号 | PASS |
| 离线 | 状态栏「离线」 | 顶部离线横幅、按钮「离线」、`aria-disabled=true`、结果保留 | PASS |
| 限流 | 状态栏「限流」 | 27s 倒计时横幅、按钮「请等待 27 秒」、`aria-disabled=true` | PASS |
| 限流恢复 | 等待 30s | 横幅消失、按钮恢复「试算」、状态按钮取消选中 | PASS |
| 未就绪 | 状态栏「未就绪」 | 阻断面板「求值服务未就绪」，无提交入口，不在本地代算 | PASS |

## 3. 可访问性

| 检查 | 证据 | 判定 |
| --- | --- | --- |
| 错误可被辅助技术关联 | `aria-invalid`、`aria-describedby` 指向错误文本 | PASS |
| 忙碌状态 | `aria-busy=true`；按钮用 `aria-disabled` 保持可聚焦 | PASS |
| 状态播报 | 结果区 `role="status"`；错误标题可聚焦 | PASS |
| 错误不只靠颜色 | 图标 + 文字 + 错误码 | PASS |
| 键盘焦点环 | 自动化 Tab 未能切换焦点模态，`:focus-visible` 未命中 | **NO-GATE** |
| 200% 文本缩放 / 320px 极限 | 仅测 320px 普通缩放，无横向滚动 | **NO-GATE** |
| 读屏（NVDA/VoiceOver） | 未执行 | **NO-GATE** |

## 4. 未覆盖与限制

- 原型是状态模拟：没有真实 `fetch`/`AbortController`、15/60s 计时器、2/4/8s 重试退避、真实 401/403/429/offline 事件；演示求值器不得进入生产。
- 10 秒可用性测试、真实网络面板、设计 owner 评审门未执行。
- 求值接口、权限模型、权限组名、超时 SLA 仍是提案，需接口 owner 确认。
- 320/390 宽度下底部「原型状态预览」固定栏会遮住部分内容；这是评审工具，不是产品界面。
- `audit.mjs` 已从验收清单删除；对比度/焦点顺序/播报仍缺可重复的自动门禁。

## 5. 截图

- `screenshots/v2-390-default.png`
- `screenshots/v2-768-default.png`
- `screenshots/v2-1024-default.png`
- `screenshots/v2-1440-default.png`
- `screenshots/v2-state-empty.png`
- `screenshots/v2-state-loading.png`
- `screenshots/v2-state-invalid.png`
- `screenshots/v2-state-evalerror.png`
- `screenshots/v2-state-denied.png`
- `screenshots/v2-state-login.png`
- `screenshots/v2-state-network.png`
- `screenshots/v2-state-timeout.png`
- `screenshots/v2-state-server.png`
- `screenshots/v2-state-offline.png`
- `screenshots/v2-state-ratelimit-recovered.png`
- `screenshots/v2-state-unavailable.png`

## 6. 建议

1. 生产前补一次真实键盘走查、200% 缩放和读屏验收，把 NO-GATE 收敛掉。
2. 接口确认后，用真实 `fetch` + `AbortController` 替换演示求值器，再跑网络错误、超时、429 重试退避。
3. 给原型状态栏加可折叠/不遮挡布局，方便窄屏评审。
4. 把本报告的检查项接入可重复脚本（浏览器自动化 + 截图对比），作为团队 UI 验收门。