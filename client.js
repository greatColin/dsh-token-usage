window.__ModuleLoader__.load({
  id: 'dsh-token-usage',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const NS = 'token-usage'
    const DAY_MS = 86_400_000
    const PICKER_ROW_LIMIT = 200
    // The range a surface shows before the reader picks one: the last 30 days.
    const DEFAULT_PRESET = '30d'
    const DEFAULT_DAYS = 30
    // "All time" asks the Host for everything; the first record it sends back
    // is where the range really starts.
    const ALL_TIME = 1

    const zh = {
      nav: 'Token 用量',
      viewLabel: '用量',
      title: 'Token 用量',
      subtitle: '本机会话日志里的模型调用消耗，只统计已结算的调用。',
      // ---- 筛选 ----
      sectionFilter: '筛选',
      scopeLabel: '范围',
      scopeAll: '全部会话',
      scopePick: '选择会话…',
      scopeRecent: '最近会话',
      peerLabel: '当前会话',
      emptyScope: '当前统计全部会话。',
      selected: '已选',
      clear: '清空',
      deselectAll: '取消全选',
      selectAll: '全选',
      includeSubagents: '含子代理',
      removeSession: '移除 {name}',
      search: '搜索会话标题、路径或 ID',
      rangeLabel: '时间',
      rangeToday: '今天',
      range7: '近 7 天',
      range30: '近 30 天',
      rangeAll: '全部',
      rangeCustom: '自定义',
      from: '起始',
      to: '结束',
      rangeInvalid: '起始日期不能晚于结束日期',
      refresh: '刷新',
      rebuild: '重建',
      rebuilding: '重建中…',
      rebuildHint: '将重新扫描全部会话日志，可能需要几秒。被删除的会话会从统计中消失。',
      // ---- 统计 ----
      sectionStats: '统计',
      cardTotal: '总用量',
      costCard: '费用',
      costHint: '美元估算 · 非账单',
      costOriginalCard: '原价',
      costOriginalHint: '未乘倍率的挂牌价',
      costUnpriced: '未定价',
      cardIn: '未缓存输入',
      cardOut: '输出',
      cardCacheRead: '缓存读',
      cardCacheWrite: '缓存写',
      cardCalls: '调用次数',
      cardHit: '缓存命中率',
      // ---- 趋势 ----
      chartTitle: '用量趋势',
      grainLabel: '粒度',
      grainAuto: '自动',
      grainHour: '小时',
      grainDay: '天',
      legendIn: '未缓存输入',
      legendOut: '输出',
      legendCache: '缓存读',
      legendCacheWrite: '缓存写',
      chartEmpty: '这个范围内没有数据。',
      chartEmptyHint: '换个时间范围，或把范围切到「全部」。',
      // ---- 模型列表 / 模型趋势 ----
      sectionModels: '模型列表',
      colModel: '模型',
      colUsage: '用量',
      colCost: '费用',
      colIn: '输入',
      colOut: '输出',
      colCacheRead: '缓存读',
      colCacheWrite: '缓存写',
      colCalls: '调用',
      colShare: '占比',
      sectionModelTrend: '模型趋势',
      modelEmpty: '这个范围内没有模型调用。',
      editPricing: '编辑价格',
      // ---- 会话选择器 ----
      apply: '确定',
      cancel: '取消',
      pickerHint: '不选任何会话时统计全部会话。',
      pickerRange: '合计为所选时间范围内的用量',
      pickerLoading: '正在读取会话…',
      pickerFailed: '会话列表读取失败',
      pickerMore: '仅显示前 {n} 个，请继续搜索',
      noMatch: '没有匹配的会话',
      noSessions: '还没有可统计的会话',
      sessionsCount: '{shown} / {total} 个会话',
      workspaceUnknown: '未命名工作区',
      // ---- 价格编辑器 ----
      pricingTitle: '模型价格',
      pricingSub: '美元 / 百万 tokens · 倍率默认 1',
      pricingEmpty: '还没有模型条目，点「添加模型」或从下方未定价列表加入。',
      pricingUnpricedHint: '已有用量、尚未定价的模型：',
      addModel: '添加模型',
      priceModel: '模型',
      priceIn: '输入',
      priceOut: '输出',
      priceCacheRead: '缓存读',
      priceCacheWrite: '缓存写',
      priceMultiplier: '倍率',
      removeModel: '移除 {name}',
      save: '保存',
      pricingSaving: '保存中…',
      pricingInvalidName: '模型名不能为空、也不能重复',
      pricingBadNumber: '{field} 需要是 ≥ 0 的数字',
      // ---- 其它 ----
      failed: '读取失败',
      updatedAt: '更新于 {time}',
      syncInfo: '检查 {files} 个会话文件，更新 {changed} 个，耗时 {ms} ms',
    }

    const en = {
      nav: 'Token usage',
      viewLabel: 'Usage',
      title: 'Token usage',
      subtitle: 'Model consumption recorded in local session logs; settled calls only.',
      // ---- filters ----
      sectionFilter: 'Filters',
      scopeLabel: 'Scope',
      scopeAll: 'All sessions',
      scopePick: 'Choose sessions…',
      scopeRecent: 'Recent session',
      peerLabel: 'This session',
      emptyScope: 'All sessions are counted.',
      selected: 'Selected',
      clear: 'Clear',
      deselectAll: 'Unselect all',
      selectAll: 'Select all',
      includeSubagents: 'Include subagents',
      removeSession: 'Remove {name}',
      search: 'Search title, path, or id',
      rangeLabel: 'Time',
      rangeToday: 'Today',
      range7: '7 days',
      range30: '30 days',
      rangeAll: 'All',
      rangeCustom: 'Custom',
      from: 'From',
      to: 'To',
      rangeInvalid: 'The start date cannot be later than the end date',
      refresh: 'Refresh',
      rebuild: 'Rebuild',
      rebuilding: 'Rebuilding…',
      rebuildHint: 'Re-scan every session log. Deleted sessions disappear from the totals.',
      // ---- statistics ----
      sectionStats: 'Statistics',
      cardTotal: 'Total usage',
      costCard: 'Cost',
      costHint: 'USD estimate · not a bill',
      costOriginalCard: 'List price',
      costOriginalHint: 'Official rates, no multiplier',
      costUnpriced: 'Unpriced',
      cardIn: 'Uncached input',
      cardOut: 'Output',
      cardCacheRead: 'Cache read',
      cardCacheWrite: 'Cache write',
      cardCalls: 'Calls',
      cardHit: 'Cache hit rate',
      // ---- trend ----
      chartTitle: 'Usage trend',
      grainLabel: 'Grain',
      grainAuto: 'Auto',
      grainHour: 'Hour',
      grainDay: 'Day',
      legendIn: 'Uncached input',
      legendOut: 'Output',
      legendCache: 'Cache read',
      legendCacheWrite: 'Cache write',
      chartEmpty: 'No data in this range.',
      chartEmptyHint: 'Try another range, or switch to All.',
      // ---- models / model trend ----
      sectionModels: 'Models',
      colModel: 'Model',
      colUsage: 'Usage',
      colCost: 'Cost',
      colIn: 'Input',
      colOut: 'Output',
      colCacheRead: 'Cache read',
      colCacheWrite: 'Cache write',
      colCalls: 'Calls',
      colShare: 'Share',
      sectionModelTrend: 'Model trend',
      modelEmpty: 'No model calls in this range.',
      editPricing: 'Edit prices',
      // ---- session picker ----
      apply: 'Apply',
      cancel: 'Cancel',
      pickerHint: 'With no session checked, every session is counted.',
      pickerRange: 'Totals cover the selected time range',
      pickerLoading: 'Loading sessions…',
      pickerFailed: 'Failed to load the session list',
      pickerMore: 'Showing the first {n}; keep typing to narrow',
      noMatch: 'No matching session',
      noSessions: 'No session has been recorded yet',
      sessionsCount: '{shown} / {total} sessions',
      workspaceUnknown: 'Unnamed workspace',
      // ---- pricing editor ----
      pricingTitle: 'Model pricing',
      pricingSub: 'USD per 1M tokens · multiplier defaults to 1',
      pricingEmpty: 'No entries yet — add a model, or pick one from the unpriced list below.',
      pricingUnpricedHint: 'Models with usage but no price yet:',
      addModel: 'Add model',
      priceModel: 'Model',
      priceIn: 'Input',
      priceOut: 'Output',
      priceCacheRead: 'Cache read',
      priceCacheWrite: 'Cache write',
      priceMultiplier: 'Multiplier',
      removeModel: 'Remove {name}',
      save: 'Save',
      pricingSaving: 'Saving…',
      pricingInvalidName: 'Model names must be non-empty and unique',
      pricingBadNumber: '{field} must be a number >= 0',
      // ---- misc ----
      failed: 'Failed to load',
      updatedAt: 'Updated {time}',
      syncInfo: 'Checked {files} session files, {changed} updated, {ms} ms',
    }

    function pad(value) {
      return String(value).padStart(2, '0')
    }

    function startOfToday(now) {
      const date = new Date(now)
      date.setHours(0, 0, 0, 0)
      return date.getTime()
    }

    function formatNumber(value) {
      const number = Number(value) || 0
      if (number >= 1e9) return `${(number / 1e9).toFixed(1)}B`
      if (number >= 1e6) return `${(number / 1e6).toFixed(1)}M`
      if (number >= 1e3) return `${(number / 1e3).toFixed(1)}K`
      return String(Math.round(number))
    }

    function formatExact(value) {
      return (Number(value) || 0).toLocaleString()
    }

    function formatPercent(value) {
      if (value === null || value === undefined || Number.isNaN(value)) return '—'
      return `${(value * 100).toFixed(1)}%`
    }

    /** One cost estimate in the pricing table's currency (USD): $1,234.56 / $0.123 / $0.00042. */
    function formatCost(value) {
      if (value === null || value === undefined) return '—'
      const number = Number(value)
      if (!Number.isFinite(number)) return '—'
      if (number === 0) return '$0.00'
      if (number >= 1) return `$${number.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
      if (number >= 0.01) return `$${number.toFixed(3)}`
      return `$${number.toFixed(5)}`
    }

    function fmt(template, values) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) => values[key] === undefined ? match : String(values[key]))
    }

    /**
     * Normalize one series bucket to epoch milliseconds. A Host that reports
     * buckets as hour indices (< 1e11) is distinguishable from one that reports
     * epoch milliseconds (>= 1e12 for every current date).
     */
    function bucketEpoch(bucket) {
      return bucket < 1e11 ? bucket * 3_600_000 : bucket
    }

    function formatBucket(bucket, granularity) {
      const date = new Date(bucketEpoch(bucket))
      if (granularity === 'hour') return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:00`
      return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    }

    function formatClock(value) {
      const date = new Date(value)
      return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    function dateInputValue(value) {
      const date = new Date(value)
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    }

    function parseDateInput(value, endOfDay) {
      const parts = String(value).split('-').map(Number)
      if (parts.length !== 3 || parts.some(part => !Number.isFinite(part))) return null
      return new Date(parts[0], parts[1] - 1, parts[2], endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0, endOfDay ? 999 : 0).getTime()
    }

    function rangeForPreset(preset) {
      const now = Date.now()
      // ALL_TIME rather than 0: a Host build that falls back on a falsy `from`
      // would otherwise narrow "all time" to its default window.
      if (preset === 'all') return { from: ALL_TIME, to: now }
      if (preset === 'today') return { from: startOfToday(now), to: now }
      if (preset === '30d') return { from: startOfToday(now) - (DEFAULT_DAYS - 1) * DAY_MS, to: now }
      return { from: startOfToday(now) - 6 * DAY_MS, to: now }
    }

    /**
     * Fold hourly buckets into local calendar days. The Host aggregates on its
     * own clock; folding here keeps day boundaries on the viewer's timezone.
     */
    function foldLocalDays(series) {
      const days = new Map()
      for (const point of series) {
        const date = new Date(bucketEpoch(point.bucket))
        date.setHours(0, 0, 0, 0)
        const key = date.getTime()
        const day = days.get(key) ?? { bucket: key, in: 0, out: 0, cacheRead: 0, cacheWrite: 0 }
        day.in += point.in
        day.out += point.out
        day.cacheRead += point.cacheRead
        day.cacheWrite += point.cacheWrite
        days.set(key, day)
      }
      return [...days.values()].sort((left, right) => left.bucket - right.bucket)
    }

    /**
     * The bucket grid of a range: every local day, or every hour of the Host's
     * hour grid. A stretch without usage is a bucket of its own, so the axis
     * has no holes and the line can fall back to zero. A range wider than the
     * limit keeps its most recent buckets only.
     */
    function denseAxis(from, to, granularity) {
      // Days keep a decade of history; hours keep a month, since an hour view
      // of a long history would draw more points than the chart can carry.
      const limit = granularity === 'hour' ? 744 : 3660
      const buckets = []
      if (granularity === 'hour') {
        // The Host groups hours on the viewer's UTC offset; the same shift
        // keeps the filled hours on the grid the returned buckets use.
        const shift = -new Date().getTimezoneOffset() * 60_000
        const last = Math.floor((to + shift) / 3_600_000) * 3_600_000 - shift
        const first = to - from > (limit - 1) * 3_600_000
          ? last - (limit - 1) * 3_600_000
          : Math.floor((from + shift) / 3_600_000) * 3_600_000 - shift
        for (let time = first; time <= last; time += 3_600_000) buckets.push(time)
      } else {
        // Days are counted on the calendar, so the axis follows the reader's
        // clock and a day that skips midnight still lands on its own bucket.
        const last = new Date(to)
        last.setHours(0, 0, 0, 0)
        const cursor = new Date(from)
        cursor.setHours(0, 0, 0, 0)
        if (to - from > limit * DAY_MS) {
          cursor.setTime(last.getTime())
          cursor.setDate(cursor.getDate() - (limit - 1))
        }
        for (;;) {
          buckets.push(cursor.getTime())
          const next = new Date(cursor)
          next.setDate(next.getDate() + 1)
          next.setHours(0, 0, 0, 0)
          if (next.getTime() <= cursor.getTime() || next.getTime() > to) break
          cursor.setTime(next.getTime())
        }
      }
      return buckets
    }

    /** Align a sparse series to the axis: a bucket without usage reads as zero. */
    function fillSeries(axis, points) {
      const index = new Map(points.map(point => [point.bucket, point]))
      return axis.map(bucket => index.get(bucket) ?? { bucket, in: 0, out: 0, cacheRead: 0, cacheWrite: 0 })
    }

    /** Shared data pipeline: one instance per mounted surface. */
    function useUsageData(t, defaultSession, initialPreset) {
      const [preset, setPreset] = useState(initialPreset)
      const [customFrom, setCustomFrom] = useState(dateInputValue(Date.now() - (DEFAULT_DAYS - 1) * DAY_MS))
      const [customTo, setCustomTo] = useState(dateInputValue(Date.now()))
      const [customError, setCustomError] = useState(null)
      const [range, setRange] = useState(() => rangeForPreset(initialPreset))
      const [selected, setSelected] = useState(() => defaultSession === undefined ? [] : [defaultSession])
      const [includeSubagents, setIncludeSubagents] = useState(true)
      const [grain, setGrain] = useState('auto')
      const [pickerOpen, setPickerOpen] = useState(false)
      const [sessions, setSessions] = useState([])
      const [sessionsLoading, setSessionsLoading] = useState(true)
      const [sessionsError, setSessionsError] = useState(null)
      const [data, setData] = useState(null)
      const [modelData, setModelData] = useState(null)
      const [pricing, setPricing] = useState(null)
      const [loading, setLoading] = useState(false)
      const [error, setError] = useState(null)
      const [tick, setTick] = useState(0)
      const [rebuilding, setRebuilding] = useState(false)
      const [updatedAt, setUpdatedAt] = useState(null)
      const alive = useRef(true)
      const generation = useRef(0)
      const firstPresetRun = useRef(true)
      const defaultRef = useRef(defaultSession)

      useEffect(() => () => { alive.current = false }, [])

      useEffect(() => {
        if (defaultRef.current === defaultSession) return
        defaultRef.current = defaultSession
        setSelected(defaultSession === undefined ? [] : [defaultSession])
      }, [defaultSession])

      useEffect(() => {
        if (firstPresetRun.current) { firstPresetRun.current = false; return }
        if (preset === 'custom') return
        setRange(rangeForPreset(preset))
      }, [preset])

      useEffect(() => {
        const controller = new AbortController()
        const gen = ++generation.current
        setLoading(true)
        setError(null)
        const params = new URLSearchParams({
          from: String(range.from), to: String(range.to), includeSubagents: includeSubagents ? '1' : '0',
          granularity: 'hour', tzOffset: String(new Date().getTimezoneOffset()),
        })
        if (selected.length > 0) params.set('sessions', selected.join(','))
        if (tick > 0) params.set('refresh', '1')
        const fetchJson = path => fetch(`${path}?${params}`, { signal: controller.signal })
          .then(response => response.ok ? response.json() : response.text().then(text => Promise.reject(new Error(text.slice(0, 200)))))
        Promise.all([fetchJson('/token-usage/api/overview'), fetchJson('/token-usage/api/models'), fetchJson('/token-usage/api/pricing')])
          .then(([body, models, pricing]) => {
            if (!alive.current || gen !== generation.current) return
            setData(body)
            setModelData(models)
            setPricing(pricing)
            setUpdatedAt(Date.now())
          })
          .catch(failure => {
            if (!alive.current || gen !== generation.current || failure.name === 'AbortError') return
            setError(String(failure.message ?? failure))
          })
          .finally(() => {
            if (!alive.current || gen !== generation.current) return
            setLoading(false)
          })
        return () => controller.abort()
      }, [range.from, range.to, selected, includeSubagents, tick])

      useEffect(() => {
        const controller = new AbortController()
        setSessionsLoading(true)
        setSessionsError(null)
        const params = new URLSearchParams({ from: String(range.from), to: String(range.to) })
        fetch(`/token-usage/api/sessions?${params}`, { signal: controller.signal })
          .then(response => response.ok ? response.json() : Promise.reject(new Error(String(response.status))))
          .then(body => { if (alive.current) setSessions(body.sessions ?? []) })
          .catch(failure => { if (alive.current && failure.name !== 'AbortError') setSessionsError(String(failure.message ?? failure)) })
          .finally(() => { if (alive.current) setSessionsLoading(false) })
        return () => controller.abort()
      }, [range.from, range.to, tick])

      const rebuild = useCallback(() => {
        if (!window.confirm(t('rebuildHint'))) return
        setRebuilding(true)
        setError(null)
        fetch('/token-usage/api/rescan', { method: 'POST' })
          .then(response => response.ok ? response.json() : Promise.reject(new Error(String(response.status))))
          .then(() => setTick(value => value + 1))
          .catch(failure => setError(String(failure.message ?? failure)))
          .finally(() => setRebuilding(false))
      }, [t])

      /** Validate the editor's table on the Host, then refetch so costs move. */
      const savePricing = useCallback(payload => {
        return fetch('/token-usage/api/pricing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
          .then(response => response.ok
            ? response.json()
            : response.json().then(body => Promise.reject(new Error(body.error ?? String(response.status)))))
          .then(body => {
            setPricing(body)
            setTick(value => value + 1)
            return body
          })
      }, [])

      const applyCustom = (fromValue, toValue) => {
        const from = parseDateInput(fromValue, false)
        const to = parseDateInput(toValue, true)
        if (from === null || to === null || from > to) { setCustomError(t('rangeInvalid')); return }
        setCustomError(null)
        setRange({ from, to })
      }

      const view = useMemo(() => {
        const fallback = { in: 0, out: 0, cacheRead: 0, cacheWrite: 0, total: 0, calls: 0, cacheHitRate: null, cost: null, costOriginal: null }
        if (data === null) return { series: [], axis: [], start: 0, granularity: 'hour', totals: fallback }
        const span = data.to - data.from
        const unit = grain === 'auto' ? (span > 3 * DAY_MS ? 'day' : 'hour') : grain
        const folded = unit === 'day' ? foldLocalDays(data.series) : data.series
        if (folded.length === 0) return { series: [], axis: [], start: data.from, granularity: unit, totals: data.totals }
        // "All time" starts at the first record instead of the epoch, so the
        // axis begins where the history does.
        const start = data.from <= ALL_TIME ? folded[0].bucket : data.from
        // A stretch without usage is a zero bucket, not a missing one: the axis
        // covers the whole range so the line can fall back to zero.
        const axis = denseAxis(start, data.to, unit)
        return {
          series: fillSeries(axis, folded),
          axis,
          start,
          granularity: unit,
          totals: data.totals,
        }
      }, [data, grain])

      const modelView = useMemo(() => {
        if (modelData === null) return { models: [], series: [], granularity: 'hour' }
        const span = modelData.to - modelData.from
        const unit = grain === 'auto' ? (span > 3 * DAY_MS ? 'day' : 'hour') : grain
        // Fold per-model hourly buckets into days when the chart reads by day.
        const folded = unit === 'day'
          ? (() => {
            const days = new Map()
            for (const point of modelData.series) {
              const date = new Date(bucketEpoch(point.bucket))
              date.setHours(0, 0, 0, 0)
              const key = `${point.model}\u0000${date.getTime()}`
              const day = days.get(key) ?? { model: point.model, bucket: date.getTime(), total: 0 }
              day.total += point.total
              days.set(key, day)
            }
            return [...days.values()]
          })()
          : modelData.series
        return { models: modelData.models, series: folded, granularity: unit }
      }, [modelData, grain])

      return {
        preset, setPreset, customFrom, setCustomFrom, customTo, setCustomTo, customError, applyCustom,
        range, selected, setSelected, includeSubagents, setIncludeSubagents, grain, setGrain,
        pickerOpen, setPickerOpen, sessions, sessionsLoading, sessionsError,
        data, loading, error, updatedAt, rebuilding, refresh: () => setTick(value => value + 1), rebuild,
        view, totals: view.totals, modelView, pricing, savePricing,
        selectedRows: selected.map(id => sessions.find(session => session.id === id) ?? { id, title: id, origin: null, cwd: '' }),
      }
    }

    // Element UI palette. The plugin paints its own light surface, so the
    // colours are fixed tokens instead of theme variables: the page keeps the
    // same look in every host theme.
    const tokens = {
      // Brand and semantic colours, straight from the Element palette.
      primary: '#409EFF', primaryLight: '#79bbff', primaryLighter: '#c6e2ff', primaryExtraLight: '#ecf5ff',
      success: '#67C23A', warning: '#E6A23C', danger: '#F56C6C', info: '#909399',
      // Text hierarchy.
      text: '#303133', regular: '#606266', muted: '#909399', placeholder: '#C0C4CC',
      // Lines and fills.
      border: '#DCDFE6', borderLight: '#E4E7ED', borderLighter: '#EBEEF5', fill: '#F5F7FA',
      white: '#fff',
      // Aliases the older skin used, kept so ported pieces read naturally.
      accent: '#409EFF', error: '#F56C6C', warn: '#E6A23C',
      grid: '#EBEEF5', hoverBand: 'rgba(0, 0, 0, 0.06)',
      overlay: 'rgba(0, 0, 0, 0.45)',
      radius: '4px',
      shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)',
    }

    // Data colours sit on the Element semantic hues: cache read is the primary
    // blue, uncached input the warning amber, output the success green, and
    // cache write the neutral gray.
    const seriesColors = {
      in: '#E6A23C',
      out: '#67C23A',
      cacheRead: '#409EFF',
      cacheWrite: '#909399',
    }

    // Stable per-model colours: the Nth distinct model in the window gets the
    // Nth swatch, so a model keeps its hue across the table and the trend.
    const modelPalette = [
      '#409EFF', '#67C23A', '#E6A23C', '#F56C6C',
      '#8b5cf6', '#06b6d4', '#ec4899', '#909399',
    ]

    function modelLabel(name) {
      return name === '' ? 'unknown' : name
    }

    const styles = {
      // ---- page ----
      page: { position: 'relative', isolation: 'isolate', width: '100%', boxSizing: 'border-box' },
      column: {
        maxWidth: 1100, margin: '0 auto', width: '100%', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', gap: 16, padding: '20px 24px 40px',
      },
      pageHead: { display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
      pageHeadText: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
      pageTitle: { margin: 0, fontSize: 18, fontWeight: 600, color: tokens.text },
      pageSub: { margin: 0, fontSize: 12, color: tokens.muted, lineHeight: 1.5 },
      grow: { flex: 1 },
      // ---- cards ----
      card: {
        background: tokens.white, border: `1px solid ${tokens.borderLighter}`, borderRadius: tokens.radius,
        padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: 14,
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
      },
      cardHead: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
      cardTitle: { margin: 0, fontSize: 15, fontWeight: 600, color: tokens.text },
      headNote: { fontSize: 12, color: tokens.muted },
      // ---- buttons ----
      button: {
        border: `1px solid ${tokens.border}`, background: tokens.white, color: tokens.regular,
        borderRadius: tokens.radius, padding: '6px 14px', fontSize: 12, cursor: 'pointer',
        minHeight: 30, boxSizing: 'border-box', lineHeight: '18px',
      },
      buttonPrimary: {
        border: `1px solid ${tokens.primary}`, background: tokens.primary, color: tokens.white,
        borderRadius: tokens.radius, padding: '6px 14px', fontSize: 12, cursor: 'pointer',
        minHeight: 30, boxSizing: 'border-box', lineHeight: '18px', fontWeight: 500,
      },
      buttonDisabled: { opacity: 0.55, cursor: 'not-allowed' },
      // ---- filter rows ----
      filterRow: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0 },
      filterLabel: { fontSize: 12, color: tokens.muted, width: 34, flex: 'none' },
      filterDate: {
        border: `1px solid ${tokens.border}`, background: tokens.white, color: tokens.text,
        borderRadius: tokens.radius, padding: '5px 10px', fontSize: 12, minHeight: 30, boxSizing: 'border-box',
      },
      // Element's radio-button group: joined segments, the active one filled
      // with the primary colour.
      chipsBar: { display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', minWidth: 0 },
      chip(active, index, count) {
        return {
          border: `1px solid ${active ? tokens.primary : tokens.border}`,
          background: active ? tokens.primary : tokens.white,
          color: active ? tokens.white : tokens.regular,
          borderRadius: count === 1 ? tokens.radius : index === 0 ? `${tokens.radius} 0 0 ${tokens.radius}` : index === count - 1 ? `0 ${tokens.radius} ${tokens.radius} 0` : 0,
          fontSize: 12, padding: '6px 13px', cursor: 'pointer', minHeight: 30, boxSizing: 'border-box',
          marginLeft: index === 0 ? 0 : -1,
        }
      },
      // ---- el-tag style pills for the picked sessions ----
      tagList: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: 0 },
      tag: {
        display: 'inline-flex', alignItems: 'center', gap: 5, padding: '0 8px', height: 24,
        background: tokens.primaryExtraLight, border: '1px solid #d9ecff', color: tokens.primary,
        borderRadius: tokens.radius, fontSize: 12, maxWidth: 240, boxSizing: 'border-box',
      },
      tagText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      tagX: {
        border: 0, background: 'transparent', color: tokens.primary, cursor: 'pointer',
        padding: '0 0 0 2px', borderRadius: 3, fontSize: 13, lineHeight: 1,
      },
      checkLabel: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: tokens.regular, cursor: 'pointer', marginLeft: 4 },
      // Element's text button: no border, primary ink.
      linkish: { border: 0, background: 'transparent', color: tokens.primary, fontSize: 12, cursor: 'pointer', padding: '2px 6px', borderRadius: 3 },
      // ---- alerts ----
      alertError: { padding: '8px 14px', borderRadius: tokens.radius, fontSize: 12, color: tokens.danger, background: '#fef0f0' },
      alertWarn: { padding: '8px 14px', borderRadius: tokens.radius, fontSize: 12, color: tokens.warning, background: '#fdf6ec' },
      // ---- statistics ----
      statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '18px 24px' },
      stat: { minWidth: 0 },
      statLabel: { fontSize: 12, color: tokens.muted, marginBottom: 4 },
      statValue: { fontSize: 22, fontWeight: 600, color: tokens.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1.25 },
      statHint: { fontSize: 11, color: tokens.placeholder, fontVariantNumeric: 'tabular-nums', marginTop: 2 },
      // ---- model table ----
      tableWrap: { overflowX: 'auto', border: `1px solid ${tokens.borderLighter}`, borderRadius: tokens.radius },
      table: { width: '100%', minWidth: 960, borderCollapse: 'collapse', fontSize: 12, boxSizing: 'border-box' },
      th: {
        textAlign: 'right', padding: '9px 12px', background: tokens.fill, color: tokens.muted,
        fontWeight: 600, whiteSpace: 'nowrap', borderBottom: `1px solid ${tokens.borderLighter}`,
      },
      thLeft: { textAlign: 'left', padding: '9px 12px', background: tokens.fill, color: tokens.muted, fontWeight: 600, whiteSpace: 'nowrap', borderBottom: `1px solid ${tokens.borderLighter}` },
      td: {
        textAlign: 'right', padding: '9px 12px', color: tokens.regular,
        borderBottom: `1px solid ${tokens.borderLighter}`, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
      },
      tdLeft: { padding: '9px 12px', borderBottom: `1px solid ${tokens.borderLighter}`, whiteSpace: 'nowrap' },
      tdName: {
        color: tokens.text, maxWidth: 260, display: 'inline-block', verticalAlign: 'middle',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      },
      tdMuted: { color: tokens.muted },
      tdStack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 },
      tdSub: { fontSize: 10, color: tokens.muted, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
      modelDot(color) { return { display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: color, marginRight: 8, verticalAlign: 'middle' } },
      rowActive: { background: tokens.primaryExtraLight },
      shareCell: { display: 'inline-flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' },
      shareTrack: { width: 72, height: 6, borderRadius: 3, background: tokens.borderLighter, overflow: 'hidden' },
      shareFill(color, pct) {
        return { height: '100%', width: `${pct}%`, background: color, minWidth: pct > 0 ? 3 : 0 }
      },
      // ---- chart ----
      chartBody: { display: 'flex', flexDirection: 'column', gap: 10 },
      legend: { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', fontSize: 12, color: tokens.muted },
      legendItem: { display: 'inline-flex', alignItems: 'center', gap: 5 },
      legendText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 },
      swatch: { width: 10, height: 10, borderRadius: 2, display: 'inline-block', flex: 'none' },
      tip: {
        border: `1px solid ${tokens.borderLighter}`, background: tokens.white, borderRadius: tokens.radius,
        padding: '8px 12px', fontSize: 12, color: tokens.text, boxShadow: tokens.shadow,
      },
      tipHead: { color: tokens.muted, marginBottom: 3 },
      tipRow: { display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' },
      tipLabel: { display: 'inline-flex', alignItems: 'center', gap: 5, color: tokens.muted, minWidth: 0 },
      tipText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 110 },
      tipValue: { fontVariantNumeric: 'tabular-nums' },
      tipTotal: { fontVariantNumeric: 'tabular-nums', fontWeight: 600 },
      empty: { padding: '40px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 },
      emptyTitle: { fontSize: 13, color: tokens.text },
      emptyHint: { fontSize: 12, color: tokens.muted },
      // ---- dialogs ----
      overlay: {
        position: 'fixed', inset: 0, background: tokens.overlay,
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40, padding: 16,
      },
      dialog: {
        width: 'min(640px, 100%)', maxHeight: 'min(72vh, 640px)', display: 'flex', flexDirection: 'column',
        background: tokens.white, border: `1px solid ${tokens.borderLighter}`, borderRadius: tokens.radius,
        overflow: 'hidden', boxShadow: '0 12px 32px rgba(0, 0, 0, 0.18)',
      },
      dialogHead: { padding: '16px 20px 12px', borderBottom: `1px solid ${tokens.borderLighter}`, display: 'flex', flexDirection: 'column', gap: 10 },
      dialogTitle: { margin: 0, fontSize: 16, fontWeight: 600, color: tokens.text },
      input: {
        width: '100%', boxSizing: 'border-box', border: `1px solid ${tokens.border}`,
        background: tokens.white, color: tokens.text, borderRadius: tokens.radius,
        padding: '6px 10px', fontSize: 12,
      },
      list: { overflow: 'auto', flex: 1, padding: '4px 0' },
      groupHead: {
        display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', fontSize: 12,
        color: tokens.muted, background: tokens.fill,
      },
      groupName: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 },
      pickRow: { display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', fontSize: 12, color: tokens.regular, cursor: 'pointer' },
      rowTitle: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      rowMeta: { fontSize: 10, color: tokens.muted, fontVariantNumeric: 'tabular-nums' },
      dialogFoot: { display: 'flex', gap: 10, alignItems: 'center', padding: '12px 20px 16px', borderTop: `1px solid ${tokens.borderLighter}` },
      // ---- pricing editor ----
      pricingDialog: {
        width: 'min(780px, 100%)', maxHeight: 'min(78vh, 700px)', display: 'flex', flexDirection: 'column',
        background: tokens.white, border: `1px solid ${tokens.borderLighter}`, borderRadius: tokens.radius,
        overflow: 'hidden', boxShadow: '0 12px 32px rgba(0, 0, 0, 0.18)',
      },
      pricingHead: {
        display: 'grid', gridTemplateColumns: 'minmax(150px, 1.6fr) repeat(5, minmax(72px, 1fr)) 28px',
        gap: 8, padding: '8px 16px', fontSize: 11, color: tokens.muted, fontWeight: 600,
        background: tokens.fill, position: 'sticky', top: 0, zIndex: 1,
      },
      pricingRow: {
        display: 'grid', gridTemplateColumns: 'minmax(150px, 1.6fr) repeat(5, minmax(72px, 1fr)) 28px',
        gap: 8, padding: '0 16px 8px', alignItems: 'center',
      },
      pricingName: {
        width: '100%', boxSizing: 'border-box', border: `1px solid ${tokens.border}`,
        background: tokens.white, color: tokens.text, borderRadius: tokens.radius,
        padding: '6px 10px', fontSize: 12, fontWeight: 600,
      },
      pricingCell: {
        width: '100%', boxSizing: 'border-box', border: `1px solid ${tokens.border}`,
        background: tokens.white, color: tokens.text, borderRadius: tokens.radius,
        padding: '6px 8px', fontSize: 11, fontVariantNumeric: 'tabular-nums',
      },
      pricingUnpriced: { display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 16px', borderTop: `1px solid ${tokens.borderLighter}` },
      pricingError: { fontSize: 12, color: tokens.danger },
      footer: { fontSize: 12, color: tokens.muted },
    }

    let pageStylesInjected = false

    /**
     * Inject once: the white stage, the tooltip keyframes, and the hover /
     * focus states inline styles cannot express. The plugin paints its own
     * light surface, so the page keeps the Element look in every host theme.
     */
    function ensurePageStyles() {
      if (pageStylesInjected || typeof document === 'undefined') return
      pageStylesInjected = true
      const tag = document.createElement('style')
      tag.dataset.tokenUsage = 'page'
      tag.textContent = [
        '.tu-stage{position:relative;isolation:isolate;background:#fff}',
        '@keyframes tu-tip-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
        '.tu-tip{animation:tu-tip-in 140ms ease-out both}',
        '.tu-input:focus{border-color:#409eff!important;outline:0}',
        '.tu-btn:disabled{cursor:not-allowed}',
        '.tu-btn:not(:disabled):hover{color:#409eff!important;border-color:#c6e2ff!important;background-color:#ecf5ff!important}',
        '.tu-btn-primary:not(:disabled):hover{background:#79bbff!important;border-color:#79bbff!important;color:#fff!important}',
        '.tu-chip:not(.tu-chip-on):not(:disabled):hover{color:#409eff!important}',
        '.tu-row{cursor:pointer}',
        '.tu-row:not(.tu-row-on):hover td{background:#f5f7fa}',
        '.tu-pick:hover{background:#f5f7fa!important}',
      ].join('')
      document.head.appendChild(tag)
    }

    function Picker({ sessions, selected, loading, error, onCancel, onApply, t }) {
      const [draft, setDraft] = useState(selected)
      const [search, setSearch] = useState('')
      const titleId = 'token-usage-picker-title'

      useEffect(() => {
        const onKey = event => { if (event.key === 'Escape') onCancel() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onCancel])

      const groups = useMemo(() => {
        const query = search.trim().toLowerCase()
        const byWorkspace = new Map()
        for (const session of sessions) {
          const title = session.title || session.id
          if (query && !`${title} ${session.cwd ?? ''} ${session.id}`.toLowerCase().includes(query)) continue
          const key = session.cwd || ''
          const list = byWorkspace.get(key) ?? []
          list.push(session)
          byWorkspace.set(key, list)
        }
        return [...byWorkspace.entries()].sort((left, right) => left[0].localeCompare(right[0]))
      }, [sessions, search])

      const shown = useMemo(() => {
        let remaining = PICKER_ROW_LIMIT
        return groups.map(([cwd, list]) => {
          const slice = list.slice(0, Math.max(0, remaining))
          remaining -= slice.length
          return [cwd, slice, list.length]
        })
      }, [groups])
      const shownCount = shown.reduce((sum, entry) => sum + entry[1].length, 0)
      const matchedCount = groups.reduce((sum, entry) => sum + entry[1].length, 0)
      const truncated = matchedCount > shownCount

      const toggle = id => setDraft(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
      const toggleGroup = (list, on) => setDraft(current => {
        const ids = new Set(list.map(session => session.id))
        return on ? [...new Set([...current, ...ids])] : current.filter(id => !ids.has(id))
      })

      const renderGroup = ([cwd, list, total]) => {
        const allSelected = list.every(session => draft.includes(session.id)) && list.length === total
        return h('div', { key: cwd || 'none' },
          h('div', { style: styles.groupHead },
            h('span', { style: styles.groupName, title: cwd }, cwd || t('workspaceUnknown')),
            h('button', {
              type: 'button', style: styles.linkish, 'aria-pressed': allSelected ? true : undefined,
              onClick: () => toggleGroup(list, !allSelected),
            }, allSelected ? t('deselectAll') : t('selectAll'))),
          list.map(session => h('label', { key: session.id, className: 'tu-pick', style: styles.pickRow },
            h('input', {
              type: 'checkbox', checked: draft.includes(session.id), onChange: () => toggle(session.id),
              style: { accentColor: tokens.primary },
            }),
            h('span', { style: styles.rowTitle, title: session.title || session.id }, session.title || session.id),
            session.origin === 'subagent' ? h('span', { style: styles.rowMeta }, 'subagent') : null,
            h('span', { style: styles.rowMeta }, formatNumber(session.total)))))
      }

      const body = () => {
        if (loading) return h('div', { style: styles.empty, role: 'status' }, h('div', { style: styles.emptyHint }, t('pickerLoading')))
        if (error !== null) return h('div', { style: styles.empty, role: 'alert' }, h('div', { style: styles.emptyHint }, `${t('pickerFailed')}: ${error}`))
        if (sessions.length === 0) return h('div', { style: styles.empty }, h('div', { style: styles.emptyHint }, t('noSessions')))
        if (groups.length === 0) return h('div', { style: styles.empty }, h('div', { style: styles.emptyHint }, t('noMatch')))
        return shown.map(renderGroup)
      }

      return h('div', { style: styles.overlay, onMouseDown: event => { if (event.target === event.currentTarget) onCancel() } },
        h('div', { style: styles.dialog, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
          h('div', { style: styles.dialogHead },
            h('h3', { id: titleId, style: styles.dialogTitle }, t('scopePick')),
            h('input', {
              className: 'tu-input', style: styles.input, value: search, autoFocus: true, placeholder: t('search'), 'aria-label': t('search'),
              onChange: event => setSearch(event.target.value),
            }),
            h('div', { style: { display: 'flex', gap: 8, alignItems: 'center' } },
              h('span', { style: styles.rowMeta }, fmt(t('sessionsCount'), { shown: shownCount, total: sessions.length })),
              h('span', { style: styles.rowMeta }, t('pickerRange')),
              h('span', { style: styles.grow }),
              h('button', { type: 'button', className: 'tu-btn', style: styles.button, onClick: () => setDraft([]) }, t('clear')))),
          h('div', { style: styles.list }, body()),
          truncated ? h('div', { style: { ...styles.groupHead, justifyContent: 'center' } }, fmt(t('pickerMore'), { n: PICKER_ROW_LIMIT })) : null,
          h('div', { style: styles.dialogFoot },
            h('span', { style: styles.rowMeta }, `${t('selected')}: ${draft.length} · ${t('pickerHint')}`),
            h('span', { style: styles.grow }),
            h('button', { type: 'button', className: 'tu-btn', style: styles.button, onClick: onCancel }, t('cancel')),
            h('button', { type: 'button', className: 'tu-btn tu-btn-primary', style: styles.buttonPrimary, onClick: () => onApply(draft) }, t('apply')))))
    }

    /** Editor columns: the field on each entry, then its dictionary label. */
    const PRICE_FIELDS = [
      ['in', 'priceIn'],
      ['out', 'priceOut'],
      ['cacheRead', 'priceCacheRead'],
      ['cacheWrite', 'priceCacheWrite'],
      ['multiplier', 'priceMultiplier'],
    ]

    /**
     * The pricing editor: one row per model with its unit prices and the
     * multiplier; models with usage but no price are one click away. The Host
     * validates on save, so a rejected table never reaches pricing.json.
     */
    function PricingEditor({ pricing, onSave, onClose, t }) {
      const [rows, setRows] = useState(() => Object.entries(pricing?.models ?? {}).map(([model, entry]) => ({
        model,
        in: String(entry.in),
        out: String(entry.out),
        cacheRead: String(entry.cacheRead),
        cacheWrite: String(entry.cacheWrite),
        multiplier: String(entry.multiplier),
      })))
      const [nextName, setNextName] = useState('')
      const [error, setError] = useState(null)
      const [saving, setSaving] = useState(false)
      const titleId = 'token-usage-pricing-title'

      useEffect(() => {
        const onKey = event => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])

      const addRow = model => setRows(current => [...current, { model, in: '0', out: '0', cacheRead: '0', cacheWrite: '0', multiplier: '1' }])
      const update = (index, field, value) => setRows(current => current.map((row, at) => at === index ? { ...row, [field]: value } : row))
      const remove = index => setRows(current => current.filter((_, at) => at !== index))

      const save = () => {
        const models = {}
        for (const row of rows) {
          const name = row.model.trim()
          if (name.length === 0 || models[name] !== undefined) { setError(t('pricingInvalidName')); return }
          const entry = {}
          for (const [field, labelKey] of PRICE_FIELDS) {
            const value = Number(row[field])
            if (!Number.isFinite(value) || value < 0) { setError(fmt(t('pricingBadNumber'), { field: t(labelKey) })); return }
            entry[field] = value
          }
          models[name] = entry
        }
        setError(null)
        setSaving(true)
        onSave({ currency: pricing?.currency ?? 'USD', models })
          .then(() => onClose())
          .catch(failure => { setSaving(false); setError(String(failure.message ?? failure)) })
      }

      const remaining = (pricing?.unpriced ?? []).filter(model => !rows.some(row => row.model === model))

      return h('div', { style: styles.overlay, onMouseDown: event => { if (event.target === event.currentTarget) onClose() } },
        h('div', { style: styles.pricingDialog, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
          h('div', { style: styles.dialogHead },
            h('h3', { id: titleId, style: styles.dialogTitle }, t('pricingTitle')),
            h('div', { style: styles.headNote }, t('pricingSub'))),
          pricing?.error ? h('div', { style: { ...styles.alertError, margin: '12px 16px 0' }, role: 'alert' }, pricing.error) : null,
          h('div', { style: styles.list },
            h('div', { style: styles.pricingHead },
              h('span', null, t('priceModel')),
              PRICE_FIELDS.map(([, labelKey]) => h('span', { key: labelKey }, t(labelKey))),
              h('span', null)),
            rows.length === 0 ? h('div', { style: styles.empty }, h('div', { style: styles.emptyHint }, t('pricingEmpty'))) : null,
            rows.map((row, index) => h('div', { key: index, style: styles.pricingRow },
              h('input', {
                className: 'tu-input', style: styles.pricingName, value: row.model, placeholder: t('priceModel'),
                'aria-label': t('priceModel'), onChange: event => update(index, 'model', event.target.value),
              }),
              PRICE_FIELDS.map(([field, labelKey]) => h('input', {
                key: field, className: 'tu-input', style: styles.pricingCell, type: 'number', min: 0, step: 'any',
                value: row[field], 'aria-label': t(labelKey), title: t(labelKey),
                onChange: event => update(index, field, event.target.value),
              })),
              h('button', {
                type: 'button', style: styles.tagX, 'aria-label': fmt(t('removeModel'), { name: row.model }),
                onClick: () => remove(index),
              }, '×'))),
            remaining.length > 0
              ? h('div', { style: styles.pricingUnpriced },
                h('span', { style: styles.headNote }, t('pricingUnpricedHint')),
                h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                  remaining.map(model => h('button', {
                    key: model, type: 'button', className: 'tu-btn', onClick: () => addRow(model),
                    style: { ...styles.button, minHeight: 26, padding: '3px 10px', fontSize: 11 },
                  }, `+ ${model}`))))
              : null),
          h('div', { style: styles.dialogFoot },
            h('input', {
              className: 'tu-input', style: { ...styles.input, width: 200 }, value: nextName, placeholder: t('priceModel'),
              onChange: event => setNextName(event.target.value),
              onKeyDown: event => { if (event.key === 'Enter' && nextName.trim() !== '') { addRow(nextName.trim()); setNextName('') } },
            }),
            h('button', { type: 'button', className: 'tu-btn', style: styles.button, onClick: () => { if (nextName.trim() !== '') { addRow(nextName.trim()); setNextName('') } } }, t('addModel')),
            error !== null ? h('span', { style: styles.pricingError, role: 'alert' }, error) : null,
            h('span', { style: styles.grow }),
            h('button', { type: 'button', className: 'tu-btn', style: styles.button, onClick: onClose }, t('cancel')),
            h('button', {
              type: 'button', className: 'tu-btn tu-btn-primary',
              style: saving ? { ...styles.buttonPrimary, ...styles.buttonDisabled } : styles.buttonPrimary,
              onClick: () => { if (!saving) save() },
            }, saving ? t('pricingSaving') : t('save')))))
    }

    /** Pill group in Element's radio-button shape: joined, the active filled. */
    function Chips({ items, value, onChange }) {
      return h('div', { style: styles.chipsBar, role: 'group' },
        items.map(([key, label], index) => h('button', {
          key, type: 'button',
          className: value === key ? 'tu-chip tu-chip-on' : 'tu-chip',
          style: styles.chip(value === key, index, items.length),
          'aria-pressed': value === key ? true : undefined,
          onClick: () => onChange(key),
        }, label)))
    }

    /**
     * The scope line of the filter card. A conversation view passes its own
     * session id and gets a "this session" shortcut; the settings view gets
     * a "recent session" one instead. Everything else is shared.
     */
    function ScopeBar({ data, t, sessionId }) {
      const { selected, setSelected, sessions, setPickerOpen } = data
      const rows = data.selectedRows
      const items = sessionId === undefined
        ? [['recent', t('scopeRecent')], ['all', t('scopeAll')], ['pick', t('scopePick')]]
        : [['current', t('peerLabel')], ['all', t('scopeAll')], ['pick', t('scopePick')]]
      const active = selected.length === 0 ? 'all'
        : sessionId !== undefined && selected.length === 1 && selected[0] === sessionId ? 'current' : 'pick'
      return h('div', { style: styles.filterRow },
        h('span', { style: styles.filterLabel }, t('scopeLabel')),
        h(Chips, {
          items, value: active,
          onChange: key => {
            if (key === 'all') setSelected([])
            else if (key === 'pick') setPickerOpen(true)
            else if (key === 'current') setSelected([sessionId])
            else {
              const latest = sessions.find(session => session.origin !== 'subagent')
              if (latest !== undefined) setSelected([latest.id])
            }
          },
        }),
        selected.length === 0
          ? h('span', { style: styles.headNote }, t('emptyScope'))
          : h('div', { style: styles.tagList },
            rows.slice(0, 8).map(session => h('span', { key: session.id, style: styles.tag },
              h('span', { style: styles.tagText, title: session.title || session.id }, session.title || session.id),
              h('button', {
                type: 'button', style: styles.tagX, 'aria-label': fmt(t('removeSession'), { name: session.title || session.id }),
                onClick: () => setSelected(current => current.filter(id => id !== session.id)),
              }, '×'))),
            rows.length > 8 ? h('span', { style: styles.headNote }, `+${rows.length - 8}`) : null,
            h('label', { style: styles.checkLabel },
              h('input', {
                type: 'checkbox', checked: data.includeSubagents, onChange: event => data.setIncludeSubagents(event.target.checked),
                style: { accentColor: tokens.primary },
              }), t('includeSubagents'))))
    }

    /** The time line of the filter card. The grain lives in the trend card. */
    function RangeBar({ data, t }) {
      const presets = [
        ['today', t('rangeToday')], ['7d', t('range7')], ['30d', t('range30')],
        ['all', t('rangeAll')], ['custom', t('rangeCustom')],
      ]
      return h('div', { style: styles.filterRow },
        h('span', { style: styles.filterLabel }, t('rangeLabel')),
        h(Chips, {
          items: presets,
          value: data.preset,
          onChange: value => {
            data.setPreset(value)
            if (value === 'custom') {
              data.setCustomFrom(dateInputValue(data.view.start > 1 ? data.view.start : Date.now() - (DEFAULT_DAYS - 1) * DAY_MS))
              data.setCustomTo(dateInputValue(data.range.to))
            }
          },
        }),
        data.preset === 'custom'
          ? h('div', { style: styles.filterRow },
            h('input', {
              className: 'tu-input', style: { ...styles.filterDate, width: 140 }, type: 'date', value: data.customFrom, max: data.customTo,
              'aria-label': t('from'),
              onChange: event => { data.setCustomFrom(event.target.value); data.applyCustom(event.target.value, data.customTo) },
            }),
            h('span', { style: styles.headNote }, '→'),
            h('input', {
              className: 'tu-input', style: { ...styles.filterDate, width: 140 }, type: 'date', value: data.customTo, min: data.customFrom,
              'aria-label': t('to'),
              onChange: event => { data.setCustomTo(event.target.value); data.applyCustom(data.customFrom, event.target.value) },
            }))
          : null)
    }

    // One geometry for every trend chart of the plugin.
    const CHART = { height: 260, padLeft: 52, padRight: 14, padTop: 12, padBottom: 26, ticks: [0, 0.25, 0.5, 0.75, 1] }

    /** The four token buckets in stack order, ready for the chart. */
    function usageSeries(points, t) {
      return [
        { key: 'cacheRead', label: t('legendCache'), color: seriesColors.cacheRead, values: points.map(point => point.cacheRead) },
        { key: 'in', label: t('legendIn'), color: seriesColors.in, values: points.map(point => point.in) },
        { key: 'out', label: t('legendOut'), color: seriesColors.out, values: points.map(point => point.out) },
        { key: 'cacheWrite', label: t('legendCacheWrite'), color: seriesColors.cacheWrite, values: points.map(point => point.cacheWrite) },
      ]
    }

    /**
     * The single trend chart of the plugin. The token trend and the per-model
     * trend both render through it, so geometry, grid, axes, legend, draw-in
     * animation, hover column, and tooltip stay identical. `mode: 'stacked'`
     * draws one stacked column per bucket, so the four token kinds read as
     * one bar's segments; `mode: 'lines'` draws one stroke per series.
     */
    function TrendChart({ buckets, series, mode, granularity, t, title, emptyTitle, emptyHint }) {
      const host = useRef(null)
      const [width, setWidth] = useState(760)
      const [hover, setHover] = useState(null)
      const [progress, setProgress] = useState(0)
      const stacked = mode === 'stacked'

      useEffect(() => { ensurePageStyles() }, [])

      // A text signature of the data keeps the draw-in animation from
      // restarting on every render while still reacting to real changes.
      const signature = useMemo(
        () => JSON.stringify([buckets, series.map(item => [item.key, item.values])]),
        [buckets, series],
      )

      const shape = useMemo(() => {
        const count = buckets.length
        const tops = []
        const bases = []
        let running = new Array(count).fill(0)
        for (const item of series) {
          const base = stacked ? running.slice() : new Array(count).fill(0)
          const top = buckets.map((_, index) => base[index] + (item.values[index] ?? 0))
          bases.push(base)
          tops.push(top)
          if (stacked) running = top
        }
        const totals = buckets.map((_, index) => series.reduce((sum, item) => sum + (item.values[index] ?? 0), 0))
        const maxValue = Math.max(1, ...(stacked ? totals : tops.flat()))
        return { tops, bases, totals, maxValue }
      }, [signature, stacked])

      useEffect(() => {
        if (buckets.length === 0) { setProgress(1); return }
        setProgress(0)
        let frame = 0
        const start = performance.now()
        const step = now => {
          const ratio = Math.min(1, (now - start) / 620)
          setProgress(1 - Math.pow(1 - ratio, 3))
          if (ratio < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
      }, [signature])

      useEffect(() => {
        const element = host.current
        if (element === null || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(entries => {
          const next = entries[0]?.contentRect?.width
          if (Number.isFinite(next) && next > 0) setWidth(Math.max(320, Math.round(next)))
        })
        observer.observe(element)
        return () => observer.disconnect()
      }, [])

      if (buckets.length === 0 || series.length === 0) {
        return h('div', { style: styles.empty },
          h('div', { style: styles.emptyTitle }, emptyTitle),
          h('div', { style: styles.emptyHint }, emptyHint))
      }

      const { tops, bases, totals, maxValue } = shape
      const innerW = width - CHART.padLeft - CHART.padRight
      const innerH = CHART.height - CHART.padTop - CHART.padBottom
      const x = index => CHART.padLeft + (buckets.length === 1 ? innerW / 2 : (index / (buckets.length - 1)) * innerW)
      const y = value => CHART.padTop + innerH - (value / maxValue) * innerH
      const scaled = value => y(value * progress)
      const labelEvery = Math.max(1, Math.ceil(buckets.length / 7))
      const step = buckets.length > 1 ? x(1) - x(0) : innerW
      // One column per bucket with a little air between columns; a dense
      // history narrows them down to slivers instead of overlapping.
      const barWidth = Math.max(1, Math.min(step * 0.62, 26))

      const onMove = event => {
        const svg = event.currentTarget
        const matrix = svg.getScreenCTM?.()
        if (matrix === null || matrix === undefined) return
        const screen = svg.createSVGPoint()
        screen.x = event.clientX
        screen.y = event.clientY
        const local = screen.matrixTransform(matrix.inverse())
        const ratio = (local.x - CHART.padLeft) / innerW
        if (!Number.isFinite(ratio)) return
        const index = Math.round(ratio * (buckets.length - 1))
        setHover(Math.max(0, Math.min(buckets.length - 1, index)))
      }

      const marks = series.map((item, index) => ({
        key: item.key,
        item,
        line: tops[index].map((value, at) => `${at === 0 ? 'M' : 'L'}${x(at).toFixed(1)},${scaled(value).toFixed(1)}`).join(' '),
      }))

      const hoverColumn = hover === null ? null : h('rect', {
        x: Math.max(CHART.padLeft, x(hover) - step / 2), y: CHART.padTop,
        width: Math.max(0, Math.min(step, width - CHART.padRight - Math.max(CHART.padLeft, x(hover) - step / 2))),
        height: innerH, fill: tokens.hoverBand,
      })

      const hoverDots = hover === null ? []
        : stacked
          ? [h('circle', {
            key: 'dot-total', cx: x(hover), cy: scaled(totals[hover]), r: 3.6,
            fill: tokens.white, stroke: series[series.length - 1].color, strokeWidth: 2,
          })]
          : marks.map(mark => {
            const value = mark.item.values[hover] ?? 0
            if (value <= 0) return null
            return h('circle', {
              key: `dot-${mark.key}`, cx: x(hover), cy: scaled(value), r: 3.6,
              fill: tokens.white, stroke: mark.item.color, strokeWidth: 2,
            })
          }).filter(Boolean)

      let tooltip = null
      if (hover !== null) {
        const left = Math.min(Math.max(x(hover), 104), width - 104)
        const rows = series.map(item => ({ key: item.key, label: item.label, color: item.color, value: item.values[hover] ?? 0 }))
        const body = stacked ? rows : rows.filter(row => row.value > 0)
        // The total rides along in every mode, so a day without usage still
        // reads as a number instead of an empty box.
        const head = [{ key: 'total', label: t('cardTotal'), value: totals[hover] }]
        const list = [...head, ...body]
        tooltip = h('foreignObject', { x: left - 100, y: 4, width: 200, height: 34 + list.length * 16, style: { pointerEvents: 'none' } },
          h('div', { className: 'tu-tip', xmlns: 'http://www.w3.org/1999/xhtml', style: styles.tip },
            h('div', { style: styles.tipHead }, formatBucket(buckets[hover], granularity)),
            list.map(row => h('div', { key: row.key, style: styles.tipRow },
              h('span', { style: styles.tipLabel },
                row.color === undefined ? null : h('span', { style: { ...styles.swatch, background: row.color, flex: 'none' } }),
                h('span', { style: styles.tipText, title: row.label }, row.label)),
              h('span', { style: row.key === 'total' ? styles.tipTotal : styles.tipValue }, formatExact(row.value))))))
      }

      return h('div', { style: styles.chartBody },
        h('div', { style: styles.legend },
          series.map(item => h('span', { key: item.key, style: styles.legendItem },
            h('span', { style: { ...styles.swatch, background: item.color } }),
            h('span', { style: styles.legendText, title: item.label }, item.label)))),
        h('div', { ref: host, style: { position: 'relative', width: '100%' } },
          h('svg', {
            viewBox: `0 0 ${width} ${CHART.height}`, width: '100%', height: CHART.height, role: 'img',
            'aria-label': title, style: { display: 'block', overflow: 'visible' },
            onMouseMove: onMove,
            onMouseLeave: () => setHover(null),
          },
          CHART.ticks.map(tick => h('line', {
            key: `grid-${tick}`, x1: CHART.padLeft, x2: width - CHART.padRight,
            y1: CHART.padTop + innerH - tick * innerH, y2: CHART.padTop + innerH - tick * innerH,
            stroke: tokens.grid, strokeWidth: 1,
          })),
          CHART.ticks.map(tick => h('text', {
            key: `y-${tick}`, x: CHART.padLeft - 8, y: CHART.padTop + innerH - tick * innerH + 4,
            textAnchor: 'end', fontSize: 10, fill: tokens.muted,
          }, formatNumber(maxValue * tick))),
          hoverColumn,
          stacked
            ? series.flatMap((item, s) => buckets.map((_, index) => h('rect', {
              // Both edges ride the same progress map, so the whole column
              // grows out of the axis as one piece during the draw-in.
              key: `${item.key}-${index}`,
              x: x(index) - barWidth / 2,
              y: scaled(tops[s][index]),
              width: barWidth,
              height: Math.max(0, scaled(bases[s][index]) - scaled(tops[s][index])),
              fill: item.color,
            })))
            : marks.map(mark => h('path', {
              key: `line-${mark.key}`, d: mark.line, fill: 'none', stroke: mark.item.color,
              strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round',
            })),
          buckets.map((bucket, index) => (index % labelEvery === 0 || index === buckets.length - 1)
            ? h('text', {
              key: `x-${bucket}`, x: x(index), y: CHART.height - 8, textAnchor: 'middle', fontSize: 10, fill: tokens.muted,
            }, formatBucket(bucket, granularity))
            : null),
          hoverDots,
          tooltip)))
    }

    /** Stable colour per model, assigned by rank in the current window. */
    function colorMap(models) {
      const map = new Map()
      models.forEach((model, index) => map.set(model.model, modelPalette[index % modelPalette.length]))
      return map
    }

    /**
     * One Element-style table row per model, carrying exactly the numbers the
     * statistics show. A row selects the model whose trend the last card
     * draws; the selection reads as Element's highlight-current-row tint.
     */
    function ModelTable({ models, colors, selected, onSelect, t }) {
      if (models.length === 0) return h('div', { style: styles.empty }, h('div', { style: styles.emptyHint }, t('modelEmpty')))
      const total = models.reduce((sum, model) => sum + model.total, 0)
      const columns = [t('colUsage'), t('colCost'), t('colIn'), t('colOut'), t('colCacheRead'), t('colCacheWrite'), t('colCalls'), t('colShare')]
      return h('div', { style: styles.tableWrap },
        h('table', { style: styles.table },
          h('thead', null, h('tr', null,
            h('th', { style: styles.thLeft }, t('colModel')),
            columns.map(label => h('th', { key: label, style: styles.th }, label)))),
          h('tbody', null, models.map(model => {
            const active = model.model === selected
            const color = colors.get(model.model)
            const share = total === 0 ? 0 : model.total / total
            const cost = model.cost === undefined ? null : model.cost
            const costOriginal = model.costOriginal === undefined ? null : model.costOriginal
            return h('tr', {
              key: model.model,
              className: active ? 'tu-row tu-row-on' : 'tu-row',
              tabIndex: 0,
              style: active ? styles.rowActive : undefined,
              'aria-selected': active ? true : undefined,
              onClick: () => onSelect(model.model),
              onKeyDown: event => { if (event.key === 'Enter') onSelect(model.model) },
            },
              h('td', { style: styles.tdLeft },
                h('span', { style: styles.modelDot(color) }),
                h('span', { style: styles.tdName, title: modelLabel(model.model) }, modelLabel(model.model))),
              h('td', { style: styles.td, title: formatExact(model.total) }, formatNumber(model.total)),
              h('td', { style: styles.td },
                cost === null || !Number.isFinite(cost)
                  ? h('span', { style: styles.tdMuted }, t('costUnpriced'))
                  : h('div', { style: styles.tdStack },
                    h('span', { title: formatCost(cost) }, formatCost(cost)),
                    costOriginal !== null && Number.isFinite(costOriginal) && costOriginal !== cost
                      ? h('span', { style: styles.tdSub }, `${t('costOriginalCard')} ${formatCost(costOriginal)}`)
                      : null)),
              h('td', { style: styles.td, title: formatExact(model.in) }, formatNumber(model.in)),
              h('td', { style: styles.td, title: formatExact(model.out) }, formatNumber(model.out)),
              h('td', { style: styles.td, title: formatExact(model.cacheRead) }, formatNumber(model.cacheRead)),
              h('td', { style: styles.td, title: formatExact(model.cacheWrite) }, formatNumber(model.cacheWrite)),
              h('td', { style: styles.td, title: formatExact(model.calls) }, formatNumber(model.calls)),
              h('td', { style: styles.td },
                h('div', { style: styles.shareCell },
                  h('div', { style: styles.shareTrack }, h('div', { style: styles.shareFill(color, Math.round(share * 100)) })),
                  h('span', { style: styles.tdMuted }, formatPercent(share)))))
          }))))
    }

    /**
     * Measure one element's content width, so a section can pick its own
     * density from the room the host pane actually gives it.
     */
    function useElementWidth(initial) {
      const ref = useRef(null)
      const [width, setWidth] = useState(initial)
      useEffect(() => {
        const element = ref.current
        if (element === null || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(entries => {
          const next = entries[0]?.contentRect?.width
          if (Number.isFinite(next) && next > 0) setWidth(Math.round(next))
        })
        observer.observe(element)
        return () => observer.disconnect()
      }, [])
      return [ref, width]
    }

    /**
     * Three densities for the statistics grid. A wide conversation tab gets
     * the roomy look; the narrower Settings column steps down to tighter
     * gaps, smaller numbers, and narrower columns instead of sprawling.
     */
    function statLook(width) {
      if (width < 640) {
        return {
          grid: { gap: '8px 10px', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))' },
          value: { fontSize: 17 },
          hint: { fontSize: 10 },
        }
      }
      if (width < 980) {
        return {
          grid: { gap: '12px 16px', gridTemplateColumns: 'repeat(auto-fill, minmax(122px, 1fr))' },
          value: { fontSize: 20 },
        }
      }
      return { grid: { gap: '18px 24px' }, value: {}, hint: {} }
    }

    /** One statistic: a muted label, a big tabular value, and an exact hint. */
    function StatItem({ label, value, hint, valueStyle, hintStyle }) {
      return h('div', { style: styles.stat },
        h('div', { style: styles.statLabel }, label),
        h('div', { style: { ...styles.statValue, ...valueStyle } }, value),
        hint === undefined ? null : h('div', { style: { ...styles.statHint, ...hintStyle } }, hint))
    }

    /**
     * The one usage page, mounted by both surfaces: the Conversation "Usage"
     * tab (its own session preselected) and the Settings "Token usage"
     * section. Filters lead, then overall statistics and trend, then the same
     * two at model dimension: a selectable table and the selected model's
     * trend. The granularity switch lives with the trend, not the filters,
     * because only the charts read it.
     */
    function UsagePage({ t, sessionId }) {
      const data = useUsageData(t, sessionId, DEFAULT_PRESET)
      const [pricingOpen, setPricingOpen] = useState(false)
      const [pickedModel, setPickedModel] = useState(null)
      // The statistics densify when the host pane is narrow: the Settings
      // column is, the Conversation tab usually is not.
      const [statsHost, statsWidth] = useElementWidth(1052)
      const statsLook = useMemo(() => statLook(statsWidth), [statsWidth])
      useEffect(() => { ensurePageStyles() }, [])

      const totals = data.totals
      const models = data.modelView.models
      const modelColors = useMemo(() => colorMap(models), [models])
      // The table leads with the biggest model; it is the default selection,
      // and a selection the filters removed falls back to it.
      const currentModel = models.length === 0 ? null
        : pickedModel !== null && models.some(model => model.model === pickedModel) ? pickedModel
        : models[0].model

      const stats = [
        { key: 'total', label: t('cardTotal'), value: formatNumber(totals.total), hint: formatExact(totals.total) },
        { key: 'cost', label: t('costCard'), value: formatCost(totals.cost), hint: totals.cost === null ? t('costUnpriced') : t('costHint') },
        { key: 'costOriginal', label: t('costOriginalCard'), value: formatCost(totals.costOriginal), hint: totals.costOriginal === null ? t('costUnpriced') : t('costOriginalHint') },
        { key: 'in', label: t('cardIn'), value: formatNumber(totals.in), hint: formatExact(totals.in) },
        { key: 'out', label: t('cardOut'), value: formatNumber(totals.out), hint: formatExact(totals.out) },
        { key: 'cacheRead', label: t('cardCacheRead'), value: formatNumber(totals.cacheRead), hint: formatExact(totals.cacheRead) },
        { key: 'cacheWrite', label: t('cardCacheWrite'), value: formatNumber(totals.cacheWrite), hint: formatExact(totals.cacheWrite) },
        { key: 'calls', label: t('cardCalls'), value: formatNumber(totals.calls), hint: formatExact(totals.calls) },
        { key: 'hit', label: t('cardHit'), value: formatPercent(totals.cacheHitRate) },
      ]

      const usageChart = useMemo(() => ({
        buckets: data.view.axis,
        series: usageSeries(data.view.series, t),
      }), [data.view.axis, data.view.series, t])

      const modelChart = useMemo(() => {
        if (currentModel === null) return { buckets: [], series: [] }
        // Both trend cards share one axis, so a stretch without usage reads as
        // zero in either of them.
        const buckets = data.view.axis
        const indexOf = new Map(buckets.map((bucket, index) => [bucket, index]))
        const values = new Array(buckets.length).fill(0)
        for (const point of data.modelView.series) {
          if (point.model !== currentModel) continue
          const index = indexOf.get(point.bucket)
          if (index !== undefined) values[index] += point.total
        }
        return {
          buckets,
          series: [{ key: currentModel, label: modelLabel(currentModel), color: modelColors.get(currentModel) ?? tokens.primary, values }],
        }
      }, [currentModel, data.modelView.series, data.view.axis, modelColors])

      const grainItems = [['auto', t('grainAuto')], ['hour', t('grainHour')], ['day', t('grainDay')]]

      return h('div', { className: 'tu-stage', style: styles.page },
        h('div', { style: styles.column },

        // Page head: what the page counts, plus the two data-level actions.
        h('div', { style: styles.pageHead },
          h('div', { style: styles.pageHeadText },
            h('h1', { style: styles.pageTitle }, t('title')),
            h('p', { style: styles.pageSub }, t('subtitle'))),
          h('span', { style: styles.grow }),
          h('button', {
            type: 'button', className: 'tu-btn',
            style: { ...styles.button, ...(data.loading ? styles.buttonDisabled : {}) }, disabled: data.loading,
            onClick: () => { if (!data.loading) data.refresh() },
          }, t('refresh')),
          h('button', {
            type: 'button', className: 'tu-btn',
            style: { ...styles.button, ...(data.rebuilding ? styles.buttonDisabled : {}) }, disabled: data.rebuilding,
            onClick: () => { if (!data.rebuilding) data.rebuild() },
          }, data.rebuilding ? t('rebuilding') : t('rebuild'))),

        // 1. Filters: scope and range govern every card below.
        h('section', { style: styles.card },
          h('div', { style: styles.cardHead }, h('h2', { style: styles.cardTitle }, t('sectionFilter'))),
          h(ScopeBar, { data, t, sessionId }),
          h(RangeBar, { data, t }),
          data.customError !== null ? h('div', { style: styles.alertWarn, role: 'alert' }, data.customError) : null,
          data.error !== null ? h('div', { style: styles.alertError, role: 'alert' }, `${t('failed')}: ${data.error}`) : null),

        // 2. Statistics: usage and money first, the token composition folded
        // in as plain numbers, the secondary counts last.
        h('section', { style: { ...styles.card, opacity: data.loading ? 0.65 : 1 }, 'aria-busy': data.loading },
          h('div', { style: styles.cardHead }, h('h2', { style: styles.cardTitle }, t('sectionStats'))),
          h('div', { ref: statsHost, style: { ...styles.statGrid, ...statsLook.grid } },
            stats.map(stat => h(StatItem, {
              key: stat.key, label: stat.label, value: stat.value, hint: stat.hint,
              valueStyle: statsLook.value, hintStyle: statsLook.hint,
            })))),

        // 3. Trend: the granularity switch lives here, where it is read.
        h('section', { style: styles.card },
          h('div', { style: styles.cardHead },
            h('h2', { style: styles.cardTitle }, t('chartTitle')),
            h('span', { style: styles.grow }),
            h('span', { style: styles.headNote }, t('grainLabel')),
            h(Chips, { items: grainItems, value: data.grain, onChange: data.setGrain })),
          h(TrendChart, {
            buckets: usageChart.buckets, series: usageChart.series, mode: 'stacked',
            granularity: data.view.granularity, t, title: t('chartTitle'),
            emptyTitle: t('chartEmpty'), emptyHint: t('chartEmptyHint'),
          })),

        // 4. Model table: the same statistics, one row per model, and the row
        // picked here drives the model trend below.
        h('section', { style: styles.card },
          h('div', { style: styles.cardHead },
            h('h2', { style: styles.cardTitle }, t('sectionModels')),
            h('span', { style: styles.grow }),
            h('button', {
              type: 'button', className: 'tu-btn',
              style: { ...styles.button, ...(data.pricing === null ? styles.buttonDisabled : {}) },
              disabled: data.pricing === null,
              onClick: () => { if (data.pricing !== null) setPricingOpen(true) },
            }, t('editPricing'))),
          h(ModelTable, { models, colors: modelColors, selected: currentModel, onSelect: setPickedModel, t })),

        // 5. Model trend: the selected model's own curve on the shared axis.
        h('section', { style: styles.card },
          h('div', { style: styles.cardHead },
            h('h2', { style: styles.cardTitle }, t('sectionModelTrend')),
            h('span', { style: styles.grow }),
            currentModel === null ? null : h('span', { style: styles.tag },
              h('span', { style: { ...styles.swatch, background: modelColors.get(currentModel) } }),
              h('span', { style: styles.tagText, title: modelLabel(currentModel) }, modelLabel(currentModel)))),
          h(TrendChart, {
            buckets: modelChart.buckets, series: modelChart.series, mode: 'lines',
            granularity: data.view.granularity, t, title: t('sectionModelTrend'),
            emptyTitle: t('modelEmpty'), emptyHint: t('chartEmptyHint'),
          })),

        h('div', { style: styles.footer },
          data.updatedAt === null ? null : fmt(t('updatedAt'), { time: formatClock(data.updatedAt) }),
          data.data?.sync ? ` · ${fmt(t('syncInfo'), { files: data.data.sync.files, changed: data.data.sync.changed, ms: data.data.sync.ms })}` : null),

        data.pickerOpen
          ? h(Picker, {
            sessions: data.sessions, selected: data.selected, loading: data.sessionsLoading, error: data.sessionsError, t,
            onCancel: () => data.setPickerOpen(false),
            onApply: ids => { data.setSelected(ids); data.setPickerOpen(false) },
          })
          : null,
        pricingOpen
          ? h(PricingEditor, { pricing: data.pricing, onSave: data.savePricing, onClose: () => setPricingOpen(false), t })
          : null))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'token-usage: dictionaries')
        const t = ctx.locale.bind(NS)
        // Both surfaces mount the same page. The Conversation tab starts on
        // the session it belongs to; the Settings section starts on every
        // session, with a "recent session" shortcut instead.
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'token-usage',
          order: 40,
          label: () => t('nav'),
        }, () => h(UsagePage, { t })))
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'token-usage',
          order: 50,
          locale: NS,
          label: () => t('viewLabel'),
          inject: sessionId => ({ t, sessionId }),
        }, props => h(UsagePage, { t: props.t, sessionId: props.sessionId })))
      },
    }
  },
})
