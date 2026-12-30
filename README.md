# Skills 仓库

这是一套供 Codex、Claude Code 等 Agent 使用的全局规则和 Skills。开发任务从 `dev-standards` 开始，再按任务加载交互设计、TypeScript、代码审查等专项规范。也可以单独选用某个 Skill。

## 安装与更新

### 直接交给 Agent

首次安装可以把下面这段话发给目标 Agent：

```text
请从 https://github.com/fengzai6/skills 的 main 分支安装顶层 skills/ 下的技能，保留每个技能的完整目录。
将 rules/main.md 合并到你实际使用的全局指令中，保留已有偏好，不重复添加规则。遇到冲突先问我。
对照 README 列出缺少的外部技能和用途，等我确认后再安装。
```

### 用 Magpie 或 CC Switch 统一管理

多个 Agent 共用时，推荐选一个工具管理同一套 Skills。仓库地址：<https://github.com/fengzai6/skills>，分支 `main`。

- [Magpie](https://usemagpie.ai/docs/zh/library#skills)：在「资源库 → 技能」中从 GitHub 添加仓库，选择 `skills/` 下的技能并勾选目标 Agent。打开「技能」页时，若距上次检查已过 12 小时，Magpie 会自动检查更新。需要自动安装更新时，请确认当前版本支持并已开启该选项。
- [CC Switch](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/3-extensions/3.3-skills.md)：在「Skills → 仓库管理」中添加仓库，技能路径填 `skills`。安装后按应用启用，在「已安装」中检查更新或批量更新。

**安装 Skills 不等于启用全局规则。** 要使用完整工作流，请把 [rules/main.md](rules/main.md) 单独配置到 Magpie 的「指令」或 Agent 的全局指令中（Codex 默认 `~/.codex/AGENTS.md`，Claude Code 默认 `~/.claude/CLAUDE.md`）。同一份规则只配置一次。仓库根目录的 `AGENTS.md` 和 `CLAUDE.md` 只用于维护本仓库。

## 配套的外部 Skills

以下技能不随本仓库分发。可以把表中的来源仓库也加入管理工具，只安装需要的技能。已有同名技能时先核对来源，避免重复安装。

| 来源 | 技能 | 何时配合使用 |
| --- | --- | --- |
| [czm15053/write-notes-like-deepseek](https://github.com/czm15053/write-notes-like-deepseek) | `write-notes-like-deepseek` | `dev-standards` 要求重要改动在实施前记录决策，提交前校验笔记。安装时保留配套脚本。 |
| [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) | `grilling` | 用户希望逐项推敲已有方案时，`dev-standards` 优先使用。 |
| [obra/superpowers](https://github.com/obra/superpowers) | `brainstorming`、`writing-plans` | 复杂任务需要比较设计取舍时用前者，方案确定后按需用后者编写实施计划。 |
| [obra/superpowers](https://github.com/obra/superpowers) | `systematic-debugging`、`test-driven-development`、`verification-before-completion` | 分别用于排查故障、测试驱动开发和交付前验证。 |
| [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph) | `codegraph`（CLI / MCP） | 可选外部工具。当目标仓库存在 `.codegraph/` 时，`rules/main.md` 引导优先用 `codegraph_explore` 或 `codegraph explore` 做代码图谱检索；无 `.codegraph/` 时跳过。 |

`man-day-quote` 在「先设计再报价」时也可用 `brainstorming`。没有 Superpowers 时，可改用 OpenSpec，或直接与用户确认范围和方案后再报价。

## 当前内容

### 可用 Rules

- `main`
  - 路径: [rules/main.md](rules/main.md) (2109 tokens)
  - 用途: 所有对话通用的行为约束与 Skill 入口；开发任务先读取 `dev-standards`，再按需加载专项规范

### 可用 Skills

- `dev-standards`
  - 路径: [skills/dev-standards/SKILL.md](skills/dev-standards/SKILL.md)
  - 用途: 按任务加载的通用开发规范，覆盖开发闭环、代码与测试约束及专项 skill 入口；是否处于代码仓库不影响触发
- `ts-standards`
  - 路径: [skills/ts-standards/SKILL.md](skills/ts-standards/SKILL.md)
  - 用途: TypeScript 项目编码规范（前端、Node.js 后端、脚本、工具链），前端细节见 `references/`
- `interaction-standards`
  - 路径: [skills/interaction-standards/SKILL.md](skills/interaction-standards/SKILL.md)
  - 用途: 按界面任务加载的交互规范，涵盖信息呈现、状态反馈、上下文保留及撤销与确认，按当前任务范围采用
- `business-roadmap`
  - 路径: [skills/business-roadmap/SKILL.md](skills/business-roadmap/SKILL.md)
  - 用途: 用户主动调用时进行业务宏观规划，梳理发展方向、演进阶段、关键依赖与成功判据
- `code-review`
  - 路径: [skills/code-review/SKILL.md](skills/code-review/SKILL.md)
  - 用途: 对代码变更、diff、commit 或实现做只读审查，区分需处理的缺陷与非阻断的设计改进建议
- `pr-review`
  - 路径: [skills/pr-review/SKILL.md](skills/pr-review/SKILL.md)
  - 用途: 基于 code-review 审查 PR，按 PR 作者是否为当前 gh 登录账号决定是否询问回复到 PR
- `handle-review`
  - 路径: [skills/handle-review/SKILL.md](skills/handle-review/SKILL.md)
  - 用途: 核对 PR review 或用户提供的 review 结论并实施最小修复，支持独立 reviewer 审查修复直到 LGTM 闭环（见 `references/`）
- `git-workflow`
  - 路径: [skills/git-workflow/SKILL.md](skills/git-workflow/SKILL.md)
  - 用途: Git 本地提交与本地分支收尾约定（分支命名、commit、gh 沙箱）；Issue/PR 远程交付流程与正文规则见 `references/`
- `man-day-quote`
  - 路径: [skills/man-day-quote/SKILL.md](skills/man-day-quote/SKILL.md)
  - 用途: 人天报价（调用后先问方式与落地路径；线 A 直接估 / 线 B 先设计再估；确认后 py 生成 xlsx）

### 个人参考配置

- `jsons/`：本机常用参考配置示例（不含真实密钥），包括 [jsons/mcp.json](jsons/mcp.json) 与 [jsons/claude-settings.json](jsons/claude-settings.json)，按个人环境自行调整，不随顶层 `skills/` 分发。

### 仓库维护专用

在本仓库中显式调用 [`$workflow-evolution`](.agents/skills/workflow-evolution/SKILL.md) 可只读审视多模型开发工作流，也可附上具体问题。该技能不随顶层 `skills/` 分发。运行 `node scripts/check-repo.mjs`（或 `yarn check` / `npm run check`）可校验 skill frontmatter、相对链接及已安装的笔记校验脚本。

## 文件 Token 统计

<!-- token-stats:start -->

> 由 `scripts/count-tokens.mjs` 自动生成。

| 文件 | Tokens |
| --- | ---: |
| [rules/main.md](rules/main.md) | 2109 |
| [skills/business-roadmap/SKILL.md](skills/business-roadmap/SKILL.md) | 536 |
| [skills/code-review/SKILL.md](skills/code-review/SKILL.md) | 1836 |
| [skills/dev-standards/SKILL.md](skills/dev-standards/SKILL.md) | 4023 |
| [skills/git-workflow/SKILL.md](skills/git-workflow/SKILL.md) | 1506 |
| [skills/git-workflow/references/issue-pr.md](skills/git-workflow/references/issue-pr.md) | 2729 |
| [skills/handle-review/SKILL.md](skills/handle-review/SKILL.md) | 982 |
| [skills/handle-review/references/review-loop.md](skills/handle-review/references/review-loop.md) | 1680 |
| [skills/interaction-standards/SKILL.md](skills/interaction-standards/SKILL.md) | 2168 |
| [skills/man-day-quote/SKILL.md](skills/man-day-quote/SKILL.md) | 2645 |
| [skills/pr-review/SKILL.md](skills/pr-review/SKILL.md) | 1338 |
| [skills/ts-standards/SKILL.md](skills/ts-standards/SKILL.md) | 1409 |
| [skills/ts-standards/references/performance.md](skills/ts-standards/references/performance.md) | 515 |
| [skills/ts-standards/references/react.md](skills/ts-standards/references/react.md) | 1995 |

<!-- token-stats:end -->

## 如何新建 Skill

1. 复制 `_template/` 目录并重命名为你的 skill 名称（kebab-case）
2. 将 `SKILL.template.md` 重命名为 `SKILL.md`
3. 按需补充 `README.md`、`examples.md`、`scripts/`、`references/`、`assets/`、`tests/`
4. 保持内容与本仓库规范一致，避免和通用 rules 重复

## Skill 结构约定

- 每个 skill 一个独立目录，使用 kebab-case 命名
- 每个 skill 目录必须包含 `SKILL.md`
- 其余文件按需创建：
  - `README.md`
  - `examples.md`
  - `scripts/`
  - `references/`
  - `assets/`
  - `tests/`

## SKILL.md 说明

`SKILL.md` 使用 YAML frontmatter 定义元信息，markdown 正文定义工作流。

### frontmatter 支持字段

- `name`: skill 名称（kebab-case）
- `description`: 简短描述
- `argument-hint`: 参数提示（可选）
- `user-invocable`: 是否可由用户直接调用（true / false）
- `compatibility`: 兼容性信息
- `context`: 上下文配置
- `disable-model-invocation`: 是否禁止模型自动调用（true / false）
- `license`: 许可证
- `metadata`: 额外元数据
