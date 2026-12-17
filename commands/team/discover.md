---
description: 从模糊想法开始做需求澄清、方案讨论与设计文档
argument-hint: "[一个还不成熟的想法或方向]"
---
按以下流程推进，不要急着写代码：

1. 用 `team-requirements-analyst` 把想法整理成结构化简报；一次最多问我 3–5 个关键问题，区分 blocking 与 non-blocking，等我回答后再继续。
2. 简报确认后，并行启动 2–3 个 `team-planner`，分别从「最小改动」「长期演进」「体验/简单性」三种取舍提方案；再由一个独立的 `team-code-reviewer` 评审方案缺口。
3. 选定方向后，让 `team-design-writer` 按 `ARCH-001` 写设计文档，落到仓库的 `docs/design/` 或 `docs/decisions/`。
4. 如果涉及前端界面，让 `team-ui-designer` 补页面结构、状态矩阵、响应式、可访问性与组件选型；需要时用 `design` skill 产出 HTML 原型。
5. 最后输出：设计文档路径、关键决策与被拒方案、非目标、风险、开放问题，以及建议的下一步。

如果信息不足以设计，停在问题清单，不要自行编造需求。

想法：$ARGUMENTS