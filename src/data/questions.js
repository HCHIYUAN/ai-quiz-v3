// 12 題，4 類 × 3 題
export const QUESTIONS = [
  // ── 📱 日常應用篇 ──────────────────────────────
  { id:1, cat:'📱 日常應用篇',
    q:'ChatGPT 是哪家公司開發的？',
    opts:['Google','OpenAI','Microsoft','Meta'], ans:1,
    exp:'ChatGPT 由 OpenAI 開發，2022年11月推出，5天達100萬用戶。' },

  { id:2, cat:'📱 日常應用篇',
    q:'下列哪個不是 AI 聊天工具？',
    opts:['ChatGPT','Claude','Gemini','Photoshop'], ans:3,
    exp:'Photoshop 是 Adobe 的圖像編輯軟體，本身不是 AI 聊天工具。' },

  { id:3, cat:'📱 日常應用篇',
    q:'AI 的「幻覺（Hallucination）」指的是什麼？',
    opts:['AI 看到幻象','AI 捏造不存在的資訊','AI 反應太慢','AI 忘記對話內容'], ans:1,
    exp:'AI 幻覺是指模型自信地給出錯誤或虛構的資訊，例如編造不存在的論文。' },

  // ── 💼 工作應用篇 ──────────────────────────────
  { id:4, cat:'💼 工作應用篇',
    q:'哪種 Prompt 寫法通常效果最好？',
    opts:['越短越好','只說「幫我寫文章」','說清楚角色、格式、字數限制','全部用英文'], ans:2,
    exp:'好的 Prompt 要說明：角色、輸出格式、有哪些限制。資訊越具體，結果越精準。' },

  { id:5, cat:'💼 工作應用篇',
    q:'用 AI 寫完重要郵件後，最應該做什麼？',
    opts:['直接送出','仔細核對再送出','翻成英文再核對','請同事幫你看'], ans:1,
    exp:'AI 可能產生錯誤資訊或不符合你意圖的內容。重要文件一定要人工審核後再使用。' },

  { id:6, cat:'💼 工作應用篇',
    q:'GitHub Copilot 主要用途是什麼？',
    opts:['管理 GitHub 倉庫','寫程式時自動建議程式碼','幫你 review 程式碼','自動修 bug'], ans:1,
    exp:'GitHub Copilot 是 AI 程式助手，在你打字時即時建議下一行程式碼，提升開發效率。' },

  // ── 🧠 進階知識篇 ──────────────────────────────
  { id:7, cat:'🧠 進階知識篇',
    q:'AI 的「知識截止日期」是什麼意思？',
    opts:['AI 每天關機','AI 某時間點後的事不知道','AI 的授權到期','AI 不能學新東西'], ans:1,
    exp:'模型訓練有截止日期，此後的事件它不知道。所以 AI 有時會說「根據我的知識…」。' },

  { id:8, cat:'🧠 進階知識篇',
    q:'Token 是什麼？',
    opts:['AI 的登入憑證','AI 處理文字的最小單位','AI 使用的貨幣','AI 的記憶體單位'], ans:1,
    exp:'Token 是語言模型處理文字的基本單位，約 3/4 個英文單字或一個中文字。費用按 Token 計算。' },

  { id:9, cat:'🧠 進階知識篇',
    q:'Context Window 越大代表什麼？',
    opts:['AI 視窗越大','AI 一次能記住的文字越多','AI 回應越快','AI 越貴'], ans:1,
    exp:'Context Window 是 AI 一次能「看到」的文字量。越大可以處理越長的文件。' },

  // ── ⚙️ 技術深度篇 ──────────────────────────────
  { id:10, cat:'⚙️ 技術深度篇',
    q:'LLM 的全名是什麼？',
    opts:['Large Language Model','Long Learning Machine','Layered Logic Module','Low Latency Model'], ans:0,
    exp:'LLM = Large Language Model（大型語言模型）。GPT-4 估計有超過 1 兆個參數。' },

  { id:11, cat:'⚙️ 技術深度篇',
    q:'GPT 中的 T 代表什麼？',
    opts:['Training','Technology','Transformer','Token'], ans:2,
    exp:'GPT = Generative Pre-trained Transformer。Transformer 是 2017年 Google 提出的架構。' },

  { id:12, cat:'⚙️ 技術深度篇',
    q:'把 AI 的 Temperature 設成 0 會怎樣？',
    opts:['AI 會關機','AI 回應更有創意','AI 幾乎每次給相同答案','AI 回應更慢'], ans:2,
    exp:'Temperature 控制隨機性。設為 0 = 確定性輸出，適合需要一致答案的任務。' },
]

export const LEVELS = [
  { min:0,  max:3,  emoji:'😴', name:'野比大雄',   color:'#6B7280', desc:'AI時代來了你還在睡覺...' },
  { min:4,  max:6,  emoji:'🖍️', name:'野原新之助', color:'#F59E0B', desc:'有點壞、有點聰明！' },
  { min:7,  max:9,  emoji:'🔍', name:'江戶川柯南', color:'#3B82F6', desc:'推理能力超強！' },
  { min:10, max:11, emoji:'🌸', name:'小丸子',     color:'#EC4899', desc:'差一點點就滿分～' },
  { min:12, max:12, emoji:'🔵', name:'哆啦A夢',   color:'#06B6D4', desc:'口袋裡全是AI神器！滿分！' },
]

export function getLevel(score) {
  return LEVELS.find(l => score >= l.min && score <= l.max) || LEVELS[0]
}
