<p align="center"><img src="icon.svg" width="96" alt="dsh-token-usage"></p>

<h1 align="center">dsh-token-usage</h1>

<p align="center"><a href="README.md">English</a> · <b>中文</b></p>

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

## 其他 dsh 插件

同一作者的其他 dsh 插件，安装方式都相同：

| 插件 | 作用 |
|---|---|
| [dsh-inline-html](https://github.com/greatColin/dsh-inline-html) | 把聊天里的 html 代码块直接渲染成可交互的沙箱页面。 |
| [dsh-prompt-manager](https://github.com/greatColin/dsh-prompt-manager) | 编辑真正会进入模型上下文的指令文件与技能。 |
| [dsh-quota-panel](https://github.com/greatColin/dsh-quota-panel) | 右下角浮窗，显示每个已保存密钥的套餐额度。 |
| [dsh-screenshot-tool](https://github.com/greatColin/dsh-screenshot-tool) | 区域截图，带标注、钉图、复制与插入草稿。 |
