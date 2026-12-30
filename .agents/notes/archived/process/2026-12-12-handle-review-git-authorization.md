# Agent Note: Review 修复与提交分开授权

Status: implemented
Archived: 2026-12-30

## Problem

用户只要求修复 review 意见时，`handle-review` 的派发步骤仍要求子代理提交，返回模板也要求提供 commit。子代理只收到修复简报，不能从中推断用户是否授权 Git 写操作。

## Decision

修复子代理只交回本批次的 diff 和验证结果，不执行 Git 或远程写操作。主代理按修复前后的实际差异复审，只有用户明确授权提交且复审通过时，才按 `git-workflow` 处理本地提交。远程操作单独授权。

## Alternatives considered

在简报里传递提交授权可以让子代理一次完成修复和提交，但提交会先于主代理复审。由主代理统一核对授权和修复范围，避免把派发指令误当作用户授权。

## Consequences

仅修复时也能完整交付，不需要 commit 作为复审依据。主代理需要区分修复前已有改动与本批次改动；无法区分时须先确认范围。

## Verification

对照 `4bfb7c5` 和工作区的 `skills/handle-review/SKILL.md`，逐项检查子代理写入边界、差异与测试交接、复审后的提交授权、未提交时的返回结果和远程授权。原文仅明确最后一项，修订后五项均有明确约束。此为文本检查，未运行代理提交实验或执行 Git 写操作。
