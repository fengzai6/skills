# 独立 Reviewer 审查闭环

面向「走独立 reviewer 审查本分支，处理直到 LGTM」场景（无论是否已推送 PR），规范独立 reviewer 派发、复审基线、循环退出边界与收口动作。

## 场景识别与前置

先确认当前分支是否已有对应 PR：

- **仅本地分支（无 PR）**：确认目标分支（默认主分支）与 `merge-base`。若由「本地分支收尾」触发，先完成 [git-workflow](../../git-workflow/SKILL.md) 阶段 2 的前置检查（工作区边界、按需 `/test-review` 与验证、笔记校验）再派发首轮审查。
- **已有 PR**：在沙箱外使用 `gh pr view` 获取 PR 描述与目标分支，作为需求与验收基线。

## 独立 Reviewer 派发规范

本节同时作为 [Issue 与 PR 交付](../../git-workflow/references/issue-pr.md) 第 5 步的统一派发规范。

1. 派发一个**全新、只读的 reviewer subagent**，不复刻主会话的实现讨论过程。
2. brief 仅提供客观上下文与边界：
   - 仓库路径、目标分支（base），以及审查模式（本地分支无 PR / 已有 PR + 编号或 URL）。
   - 客观的变更目标与验收摘要（已有 PR 来自 PR 描述；无 PR 时由主代理从已确认需求、计划或笔记提炼，不含实现辩护）。
   - **审查 diff 基线**：
     - 已有 PR 的首次审查且本地无未推送改动时，可直接审查 PR diff；
     - 仅本地分支以及**所有复审轮次**，必须以 `merge-base(base, HEAD)` 到当前工作区最终状态（含未提交 tracked 改动与本次相关 untracked 文件）为准，禁止只看 `merge-base...HEAD` 或远端旧 `gh pr diff`。
   - **复审轮次附加**：本轮已修复项摘要，以及上一轮判定不成立未修项的客观代码/需求事实依据（不带引导或要求通过）。
   - **只读与交互边界**：按 `/pr-review`（含 `/code-review` 标准）执行审查；无 PR 时跳过 PR 归属判断与回复询问；不修改文件、不执行 Git 或 PR 写操作、不直接向用户提问、不再派生子智能体；返回完整 review（Findings、Design Suggestions、超出范围汇总、需澄清项和 verdict）。
3. **无 subagent 回退**：当前环境不支持 subagent 时，显式说明原因并回退到当前会话按 `/pr-review` 执行。

## 审修闭环（最多 3 轮）

最多执行 **3 轮独立审查**（初审 + 最多 2 轮复审）：

1. **核对**：主会话接收审查结果，对照实际代码逐条核对 Findings，按主 SKILL.md 分类为「成立 / 部分成立 / 不成立 / 需确认」。
2. **退出与暂停判定**：
   - `Verdict: LGTM`（含仅有非阻断 `Design Suggestions`）→ 结束循环，进入收口；**不为非阻断设计建议继续循环或擅自重构**。
   - `Verdict: Close / Not needed`（方案级否定）→ 立即暂停并向用户汇报，不强行局部修补。
   - `Verdict: Blocked: clarification needed`，或核对出「需确认」项（涉及需求、产品、契约、架构取舍或扩大范围）→ 立即暂停向用户确认，不猜测业务行为；确认后继续。
   - 已达 3 轮上限仍未 LGTM，或同一 finding 在提供客观事实依据后 reviewer 仍坚持成立、主会话仍判定不成立 → 立即停止循环，汇总双方证据交用户裁决。
3. **修复与验证**：主代理直接修复成立与部分成立的 findings（仅在批次大或需隔离时按需派修复 subagent），并运行相关测试/验证确认通过。循环期间不强制每轮提交；若保持在工作区，复审严格按工作区最终状态审查。
4. **独立复审**：派发全新只读 reviewer subagent，携带本轮修复摘要与未修项事实依据复审，回到第 1 步。

## 收口与远程边界

达成 `Verdict: LGTM` 且最终验证全部通过后：

1. **本地提交**：在功能分支按 [git-workflow](../../git-workflow/SKILL.md) 阶段 1 自动完成本地 commit（具名暂存、跳过本地配置；主分支仍先确认）。
2. **汇报**：输出审查总轮次、每轮 finding 的处理结论与依据、最终验证结果与提交信息，以及未采纳的非阻断 `Design Suggestions`（如有）。
3. **远程操作提示（均需用户明确授权）**：
   - **仅本地分支**：停在本地就绪状态，询问是否需要 push / 建 issue / 开 PR；若用户后续允许推送开 PR，按 [issue-pr.md](../../git-workflow/references/issue-pr.md) 将 `## Final Review` 写入 PR 正文。
   - **已有 PR**：询问是否执行 `git push` 更新 PR；获授权推送时，按 [issue-pr.md](../../git-workflow/references/issue-pr.md) 同步更新 PR 正文（加入或更新 `## Final Review`，以及受影响的 Summary / Changes / Test plan）。
