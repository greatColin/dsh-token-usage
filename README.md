<p align="center"><img src="icon.svg" width="96" alt="dsh-token-usage"></p>

<h1 align="center">dsh-token-usage</h1>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">中文</a></p>

<div align="center">

<a href="#compatibility"><img src="https://img.shields.io/badge/dsh-0.2.x-4b6bfb" alt="dsh"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3da639" alt="license"></a>
<a href="#compatibility"><img src="https://img.shields.io/badge/platform-web%20GUI-8b5cf6" alt="platform"></a>
<a href="https://github.com/topics/dsh-plugin"><img src="https://img.shields.io/badge/topic-dsh--plugin-orange" alt="topic"></a>

</div>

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

---

## More dsh plugins

Other plugins by the same author — install any of them the same way:

| Plugin | What it does |
|---|---|
| [dsh-inline-html](https://github.com/greatColin/dsh-inline-html) | Render html fences as sandboxed, interactive pages inline in the chat. |
| [dsh-prompt-manager](https://github.com/greatColin/dsh-prompt-manager) | Edit the instruction files and skills that reach the model context. |
| [dsh-quota-panel](https://github.com/greatColin/dsh-quota-panel) | Floating card with each saved key's plan allowance. |
| [dsh-screenshot-tool](https://github.com/greatColin/dsh-screenshot-tool) | Region screenshot with annotation, pin, copy, draft insert. |
