---
name: handle-review
description: Use when handling pull request review comments, acting on user-provided review findings, or running an independent reviewer loop to fix a branch until LGTM.
user-invocable: true
metadata:
  author: nacho
  version: 0.1.0
---

# 处理 Review

核对 review 结论并实施确认成立的最小修复。支持两种模式：

- **处理已有 review 意见**（PR review comment 或用户提供的结论）：按本文件执行单次核对、修复、复审与收口。
- **独立 reviewer 审查闭环**（用户要求走独立 reviewer 审查本分支并处理直到 LGTM）：先读取 [独立 Reviewer 审查闭环](references/review-loop.md)，复用本文件的核对与修复约束推进闭环。

## 输入

- PR review comment：使用 `gh` 获取；按仓库约定在沙箱外执行。
- 用户直接提供的 review 结论、comment 或建议。

同时读取相关 diff、需求和周边代码；review 结论本身不是事实依据。

## 判断结论

逐条核对并分类：

- **成立**：问题存在，需要修
- **部分成立**：问题存在，但描述或范围需要修正
- **不成立**：有代码、行为或验证证据可以反驳，不修
- **需确认**：缺少信息，或涉及产品、契约、架构决策

对每条结论给出简要依据。不要机械照做，也不要为了显得配合而接受不成立的建议。

存在「需确认」项时先向用户确认；其余已确认项可合并成一个修复批次。

## 执行修复与提交

1. 将成立和部分成立的结论整理为清晰的修复范围与验证要求。
2. **默认由主代理直接执行最小修复**并运行项目已有相关测试；仅在修复批次较大、可拆分隔离时按需派发一个修复 subagent。
3. 若派发修复 subagent：不复刻对话历史，只给目标、必读文件、结论依据、修复范围与验证要求；明确其只做最小修复、运行相关测试并返回本批次 diff 和测试结果，不得再派子智能体，不得执行任何 Git 或远程写操作。
4. 复审：单次外部 review 处理由主代理按 [code-review](../code-review/SKILL.md) 复审修复前后的实际差异，区分已有改动，逐条确认结论是否关闭；独立审查闭环则交回独立 reviewer 复审。
5. 提交：复审与验证均通过后，在功能分支按 [git-workflow](../git-workflow/SKILL.md) 阶段 1 自动完成本地 commit（跳过本地配置；位于主分支时仍按规则先确认）。远程操作必须单独获用户明确授权。

## 返回结果

按结论汇总：

- 原文结论
- 成立 / 部分成立 / 不成立 / 需确认
- 判断依据
- 修复或未修原因
- 测试、复审结果与实际提交（如有）

收尾时询问用户是否需要 push、更新/回复 PR、resolve thread 或合并 PR 等远程操作。

## 红线

- 把不成立或需确认的结论硬改。
- 验证或复审未通过就自动提交；未获明确授权就执行 push、更新/回复 PR、resolve thread 或合并 PR。
