# Browser Use

Browser Use 是面向 AI Agent 的隐身浏览器基础设施。在 Stealth Bench V2 上以 90.5% 通过机器人墙，在 7 个云端浏览器中排名第一。

开源的浏览器 Agent 部分：给它一个任务，模型就会在真实浏览器里用 Python 完成。一个持久 REPL、browser-harness 辅助函数和原始 Chrome DevTools Protocol (CDP)，运行在 Pydantic AI 上。可连接任意 LLM，在本地、自托管环境或 Browser Use Cloud 中运行，MIT 许可。

```
  ● 任务："预约最早的驾照考试"
  │
  ● 模型写入一个 cell          new_tab(url); bu.click(41); js(...)
  │
  ● REPL 在 Chrome (CDP) 上运行 → 结果返回模型
  │
  ✓ finish(result)
```

**模型、REPL 和 CDP。这就是整个 Agent。**

---

## 目录

- [三种使用方式](#三种使用方式)
- [快速开始](#快速开始)
- [浏览器模式](#浏览器模式)
- [模型与定价](#模型与定价)
- [Agent 能力](#agent-能力)
- [CLI 与 MCP](#cli-与-mcp)
- [配置参考](#配置参考)
- [从 0.x 迁移](#从-0x-迁移)
- [常见问题](#常见问题)
- [相关仓库](#相关仓库)
- [引用](#引用)

---

## 三种使用方式

| 方式 | 适用场景 |
| --- | --- |
| 完全托管的 Cloud | 通过 API 发送任务，由 Browser Use 运行 Agent、浏览器和基础设施。 |
| CLI | 让现有 Agent（Claude Code、Codex、Hermes、OpenClaw、Pi、Cursor 等）获得浏览器访问能力，可交互使用或放进脚本。 |
| Python 库 | 在你自己的应用中运行开源 Agent，支持自定义工具、结构化输出和自选模型。 |

CLI 和 Python 库都可以连接本地或云端浏览器。云端浏览器托管浏览器；完全托管的 API 还会运行 Agent。

---

## 快速开始

### Path 1：完全托管的 Cloud

使用托管 Agent、隐身浏览器，以及用于配置文件、录制和数据策略的基础设施来扩展浏览器自动化。

1. 打开 [Cloud Agent 快速开始](https://docs.browser-use.com/cloud/agent/quickstart)
2. 创建 API 密钥
3. 通过 API 提交任务并获取结果

新注册的 Google、GitHub 或 Microsoft 用户可获得 **$1 云端额度**。

### Path 2：CLI

把下面这段提示词粘贴到 Claude Code、Codex、Hermes、OpenClaw 或你常用的 Agent 中：

```text
Install browser-use with `uv tool install browser-use==1.0.12`, run `browser-use skill install` to register the skill, and connect it to my browser. If setup or connection fails, run `browser-use --doctor` and follow its output and the error message.
```

也可以手动安装并验证：

```bash
uv tool install browser-use==1.0.12
browser-use skill install
browser-use --doctor
```

改用 MCP 而不是 shell：`browser-use --mcp` 会把同样的 Python 作为单个 `browser_exec` 工具提供（`--cli-mcp` 是同一个服务器）。

### Path 3：Python 库

需要 Python 3.11 或更高版本。先在 [Browser Use Cloud](https://cloud.browser-use.com/new-api-key) 获取 API 密钥。

使用 uv：

```bash
uv init --python 3.12 my-agent && cd my-agent
uv add 'browser-use==1.0.12'
uv run browser-use login
```

或使用 pip：

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install 'browser-use==1.0.12'
browser-use login
```

也可以直接设置 `BROWSER_USE_API_KEY=bu_...`。在 notebook 中调用 `browser_use.login()`。

> **锁定精确版本**（`==`，不要用 `>=`）。browser-use 迭代很快，发布可能破坏兼容性。升级时请先阅读发布说明。

运行第一个 Agent：

```python
from browser_use import Agent

result = Agent('查找 browser-use 仓库的 Star 数量').run_sync()
print(result.final_result())
```

异步代码中：

```python
from browser_use import Agent

result = await Agent('查找 browser-use 仓库的 Star 数量').run()
print(result.final_result())
```

默认配置：

- 模型：Browser Use 网关上的 `bu-4.0`（BU 4.0）
- 浏览器：Browser Use Cloud 浏览器，运行结束时停止
- 一个密钥同时支付模型和云端浏览器，也可用于 CLI 和 MCP 服务器
- 也可以使用 `.env` 文件

登录行为：

- 桌面环境会打开 Browser Use 登录，批准后继续
- SSH 或无桌面 Linux 会打印链接和代码，可在任意设备批准
- 登录会自动创建并保存密钥
- 设置 `BROWSER_USE_AUTO_LOGIN=false` 可禁用自动登录
- 服务器、CI、notebook、容器和管道输入会保留缺少密钥的错误

云端浏览器默认将实时查看链接打印到 stderr。`Browser(live_view=True)` 自动打开，`Browser(live_view=False)` 隐藏。

本地浏览器 + 自己的模型：

```python
from browser_use import Agent, Browser, ChatOpenAI

agent = Agent(
    '查找 browser-use 仓库的 Star 数量',
    llm=ChatOpenAI('gpt-6-luna'),        # OPENAI_API_KEY；或 ChatOpenAI(model, base_url=...) 接入任意兼容服务器
    browser=Browser('chromium'),         # 全新的本地 Chrome，使用独立的临时配置文件
)
print(agent.run_sync().final_result())
```

---

## 浏览器模式

| 浏览器 | Agent 驱动的是什么 |
| --- | --- |
| `Browser()` | Browser Use Cloud 浏览器（默认） |
| `Browser('chromium')` | 全新的本地 Chrome/Chromium/Edge，使用独立临时配置文件，结束后删除。没有显示环境时无头运行 |
| `Browser('chrome')` | 你正在打开的 Chrome，带你的登录状态（需开启一次 `chrome://inspect/#remote-debugging`） |
| `Browser('chrome', profile='Work')` | 基于 Chrome 配置文件 `Work` 临时副本启动的新 Chrome（关闭同步）；你的 Chrome 可以保持打开，Windows 除外 |

常用选项：

```python
Browser('chromium', headless=True)                  # 强制无头
Browser('chromium', executable_path='/path/to/chrome')
Browser('chromium', user_data_dir='~/bu-profile')   # 跨运行保留配置
Browser('chrome', profile='Work')                   # 复制指定 Chrome 配置文件
Browser(cdp_url='https://<id>.cdp.browser-use.com') # 连接已有云端浏览器
Browser(keep_alive=True)                            # 运行结束后保持浏览器
```

---

## 模型与定价

默认模型是 Browser Use 网关上的 `bu-4.0`（BU 4.0）。

| 模型 | 说明 |
| --- | --- |
| `bu-4.0` | 默认模型 |
| `bu-4.0-mini` | 简单任务的高性价比选择 |
| `bu-4.0-pro` | 能力最强 |
| `bu-fast` | `gpt-6-luna`，中等推理 |
| `bu-ultrafast` | 同一模型，低推理 + 优先层，速度最快 |
| `bu-smart` | 更大的模型 |

其他模型：

- `ChatAnthropic`、`ChatGoogle`：内置
- 任意 Pydantic AI 模型字符串，如 `llm='groq:llama-3.3-70b-versatile'`（需先 `pip install 'pydantic-ai-slim[groq]'`）
- `ChatOpenAI('gpt-6-luna')`：使用自己的 OpenAI 密钥
- 本地 Ollama：`ChatOpenAI(model, base_url='http://localhost:11434/v1', api_key='ollama')`

模型与价格详见 [Cloud Agent 模型文档](https://docs.browser-use.com/cloud/agent/models)。

---

## Agent 能力

### 类型化结果

```python
agent = Agent(task, output_model_schema=MyModel)
result = agent.run_sync()
print(result.structured_output)
```

### 上传

将文件放入 `Agent(task, workspace=...)`，并在任务中指明文件。Agent 会用 `upload_file(selector, path)` 将其设置到文件输入框，云端浏览器同样适用，且不限大小。

### 下载

浏览器下载的文件会进入 `agent.workspace/downloads`。云端在运行结束时复制；同名文件会追加 ` (1)`，绝不覆盖。`result.downloads` 列出本次运行的文件。

### 密钥

```python
Agent(task, sensitive_data={'password': '...'})
Agent(task, sensitive_data={'https://*.example.com': {'password': '...'}})
```

模型通过 `type_secret('password')` 输入；值在 cell 输出、检查点、工具结果、任务和结果中会替换为 `<secret:password>`。

这不是沙箱：模型编写的 Python 可以读取该值，截图、对字段执行 `js()` 读取和云端实时查看都可能泄露它。`Browser('chromium')` 和 `Browser('chrome', profile=...)` 会在 127.0.0.1 上打开无认证的调试端口：共享机器上请使用容器或 Browser Use Cloud。

### 域名限制

```python
Browser(allowed_domains=['example.com', '*.example.org'])
Browser(prohibited_domains=['evil.com'])
Browser(block_ip_addresses=True)
```

适用于所有浏览器模式。这是面向对齐模型的护栏，不是沙箱：允许页面发往其他主机的请求不会被过滤。不可信任务请运行在容器或虚拟机中。

### 后续任务

```python
agent.add_new_task('...')
await agent.run()
```

使用 `Browser(keep_alive=True)` 在多次运行间保留同一页面。

### 自定义工具

```python
from browser_use import Tools

tools = Tools()

@tools.action(description='描述这个工具的作用。')
def custom_tool(param: str) -> str:
    return f'结果: {param}'

agent = Agent(task, tools=tools)
```

### Ultrafast

`Agent(task, mode='ultrafast')` 基于无障碍树 ID 执行操作。在 `bu-fast` 和 `bu-ultrafast` 上为默认模式，`mode='default'` 可退出。

### 高亮

Agent 点击或输入的位置会显示 1 秒橙色框，由 Chrome DevTools 覆盖层绘制。不会写入页面，也绝不会出现在 Agent 自己的截图中。`Agent(task, highlight_actions=False)` 可关闭。

### Judge

每次运行（且执行过步骤）后，会向同一模型再发一次请求，根据任务评估运行结果。依据 trace，以及在 `use_vision=False` 未设置时依据最后几张截图和最终页面。结果包含：

- `success`
- `failure_reason`
- `description`
- `prompt_injection_detected`
- `bot_block_or_captcha_detected`
- `gotchas`：给下一个 Agent 的几条简短站点经验

```python
agent = Agent(task, judge_context='the answer is 42')
agent = Agent(task, judge=False)   # 关闭
```

Judge 的 token 和费用计入 `result.usage` 与 `result.cost_usd`。

### 遥测

匿名使用统计。关闭方式：

```bash
ANONYMIZED_TELEMETRY=false
browser-use telemetry disable
```

- `agent_event`：每次运行一个，包含模型、步骤、费用、耗时、辅助函数名称、访问过的 URL（不含查询字符串）、脱敏后的错误消息和结果、`key_source` 等
- `library_auth`：获取密钥的每个步骤一个，包含 `stage`、`method`、`key_gate`、`key_reason`、`outcome`、`entry` 等
- 绝不包含任务文本、输入文本、代码、密钥或其 ID、项目 ID、登录链接、状态或代码

### 网页搜索

```python
Agent(task, web_search=True)
```

Agent 会获得 `search(query, num_results=None, category=None)`。按搜索次数计入你的 Browser Use 密钥，每笔费用都会加入 `result.cost_usd`。默认关闭；需要 Browser Use 密钥，且不能与 `allowed_domains` 同时使用。

---

## CLI 与 MCP

CLI 让你现有的 Agent 直接获得浏览器访问能力：

```bash
uv tool install browser-use==1.0.12
browser-use skill install
browser-use --doctor
```

通过 heredoc 执行 Python：

```bash
browser-use <<'PY'
print(page_info())
PY
```

- 辅助函数已预导入
- 首次命令会打开你自己的后台标签页
- 第一次导航使用 `new_tab(url)`
- 当前标签页在多次调用间保持
- `list_tabs()` 显示每个标签页的 `owner`
- 页面操作优先使用无障碍树，而不是截图
- 文件上传使用 `upload_file(selector or backendNodeId, path)`
- 验证码挑战使用 `solve_captcha()` 并等待
- 原始 CDP 通过 `cdp("Domain.method", ...)` 调用

MCP：

```bash
browser-use --mcp        # 单个 browser_exec 工具
browser-use --cli-mcp    # 同一个服务器
```

更多内容：

- [Browser Use CLI 技能](https://github.com/browser-use/browser-use/blob/main/skills/browser-use/SKILL.md)
- [Browser Harness 交互技能](https://github.com/browser-use/browser-harness/tree/main/interaction-skills)

---

## 配置参考

### Agent

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `task` | 必填 | 自然语言任务 |
| `llm` | `ChatBrowserUse('bu-4.0')` | 使用的模型 |
| `browser` | `Browser()` | 浏览器实例 |
| `tools` | `None` | 自定义工具注册表 |
| `output_model_schema` | `None` | 用于结构化输出的 Pydantic 模型 |
| `sensitive_data` | `None` | 敏感数据，模型通过 `type_secret(name)` 输入 |
| `extend_system_message` | `None` | 在默认系统提示后追加指令 |
| `reasoning` | `'medium'` | `'low'` / `'medium'` / `'high'` |
| `mode` | `None` | `'ultrafast'` 使用无障碍树 ID；`'default'` 退出 |
| `workspace` | `None` | 上传与下载文件的工作目录 |
| `web_search` | `False` | 启用 `search()`，需要 Browser Use 密钥 |
| `max_context_chars` | 自动 | 超过上下文阈值后压缩历史 |
| `highlight_actions` | `True` | 显示操作高亮 |
| `judge` | `True` | 运行后由同一模型评估 |
| `judge_context` | `None` | Judge 的判定标准或预期答案 |

### Browser

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `kind` | `'cloud'` | `'cloud'`、`'chromium'` 或 `'chrome'` |
| `profile` | `None` | 复制指定 Chrome 配置文件（仅 `'chrome'`） |
| `headless` | 自动 | 无显示环境时无头运行 |
| `user_data_dir` | 临时目录 | 跨运行保留的配置目录（仅 `'chromium'`） |
| `executable_path` | 自动 | 自定义浏览器可执行文件路径 |
| `cdp_url` | `None` | 连接已有浏览器的 CDP URL |
| `keep_alive` | `False` | 运行结束后保持浏览器 |
| `cloud_profile_id` | `None` | 云端配置文件（仅 `'cloud'`） |
| `cloud_proxy_country_code` | `'us'` | 云端代理国家代码，两位字母 |
| `cloud_timeout` | `None` | 云端浏览器超时（1—240 分钟） |
| `live_view` | `None` | `True` 自动打开实时查看，`False` 隐藏 |
| `captcha_solver` | `True` | 云端自动解决验证码 |
| `allowed_domains` | `None` | 允许访问的域名，支持通配符 |
| `prohibited_domains` | `None` | 禁止访问的域名 |
| `block_ip_addresses` | `False` | 阻止 IP 地址 |

---

## 从 0.x 迁移

browser-use 1.0 是重要版本更新：

- Agent 在持久 REPL 中针对原始 CDP 编写 Python
- 底层使用 Pydantic AI
- 部分 0.x 参数已移除或改名
- 请精确锁定版本，并按发布说明有意升级

完整迁移说明见 [MIGRATING.md](https://github.com/browser-use/browser-use/blob/main/MIGRATING.md)。

---

## 常见问题

### 应该使用 Cloud、CLI 还是 Python 库？

- **Cloud：** 通过 API 发送任务，让 Browser Use 运行 Agent、浏览器和基础设施
- **CLI：** 让现有 Agent 获得浏览器访问能力，可交互或放进脚本
- **Python 库：** 在自己的应用中运行开源 Agent，支持自定义工具、结构化输出和自选模型

### 使用哪个模型最好？

默认 `bu-4.0`。`bu-4.0-mini` 适合简单任务，`bu-4.0-pro` 能力最强。早期模型 `bu-fast`、`bu-ultrafast`、`bu-smart` 仍然可用。

### 可以免费使用吗？

Python 库免费且采用 MIT 许可。模型推理和托管浏览器按用量收费。也可以搭配本地模型使用 `Browser('chromium')`。

### 如何处理身份验证？

- 本地浏览器：`Browser('chrome')` 使用你打开的 Chrome；`Browser('chrome', profile='Work')` 使用配置文件副本；`Browser('chromium', user_data_dir='~/bu-profile')` 跨运行保留登录
- 云端浏览器：`Browser(cloud_profile_id='work')` 使用云端配置文件
- 密码：通过 `sensitive_data` 传入，模型用 `type_secret(name)` 输入

### 如何解决验证码？

Browser Use Cloud 提供隐身浏览器和代理，并自动解决验证码。Agent 使用 `solve_captcha()` 等待求解器。`Browser(captcha_solver=False)` 可关闭。

### 网站封禁了浏览器 IP 怎么办？

云端浏览器提供 `rotate_proxy()`：同一浏览器获得新的出口 IP，标签页、Cookie 和登录状态保持不变。`rotate_proxy('de')` 可将出口切换到德国。

### 可以限制 Agent 访问哪些站点吗？

使用 `Browser(allowed_domains=[...])`、`Browser(prohibited_domains=[...])` 或 `Browser(block_ip_addresses=True)`。这是护栏，不是沙箱；不可信任务请运行在容器或虚拟机中。

### 如何投入生产环境？

- 保留 Agent 代码：将 CLI 或 Python 库连接到云端浏览器
- 连 Agent 也托管：使用完全托管的 Cloud API
- 也可以在自己的基础设施上托管 Python 库和浏览器

---

## 相关仓库

| 仓库 | 用途 |
| --- | --- |
| [Browser Use Pi](https://github.com/browser-use/browser-use-pi) | 运行基于 Pi 构建的 TypeScript 浏览器 Agent。 |
| [Cloud SDK](https://github.com/browser-use/sdk) | 将 Browser Use Cloud 集成到你的应用中。 |
| [Video Use](https://github.com/browser-use/video-use) | 用你的编码 Agent 编辑视频。 |
| [macOS Harness](https://github.com/browser-use/macos-harness) | 让 Agent 控制 Mac 应用、浏览器和文件。 |
| [Benchmark](https://github.com/browser-use/benchmark) | 探索浏览器任务并比较 Agent 表现。 |

---

## 引用

```bibtex
@software{browser_use2024,
  author = {Müller, Magnus and Žunič, Gregor},
  title = {Browser Use: Enable AI to control your browser},
  year = {2024},
  publisher = {GitHub},
  url = {https://github.com/browser-use/browser-use}
}
```

---

**文档版本**：2026 年 12 月
**来源**：[github.com/browser-use/browser-use](https://github.com/browser-use/browser-use)
