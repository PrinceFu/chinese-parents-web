# 中国式父母 · 在线聊天

> 微信可用的中国式父母分析框架聊天界面。支持**对话模式**和**分析模式**。

[English](#english) | [框架Skill](https://github.com/PrinceFu/chinese-parents-skill)

## 功能

- **对话模式**：和 AI 扮演的中国式父母（妈妈/爸爸/奶奶/爷爷）聊天，体验真实的亲子对话
- **分析模式**：输入一句话或场景，用学术框架分析背后的深层逻辑
- **微信优化**：移动端优先，打开即用

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/PrinceFu/chinese-parents-web.git
cd chinese-parents-web
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 API Key

```bash
cp .env.example .env
```

编辑 `.env`，填入你的 [DeepSeek API Key](https://platform.deepseek.com/api_keys)：

```
DEEPSEEK_API_KEY=sk-你的api_key
PORT=3000
```

### 4. 启动

```bash
npm start
```

浏览器打开 `http://localhost:3000`。

## 项目结构

```
chinese-parents-web/
├── server.js           # Express 后端（DeepSeek API 代理）
├── SKILL.md            # 分析框架（5个心智模型 + 8条决策启发式 + 7个话语DNA）
├── public/
│   └── index.html      # 微信风格聊天界面
├── package.json
├── .env.example        # 环境变量模板
└── .gitignore
```

## 技术栈

- **后端**：Express.js + DeepSeek API（OpenAI 兼容格式）
- **前端**：纯 HTML/CSS/JS，无框架依赖
- **AI 模型**：deepseek-chat

## 部署

支持部署到任意 Node.js 托管平台（Railway、Render、Vercel Serverless 等），只需配置环境变量 `DEEPSEEK_API_KEY`。

## 相关项目

- [中国式父母分析框架 Skill](https://github.com/PrinceFu/chinese-parents-skill) — Claude Code 可用的思维框架 Skill

## 许可证

[MIT License](LICENSE)

---

<a id="english"></a>
## English

A WeChat-compatible chat interface for the Chinese Parents analysis framework. Two modes: **Dialogue** (chat with an AI Chinese parent) and **Analysis** (framework-based behavioral analysis).

### Quick Start

```bash
git clone https://github.com/PrinceFu/chinese-parents-web.git
cd chinese-parents-web
npm install
cp .env.example .env
# Edit .env — add your DeepSeek API key from https://platform.deepseek.com/api_keys
npm start
```

Open `http://localhost:3000`.
