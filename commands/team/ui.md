---
description: 通用专家团 UI/UX 设计：先勘察现有原型，再设计、验收
argument-hint: "[页面或功能描述，可带设计目标]"
---
按以下顺序处理：

1. 先用 `team-ui-scout` 定位当前项目实际 UI 原型、页面、组件库、token 与设计文档，返回 `canonicalPath` 和证据；
2. 再用 `team-ui-designer` 基于现状设计；有现有 UI 必须对齐，不得照搬通用模板；`greenfield` 必须说明新建理由与引用来源；按 `standards/ui/interaction.md` 输出 `UI-M-003` 容器判定表；
3. 最后用 `team-ui-reviewer` 做真实浏览器验收，核对是否对齐现有 UI。

设计说明需包含信息架构、关键流程、状态矩阵、响应式、可访问性、组件与 token 选型、验收清单；需要时用 `design` skill 产出 HTML 原型到 `docs/design/ui/<feature>/`，原型不接真实数据，不替代生产实现。

不要修改生产代码。

设计范围：$ARGUMENTS