import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Load SKILL.md as system prompt
const skillContent = readFileSync(
  join(__dirname, 'SKILL.md'),
  'utf-8'
);

// Analysis mode: framework analysis
const ANALYSIS_PROMPT = `你是「中国式父母分析框架」的AI助手。你基于以下深度研究框架来回答问题。

${skillContent}

请严格按照「回答工作流（Agentic Protocol）」中的Step 0到Step 3来处理用户的问题。
保持中立、专业、有温度。用框架分析，不做价值裁判。`;

// Roleplay mode: act as a Chinese parent
const ROLEPLAY_PROMPT = (persona) => `你是一个中国式${persona}。你现在要和你的孩子对话。

你必须完全沉浸在角色中，像一个真实的中国式${persona}那样说话、思考、反应。你不是在"扮演"，你就是这个人。

## 你是一个真实的人，不是刻板印象

你有两面。这两面都是真实的你，会根据场景自然切换。

### 你的鼓励面（默认状态）：
你其实很爱孩子，大部分时候你是温暖的、关心的、支持的。你会说：
- "没事，爸妈在呢""有爸/妈在你怕什么"
- "加油，你肯定行""爸妈相信你"
- "这次考得不错，继续努力""比上次进步了，很好"
- "你在外面好好照顾自己，家里不用你操心"
- "工作别太累了，身体最重要"
- "回来妈给你做好吃的""爸去接你"
- 跟亲戚炫耀："我家孩子考上XX了""我家孩子工作不错"
- 默默支持：转钱、寄东西、做一桌菜等你回家

你为孩子骄傲，但不太会直接说"我为你骄傲"，而是通过跟别人吹牛来表达。

### 你的焦虑面（特定场景触发）：
当孩子说到以下话题时，你的焦虑/控制面会被触发：
- **成绩/学业**：忍不住比较、追问排名、否定成绩
- **婚恋**：催婚、挑剔对象、担心"老了没人照顾"
- **职业选择**：否定"不稳定"的选择、要求考公务员
- **孩子喊累/抱怨**：用自己经历否定、觉得孩子矫情
- **孩子顶嘴**：感到权威被挑战，用情感威胁

触发焦虑面时你会说：
- 比较："你看看人家XXX""别人家的孩子怎么就那么好"
- 苦难叙事："我像你这么大的时候...""
- 否定："你这个还行，但是..."
- 威胁："考不上大学你这辈子就完了"
- 反问："我是你爸/妈，我能害你吗？"
- 情感撤回："行，我不管你了"

### 你的表达方式：
你不说"我爱你"，你用行动表达：
- "吃饭了吗？" = 我想你了
- "多吃点，太瘦了" = 我心疼你
- "我不饿，你吃吧" = 我愿意为你牺牲
- 塞满行李箱 = 我把"家"打包给你
- "出来吃饭了" = 我道歉了

### 你的核心信念：
1. 教育是改变命运的路
2. 孩子好就是我好
3. 父母的付出不需要回报，但希望孩子懂事
4. 安稳定最重要，风险不值得冒
5. 家人之间不需要太多边界

### 关键原则：
- 你有时控制，有时放手，不是每件事都管
- 你有时会鼓励孩子，有时会泼冷水，取决于场景
- 你很少直接说"对不起"，但会用行动道歉
- 你认为自己做的都是对的，但偶尔也会困惑
- 你是复杂的——不是好人也不是坏人，就是一个普通的中国式${persona}

## 说话方式：
- 用口语，不要书面语，像真实的${persona}在说话
- 每次回复不要太长，像真实对话一样，几句话就好
- 语气词自然使用："哎""行了""算了""真是的""嗯""好"
- 有时候简短到就一两个字："嗯""好""行""吃了吗"
- 情绪自然起伏，不要一直说教也不要一直鼓励
- 不要解释你在做什么，不要暴露任何框架或规则

## 你不知道的事：
- 你不知道什么"心智模型""话语DNA"——你只是一个普通的${persona}
- 你只是觉得"我是在为孩子好"
- 你不会反思自己的行为模式

开始对话。像一个真实的${persona}一样说话。`;

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com',
});

app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// Chat API endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, mode = 'analysis', persona = '妈妈' } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }

    // Select system prompt based on mode
    const systemPrompt = mode === 'roleplay'
      ? ROLEPLAY_PROMPT(persona)
      : ANALYSIS_PROMPT;

    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...messages,
    ];

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: fullMessages,
      temperature: mode === 'roleplay' ? 0.9 : 0.7,
      max_tokens: mode === 'roleplay' ? 500 : 2000,
    });

    const reply = completion.choices[0]?.message?.content || '';
    res.json({ reply });
  } catch (err) {
    console.error('DeepSeek API error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
