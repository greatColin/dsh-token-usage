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
> logs the Harness already writes — no proxy, no account, no network. Per-model
> totals and a USD cost estimate come from the same rows.

## What it shows

| Entry | Default scope |
|---|---|
| **Settings → Token usage** | every session, with a **Recent session** shortcut |
| **Usage** tab next to Chat / Trajectory | the session the tab belongs to, with a **This session** shortcut |

Both entries mount the same page over the same data, so every card below is
identical; only the starting scope differs. Both start on the last 30 days, and
clearing the selection counts every session.

The page follows Element UI's visual language — white cards with 4px corners,
the `#409EFF` primary, radio-button segments, an Element-style table and el-tag
session pills — and reads top to bottom:

- **Page head** — title, a subtitle saying only settled calls are counted, and
  **Refresh** / **Rebuild** on the right.
- **Filters** — scope (all sessions / choose sessions… / the entry's shortcut;
  picked sessions appear as removable tags, with an *include subagents*
  checkbox beside them) and time (today, 7 days, 30 days, all, custom range).
  The grain is not here.
- **Statistics** — nine figures in order: total usage, cost, list price (the
  official rate before the multiplier), uncached input, output, cache read,
  cache write, calls, cache hit rate. The spacing is width-adaptive: a narrow
  host pane (the Settings column) gets tighter gaps and smaller numbers
  instead of sprawling.
- **Usage trend** — a stacked bar chart of the four token buckets, so each
  bucket reads as one column split into its composition, with the
  grain switch (auto / hour / day) in this card's head. One switch drives both
  charts; auto picks hour or day from the range length.
- **Models** — a table with one row per model: model, usage, cost, input,
  output, cache read, cache write, calls, and share with a progress bar. Cost
  shows the list price underneath when the multiplier is not 1, and
  "unpriced" when the model has no price. Clicking a row selects and highlights
  it. **Edit prices** in this card's head opens a table editor: one row per
  model with the four unit prices and the multiplier (USD per 1M tokens,
  multiplier 1 by default), add or remove models, and a one-click add for
  models that have usage but no price. Editing `pricing.json` by hand works as
  well; a file that fails to parse shows a warning, and one save repairs it.
- **Model trend** — the selected model's single line on the shared axis. The
  first row (largest usage) is selected by default; clicking another row
  switches it, and the card head tags the current model.
- **Footer** — last update time and the sync line (files checked, changed,
  elapsed).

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
- Cost = Σ(uncached input × in + output × out + cache read × cacheRead + cache
  write × cacheWrite) ÷ 1e6 × multiplier, over settled calls only; list price
  is the same sum without the multiplier. A model without a price is marked
  unpriced and adds nothing to the total.
- Prices live in `$DSH_HOME/storages/token-usage/pricing.json`, next to the
  database, seeded on first visit with official list prices in USD per 1M
  tokens (collected 2026-12): DeepSeek peak rates, with off-peak at half;
  Claude Haiku's ≤100K prompt tier; GLM's z.ai international listing; GPT's
  30-minute cache-write price. Each entry carries `in`, `out`, `cacheRead`,
  `cacheWrite` and a `multiplier` (1 by default; express a relay or a discount
  as a multiplier instead of editing unit prices).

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

- Cost is an estimate from the local price table, not an official bill; list
  prices change, so keep the table current in the editor.
- The figures describe what the local logs recorded.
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
| `index.js` | Host half: scans `$DSH_HOME/sessions`, folds usage rows into SQLite (`node:sqlite`), seeds and serves `/token-usage/api/{overview,sessions,models,pricing,rescan}`. |
| `client.js` | Browser half: registers the Settings section and the `conversation.view` tab, both mounting the one usage page. |
| `cordis.patch.yml` | Loader patch that inserts the bundle row. |
| `locale/{en,zh}.json` | Plugin manager title and description. |
| `docs/DETAIL.md` | The plugin-page document shown in Plugins. |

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
