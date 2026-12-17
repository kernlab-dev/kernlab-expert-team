---
description: 通用专家团三路并行评审：代码、安全、性能
argument-hint: "[文件、目录、分支差异或评审范围]"
---
用 Agent 工具并行启动以下三个只读子代理，审查同一范围；它们都不允许改代码：

- `team-code-reviewer`：正确性与契约兼容、回归风险、可维护性
- `team-security-auditor`：鉴权与越权、注入、敏感信息、依赖与配置
- `team-perf-analyst`：复杂度、N+1、锁竞争、内存与 IO

汇总时按严重度排序，每条给 `path:line`、证据、影响和整改方向，并区分已证实与待确认；不要直接改代码。

评审范围：$ARGUMENTS