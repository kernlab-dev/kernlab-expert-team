# UI 交互设计标准

> 适用范围：所有界面设计、原型与前端方案。仓库已有设计系统/规范时，仓库视觉与组件规范优先；本标准的 MUST 不得降低。
> 规则编号：`UI-M-xxx`（MUST，强制）、`UI-S-xxx`（SHOULD，推荐）。引用时写编号，不复述条文。

## 0. 总则

1. **方法比皮肤重要**：容器选择、状态、反馈、表单、列表、键盘与无障碍是核心；视觉风格与组件库是方向相关的选择。
2. **不绑定任何一套 UI 体系**：参考体系只借模式、术语与取舍依据，不要求使用其组件库、CSS 或视觉皮肤。
3. **方向先行**：先定位产品形态、用户、设备、密度、品牌与现有设计系统，再选参考；同一团队的不同产品可以使用不同参考。
4. **优先级**：仓库既有设计系统/`AGENTS.md`（视觉与组件）> 本标准 MUST（交互与无障碍底线）> 方向默认值 > 参考体系 > SHOULD 视觉默认值。仓库规范可以覆盖 SHOULD，但不得降低无障碍与数据安全底线。
5. **规则级别**：`MUST` 必须满足；`SHOULD` 默认遵守，覆盖需记录理由并 owner 认可。

## 1. 标准目录

| 文件 | 内容 |
| --- | --- |
| `direction.md` | 方向档案、7 类方向、参考选择、项目记录模板 |
| `interaction.md` | 容器判定、复杂流程、类型驱动表单、核心 MUST/SHOULD 规则表 |
| `accessibility.md` | WCAG 2.2 AA + WAI-ARIA APG、焦点、键盘、ARIA、读屏、触控、缩放 |
| `content.md` | 错误、空态、确认、按钮文案、术语、i18n |
| `review.md` | 评审清单、证据、PASS/FAIL/NO-GATE |

## 2. 默认视觉基线（SHOULD，项目可覆盖）

- 断点：480 / 768 / 1024 / 1280 / 1440；移动端小屏按 ≤767px 处理。
- 间距：4/8 尺度（4/8/12/16/24/32/48/64）；圆角：4/8/12/full；阴影：0–3 级；动效：150/200/300ms。
- 层级：base 0、dropdown 1000、sticky 1100、drawer 1200、modal 1300、toast 1400、tooltip 1500。
- 对比度：正文 ≥4.5:1，非文本/大字 ≥3:1，焦点环 ≥3:1。
- 可访问性基线：WCAG 2.2 AA + WAI-ARIA APG；读屏/键盘/缩放无法自动验证时记 NO-GATE。

## 3. 本版默认决定

1. **不绑定 UI 体系**：方向先行，每项目 1 主 + 最多 1 辅参考；仓库设计系统优先。
2. **Modal 不滚动**：需要滚动 → Full-screen 或 SPA；移动端/小屏默认 Full-screen/SPA，Modal 仅简单确认/提示/极短输入。
3. **复杂流程按依赖选**：顺序依赖 → Stepper（2–5 步）；独立分组 → Tabs；高频列表 → Master-detail/Drawer；主线/长编辑 → SPA；批量 → 预览差异后确认。
4. **类型驱动表单**：类型决定整张表单 → 入口选类型；表内切换 → 2–3 分段 / 4–6 Tabs / >6 下拉或选择页；公共字段稳定 + 类型独立容器；不做下拉隐藏重排；草稿保留、变更确认、校验 badge。
5. **规则拆分**：26 条 MUST（交互与无障碍底线）+ 15 条 SHOULD（方向默认、视觉 token、参考体系）。

## 4. 参考来源

- W3C WAI-ARIA APG · Dialog (Modal): https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NN/g · 10 Usability Heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/
- NN/g · Modal & Nonmodal Dialogs: https://www.nngroup.com/articles/modal-nonmodal-dialog/
- IBM Carbon · Modal: https://carbondesignsystem.com/components/modal/usage/
- Ant Design · Drawer: https://ant.design/components/drawer
- Ant Design · Design Values: https://ant.design/docs/spec/introduce
- Microsoft WinUI · Dialogs: https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/dialogs
- Material 3 · Dialogs: https://m3.material.io/components/dialogs/overview（动态页面，仅作参考）
- Apple HIG · Modality: https://developer.apple.com/design/human-interface-guidelines/modality（仅作参考）