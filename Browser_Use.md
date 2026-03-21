# Browser Use 开源文档

## 目录

- [简介](#简介)
- [快速开始（人工使用）](#快速开始人工使用)
- [编码 Agent 快速开始](#编码-agent-快速开始)
- [支持的模型](#支持的模型)
- [Browser Use CLI](#browser-use-cli)
- [Agent 配置参数](#agent-配置参数)
- [浏览器配置参数](#浏览器配置参数)
- [本地开发](#本地开发)

---

## 简介

Browser Use 是一个 Python 库，用于 AI 浏览器自动化，GitHub 星标 79k+。可连接任意 LLM，在本地或自托管环境中运行。

**主要特性：**
- 连接任意 LLM（OpenAI、Anthropic、Gemini、Ollama 等）
- 本地运行或自托管
- 开源，完全可定制
- 支持复杂多步骤浏览器任务

---

## 快速开始（人工使用）

### 1. 安装 Browser-Use

创建并激活虚拟环境：

```bash
pip install uv
uv venv --python 3.12
```

激活环境：

```bash
# macOS/Linux
source .venv/bin/activate
# Windows
.venv\Scripts\activate
```

安装 browser-use 和 Chromium：

```bash
uv pip install browser-use
uvx browser-use install
```

### 2. 选择 LLM

创建 `.env` 文件并添加 API Key。

推荐使用 ChatBrowserUse（针对浏览器自动化优化，精度最高、速度最快、Token 成本最低）。新用户可获得 5 次免费任务，在 [cloud.browser-use.com/new-api-key](https://cloud.browser-use.com/new-api-key) 获取 API Key。

```bash
touch .env
```

在 `.env` 文件中添加：

```
BROWSER_USE_API_KEY=   # 从 cloud.browser-use.com/new-api-key 获取，新用户有 5 次免费任务
```

### 3. 运行第一个 Agent

```python
from browser_use import Agent, ChatBrowserUse
from dotenv import load_dotenv
import asyncio

load_dotenv()

async def main():
    llm = ChatBrowserUse()
    task = "Find the number 1 post on Show HN"
    agent = Agent(task=task, llm=llm)
    await agent.run()

if __name__ == "__main__":
    asyncio.run(main())
```

### 4. 生产环境部署

Sandbox 是在生产环境中运行 Browser-Use 的最简方式，处理 Agent、浏览器、持久化、认证、Cookie 和 LLM。使用 `@sandbox` 装饰器进行带认证的生产部署：

```python
import asyncio
from browser_use import Browser, sandbox, ChatBrowserUse
from browser_use.agent.service import Agent

@sandbox(cloud_profile_id='your-profile-id')
async def production_task(browser: Browser):
    agent = Agent(
        task="Your authenticated task",
        browser=browser,
        llm=ChatBrowserUse(),
    )
    await agent.run()

if __name__ == "__main__":
    asyncio.run(production_task())
```

---

## 编码 Agent 快速开始

将以下内容粘贴到 **Claude Code**、**Cursor** 或 **Copilot** 中，即可获得完整的 SDK 参考：

1. 从 [docs.browser-use.com/open-source/coding-agent-quickstart](https://docs.browser-use.com/open-source/coding-agent-quickstart) 复制全部内容（约 9k tokens）
2. 粘贴到你的项目中
3. 提示你的编码 Agent："Help me get started with Browser Use"

---

## 支持的模型

### ChatBrowserUse（推荐）

针对浏览器自动化优化的内置模型，精度媲美顶级模型，速度快 3-5 倍：

```python
from browser_use import Agent, ChatBrowserUse

# 默认模型（bu-latest）
llm = ChatBrowserUse()

# 高级模型
llm = ChatBrowserUse(model='bu-2-0')

agent = Agent(task="...", llm=llm)
```

所需环境变量：`BROWSER_USE_API_KEY`

#### 可用模型

- `bu-latest` 或 `bu-1-0`：默认模型
- `bu-2-0`：最新高级模型，能力更强

#### 定价

**bu-1-0 / bu-latest（默认）**

| Token 类型 | 每 1M tokens 价格 |
| --- | --- |
| 输入 tokens | $0.20 |
| 缓存 tokens | $0.02 |
| 输出 tokens | $2.00 |

**bu-2-0（高级）**

| Token 类型 | 每 1M tokens 价格 |
| --- | --- |
| 输入 tokens | $0.60 |
| 缓存 tokens | $0.06 |
| 输出 tokens | $3.50 |

### Google Gemini

```python
from browser_use import Agent, ChatGoogle
from dotenv import load_dotenv

load_dotenv()  # 读取 GOOGLE_API_KEY

llm = ChatGoogle(model='gemini-flash-latest')
agent = Agent(task="Your task here", llm=llm)
```

所需环境变量：`GOOGLE_API_KEY`（注意：`GEMINI_API_KEY` 已于 2025-05 弃用）

### OpenAI

推荐使用 O3 模型以获得最佳精度：

```python
from browser_use import Agent, ChatOpenAI

llm = ChatOpenAI(model="o3")
agent = Agent(task="...", llm=llm)
```

所需环境变量：`OPENAI_API_KEY`

### Anthropic

```python
from browser_use import Agent, ChatAnthropic

llm = ChatAnthropic(model="claude-sonnet-4-0")
agent = Agent(task="...", llm=llm)
```

所需环境变量：`ANTHROPIC_API_KEY`

### Azure OpenAI

```python
from browser_use import Agent, ChatAzureOpenAI

llm = ChatAzureOpenAI(model="o4-mini")
agent = Agent(task="...", llm=llm)
```

所需环境变量：
```
AZURE_OPENAI_ENDPOINT=https://your-endpoint.openai.azure.com/
AZURE_OPENAI_API_KEY=
```

对于需要 Responses API 的 GPT-5.1 Codex 模型（`gpt-5.1-codex`、`gpt-5.1-codex-mini` 等），Browser Use 会自动检测并使用 Responses API：

```python
llm = ChatAzureOpenAI(
    model="gpt-5.1-codex-mini",
    api_version="2025-03-01-preview",
)
```

### AWS Bedrock

**通用 Bedrock 客户端（支持所有提供商）：**

```python
from browser_use import Agent
from browser_use.llm import ChatAWSBedrock

llm = ChatAWSBedrock(
    model="anthropic.claude-3-5-sonnet-20240620-v1:0",
    aws_region="us-east-1",
)
agent = Agent(task="Your task here", llm=llm)
```

所需环境变量：`AWS_ACCESS_KEY_ID`、`AWS_SECRET_ACCESS_KEY`、`AWS_DEFAULT_REGION`

### Groq

```python
from browser_use import Agent, ChatGroq

llm = ChatGroq(model="meta-llama/llama-4-maverick-17b-128e-instruct")
agent = Agent(task="Your task here", llm=llm)
```

所需环境变量：`GROQ_API_KEY`

### Ollama（本地）

1. 安装 Ollama：https://github.com/ollama/ollama
2. 运行 `ollama serve`
3. 安装模型：`ollama pull llama3.1:8b`

```python
from browser_use import Agent, ChatOllama

llm = ChatOllama(model="llama3.1:8b")
```

### Qwen（阿里云）

仅推荐使用 `qwen-vl-max`：

```python
from browser_use import Agent, ChatOpenAI
from dotenv import load_dotenv
import os

load_dotenv()
api_key = os.getenv('ALIBABA_CLOUD')
base_url = 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1'

llm = ChatOpenAI(model='qwen-vl-max', api_key=api_key, base_url=base_url)
agent = Agent(task="Your task here", llm=llm, use_vision=True)
```

---

## Browser Use CLI

快速、持久的命令行浏览器自动化工具。

### 安装

**一行安装（推荐）：**

```bash
# macOS / Linux
curl -fsSL https://browser-use.com/cli/install.sh | bash

# Windows（在 PowerShell 中运行）
& "C:\Program Files\Git\bin\bash.exe" -c 'curl -fsSL https://browser-use.com/cli/install.sh | bash'
```

**安装技能插件（推荐）：**

```bash
npx skills add https://github.com/browser-use/browser-use --skill browser-use
```

**安装后验证：**

```bash
browser-use doctor   # 验证安装
browser-use setup    # 运行设置向导（可选）
```

### 快速开始

```bash
# 打开网页（自动启动浏览器）
browser-use open https://example.com

# 查看可点击元素及其索引
browser-use state

# 点击指定索引的元素
browser-use click 5

# 向聚焦元素输入文字
browser-use type "Hello World"

# 填写指定输入框（点击 + 输入）
browser-use input 3 "john@example.com"

# 截图
browser-use screenshot output.png

# 关闭浏览器
browser-use close
```

### 浏览器模式

```bash
# 默认：无头 Chromium
browser-use open https://example.com

# 显示浏览器窗口
browser-use --headed open https://example.com

# 使用真实 Chrome（含已有登录/Cookie）
browser-use --profile "Default" open https://gmail.com

# 使用指定 Chrome 配置文件
browser-use --profile "Profile 1" open https://gmail.com

# 自动发现并连接正在运行的 Chrome
browser-use --connect open https://example.com

# 通过 CDP URL 连接现有浏览器
browser-use --cdp-url http://localhost:9222 open https://example.com
```

### 所有命令

#### 导航

| 命令 | 说明 |
| --- | --- |
| `open <url>` | 导航到 URL |
| `back` | 后退 |
| `scroll down` | 向下滚动 |
| `scroll up` | 向上滚动 |
| `scroll down --amount 1000` | 按像素滚动 |

#### 页面检查

| 命令 | 说明 |
| --- | --- |
| `state` | 获取 URL、标题和可点击元素 |
| `screenshot [path]` | 截图 |
| `screenshot --full path.png` | 全页截图 |

#### 交互

| 命令 | 说明 |
| --- | --- |
| `click <index>` | 按索引点击元素 |
| `click <x> <y>` | 按坐标点击 |
| `type "text"` | 向聚焦元素输入 |
| `input <index> "text"` | 点击元素后输入 |
| `keys "Enter"` | 发送键盘按键 |
| `keys "Control+a"` | 发送组合键 |
| `select <index> "value"` | 选择下拉选项 |
| `upload <index> <path>` | 上传文件 |
| `hover <index>` | 鼠标悬停 |
| `dblclick <index>` | 双击 |
| `rightclick <index>` | 右键点击 |

#### Cookie

| 命令 | 说明 |
| --- | --- |
| `cookies get` | 获取所有 Cookie |
| `cookies set <name> <value>` | 设置 Cookie |
| `cookies clear` | 清除所有 Cookie |
| `cookies export <file>` | 导出为 JSON |
| `cookies import <file>` | 从 JSON 导入 |

#### 等待

| 命令 | 说明 |
| --- | --- |
| `wait selector "css"` | 等待元素可见 |
| `wait text "Success"` | 等待文本出现 |
| `wait selector ".loading" --state hidden` | 等待元素消失 |

#### 信息获取

| 命令 | 说明 |
| --- | --- |
| `get title` | 获取页面标题 |
| `get html` | 获取完整 HTML |
| `get html --selector "h1"` | 获取指定元素 HTML |
| `get text <index>` | 获取元素文本 |
| `get value <index>` | 获取输入框值 |

#### JavaScript

| 命令 | 说明 |
| --- | --- |
| `eval "js code"` | 执行 JavaScript |

### 云端 API

```bash
# 保存 API Key
browser-use cloud login sk-abc123...

# 创建云端浏览器并连接
browser-use cloud connect

# 列出浏览器
browser-use cloud v2 GET /browsers

# 创建任务
browser-use cloud v2 POST /tasks '{"task":"Search for AI news","url":"https://google.com"}'

# 轮询任务完成
browser-use cloud v2 poll <task-id>

# 移除 API Key
browser-use cloud logout
```

### Tunnel（隧道）

将本地开发服务器暴露给云端浏览器：

```bash
npm run dev &               # localhost:3000
browser-use tunnel 3000     # → https://abc.trycloudflare.com
browser-use cloud connect   # 创建云端浏览器
browser-use open https://abc.trycloudflare.com
```

### 工作原理

CLI 使用多会话守护进程架构：
1. 第一个命令为该会话启动后台守护进程（浏览器保持打开）
2. 后续命令通过 Unix socket（Windows 上为 TCP）通信
3. 浏览器在命令之间持久存在，延迟约 50ms
4. 每个 `--session` 都有独立的守护进程、socket 和 PID 文件，存储在 `~/.browser-use/`

---

## Agent 配置参数

完整的 Agent 配置参考。

### 核心设置

- `tools`：Agent 可调用的工具注册表
- `skills`（或 `skill_ids`）：要加载的技能 ID 列表，需要 `BROWSER_USE_API_KEY`
- `browser`：浏览器对象，可指定浏览器设置
- `output_model_schema`：用于结构化输出验证的 Pydantic 模型类

### 视觉与处理

- `use_vision`（默认：`"auto"`）：视觉模式。`"auto"` 仅在请求时使用视觉，`True` 始终包含截图，`False` 禁用截图
- `vision_detail_level`（默认：`'auto'`）：截图细节级别，`'low'`、`'high'` 或 `'auto'`
- `page_extraction_llm`：用于页面内容提取的独立 LLM（默认：与主 LLM 相同）

### 故障回退

- `fallback_llm`：主 LLM 失败时使用的备用 LLM。触发条件：429、401、402、500/502/503/504 错误

### 行为控制

- `initial_actions`：在主任务前运行的初始动作列表（不使用 LLM）
- `max_actions_per_step`（默认：`4`）：每步最大动作数
- `max_failures`（默认：`3`）：出错步骤的最大重试次数
- `use_thinking`（默认：`True`）：是否使用内部思考字段进行推理
- `flash_mode`（默认：`False`）：快速模式，跳过评估和思考过程

### 系统提示

- `override_system_message`：完全替换默认系统提示
- `extend_system_message`：在默认系统提示基础上添加自定义指令

### 文件与数据

- `save_conversation_path`：保存完整对话历史的路径
- `available_file_paths`：Agent 可访问的文件路径列表
- `sensitive_data`：需谨慎处理的敏感数据字典

### 性能与限制

- `max_history_items`：LLM 内存中保留的最大步骤数（None 表示保留全部）
- `llm_timeout`（默认：`90`）：LLM 调用超时（秒）
- `step_timeout`（默认：`120`）：每步超时（秒）
- `directly_open_url`（默认：`True`）：检测到 URL 时直接打开

### 视觉输出

- `generate_gif`（默认：`False`）：生成操作过程 GIF
- `include_attributes`：页面分析中包含的 HTML 属性列表

---

## 浏览器配置参数

完整的浏览器配置参考。

### 核心设置

- `cdp_url`：连接现有浏览器实例的 CDP URL（如 `"http://localhost:9222"`）

### 显示与外观

- `headless`（默认：`None`）：无头模式。自动检测显示可用性（`True`/`False`/`None`）
- `window_size`：有头模式的浏览器窗口大小，如 `{'width': 1920, 'height': 1080}`
- `viewport`：内容区域大小，如 `{'width': 1280, 'height': 720}`
- `device_scale_factor`：设备缩放比例（DPI），高分辨率截图设为 `2.0` 或 `3.0`

### 浏览器行为

- `keep_alive`（默认：`None`）：Agent 完成后保持浏览器运行
- `allowed_domains`：限制导航到特定域名，支持通配符 `*.example.com`
- `prohibited_domains`：阻止导航到特定域名
- `enable_default_extensions`（默认：`True`）：加载自动化扩展（uBlock Origin、Cookie 处理器等）

### 用户数据与配置文件

- `user_data_dir`（默认：自动生成临时目录）：浏览器配置文件数据目录。`None` 为隐身模式
- `profile_directory`（默认：`'Default'`）：Chrome 配置文件子目录名
- `storage_state`：浏览器存储状态（Cookie、localStorage），可为文件路径或字典

### 网络与安全

- `proxy`：代理配置，使用 `ProxySettings(server='http://host:8080', username='user', password='pass')`
- `permissions`（默认：`['clipboardReadWrite', 'notifications']`）：授予浏览器的权限

### 浏览器启动

- `executable_path`：自定义浏览器可执行文件路径
  - macOS: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
  - Windows: `C:\Program Files\Google\Chrome\Application\chrome.exe`
  - Linux: `/usr/bin/google-chrome`
- `channel`：浏览器渠道（`'chromium'`、`'chrome'`、`'chrome-beta'`、`'msedge'` 等）
- `args`：浏览器额外命令行参数，如 `['--disable-gpu']`

### 时间与性能

- `minimum_wait_page_load_time`（默认：`0.25`）：捕获页面状态前的最短等待时间（秒）
- `wait_for_network_idle_page_load_time`（默认：`0.5`）：等待网络空闲的时间（秒）
- `wait_between_actions`（默认：`0.5`）：Agent 动作之间的等待时间（秒）

### 下载与文件

- `accept_downloads`（默认：`True`）：自动接受所有下载
- `downloads_path`：下载文件目录
- `auto_download_pdfs`（默认：`True`）：自动下载 PDF 而非在浏览器中查看

### 录制与调试

安装视频录制依赖：

```bash
pip install "browser-use[video]"
```

- `record_video_dir`：视频录制保存目录（.mp4 格式）
- `record_video_framerate`（默认：`30`）：视频帧率
- `record_har_path`：保存网络追踪文件路径（.har 格式）
- `traces_dir`：调试用完整 trace 文件目录

### 使用系统 Chrome

```python
from browser_use import Browser

# 自动选择第一个可用配置文件
browser = Browser.from_system_chrome()

# 或指定配置文件
browser = Browser.from_system_chrome(profile_directory='Profile 1')

# 列出所有 Chrome 配置文件
profiles = Browser.list_chrome_profiles()
for p in profiles:
    print(f"{p['directory']}: {p['name']}")
```

---

## 本地开发

### 环境搭建

```bash
git clone https://github.com/browser-use/browser-use
cd browser-use
uv sync --all-extras --dev
# 或使用 pip
pip install -U git+https://github.com/browser-use/browser-use.git@main
```

### 配置

```bash
cp .env.example .env
# 设置日志级别：BROWSER_USE_LOGGING_LEVEL=debug
```

### 辅助脚本

```bash
./bin/setup.sh   # 完整安装脚本
./bin/lint.sh    # 运行所有预提交钩子（格式化、lint、类型检查）
./bin/test.sh    # 运行 CI 核心测试套件
```

### 运行示例

```bash
uv run examples/simple.py
```

---

## 相关资源

- **GitHub**: [browser-use/browser-use](https://github.com/browser-use/browser-use)
- **官方文档**: [docs.browser-use.com](https://docs.browser-use.com)
- **云控制台**: [cloud.browser-use.com](https://cloud.browser-use.com)

---

**文档版本**: 2026 年 3 月  
**来源**: [docs.browser-use.com/open-source/introduction](https://docs.browser-use.com/open-source/introduction)
