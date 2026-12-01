# 算法远征题库

`problems.ts` 维护题号、官方中文名称、链接、难度与 Hot 100 标记；`chapters.ts` 独立维护分组、题目用途（`review`、`transfer`、`boss`）、章节依赖与地图位置。它们不使用 Java `TechNode`。

100 道原题及分组取自[力扣官方 Hot 100 题单](https://leetcode.cn/studyplan/top-100-liked/)，元数据于 2026-12-01 从官方页面核对。18 道补充题的题号、名称、难度与链接已逐题对照对应官方题目页。

17 章中，16 章选用 Hot 100 内的代表题作为 Boss；滑动窗口章使用 567「字符串的排列」作为 Boss。因此各章节的 Hot 100 题目可能出现在复习或 Boss 分组中，原题覆盖合计仍为 100 道。每章另有一道 Hot 100 以外的迁移题，共 118 道不重复题目。

修改题库时保留已使用的题目 ID 与章节 ID，以兼容历史存档。新增题目必须存在于唯一章节；每章需要至少一道复习题、迁移题和 Boss。依赖必须是有向无环图。`position` 仅用于章节总览；每章另有独立小地图，`src/components/adventure/layout.ts` 按复习、迁移、Boss 顺序布局本章题框，地图空间随题目数量增长。

通关规则位于 `src/utils/adventure.ts`，导入校验位于 `src/utils/adventure-save.ts`。执行 `npm test` 可验证题库覆盖、角色完整性、依赖可达性和全部章节的通关流程。应用运行时不请求力扣数据。
