# Agent Note: 本地分支收尾、独立审查闭环与本地提交授权

Status: implemented

## Problem

在高频分支收尾场景（「仅本地分支收尾 + 独立 reviewer 审查处理直到 LGTM」与「推送 PR 后独立 reviewer 审查处理直到 LGTM」）下，既有规则与 skills 存在四类断层：

1. `git-workflow` 将「收尾」直接绑定到阶段 2（push、建 issue、开 PR），本地分支收尾容易误触发远程操作，且缺少前置本地收口步骤。
2. 独立 reviewer 的派发约定只存在于 `git-workflow/references/issue-pr.md` 创建 PR 后的可选步骤，脱离建 PR 流程时不可发现；`pr-review` 对无 PR 本地分支也会执行 `gh pr view` 并误入「归属未知 → 询问回复 PR」。
3. `handle-review` 仅覆盖单次外部 review 意见且强制派发一个修复 subagent，没有「独立 reviewer 审查 → 核对 → 修复 → 独立复审直到 LGTM」的自治闭环、工作区 diff 复审基线、误报防死循环与轮次上限；推送或更新 PR 时也缺少 `## Final Review` 正文记录契约。
4. 全局与 `handle-review` 规则一律禁止自动本地 `git commit`，导致功能分支在验证与审查闭环通过后仍频繁中断等待人工口头确认，而本地 commit 本身可逆、真正需要强护栏的是主分支与远端共享写操作。

## Decision

按方案 A 在既有规则与四个核心 skill 上理顺职责边界，不新增顶层 skill：

1. **重划 Git 授权边界（功能分支本地提交放开，远端与主分支保留强授权）**：
   - 更新 `rules/main.md`、`skills/dev-standards/SKILL.md`、`skills/git-workflow/SKILL.md` 与 `skills/handle-review/SKILL.md`：在非主分支完成改动且验证/复审通过后，允许按 `git-workflow` 自动执行具名 `git add`（跳过本地配置）与本地 `git commit`。
   - 保留原有安全护栏：`git push`、建 issue、开/改/合 PR、回复或 resolve PR 评论、force push 必须获用户明确授权；主分支提交默认先询问是否新建功能分支（仓库另有明确约定除外）；验证未通过、存在需确认歧义或工作区混入本地配置时不自动提交；若按需派发修复 subagent，子代理仍只交回 diff 与验证结果，由主代理复审验证通过后统一提交。
2. **拆分 `git-workflow` 本地分支收尾与远程交付**：
   - `skills/git-workflow/SKILL.md` 拆分为阶段 1（本地提交）、阶段 2（本地分支收尾：工作区边界核查 → 有测试栈且非简单逻辑时按 `dev-standards` 测试规范核查并跑通验证 → 笔记校验 → 可选独立 reviewer 闭环 → 本地 commit 并停在本地就绪状态）、阶段 3（远程交付：Issue + PR）。（`test-review` 后续已移除并收敛至 `dev-standards`，详见 [精简全局规则、移除 test-review 与补齐外部工具依赖](2026-12-30-rules-cleanup-codegraph-and-remove-test-review.md)。）
   - `skills/git-workflow/references/issue-pr.md` 新增条件章节 `## Final Review`（走完独立 reviewer 闭环达成 LGTM 且获授权推送开 PR 或更新 PR 时写入）；第 5 步可选 PR review 新增「独立 reviewer 并处理直到 LGTM」选项供用户直接选择，且推送前已对当前最终提交达成 LGTM 且无新增改动时跳过建 PR 后的二次询问。
3. **补齐无 PR 本地分支审查与独立 reviewer 审修闭环**：
   - `skills/pr-review/SKILL.md` 明确无 PR 的本地分支跳过 PR 归属判断与回复询问，并在存在未提交本地改动时以 `merge-base` 到当前工作区最终状态为审查范围。
   - `skills/handle-review/SKILL.md` 改为默认由主代理直接执行最小修复（仅批次大或需隔离时按需派一个修复 subagent），并在 `skills/handle-review/references/review-loop.md` 统一承载独立只读 reviewer 派发规范与最多 3 轮的审修闭环（初审 + 最多 2 轮复审）：明确复审基线为 `merge-base` 到当前工作区最终状态、复审 brief 附带已修项摘要与未修项客观事实依据、非阻断 `Design Suggestions` 不阻断 LGTM、`Close / Not needed` / `Blocked` / 需确认 / 达轮次上限或持续分歧时暂停交用户裁决。
   - `skills/dev-standards/SKILL.md` 路由表将「独立 reviewer 审查并处理直到 LGTM」显式路由到 `/handle-review`；`skills/git-workflow/references/issue-pr.md` 第 5 步复用该统一派发规范。

既有笔记审计结果：

- [PR 创建后的 Review 执行方式选择](2026-11-11-pr-review-execution-choice.md) 部分重叠，保留并原地补充互链，其 PR 归属判断与通用 `pr-review` 定位继续适用。
- [Code Review 区分缺陷与设计建议](2026-11-13-code-review-design-suggestions.md) 与 [通用入口与专项规范的归属边界](2026-11-03-main-rules-ownership.md) 继续适用。
- 原「Review 修复与提交分开授权」记录的核心决定已被本篇完全取代（其中「子代理不直接 commit」「远程操作须明确授权」两条护栏已由本篇完整承接），同批归档并在文末互链。

## Alternatives considered

### 新增独立顶层编排 skill（如 `branch-finish` / `review-loop`）

- **最强论据**：可以将本地收尾清单和审修循环集中在单一显式命令下，保持 `handle-review` 只面向外部评论的单一职责。
- **否决原因**：即使新增 skill，仍必须修改 `git-workflow`（解除「收尾」对远程推送的硬绑定）和 `pr-review`（避免无 PR 归属误判）；同时新增顶层入口与 `handle-review`、`pr-review`、`git-workflow` 的自然语言触发词高度重叠，反而增加模型路由分裂与常驻索引成本。

### 仅在「收尾本分支 / review 闭环」放开本地 commit，日常开发仍禁止自动提交

- **最强论据**：日常开发改动留在工作区，方便人工直接用 `git diff` 逐行审阅未提交变更。
- **否决原因**：保留全局禁止本地 commit 会维持多处规则分裂；在功能分支上本地 commit 本身可随时修改或回退，随着模型质量提升不再需要每次提交前人工逐次口头授权，按「本地功能分支可自动提交 vs 主分支与远端操作必须明确授权」划分更统一。

### 审修闭环中继续强制由主代理派发修复 subagent

- **最强论据**：复用原有单次 `handle-review` 编排，隔离修复上下文。
- **否决原因**：在自己开发并收尾的分支上，主代理已掌握完整实现上下文且已有独立只读 reviewer 把关，再额外派发修复 subagent 只增加交接开销；改为默认主代理直接修、大批量或需隔离时按需派发，与 `rules/main.md` 按需分派原则一致。

## Consequences

- **收益**：
  - 仅本地分支收尾与推送 PR 后的独立 reviewer 审修闭环都有明确触发路由、diff 复审基线、误报防死循环机制与收口动作，不再误触发远程推送或陷入旧 diff 死循环。
  - 推送或更新 PR 时通过 `## Final Review` 保留最终审查结论并消除建 PR 后的重复询问。
  - 功能分支上减少机械的 commit 授权中断，同时守住主分支与远程写操作安全底线。
- **代价与上限**：
  - 日常功能分支开发完成后改动会直接进入本地 commit，人工审阅需改为对照 `git log -p` 或 `git diff <base>...HEAD`；若后续发现自动 commit 频繁导致需要大量 squash/amend，应重访提交时机约定。
  - 独立审查闭环上限设为 3 轮；若复杂分支经常在 3 轮内因合理分拆修复未收敛，需再评估是否放宽上限或按任务规模配置。
  - `skills/handle-review/references/review-loop.md` 与 `skills/git-workflow/references/issue-pr.md` 存在跨目录相对链接，调整目录结构时需同步核对。

## Verification

- 核对 `rules/main.md`、`skills/dev-standards/SKILL.md`、`skills/git-workflow/SKILL.md`、`skills/git-workflow/references/issue-pr.md`、`skills/pr-review/SKILL.md`、`skills/handle-review/SKILL.md`、`skills/handle-review/references/review-loop.md` 与 `README.md` 的一致性，确认每个修改后的 `SKILL.md` 均满足 frontmatter 要求与行数边界（`dev-standards` 为既有豁免，其余均 ≤ 100 行）。
- 使用 `archive-agent-note.ts` 归档旧决策并写入互链与 manifest 封印，执行 `verify-agent-note-tree.ts`、`verify-agent-note-format.ts`、`verify-archived-agent-notes.ts` 三项笔记校验全部通过。
- 运行 `node scripts/count-tokens.mjs` 同步更新 `README.md` 中的 token 统计，并运行 `git diff --check` 检查空白与格式无异常。
- 注：本轮为文本与结构/脚本校验，未在独立会话中运行端到端代理对照实验。

[历史快照：Review 修复与提交分开授权](../../archived/process/2026-12-12-handle-review-git-authorization.md)
