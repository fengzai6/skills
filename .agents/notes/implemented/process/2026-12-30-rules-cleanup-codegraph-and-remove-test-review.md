# Agent Note: 精简全局规则、移除 test-review 与补齐外部工具依赖

Status: implemented

## Problem

全仓审视暴露出多处过时规范、重复维护与跨项目摩擦：

1. `rules/main.md` 末尾已恢复 CodeGraph 引导块，但旧的 `2026-11-03-remove-codegraph.md` 仍处于 `implemented` 状态，且 `README.md` 未登记 `colbymchenry/codegraph` 依赖；同时 `rules/main.md` §5 安全规则将 `---`/`###` 分隔符与普通 base64/hex 解码列为注入即停模式，易误伤正常开发调试。
2. `skills/ts-standards/SKILL.md` 与 `references/react.md` 缺少「目标项目既有约定优先」与依赖版本前提（如 Tailwind CSS v4 尾置 `!`、React 19.2+ `useEffectEvent`），且在日常添加依赖时检查包管理器配置容易触碰共享配置文件。
3. `skills/dev-standards/SKILL.md` §4 未限定目标仓库是否启用决策笔记，可能在未启用 `.agents/notes/` 的团队或外部仓库擅自建目录带进 PR；§3.2 超过 500 行一律询问拆分过于死板。
4. `skills/test-review/` 实际极少独立调用，其核心规则与 `dev-standards` §3.4 大量重复且仍残留「与 main 测试规范一致」的过时措辞。
5. 仓库卫生存在若干脱节：`_template/SKILL.template.md` 违反 `Use when...` 规范、`CLAUDE.md` 行数规范前后矛盾且仅提 `~/.claude/skills/`、存在空目录 `docs/superpowers/`、`jsons/` 仍含已停用的 `smart-search-toolset` 且缺少当前本机常用 MCP，缺少一键校验脚本。

## Decision

1. **保留 CodeGraph 规则块并同步依赖与笔记，精简 §5 安全规则**：
   - `rules/main.md` 保留现有 `<!-- CODEGRAPH_START/END -->` 引导块（便于 CodeGraph CLI 识别与维护），在 `README.md` 配套外部依赖中补充 `colbymchenry/codegraph`，并归档旧的删除笔记。
   - `rules/main.md` §5 保留规则优先级、数据与指令分离、明确提示注入识别与完整性保护，移除会误伤日常文档与编解码排查的机械模式列表。
2. **弱化 `ts-standards` 跨项目强绑定并补齐版本前提**：
   - `skills/ts-standards/SKILL.md` 明确目标项目已有命名、目录、导入导出约定时以项目为准，`I` 前缀、`@/` 指向 `src/` 与单文件拆分降级为无既有约定时的默认偏好；`Minimum Release Age` 仅在初始化新项目或用户明确要求改包管理器配置时处理。
   - `skills/ts-standards/references/react.md` 明确各栈与目录结构仅在项目已采用或新建时适用，标明 `useEffectEvent`（React 19.2+）与尾置 `!`（Tailwind CSS v4）版本前提。
3. **移除 `skills/test-review/`，测试规范与笔记边界收敛至 `dev-standards`**：
   - 删除 `skills/test-review/`，由 `skills/dev-standards/SKILL.md` §3.4 承担唯一测试规范出处（补充变更后按需核查主路径/边界/回归缺口并实测通过的要求），同步清理 `dev-standards` §5、`git-workflow/SKILL.md`、`handle-review/references/review-loop.md` 与 `README.md` 引用。
   - `skills/dev-standards/SKILL.md` §3.2 改为超过 500 行时评估按职责拆分，仅当拆分会扩大任务范围或改变公共导出契约时先确认；§4 明确仅在目标仓库已存在 `.agents/notes/`（或同类 ADR/决策目录）或用户明确要求时默认落笔，未启用仓库先确认再建。
   - `skills/code-review/SKILL.md` 末句与 `/handle-review` 独立审查闭环衔接。
4. **更新个人参考配置与仓库校验基建**：
   - 保留 `jsons/` 并在 `README.md` 标明为个人参考配置；`jsons/mcp.json` 与 `jsons/claude-settings.json` 移除 `smart-search-toolset`，按本机通用 MCP 补充脱敏后的 `dbx` 与 `tauri`（不含公司内部工具与宿主插件网关）。
   - 重写 `_template/SKILL.template.md` 对齐 `Use when...` 规范；修正 `CLAUDE.md` 行数规则矛盾（统一放宽至 300 行，仍保留低频或互斥分支细节按需拆 `references/`）与多端运行时路径表述；删除空目录 `docs/`；新增 `scripts/check-repo.mjs` 并在 `package.json` 暴露 `check` 脚本，统一校验 skill frontmatter、相对链接及本机已安装的笔记校验脚本。

既有笔记审计结果：

- 原「移除 CodeGraph 规则」已被本次明确保留 CodeGraph 并登记外部依赖的决定取代，同批归档并在文末互链。
- [通用规范的查证确认与文件拆分边界](2026-11-03-main-rules-execution-boundaries.md) 与 [本地分支收尾、独立审查闭环与本地提交授权](2026-12-30-branch-finish-review-loop-and-local-commit.md) 部分重叠，已原地同步事实并互链。

## Alternatives considered

### 将 CodeGraph 引导块迁入 `skills/dev-standards/SKILL.md`

- **最强论据**：可减少非开发对话的常驻 token（约 150 tokens），并按仓库归属原则把代码探索规则收口到开发规范。
- **否决原因**：用户希望保留 `rules/main.md` 内的 `<!-- CODEGRAPH_START/END -->` 原始标记块，便于与 `codegraph` CLI 同步更新，因此保留在 `rules/main.md`。

### 保留 `skills/test-review/` 仅去重措辞

- **最强论据**：仍允许用户显式调用 `/test-review` 做专项测试审计并得到固定报告模板。
- **否决原因**：日常极少单独触发该 skill，保留独立入口持续带来维护与路由负担；将其核心核查要点收敛到 `dev-standards` §3.4 与 `git-workflow` 本地收尾前置检查即可满足需求。

### 删除 `jsons/` 目录

- **最强论据**：减少与顶层 `skills/` 无关的个人本机示例文件，避免配置随时间漂移。
- **否决原因**：用户仍将其作为新机器恢复 MCP 与权限配置的参考清单，因此保留并清理失效项、补充当前通用的脱敏 MCP 配置。

## Consequences

- **收益**：消除 CodeGraph 笔记与规则冲突、安全规则误伤、跨项目 TS/React 栈冲突、团队仓库误建 `.agents/notes/` 与测试规范双份维护问题；减少一个低频顶层 skill，并提供 `scripts/check-repo.mjs` 自动化静态检查。
- **代价与上限**：
  - `rules/main.md` 仍常驻约 150 tokens 的 CodeGraph 引导块；若后续不再使用 CodeGraph 或不再依赖其标记块，可再重访迁移或删除。
  - 移除 `test-review` 后不再有独立 `/test-review` 报告模板；若未来大型重构需要独立测试审计报告，再按需重新引入。
  - `scripts/check-repo.mjs` 中的笔记校验仍依赖本机安装的 `write-notes-like-deepseek` 脚本路径（未安装时自动跳过并提示），以保持本仓库不引入额外依赖。

## Verification

- 运行 `archive-agent-note.ts` 归档 `2026-11-03-remove-codegraph.md` 并写入互链与 manifest 封印。
- 运行 `node scripts/count-tokens.mjs` 同步更新 `README.md` token 统计。
- 运行 `node scripts/check-repo.mjs` 验证全部 9 个顶层 skill frontmatter、全仓相对链接与三线笔记校验全部通过。
- 运行 `git diff --check` 检查空白与格式无异常，核对 `jsons/` 无真实密钥、token 或个人绝对路径泄露。

[历史快照：移除 CodeGraph 规则](../../archived/process/2026-11-03-remove-codegraph.md)
