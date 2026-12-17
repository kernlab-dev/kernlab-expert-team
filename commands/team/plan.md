---
description: 通用专家团并行侦察、方案与独立评审，不改代码
argument-hint: "[任务或需求描述]"
---
按以下流程使用专家团，不要修改任何代码：

1. 用 Agent 工具启动 `team-arch-scout` 做只读调研；如果任务跨多个仓库或模块，按模块并行启动多个 `team-arch-scout`。
2. 把调研结果交给 `team-planner`，要求拆出可并行、scope 不重叠的工作项、验收标准、依赖顺序、风险与验证计划。
3. 把方案交给 `team-code-reviewer` 独立评审一轮；有阻断问题时让 `team-planner` 修正后再评审一次。
4. 输出最终方案、工作项、验收标准、风险与待确认项。

任务：$ARGUMENTS