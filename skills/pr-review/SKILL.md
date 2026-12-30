---
name: pr-review
description: Use when reviewing a pull request, PR diff, or branch change set against its PR description.
user-invocable: true
metadata:
  author: nacho
  version: 0.1.0
---

# PR 审查

复用 [code-review](../code-review/SKILL.md) 的审查口径，对 PR 做只读审查。

## PR 归属判断

- **仅本地分支（尚无对应 PR）**：跳过本节与 PR 回复步骤；审查结果仅作为内部输出，不调用 `gh pr view`，不询问是否回复 PR。
- **已有 PR**：获取 PR 时记录作者，并读取当前 `gh` 登录身份：

```bash
pr_author=$(gh pr view "$PR" --json author --jq '.author.login')
current_user=$(gh api user -q .login)
```

- `pr_author == current_user`：自审。
- `pr_author != current_user`：审查他人 PR。
- 任一值获取失败或为空：归属未知。

这里只判断 PR 作者是否为当前 `gh` 登录账号，不判断是否由当前 Agent 创建。不要使用 commit author、assignee、分支名或 `git config` 推断；`gh` 按仓库约定在沙箱外执行。

## 获取输入

支持：

- PR 编号或 URL：使用 `gh pr view`、`gh pr diff` 获取描述与变更；`gh` 按仓库约定在沙箱外执行。
- 当前分支或目标分支：按 `merge-base` 确定待合入 diff；若存在未提交的本地改动（例如修复复审期间），须以 `merge-base` 到当前工作区最终状态（含未提交 tracked 改动与本次相关 untracked 文件）为准，不只看 `merge-base...HEAD`。
- 用户直接提供的 diff、PR 描述、lint 或测试输出。

优先获取 PR 描述。缺少描述时仍可审查，但无法判断是否属于范围内的内容，放入「超出范围」汇总，不自行猜测需求。

## 审查

1. 阅读 PR 描述、完整 diff，以及理解变更所需的周边代码。
2. 先确认需求目标、调用方、认证方式、身份映射、数据来源和完成标准。若缺少的信息会影响权限、接口契约或数据正确性，先向用户提问；可以报告确定的缺陷，但不要猜测业务行为。
3. 按项目实际架构沿完整调用链核对入口、认证、身份解析、业务处理、数据访问、权限校验、状态变更和返回契约；不要假设项目使用特定框架、目录或组件。
4. 核对需求与现有能力：是否已有接口、认证机制、业务模块或数据模型可以直接满足需求；是否重复实现已有能力；是否引入了与现有认证、权限或数据流不一致的方案。
5. 按 [code-review](../code-review/SKILL.md) 的优先级、真实性约束和输出格式审查。
6. 只审查与 PR 描述和已确认需求直接相关的内容；超范围问题单独汇总并建议另开 issue。
7. 不修改文件；不运行测试，除非用户明确要求。

## 输出与回复

1. 先输出完整 review，包含所有 findings、有价值的非阻断 Design Suggestions（如有）、超出范围汇总和 verdict。
2. 按目标类型与 PR 归属处理：
   - 仅本地分支（无 PR）：到此结束，不询问回复 PR。
   - 自审：不询问是否回复，也不默认写 PR；审查结果作为内部结果。用户明确要求回复时才回复。
   - 审查他人 PR：询问用户是否需要将结论回复到 PR。
   - 归属未知：按审查他人 PR 处理，先询问用户。
3. 用户未要求或不需要回复时到此结束。
4. 用户明确要求回复，或审查他人 PR 且用户确认回复时，使用 `gh` 按用户指定的形式回复到目标 PR；`gh` 按仓库约定在沙箱外执行。
5. 回复失败时保留完整 review 文本，并报告失败原因，不改成猜测性摘要。

当现有能力已经满足需求，或当前 PR 的整体方案不应进入代码库时，必须明确建议关闭 PR，而不是只要求修复局部问题。推荐使用以下 verdict 之一：

- `Verdict: LGTM`
- `Verdict: Changes requested`
- `Verdict: Close / Not needed`
- `Verdict: Blocked: clarification needed`

## 红线

- 未经用户确认就将结论回复到 PR。
- PR 创建、push、合并或 resolve thread；这些不属于本 skill。
