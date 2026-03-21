# Browser Use Cloud 完整文档

## 目录

- [简介](#简介)
- [快速开始](#快速开始)
- [核心概念](#核心概念)
  - [Agent 任务](#agent-任务)
  - [浏览器基础设施](#浏览器基础设施)
  - [会话与配置文件](#会话与配置文件)
  - [代理与隐身功能](#代理与隐身功能)
- [详细指南](#详细指南)
  - [任务执行](#任务执行)
  - [结构化输出](#结构化输出)
  - [流式传输](#流式传输)
  - [文件处理](#文件处理)
  - [认证与 2FA](#认证与-2fa)
  - [配置文件管理](#配置文件管理)
- [编码 Agent 快速开始](#编码-agent-快速开始)
- [定价说明](#定价说明)
- [最佳实践与技巧](#最佳实践与技巧)

---

## 简介

Browser Use Cloud 是一个强大的 AI 驱动浏览器自动化平台，允许您通过自然语言描述任务，AI Agent 会自动浏览网页、点击按钮、填写表单并完成复杂任务。

**主要特性：**
- 🤖 **AI Agent**：用自然语言描述目标，自动完成网页任务
- 🌐 **浏览器基础设施**：快速、防检测的浏览器环境
- 🔐 **会话与配置文件**：持久化登录状态和多步骤工作流
- 🛡️ **代理与隐身**：反检测浏览器、CAPTCHA 解决和住宅代理

---

## 快速开始

### 1. 安装与配置

#### Python 安装
```bash
pip install browser-use-sdk
```

#### TypeScript 安装
```bash
npm install browser-use-sdk
```

### 2. 获取 API Key

访问 [cloud.browser-use.com/settings](https://cloud.browser-use.com/settings?tab=api-keys) 获取 API Key，然后设置环境变量：

```bash
export BROWSER_USE_API_KEY=your_key
```

### 3. 运行第一个任务

#### Python 示例
```python
import asyncio
from browser_use_sdk import AsyncBrowserUse

async def main():
    client = AsyncBrowserUse()
    result = await client.run("What is the top post on Hacker News right now?")
    print(result.output)

asyncio.run(main())
```

#### TypeScript 示例
```typescript
import { AsyncBrowserUse } from 'browser-use-sdk';

const client = new AsyncBrowserUse();
const result = await client.run("What is the top post on Hacker News right now?");
console.log(result.output);
```

### 4. 获取结构化数据

定义一个 Schema，获取验证过的类型化数据：

#### Python 示例
```python
import asyncio
from browser_use_sdk import AsyncBrowserUse
from pydantic import BaseModel

class Post(BaseModel):
    title: str
    url: str
    points: int

class PostList(BaseModel):
    items: list[Post]

async def main():
    client = AsyncBrowserUse()
    result = await client.run(
        "Get the top 3 posts from Hacker News",
        output_schema=PostList,
    )
    for post in result.output.items:
        print(f"{post.title} ({post.points} pts)")

asyncio.run(main())
```

#### TypeScript 示例（使用 Zod）
```typescript
import { AsyncBrowserUse } from 'browser-use-sdk';
import { z } from 'zod';

const Post = z.object({
  title: z.string(),
  url: z.string(),
  points: z.number(),
});

const PostList = z.object({
  items: z.array(Post),
});

const client = new AsyncBrowserUse();
const result = await client.run(
  "Get the top 3 posts from Hacker News",
  { schema: PostList }
);

result.output.items.forEach(post => {
  console.log(`${post.title} (${post.points} pts)`);
});
```

### 5. 实时监控

每个会话都有一个 `liveUrl` —— 浏览器的实时视图。用于调试、嵌入应用或中途人工控制：

```python
client = AsyncBrowserUse()
session = await client.sessions.create()
print(session.live_url)  # 打开此 URL 或嵌入 iframe

result = await client.run(
    "Get the top 3 posts from Hacker News",
    session_id=session.id,
)
```

### 6. 添加配置文件、代理和 1Password

使用保存的浏览器配置文件访问已认证网站，使用住宅代理获取地理位置特定内容，使用 1Password 自动填充凭据和 2FA 代码：

```python
client = AsyncBrowserUse()

session = await client.sessions.create(
    profile_id="your-profile-id",       # 保存的 cookie 和 localStorage
    proxy_country_code="us",            # 住宅代理
)

result = await client.run(
    "Get my latest order status",
    session_id=session.id,
    op_vault_id="your-vault-id",        # 1Password 自动填充
    allowed_domains=["*.example.com"],  # 限制 Agent 导航域
)
```

---

## 核心概念

### Agent 任务

任务是核心基本单元。用自然语言描述你想要的内容，Agent 会浏览网页并返回结果。

#### 基本用法
```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
result = await client.run("What is the current price of Bitcoin?")
print(result.output)   # "Bitcoin is currently $67,432..."
print(result.id)       # 任务 ID
print(result.status)   # TaskStatus.FINISHED
print(result.steps)    # TaskStepView 列表
```

### 浏览器基础设施

每个浏览器都内置以下功能，无需配置：
- ✅ 防指纹识别
- ✅ 自动 CAPTCHA 解决
- ✅ Cookie/广告拦截
- ✅ Cloudflare 绕过
- ✅ 住宅代理

### 会话与配置文件

**会话（Session）**：可重用的浏览器沙盒环境，默认自动创建，也可为后续任务手动创建。

**配置文件（Profile）**：持久的浏览器状态（Cookie、localStorage），在多个会话中保持。

**配置文件同步**：将本地 Cookie 上传到云端：
```bash
curl -fsSL https://browser-use.com/profile.sh | BROWSER_USE_API_KEY=XXXX sh
```

### 代理与隐身功能

**住宅代理**：支持 195+ 国家，自动处理 CAPTCHA

**隐身功能**（默认开启）：
- 反检测浏览器
- CAPTCHA 自动解决
- 广告拦截
- Cloudflare 绕过

---

## 详细指南

### 任务执行

#### run() 方法

运行任务并返回带有类型化输出的 `TaskResult`：

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
result = await client.run("What is the current price of Bitcoin?")
print(result.output)
```

### 结构化输出

传递一个 Schema 获取验证过的类型化数据：

```python
from browser_use_sdk import AsyncBrowserUse
from pydantic import BaseModel

class Stock(BaseModel):
    ticker: str
    price: float
    change_pct: float

client = AsyncBrowserUse()
result = await client.run(
    "Get the current stock price of NVDA from Yahoo Finance",
    output_schema=Stock,
)
print(result.output)  # Stock(ticker='NVDA', price=135.40, change_pct=2.3)
```

**提示**：尽可能保持 Schema 扁平。嵌套 Schema 可以使用，但会增加提取复杂度。

### 流式传输

#### 步骤流式传输

使用 `async for` 在 Agent 工作时逐步输出：

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
run = client.run("Find the cheapest flight from NYC to London on Google Flights")
async for step in run:
    print(f"Step {step.number}: {step.next_goal}")
    print(f"  URL: {step.url}")

print(run.result.output)  # 迭代后的最终结果
```

#### 消息流式传输（v3）

在 BU Agent API (v3) 中，使用 `sessions.messages()` 轮询 Agent 的消息历史：

```python
import asyncio
from browser_use_sdk.v3 import AsyncBrowserUse

client = AsyncBrowserUse()

session = await client.sessions.create("Find the top story on Hacker News")
session_id = str(session.id)

seen = set()
while True:
    s = await client.sessions.get(session_id)
    msgs = await client.sessions.messages(session_id, limit=100)

    for m in msgs.messages:
        if str(m.id) not in seen:
            seen.add(str(m.id))
            print(f"[{m.role}] {m.data[:200]}")

    if s.status.value in ("idle", "stopped", "error", "timed_out"):
        print(f"\nDone — {s.output}")
        break
    await asyncio.sleep(2)
```

使用 `after` 和 `before` 游标分页大型消息历史。

### 文件处理

上传图片、PDF、文档和文本文件（最大 10 MB）到会话，并从完成的任务下载输出文件。

#### 上传文件

获取预签名 URL，然后通过 PUT 上传：

```python
import httpx
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
session = await client.sessions.create()

upload = await client.files.session_url(
    session.id,
    file_name="input.pdf",
    content_type="application/pdf",
    size_bytes=1024,
)

with open("input.pdf", "rb") as f:
    async with httpx.AsyncClient() as http:
        await http.put(upload.presigned_url, content=f.read(), headers={"Content-Type": "application/pdf"})

result = await client.run("Summarize the uploaded PDF", session_id=session.id)
```

**注意**：预签名 URL 在 120 秒后过期。最大文件大小：10 MB。

#### 下载任务输出文件

```python
result = await client.tasks.get(task_id)
for file in result.output_files:
    output = await client.files.task_output(task_id, file.id)
    print(output.presigned_url)  # 下载 URL
```

### 关键参数

| 参数                    | 类型            | 描述                                          |
| ----------------------- | --------------- | --------------------------------------------- |
| task                    | str             | 你想要 Agent 做什么。1-50,000 字符。          |
| llm                     | str             | 模型覆盖。默认：Browser Use 2.0。             |
| output_schema / schema  | Pydantic / Zod  | 结构化输出 Schema。                           |
| session_id              | str             | 重用现有会话。省略则自动创建。                |
| start_url               | str             | 初始页面 URL。直接将 Agent 发送到那里。       |
| secrets                 | dict            | 域名特定的凭据。                              |
| allowed_domains         | list[str]       | 仅限制 Agent 访问这些域名。                   |
| session_settings        | SessionSettings | 代理、配置文件、浏览器配置。                  |
| flash_mode              | bool            | 更快但不太小心的导航。                        |
| thinking                | bool            | 启用扩展推理。                                |
| vision                  | bool \| str     | 为 Agent 启用截图。                           |
| highlight_elements      | bool            | 高亮页面上的交互元素。                        |
| system_prompt_extension | str             | 向系统提示添加自定义指令。                    |
| judge                   | bool            | 启用质量判断以验证输出。                      |
| skill_ids               | list[str]       | Agent 在任务中可以使用的技能。                |
| op_vault_id             | str             | 1Password 保险库 ID，用于自动填充凭据和 2FA。 |
| metadata                | dict[str, str]  | 附加到任务的自定义元数据。                    |

### 认证与 2FA

#### 方法 1：同步本地 Cookie 到云端

同步你已登录的本地 Cookie：

```bash
export BROWSER_USE_API_KEY=your_key && curl -fsSL https://browser-use.com/profile.sh | sh
```

这会打开一个浏览器，你登录账户后进行同步。确保在同步前登录所有想要使用的账户。

#### 方法 2：Secrets（密钥）

按域名传递凭据给 Agent。Agent 仅在匹配的域名上使用它们：

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
result = await client.run(
    "Log into GitHub and star the browser-use/browser-use repo",
    secrets={"github.com": "username:password123"},
    allowed_domains=["github.com"],
)
```

**域名限制**：对任何认证方法使用 `allowed_domains` 来限制 Agent 访问特定域名。支持通配符：`example.com`、`*.example.com`、`http*://example.com`。

**多域名（OAuth/SSO 重定向）**：

如果登录流程通过身份提供商（如 Okta、Auth0）重定向，包含两个域名：

```python
result = await client.run(
    "Log into the company portal and download the Q4 report",
    secrets={"username": "user@company.com", "password": "password123"},
    allowed_domains=["portal.example.com", "*.okta.com"],
)
```

#### 方法 3：1Password 集成

Browser Use Cloud 与 1Password 集成，允许 Agent 直接从保险库安全访问凭据并自动处理登录（包括存储在 1Password 中的 2FA 代码）。

**设置步骤**：

1. **创建专用保险库**
   - 打开 1Password，进入你的保险库
   - 创建新保险库（例如"Browser Use"或"Automation"）
   - 添加想要让 Agent 访问凭据（用户名、密码和 2FA/TOTP 代码）
   - 建议使用专用保险库而非共享主保险库

2. **创建服务账户令牌**
   - 前往 1Password Developer Tools - Service Accounts
   - 点击 New Service Account
   - 起一个描述性名称（例如"Browser Use Cloud"）
   - 授予对专用保险库的读取权限
   - 复制生成的服务账户令牌

3. **连接到 Browser Use Cloud**
   - 前往 Browser Use Cloud Settings - Secrets
   - 点击 Create Integration
   - 粘贴服务账户令牌
   - 保存集成

4. **使用保险库运行任务**

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()
result = await client.run(
    "Log into my Jira account and create a new ticket",
    op_vault_id="your-vault-id",
    allowed_domains=["*.atlassian.net"],
)
print(result.output)
```

对于带有 SSO/OAuth 重定向的登录流程，包含所有需要的域名：

```python
result = await client.run(
    "Log into Jira and create a ticket for the Q4 release",
    op_vault_id="your-vault-id",
    allowed_domains=["*.atlassian.net", "*.okta.com"],
)
```

**工作原理**：
1. Agent 识别服务（如 Twitter、GitHub、LinkedIn）
2. 从连接的 1Password 保险库检索匹配的凭据
3. 填写用户名和密码
4. 如果需要 2FA 且存储了 TOTP 代码，自动生成并输入代码

Agent 永远不会看到实际凭据。它只收到拥有凭据访问权限的占位符。实际的用户名、密码和 2FA 代码以编程方式填写——对 AI 模型保密。

### 配置文件管理

使用浏览器配置文件跳过登录流程——Agent 以认证状态开始。添加 secrets 作为快速过期 Cookie 网站的后备方案。

**适用场景**：
- 你有定期登录的账户，想让 Agent 使用它们
- 需要 Agent 与私人仪表板、收件箱或设置页面交互
- 希望避免传递原始凭据（如果可能）

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()

# 1. 使用配置文件创建会话
session = await client.sessions.create(profile_id="your-profile-id")

# 2. 运行认证任务
result = await client.run(
    "Go to my GitHub notifications and summarize the unread ones",
    session_id=session.id,
    secrets={"github.com": "backup-token-if-needed"},
    allowed_domains=["github.com"],
)
print(result.output)

# 3. 清理
await client.sessions.stop(session.id)
```

**重要提示**：完成后务必停止会话——配置文件状态（Cookie、localStorage）仅在会话结束时保存。

配置文件保留 Cookie、localStorage 和保存的密码。Secrets 按域名作用域——Agent 仅在匹配的域名上使用它们。结合两者以获得最大可靠性。

---

## 编码 Agent 快速开始

将以下内容粘贴到 **Claude Code**、**Codex**、**Cursor** 或任何编码 Agent 中。它包含完整的 SDK 参考（BU Agent API v3 实验版和 v2 API）——每个方法、每个参数、可用示例。

你的 Agent 将能够立即编写 Browser Use Cloud 代码。

**在 Claude Code 中**：将此保存为项目根目录的 `CLOUD.md`  
**在 Cursor 中**：粘贴到 `.cursorrules` 文件或聊天上下文中

### SDK 概览

两个 API 都在同一个包中（`browser-use-sdk`）：
- **BU Agent API (v3 实验版)** — `browser-use-sdk/v3`
- **Browser Use Cloud v2** — `browser-use-sdk`

### 安装
- Python: `pip install browser-use-sdk`
- TypeScript: `npm install browser-use-sdk`

### 设置
设置 `BROWSER_USE_API_KEY` 环境变量，或传递 `api_key`/`apiKey` 给构造函数。

在 https://cloud.browser-use.com/settings?tab=api-keys 获取 API Key

---

## BU Agent API (v3 实验版)

### Python SDK (v3)

```python
from browser_use_sdk.v3 import AsyncBrowserUse, FileUploadItem
from pydantic import BaseModel

client = AsyncBrowserUse()

# 运行任务（等待结果）
result = await client.run("Find the top HN post")  # -> SessionResult[str]
print(result.output)   # str
print(result.id)       # UUID
print(result.status)   # BuAgentSessionStatus (如 idle, stopped)

# 结构化输出
class Product(BaseModel):
    name: str
    price: float

result = await client.run("Get product info from amazon.com/dp/...", output_schema=Product)
print(result.output)  # Product(name=..., price=...)
```

#### 构造函数
```python
# 异步客户端（推荐）
client = AsyncBrowserUse(api_key="...", base_url="...", timeout=30.0)

# 同步客户端（阻塞，无需 async/await）
from browser_use_sdk.v3 import BrowserUse
client = BrowserUse(api_key="...", base_url="...", timeout=30.0)

# 上下文管理器（仅同步）
with BrowserUse() as client:
    result = client.run("Find the top HN post")
```

参数说明：
- `api_key: str` — 默认：`BROWSER_USE_API_KEY` 环境变量
- `base_url: str` — 默认：`https://api.browser-use.com/api/v3`
- `timeout: float` — HTTP 请求超时（秒），默认：`30.0`，不是轮询超时

#### run() 参数 (v3)

全部为可选关键字参数：
- `model: str` — `"bu-mini"`（默认）或 `"bu-max"`（更强大）
- `output_schema: type[BaseModel]` — Pydantic 模型用于结构化输出（别名：`schema`）
- `session_id: str` — 重用现有会话
- `keep_alive: bool` — 任务后保持会话空闲以进行后续操作（默认：`False`）
- `max_cost_usd: float` — 成本上限（美元）；超出时 Agent 停止
- `profile_id: str` — 持久浏览器配置文件（Cookie、localStorage）
- `proxy_country_code: str` — 住宅代理国家（如 `"us"`、`"de"`）

`run()` 返回 `AsyncSessionRun`（异步）或 `SessionResult`（同步）：
- **AsyncSessionRun**：可等待。`await` 后给出 `SessionResult`。也有 `.session_id`、`.result`、`.output` 属性。
- 轮询默认：间隔 **2 秒**，超时 **300 秒**（5 分钟）。超出时抛出 `TimeoutError`。
- 终止状态：`idle`、`stopped`、`timed_out`、`error`。

#### SessionResult 字段
- `output` — 类型化输出（`str` 或 Pydantic 模型）
- `id` — 会话 UUID
- `status` — `created`、`idle`、`running`、`stopped`、`timed_out`、`error`
- `model` — `bu-mini` 或 `bu-max`
- `title` — 自动生成的标题（或 `None`）
- `live_url` — 实时浏览器监控 URL
- `profile_id`、`proxy_country_code`、`max_cost_usd` — 请求参数回显
- `total_input_tokens`、`total_output_tokens` — Token 使用量
- `llm_cost_usd`、`proxy_cost_usd`、`proxy_used_mb`、`total_cost_usd` — 成本明细（字符串）
- `created_at`、`updated_at` — 时间戳

#### 资源操作 (v3)
```python
# 会话 — 可重用的浏览器环境
session = await client.sessions.create(proxy_country_code="us")
result1 = await client.run("Log into example.com", session_id=str(session.id), keep_alive=True)
result2 = await client.run("Now click settings", session_id=str(session.id))
await client.sessions.stop(str(session.id))

# 带配置文件的会话 — 持久登录状态（Cookie、localStorage）
session = await client.sessions.create(profile_id="your-profile-uuid")

# 文件 — 运行任务前上传到会话
upload_resp = await client.sessions.upload_files(
    str(session.id),
    files=[FileUploadItem(name="data.csv", content_type="text/csv")],
)
# 使用匹配的 Content-Type 头 PUT 每个文件到 upload_resp.files[i].upload_url
# 每个 FileUploadResponseItem 有：.name、.upload_url、.path（S3 相对路径）

# 文件 — 从会话工作区列出/下载
file_list = await client.sessions.files(
    str(session.id),
    include_urls=True,     # 预签名下载 URL（60 秒过期）
    prefix="outputs/",     # 按路径前缀过滤
    limit=50,              # 每页最大数量（默认 50，最大 100）
    cursor=None,           # 来自上次响应的分页游标
)
# 每个 FileInfo 有：.path、.size、.last_modified、.url
# FileListResponse 有：.files、.next_cursor、.has_more

# 会话管理
sessions_list = await client.sessions.list(page=1, page_size=20)
# SessionListResponse 有：.sessions、.total、.page、.page_size
details = await client.sessions.get(str(session.id))
await client.sessions.stop(str(session.id), strategy="task")     # 仅停止任务，保持会话
await client.sessions.stop(str(session.id), strategy="session")  # 销毁沙盒（默认）
await client.sessions.delete(str(session.id))

# 成本跟踪（在任何 SessionResult 上）
print(result.total_cost_usd, result.llm_cost_usd, result.proxy_cost_usd)
print(result.total_input_tokens, result.total_output_tokens)

# 清理
await client.close()  # 或同步客户端的 client.close()
```

#### sessions.create() 参数 (v3)

创建会话并可选地分发任务。全部可选：
- `task: str` — 省略以创建空闲会话（例如先上传文件）
- `model: str` — `"bu-mini"`（默认）或 `"bu-max"`
- `session_id: str` — 分发到现有空闲会话而非创建新会话
- `keep_alive: bool` — 任务后保持会话活跃（默认：`False`）
- `max_cost_usd: float` — 成本上限（美元）
- `profile_id: str` — 浏览器配置文件加载
- `proxy_country_code: str` — 住宅代理国家

#### FileUploadItem 字段
- `name: str` — 文件名，如 `"data.csv"`（必需）
- `content_type: str` — MIME 类型，如 `"text/csv"`（默认：`"application/octet-stream"`）

#### 错误处理 (v3)
```python
from browser_use_sdk.v3 import AsyncBrowserUse, BrowserUseError

try:
    result = await client.run("Do something")
except TimeoutError:
    print("SDK polling timed out (5 min default)")
except BrowserUseError as e:
    print(f"API error: {e}")
```

### TypeScript SDK (v3)

```typescript
import { BrowserUse } from "browser-use-sdk/v3";
import { readFileSync } from "fs";
import { z } from "zod";

const client = new BrowserUse();

const result = await client.run("Find the top HN post");
console.log(result.output);

// 结构化输出（Zod）
const Product = z.object({ name: z.string(), price: z.number() });
const typed = await client.run("Get product info", { schema: Product });

// 资源：client.sessions
const session = await client.sessions.create({ proxyCountryCode: "us" });
await client.run("Log in", { sessionId: session.id, keepAlive: true });
await client.run("Click settings", { sessionId: session.id });
await client.sessions.stop(session.id);

// 文件上传
const upload = await client.sessions.uploadFiles(session.id, {
  files: [{ name: "data.csv", contentType: "text/csv" }],
});
await fetch(upload.files[0].uploadUrl, { method: "PUT", body: readFileSync("data.csv") });

// 文件列表
const files = await client.sessions.files(session.id, {
  includeUrls: true, prefix: "outputs/", limit: 50, cursor: null,
});

// 会话管理
const list = await client.sessions.list({ page: 1, page_size: 20 });
const details = await client.sessions.get(session.id);
await client.sessions.stop(session.id, { strategy: "task" });
await client.sessions.delete(session.id);
```

#### 构造函数选项 (v3)
```typescript
const client = new BrowserUse({
  apiKey: "...",       // 默认：process.env.BROWSER_USE_API_KEY
  baseUrl: "...",      // 默认：https://api.browser-use.com/api/v3
  maxRetries: 2,       // 429 错误重试次数
  timeout: 30_000,     // HTTP 请求超时（毫秒），不是轮询超时
});
```

#### run() 选项 (v3, 第二个参数)
- `model` — `"bu-mini"`（默认）或 `"bu-max"`
- `schema` — Zod Schema 用于结构化输出
- `sessionId` — 重用现有会话
- `keepAlive` — 任务后保持会话活跃（默认：`false`）
- `maxCostUsd` — 成本上限（美元）
- `profileId` — 持久浏览器配置文件 UUID
- `proxyCountryCode` — 住宅代理国家代码
- `outputSchema` — 原始 JSON Schema 对象（推荐使用 Zod 的 `schema`）
- `timeout` — 最大轮询时间（毫秒），默认：`300_000`
- `interval` — 轮询间隔（毫秒），默认：`2_000`

`run()` 返回 `SessionRun<T>` — 可等待。`await` 后给出 `SessionResult<T>`。也有 `.sessionId` 和 `.result` 属性。

### 关键概念 (v3)
- **任务**：文本提示 → Agent 浏览 → 返回输出
- **会话**：有状态的浏览器沙盒。默认自动创建，或手动创建用于后续任务
- **配置文件**：持久的浏览器状态（Cookie、localStorage）。在多个会话中存活
- **配置文件同步**：上传本地 Cookie 到云端：`curl -fsSL https://browser-use.com/profile.sh | sh`
- **代理**：在会话或 `run()` 上设置 `proxy_country_code`。195+ 国家。CAPTCHA 自动处理
- **隐身**：默认开启。反检测、CAPTCHA 解决、广告拦截
- **模型**：`bu-mini`（默认，更快/更便宜）和 `bu-max`（更强大）
- **成本控制**：设置 `max_cost_usd` 限制支出。在结果上检查 `total_cost_usd`
- **自主执行**：...

---

## 定价说明

### 定价概览

| 产品          | 按需付费                | 企业/扩展              | 备注                   |
| ------------- | ----------------------- | ---------------------- | ---------------------- |
| AI Agent 任务 | $0.01 初始化 + 每步费用 | 每步优惠 25%           | 见下方 LLM 定价        |
| 浏览器会话    | $0.06/小时              | $0.03/小时（5 折优惠） | 预收费，未使用时间退款 |
| 技能创建      | $2.00/技能              | $1.00/技能（5 折优惠） | 取消可退款，优化免费   |
| 技能执行      | $0.02/调用              | $0.01/调用（5 折优惠） | 每次 API 调用          |
| 代理数据      | $10/GB                  | $4-5/GB（5-6 折优惠）  | 按数据传输计费         |

### AI Agent 任务定价

任务定价由两部分组成：
1. **任务初始化成本**：每个启动任务 $0.01
2. **任务步骤成本**：基于使用的具体模型的额外成本

#### LLM 模型步骤定价

| 模型                     | API 字符串                 | 每步成本 |
| ------------------------ | -------------------------- | -------- |
| Browser Use 2.0          | browser-use-2.0            | $0.006   |
| Browser Use LLM          | browser-use-llm            | $0.002   |
| O3                       | o3                         | $0.03    |
| Gemini 3 Pro Preview     | gemini-3-pro-preview       | $0.03    |
| Gemini 3 Flash Preview   | gemini-3-flash-preview     | $0.01    |
| Gemini Flash Latest      | gemini-flash-latest        | $0.0075  |
| Gemini Flash Lite Latest | gemini-flash-lite-latest   | $0.005   |
| Claude Sonnet 4.5        | claude-sonnet-4-5-20250929 | $0.05    |
| Claude Sonnet 4.6        | claude-sonnet-4-6          | $0.05    |

**Browser Use 2.0** 是默认模型——为浏览器自动化定制训练。比前沿模型便宜 15 倍，快 6 倍（约 3 秒/步 vs 约 8 秒/步）。

默认使用它（无需配置），或显式传递 `llm`：

```python
result = await client.run("...", llm="browser-use-2.0")
```

#### 成本计算示例

使用 Browser Use 2.0 执行 10 步任务：
- 任务初始化：$0.01
- 10 步 × $0.006/步 = $0.06
- **总成本：$0.07**

使用 Browser Use LLM 执行 10 步任务：
- 任务初始化：$0.01
- 10 步 × $0.002/步 = $0.02
- **总成本：$0.03**（约每美元 33 个任务）

### V3 API 定价（基于 Token）

V3 使用基于 Token 的计费而非固定每步成本。

| 模型                       | 每 1M 输入 | 每 1M 输出 |
| -------------------------- | ---------- | ---------- |
| BU Mini (Gemini 3 Flash)   | ~$0.72     | ~$4.20     |
| BU Max (Claude Sonnet 4.6) | ~$3.60     | ~$18.00    |

包含原始提供商成本的 1.2 倍加价。任务初始化（$0.01）和浏览器会话单独计费。

### 浏览器会话定价

浏览器会话（直接 CDP 访问）与 AI Agent 任务分开计费。

**企业和扩展用户享受浏览器会话费用 5 折优惠。**

| 计划      | 每小时费率 | 每分钟       |
| --------- | ---------- | ------------ |
| 按需付费  | $0.06/小时 | $0.001/分钟  |
| 企业/扩展 | $0.03/小时 | $0.0005/分钟 |

| 项目     | 详情                 |
| -------- | -------------------- |
| 最低收费 | 1 分钟               |
| 计费     | 开始时预收费         |
| 退款     | 提前停止时按比例退款 |

#### 浏览器会话计费工作原理

1. **预收费**：会话开始时根据超时时长收取全额
2. **比例退款**：提前停止时退还未使用时间费用
3. **最低计费**：至少计费 1 分钟

**示例（按需付费）**：启动 60 分钟会话（收取 $0.06）。30 分钟后停止。收到 $0.03 退款。

**示例（企业）**：相同场景预收费仅 $0.03，未使用时间退款 $0.015。

#### 超时限制

所有计划支持每个浏览器会话最长 **4 小时（240 分钟）**。

### 技能定价

| 项目                 | 按需付费       | 企业/扩展                  |
| -------------------- | -------------- | -------------------------- |
| 技能创建             | $2.00/技能     | $1.00/技能（5 折优惠）     |
| 技能执行             | $0.02/API 调用 | $0.01/API 调用（5 折优惠） |
| 技能优化             | 免费           | 免费                       |
| 最低余额要求（创建） | $2.00          | $2.00                      |
| 最低余额要求（执行） | $0.10          | $0.10                      |

#### 技能创建计费工作原理

1. **预收费**：开始创建技能时收费
2. **取消退款**：生成完成前取消可获全额退款
3. **优化免费**：迭代现有技能无需费用

### 代理定价

代理使用按传输的数据 GB 收费。

**企业和扩展用户享受代理费用 5-6 折优惠。**

| 计划     | 代理费用          |
| -------- | ----------------- |
| 按需付费 | $10/GB            |
| 企业     | $5/GB（5 折优惠） |
| 扩展     | $4/GB（6 折优惠） |

设置会话的 `proxyCountryCode` 时自动启用代理。数据传输按实际使用量计费。

---

## 最佳实践与技巧

### 结构化输出技巧

定义所需数据的 Schema，Agent 会以类型化对象返回而非原始文本。每当需要以编程方式处理结果时使用此功能。

```python
from browser_use_sdk import AsyncBrowserUse
from pydantic import BaseModel

class Product(BaseModel):
    name: str
    price: float
    rating: float

class ProductList(BaseModel):
    items: list[Product]

client = AsyncBrowserUse()
result = await client.run(
    "Get the top 3 results for 'wireless headphones' on Amazon",
    output_schema=ProductList,
)
for p in result.output.items:
    print(f"{p.name}: ${p.price} ({p.rating}★)")
```

**提示**：
- 使用 Browser Use 2.0 约需 8-12 步
- 尽可能保持 Schema 扁平
- 嵌套 Schema 可以使用但会增加提取复杂度

### 配置文件与 Secrets

使用浏览器配置文件跳过登录流程——Agent 以认证状态开始。添加 Secrets 作为快速过期 Cookie 网站的后备方案。

**适用场景**：
- 你有定期登录的账户，想让 Agent 使用它们
- 需要 Agent 与私人仪表板、收件箱或设置页面交互
- 希望避免传递原始凭据

```python
from browser_use_sdk import AsyncBrowserUse

client = AsyncBrowserUse()

# 1. 使用配置文件创建会话
session = await client.sessions.create(profile_id="your-profile-id")

# 2. 运行认证任务
result = await client.run(
    "Go to my GitHub notifications and summarize the unread ones",
    session_id=session.id,
    secrets={"github.com": "backup-token-if-needed"},
    allowed_domains=["github.com"],
)
print(result.output)

# 3. 清理
await client.sessions.stop(session.id)
```

**重要提示**：
- ✅ 完成后务必停止会话——配置文件状态（Cookie、localStorage）仅在会话结束时保存
- ✅ 配置文件保留 Cookie、localStorage 和保存的密码
- ✅ Secrets 按域名作用域——Agent 仅在匹配的域名上使用它们
- ✅ 结合两者以获得最大可靠性

### 成本优化建议

1. **使用默认模型**：Browser Use 2.0 比其他模型便宜 15 倍，快 6 倍
2. **设置成本上限**：使用 `max_cost_usd` 参数限制支出
3. **重用会话**：对后续任务使用 `keep_alive=True` 避免重复初始化
4. **监控使用情况**：检查结果上的 `total_cost_usd` 跟踪支出
5. **考虑订阅**：如果使用量大，企业/扩展计划提供 5-6 折优惠

### 性能优化

1. **使用 start_url**：直接将 Agent 发送到目标页面节省步骤
2. **限制域名**：使用 `allowed_domains` 防止 Agent 偏离主题
3. **批量操作**：单个任务中完成多个相关操作
4. **使用配置文件**：避免重复登录节省时间
5. **适当使用 flash_mode**：简单任务使用更快模式

### 错误处理最佳实践

```python
from browser_use_sdk import AsyncBrowserUse, BrowserUseError

try:
    client = AsyncBrowserUse()
    result = await client.run("Your task here")
    print(f"Success: {result.output}")
except TimeoutError:
    print("任务执行超时（默认 5 分钟）")
except BrowserUseError as e:
    print(f"API 错误：{e}")
except Exception as e:
    print(f"意外错误：{e}")
finally:
    await client.close()
```

### 调试技巧

1. **使用 live_url**：实时监控浏览器状态
2. **启用流式传输**：查看 Agent 执行的每个步骤
3. **检查 steps 数组**：了解任务执行详情
4. **使用消息流式传输**：获取完整的对话历史
5. **查看成本明细**：了解各项费用组成

---

## 其他资源

- **GitHub**: [browser-use/browser-use](https://github.com/browser-use/browser-use)
- **官网**: [browser-use.com](https://browser-use.com)
- **云控制台**: [cloud.browser-use.com](https://cloud.browser-use.com)
- **定价页面**: [browser-use.com/pricing](https://browser-use.com/pricing)
- **开源文档**: [/open-source/introduction](/open-source/introduction)

---

**文档版本**: 2026 年 3 月  
**基于版本**: Browser Use Cloud v3 (实验版) 和 v2  
**最后更新**: 根据官方文档整理
