<p align="right"><img src="icon.svg" width="72" alt="Token usage"></p>

# dsh-token-usage

**English** · [中文](#中文说明)

[![dsh](https://img.shields.io/badge/dsh-0.2.x-4b6bfb)](#compatibility)
[![license](https://img.shields.io/badge/license-MIT-3da639)](LICENSE)
[![platform](https://img.shields.io/badge/platform-web%20GUI-8b5cf6)](#compatibility)
[![topic](https://img.shields.io/badge/topic-dsh--plugin-orange)](https://github.com/topics/dsh-plugin)

> Hourly token usage per session and workspace, read straight from the session
> logs the Harness already writes — no proxy, no account, no network.

![Token usage panel](docs/demo.png)

## What it shows

| Entry | Scope |
|---|---|
| **Settings → Token usage** | every session, last 30 days by default |
| **Usage** tab next to Chat / Trajectory | the current session, last 30 days by default |

Both views read one data source and print the same numbers. The tab starts on
the session it belongs to; clearing the selection counts every session.

Seven figures: total tokens, uncached input, output, cache read, cache write,
cache hit rate, and call count. Below them, a stacked area chart of the four
buckets over time with hourly or daily grain (chosen from the range, or forced),
a hover readout, and a composition card with per-bucket bars and shares.

Filters: scope (recent session / all sessions / a picked set grouped by
workspace, optionally including subagent sessions) and time (today, 7 days,
30 days, all, custom).

## Data rules

- One row per settled model call, keyed by `(session_id, seq)`. A step that
  settles twice keeps only the last settlement chargeable; a retried step is
  charged per attempt.
- Forked sessions skip their inherited prefix, so a fork plus its parent never
  double counts.
- Cache hit rate = cache read ÷ (uncached input + cache write + cache read).
- Daily buckets are folded in the browser's timezone.
- The trend axis covers the whole selected range: a day without usage is a
  bucket of zero, not a missing one, so the line falls back to zero instead of
  skipping the day. "All time" starts at the first recorded call rather than
  the epoch, and a range wider than 3660 days or 744 hours keeps its most
  recent buckets only.
- Rows live in `$DSH_HOME/storages/token-usage/usage.db`; the session log stays
  the source of truth, and a full re-scan reproduces the same numbers.

## Install

```sh
# from a clone
dsh plugin --profile web add /absolute/path/to/dsh-token-usage

# or straight from GitHub
dsh plugin --profile web add github:greatColin/dsh-token-usage
```

Or in the Web GUI: **Plugins → Add plugin** and pick the directory. The bundle
is linked rather than copied, so editing the sources and refreshing the page
picks up client changes; Host changes need a restart.

## Limitations

- Tokens only, no money: local pricing tables would be a guess, so the plugin
  does not show a cost.
- Not a bill; the figures describe what the local logs recorded.
- Deleted sessions keep their historical rows until a rebuild.
- The session picker renders at most 200 rows; search narrows the list.

## Compatibility

- DeepSeek Harness **0.2.x** web GUI. Unofficial plugin, not affiliated with
  DeepSeek.
- Uses internal Host routes (`/token-usage/api/...`) and client slots; both may
  need adaptation after a Harness upgrade.

## Files

| Path | Role |
|---|---|
| `index.js` | Host half: scans `$DSH_HOME/sessions`, folds usage rows into SQLite (`node:sqlite`), serves `/token-usage/api/{overview,sessions,rescan}`. |
| `client.js` | Browser half: registers the Settings section and the `conversation.view` tab, renders both surfaces. |
| `cordis.patch.yml` | Loader patch that inserts the bundle row. |
| `locale/{en,zh}.json` | Plugin manager title and description. |
| `docs/DETAIL.md` | The plugin-page document shown in Plugins. |
| `docs/demo.png` | Screenshot used by this README. |

No build step: the client module is loaded as-is through
`window.__ModuleLoader__`. Editing `client.js` takes effect on a page reload;
editing `index.js` needs a Harness restart (Host modules are not hot-reloaded).

## License

MIT — see [LICENSE](LICENSE).

---

## 中文说明

> 按会话与工作区统计每小时的 Token 消耗，直接读 Harness 本来就会写的会话日志 ——
> 没有代理、不接账号、不联网。

### 显示在哪里

| 入口 | 范围 |
|---|---|
| **设置 → Token 用量** | 全部会话，默认最近 30 天 |
| 聊天页 **Usage** 标签（Chat / Trajectory 旁边） | 当前会话，默认最近 30 天 |

两个视图共用一份数据和一套数字。标签页默认停在自己所属的会话；清空选择就统计全部会话。

七项指标：总 Token、未缓存输入、输出、缓存读取、缓存写入、缓存命中率、调用次数。下面是按时间堆叠的面积图
（四条带，粒度按时间范围自动选，也可强制按小时 / 按天），带悬停读数，还有一张按桶拆分占比的构成卡片。

筛选：范围（最近会话 / 全部会话 / 勾选一组并按工作区分组，可含子代理会话）与时间（今天、7 天、30 天、全部、自定义）。

### 数据口径

- 每次"已结算"的模型调用记一行，主键 `(session_id, seq)`。同一步结算两次只保留最后一次计费；重试按每次尝试分别计入。
- 分叉会话跳过继承的前缀，所以分叉和它的父会话不会重复计数。
- 缓存命中率 = 缓存读取 ÷（未缓存输入 + 缓存写入 + 缓存读取）。
- 按天分桶使用浏览器所在时区。
- 趋势轴覆盖整个选中区间：没有用量的那天是 0，而不是缺一个点，所以曲线回落到 0 而不是跳过日期。"全部"从第一条记录开始而不是纪元起点；
  超过 3660 天或 744 小时的区间只保留最近的桶。
- 数据落在 `$DSH_HOME/storages/token-usage/usage.db`；会话日志仍是唯一事实来源，全量重建得到同样的数字。

### 安装

```sh
# 从本地目录安装
dsh plugin --profile web add /绝对路径/dsh-token-usage

# 或直接从 GitHub 安装
dsh plugin --profile web add github:greatColin/dsh-token-usage
```

或在 Web GUI 里 **Plugins → Add plugin** 选择该目录。安装是"链接"而不是拷贝，改完源码刷新页面即可看到客户端改动；Host 端改动需要重启。

### 已知限制

- 只统计 Token，不折算金额：本地计价表只能靠猜，所以插件不显示成本。
- 不是账单；数字只描述本地日志记录了什么。
- 删除的会话在重建之前仍保留历史行。
- 会话选择器最多渲染 200 行，可用搜索收窄。

### 兼容性

- 面向 DeepSeek Harness **0.2.x** Web GUI；非官方插件，与 DeepSeek 无隶属关系。
- 依赖 Host 内部路由（`/token-usage/api/...`）与客户端插槽，Harness 升级后可能需要适配。

---

## More dsh plugins

Other plugins by the same author — install any of them the same way:

| Plugin | What it does |
|---|---|
| [dsh-inline-html](https://github.com/greatColin/dsh-inline-html) | Render html fences as sandboxed, interactive pages inline in the chat. |
| [dsh-prompt-manager](https://github.com/greatColin/dsh-prompt-manager) | Edit the instruction files and skills that reach the model context. |
| [dsh-quota-panel](https://github.com/greatColin/dsh-quota-panel) | Floating card showing each saved key's plan allowance. |
| [dsh-screenshot-tool](https://github.com/greatColin/dsh-screenshot-tool) | Region screenshot with annotation, pin, copy, draft insert. |

同一作者的其他 dsh 插件，安装方式都相同。
