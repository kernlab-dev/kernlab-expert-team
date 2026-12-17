---
description: 用通用专家团执行固定并行开发流水线
argument-hint: "[要开发的任务描述，可带路径范围]"
---
使用已保存的全局 workflow `team-dev` 执行本次任务，不要在主线自己拆任务或改代码：

$ARGUMENTS

调用 CreateWorkflow，参数为 `saved: { name: "team-dev", args: { task: "$ARGUMENTS" } }`。运行结束后，把结论、未覆盖项、仍未确认的问题原样汇总给我，并指出哪些需要我人工决策。