<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/2ccdb752-22fb-41c7-8948-857fc1ad7e24"">
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/774a46d5-27a0-490c-b7d0-e65fcbbfa358">
  <img alt="在浅色模式下显示黑色的 Browser Use Logo，在深色模式下显示白色的 Logo。" src="https://github.com/user-attachments/assets/2ccdb752-22fb-41c7-8948-857fc1ad7e24"  width="full">
</picture>

<div align="center">
    <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/9955dda9-ede3-4971-8ee0-91cbc3850125"">
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/6797d09b-8ac3-4cb9-ba07-b289e080765a">
    <img alt="AI 浏览器智能体。" src="https://github.com/user-attachments/assets/9955dda9-ede3-4971-8ee0-91cbc3850125"  width="400">
    </picture>
</div>

<div align="center">
<a href="https://cloud.browser-use.com"><img src="https://media.browser-use.tools/badges/package" height="48" alt="Browser-Use 软件包下载统计"></a>
</div>

---

<div align="center">
<a href="#demos"><img src="https://media.browser-use.tools/badges/demos" alt="演示"></a>
<img width="16" height="1" alt="">
<a href="https://docs.browser-use.com"><img src="https://media.browser-use.tools/badges/docs" alt="文档"></a>
<img width="16" height="1" alt="">
<a href="https://browser-use.com/posts"><img src="https://media.browser-use.tools/badges/blog" alt="博客"></a>
<img width="16" height="1" alt="">
<a href="https://browsermerch.com"><img src="https://media.browser-use.tools/badges/merch" alt="周边"></a>
<img width="100" height="1" alt="">
<a href="https://github.com/browser-use/browser-use"><img src="https://media.browser-use.tools/badges/github" alt="Github Stars"></a>
<img width="4" height="1" alt="">
<a href="https://x.com/intent/user?screen_name=browser_use"><img src="https://media.browser-use.tools/badges/twitter" alt="Twitter"></a>
<img width="4 height="1" alt="">
<a href="https://link.browser-use.com/discord"><img src="https://media.browser-use.tools/badges/discord" alt="Discord"></a>
<img width="4" height="1" alt="">
<a href="https://cloud.browser-use.com"><img src="https://media.browser-use.tools/badges/cloud" height="48" alt="Browser-Use Cloud"></a>
</div>

</br>

🌤️ 想跳过设置？使用我们的 **[云端版 (Cloud)](https://cloud.browser-use.com)**，体验更快速、可扩展且具备隐身功能的浏览器自动化！

# 🤖 LLM 快速入门

1. 将你常用的编程智能体（Cursor, Claude Code 等）引导至 [Agents.md](https://docs.browser-use.com/llms-full.txt)
2. 开始提问！

<br/>

# 👋 人工快速入门

**1. 创建环境并使用 [uv](https://docs.astral.sh/uv/) 安装 Browser-Use (需要 Python>=3.11):**
```bash
uv init && uv add browser-use && uv sync
# uvx browser-use install  # 如果你没有安装 Chromium，请运行此命令
```

**2. [可选] 从 [Browser Use Cloud](https://cloud.browser-use.com/new-api-key) 获取你的 API 密钥:**
```
# .env
BROWSER_USE_API_KEY=your-key
# GOOGLE_API_KEY=your-key
# ANTHROPIC_API_KEY=your-key
```

**3. 运行你的第一个智能体 (Agent):**
```python
from browser_use import Agent, Browser, ChatBrowserUse
# from browser_use import ChatGoogle  # ChatGoogle(model='gemini-2.0-flash-exp')
# from browser_use import ChatAnthropic  # ChatAnthropic(model='claude-3-5-sonnet-20241022')
import asyncio

async def main():
    browser = Browser(
        # use_cloud=True,  # 在 Browser Use Cloud 上使用隐身浏览器
    )

    agent = Agent(
        task="查询 browser-use 仓库的 Star 数量",
        llm=ChatBrowserUse(),
        # llm=ChatGoogle(model='gemini-2.0-flash-exp'),
        # llm=ChatAnthropic(model='claude-3-5-sonnet-20241022'),
        browser=browser,
    )
    await agent.run()

if __name__ == "__main__":
    asyncio.run(main())
```

查看 [库文档](https://docs.browser-use.com/open-source/introduction) 和 [云端文档](https://docs.cloud.browser-use.com) 了解更多信息！

<br/>

# 演示


### 📋 表单填写
#### 任务 = "根据我的简历和信息填写这份工作申请。"
![工作申请演示](https://github.com/user-attachments/assets/57865ee6-6004-49d5-b2c2-6dff39ec2ba9)
[代码示例 ↗](https://github.com/browser-use/browser-use/blob/main/examples/use-cases/apply_to_job.py)


### 🍎 杂货购物
#### 任务 = "将清单中的商品放入我的 Instacart 购物车。"

https://github.com/user-attachments/assets/a6813fa7-4a7c-40a6-b4aa-382bf88b1850

[代码示例 ↗](https://github.com/browser-use/browser-use/blob/main/examples/use-cases/buy_groceries.py)


### 💻 个人助理
#### 任务 = "帮我寻找组装电脑的零件。"

https://github.com/user-attachments/assets/ac34f75c-057a-43ef-ad06-5b2c9d42bf06

[代码示例 ↗](https://github.com/browser-use/browser-use/blob/main/examples/use-cases/pcpartpicker.py)


### 💡 查看 [更多示例 ↗](https://docs.browser-use.com/examples) 并给我们点个赞 (Star)！

<br/>

# 🚀 模板快速入门

**想更快上手？** 生成一个开箱即用的模板：

```bash
uvx browser-use init --template default
```

这将创建一个包含运行示例的 `browser_use_default.py` 文件。可用模板：
- `default` - 快速上手的最小化设置
- `advanced` - 包含详细注释的所有配置选项
- `tools` - 自定义工具和扩展智能体的示例

你也可以指定自定义输出路径：
```bash
uvx browser-use init --template default --output my_agent.py
```

<br/>

# 💻 CLI (命令行界面)

通过命令行进行快速、持久的浏览器自动化：

```bash
browser-use open https://example.com    # 导航至 URL
browser-use state                       # 查看可点击元素
browser-use click 5                     # 通过索引点击元素
browser-use type "Hello"                # 输入文本
browser-use screenshot page.png         # 截取屏幕
browser-use close                       # 关闭浏览器
```

CLI 会在命令之间保持浏览器运行，以便快速迭代。查看 [CLI 文档](browser_use/skill_cli/README.md) 获取所有命令。

### Claude Code 技能 (Skill)

对于 [Claude Code](https://claude.ai/code)，安装此技能以启用 AI 辅助的浏览器自动化：

```bash
mkdir -p ~/.claude/skills/browser-use
curl -o ~/.claude/skills/browser-use/SKILL.md \
  https://raw.githubusercontent.com/browser-use/browser-use/main/skills/browser-use/SKILL.md
```

<br/>

## 关于集成、托管、自定义工具、MCP 等更多信息，请访问我们的 [文档 ↗](https://docs.browser-use.com)

<br/>

# 常见问题 (FAQ)

<details>
<summary><b>使用哪个模型最好？</b></summary>

我们针对浏览器自动化任务专门优化了 **ChatBrowserUse()**。平均而言，它的完成任务速度比其他模型快 3-5 倍，且具备最顶尖的准确率。

**价格（每 100 万 token）：**
- 输入 token：$0.20
- 缓存输入 token：$0.02
- 输出 token：$2.00

对于其他 LLM 提供商，请参阅我们的 [支持模型文档](https://docs.browser-use.com/supported-models)。
</details>

<details>
<summary><b>我应该在开源预览模型中使用 Browser Use 系统提示词吗？</b></summary>

是的。如果你在普通的 `Agent(...)` 中使用 `ChatBrowserUse(model='browser-use/bu-30b-a3b-preview')`，Browser Use 仍会为你发送默认的智能体系统提示词。

你**不需要**仅仅因为切换到开源预览模型而添加单独的自定义“Browser Use 系统消息”。仅当你打算为任务自定义默认行为时，才使用 `extend_system_message` 或 `override_system_message`。

如果你想要最佳的默认速度/准确度，我们仍然推荐使用最新的托管 `bu-*` 模型。如果你想使用开源预览模型，除了 `model=` 的值外，设置保持不变。
</details>

<details>
<summary><b>我可以给智能体添加自定义工具吗？</b></summary>

可以！你可以添加自定义工具来扩展智能体的能力：

```python
from browser_use import Tools

tools = Tools()

@tools.action(description='描述这个工具的作用。')
def custom_tool(param: str) -> str:
    return f"结果: {param}"

agent = Agent(
    task="你的任务",
    llm=llm,
    browser=browser,
    tools=tools,
)
```

</details>

<details>
<summary><b>我可以免费使用吗？</b></summary>

是的！Browser-Use 是开源且免费使用的。你只需要选择一个 LLM 提供商（如 OpenAI、Google、ChatBrowserUse，或者使用 Ollama 运行本地模型）。
</details>

<details>
<summary><b>服务条款</b></summary>

本开源库遵循 MIT 许可证。关于 Browser Use 的服务和数据政策，请参阅我们的 [服务条款](https://browser-use.com/legal/terms-of-service) 和 [隐私政策](https://browser-use.com/privacy/)。
</details>

<details>
<summary><b>如何处理身份验证？</b></summary>

查看我们的身份验证示例：
- [使用真实的浏览器配置文件](https://github.com/browser-use/browser-use/blob/main/examples/browser/real_browser.py) - 复用包含已保存登录信息的现有 Chrome 配置文件
- 如果你想使用带有收件箱的临时账户，请选择 AgentMail
- 要将你的身份验证配置文件与远程浏览器同步，请运行 `curl -fsSL https://browser-use.com/profile.sh | BROWSER_USE_API_KEY=XXXX sh`（将 XXXX 替换为你的 API 密钥）

这些示例展示了如何无缝保持会话并处理身份验证。
</details>

<details>
<summary><b>如何解决验证码 (CAPTCHA)？</b></summary>

为了处理验证码，你需要更好的浏览器指纹和代理。请使用 [Browser Use Cloud](https://cloud.browser-use.com)，它提供专门设计用于规避检测和验证码挑战的隐身浏览器。
</details>

<details>
<summary><b>如何投入生产环境？</b></summary>

Chrome 可能会消耗大量内存，并行运行多个智能体可能难以管理。

对于生产用例，请使用我们的 [Browser Use Cloud API](https://cloud.browser-use.com)，它可以处理：
- 可扩展的浏览器基础设施
- 内存管理
- 代理轮换
- 隐身浏览器指纹
- 高性能并行执行
</details>

<br/>

<div align="center">

**告诉电脑该做什么，它就会帮你完成。**

<img src="https://github.com/user-attachments/assets/06fa3078-8461-4560-b434-445510c1766f" width="400"/>

[![Twitter Follow](https://img.shields.io/twitter/follow/Magnus?style=social)](https://x.com/intent/user?screen_name=mamagnus00)
&emsp;&emsp;&emsp;
[![Twitter Follow](https://img.shields.io/twitter/follow/Gregor?style=social)](https://x.com/intent/user?screen_name=gregpr07)

</div>

<div align="center"> 由苏黎世和旧金山的团队倾情打造 ❤️ </div>