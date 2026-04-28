# ROADMAP.md — 易经问卦 · Growth & Product Roadmap

> 面向欧美市场的百万级 App 改造计划。所有后续产品迭代、功能设计、增长实验均在此文档中衍生和记录。
>
> 核心命题：**把"问卦"这个私密行为，变成一个需要另一个人参与才能完成或更完整的体验。**

---

## 产品定位

**目标用户：** 欧美 25–40 岁，有精神探索意愿，使用过 Co-Star / The Pattern / Headspace 的用户群体
**核心竞争力：** 易经作为世界上最古老的决策系统，比占星更具哲学深度，AI 赋予个性化解读
**品牌叙事：** *"The oldest AI — 3,000 years before silicon."*

---

## 增长飞轮

```
免费每日卦（日活钩）
        ↓
触发问题 → 完整体验需要"邀请朋友"或付费
        ↓                         ↓
朋友下载（病毒获客）           付费订阅（收入）
        ↓
朋友分享神秘 Story 卡片
        ↓
更多人看到 → 更多人下载
```

**核心指标目标：**

| 指标 | 目标值 | 当前状态 |
|------|--------|---------|
| K 因子 | > 0.4 | 未测量 |
| 7 日留存 | > 40% | 未测量 |
| 30 日留存 | > 20% | 未测量 |
| 付费转化率 | > 8% | 未测量 |
| 分享率（每次 reading 后） | > 15% | 未测量 |

---

## 与百万级 App 的差距分析

| 维度 | 当前状态 | 百万级标准 | 差距 |
|------|---------|----------|------|
| 身份认同 | 工具型使用 | 用户把它当作"我的精神坐标" | 无本命卦人格叙事 |
| 社交触点 | 仅有静态分享图 | 关系型交互，牵引他人入场 | 无拉新机制 |
| 传播货币 | 完整读卦结果 | 引发共鸣+好奇的"钩子内容" | 分享卡未优化 |
| 留存钩子 | Streak 徽章 | 每日仪式感+叙事连贯性 | 无每日内容体系 |
| 内容深度 | 一次性 AI 解卦 | 随时间演变的个性化叙事 | 无历史洞察 |
| 沉浸感 | 无声音 | Sound design 驱动情绪 | 缺失声音层 |

---

## 功能优先级总览

| 优先级 | 功能 | 分类 | 状态 | 预计影响 |
|--------|------|------|------|---------|
| 🔴 P0 | Oracle Match — 关系相容性问卦 | 病毒传播 | ✅ 客户端完成 | K因子 +0.3 |
| 🔴 P0 | Story 分享卡重设计（9:16 钩子句） | 病毒传播 | ✅ 完成 | 分享率 ×3 |
| 🟠 P1 | 本命卦 Profile + 人格叙事系统 | 身份认同 | 📋 待开发 | 7日留存 +15% |
| 🟠 P1 | iOS Home Screen Widget | 留存+口碑 | 📋 待开发 | DAU +20% |
| 🟡 P2 | Group Oracle — 群体问卦房间 | 病毒传播 | 📋 待开发 | K因子 +0.2 |
| 🟡 P2 | Gift a Reading — 赠卦功能 | 获客转化 | 📋 待开发 | 付费转化 +3% |
| 🟢 P3 | Sound Design — 投币音效+环境音 | 沉浸感 | 📋 待开发 | 留存 +8% |
| 🟢 P3 | Weekly Oracle Digest | 再激活 | 📋 待开发 | 30日留存 +10% |
| 🟢 P3 | Trending Questions 社区墙 | 社交证明 | 📋 待开发 | 转化率 +5% |

---

## P0 — Oracle Match（关系相容性问卦）

### 产品逻辑
> Co-Star 靠"朋友关系相容性"单周新增 500 万用户（2019）。本功能直接复刻其核心病毒传播路径。

**用户流程：**
```
用户 A 完成自己的问卦
  → 首次触发"See how a friend relates to this reading"
  → 生成专属邀请链接（含本次卦象 ID）
  → 发给朋友 B（iMessage / WhatsApp / 复制链接）

朋友 B 打开链接
  → 落地页展示神秘的卦象 + "Your friend cast the oracle. The reading awaits both of you."
  → 引导 B 下载 App / 在网页完成起卦
  → B 完成投币后，双方卦象合并

结果页：
  → 两个卦象的"关系解读"（AI 生成）
  → "Are you both facing the same crossroads?" 叙事框架
  → 可再次分享给更多人
```

**核心设计原则：**
- 邀请链接有效期 48 小时（制造紧迫感）
- B 的落地页**不透露** A 的完整解读，只展示卦象符号
- 关系解读使用"你们之间"的第二人称（"You two stand at..."）

**技术要点：**
- 后端生成短链（`oracle.app/m/[6位码]`）
- 链接携带：卦象 ID + 邀请人匿名标识 + 过期时间
- Deep link 唤起 App 或引导至 Web fallback
- AI prompt 接收双卦 → 生成关系叙事

**文件改动范围：**
- `src/screens/HomeScreen.tsx` — 完成后添加 Oracle Match 入口
- `src/screens/OracleMatchScreen.tsx` — 新建，邀请 + 结果页
- `src/lib/sharing.ts` — 添加生成邀请链接逻辑
- `src/lib/api.ts` — 添加关系解读 API 调用

**状态：** ✅ 客户端完成（`OracleMatchScreen.tsx` + `sharing.ts`）
**后端待实现：** 短链存储与解析、双卦合并 API（`/api/match/[code]`）

---

## P0 — Story 分享卡重设计

### 产品逻辑
> 当前 ShareCard 是事后被动分享完整内容。需改造为**主动传播货币**：足够精准让人觉得"它说的是我"，足够模糊让旁观者好奇"它说的是我吗"。

**新分享卡规格：**

```
格式：竖版 9:16（1080×1920px），专为 Instagram Story / TikTok 优化

布局（从上至下）：
  ┌─────────────────────────┐
  │     [顶部留白 80pt]      │
  │   I  C H I N G          │  ← 品牌名，小号金色，letter-spacing 8
  │                         │
  │         ䷀               │  ← 大卦象符号，120pt，居中
  │      Heaven · 乾         │  ← 卦名，24pt
  │                         │
  │  ────────────────────   │  ← 金色细分割线
  │                         │
  │ "The oracle sees a      │  ← AI 提炼的钩子句，18pt
  │  threshold you've been  │    最多 2 行，留白充足
  │  avoiding."             │
  │                         │
  │  [关于 _爱情_ 的问题]    │  ← 仅显示问题类别，不透露具体问题
  │                         │
  │  ────────────────────   │
  │                         │
  │  See your reading →     │  ← CTA，小号，金色
  │  oracle.app             │  ← 域名
  └─────────────────────────┘
```

**钩子句生成规则（AI Prompt 增强）：**
- 长度：10–18 个英文单词
- 语气：先知式，第二人称，现在时
- 禁止：具体建议、确定性结论、问题内容泄露
- 示例风格：
  - *"Something you called a wall is actually a door."*
  - *"The oracle sees motion where you feel stillness."*
  - *"What you're protecting may be what's holding you back."*

**文件改动范围：**
- `src/components/ShareCard.tsx` — 重构为 9:16 竖版 + 钩子句 ✅
- `src/lib/hookSentence.ts` — 客户端钩子句提取（无需新 API）✅
- `src/screens/HomeScreen.tsx` — 分享入口前置，更显眼 ✅

**状态：** ✅ 完成

---

## P1 — 本命卦 Profile + 人格叙事系统

### 产品逻辑
> 欧美用户说"I'm a Scorpio"的频率和自豪感说明：**神秘学已经是身份标签**。
> 目标：让用户说出 "My birth hexagram is Heaven — I was born to initiate."

**功能模块：**

1. **本命卦计算**
   - 输入：出生年月日（已有 NatalChartScreen）
   - 输出：本命卦 + 流年卦
   - 算法：依据农历/天干地支映射到 64 卦

2. **人格叙事页（Hexagram Profile）**
   - 本命卦符号（大，居中，动态粒子背景）
   - 4 段人格描述（参照 MBTI 叙事结构）：
     - Core Nature（本质）
     - Strengths（优势）
     - Shadow（阴暗面——欧美用户特别热衷于"shadow work"）
     - Life Theme（人生主题）
   - 可生成专属分享卡："I am Hexagram 1 · Heaven"

3. **兼容性入口**
   - "How do you relate to [Hexagram X]?" → 引导 Oracle Match

**文件改动范围：**
- `src/screens/NatalChartScreen.tsx` — 扩展为完整 Profile 页
- `src/lib/natalChart.ts` — 添加人格叙事数据
- 新增 64 卦人格描述数据文件

**状态：** 📋 待开发

---

## P1 — iOS Home Screen Widget

### 产品逻辑
> 主屏幕 Widget 是线下口碑传播最强入口。"你手机上那个符号是什么？"
> Widgetsmith 靠 Widget 单一功能登顶 App Store。

**Widget 规格：**
- 小尺寸（2×2）：今日卦象符号 + 卦名
- 中尺寸（2×4）：符号 + 卦名 + 一句话
- 点击唤起 App 直接进入今日解读

**技术方案：** `expo-widgets`（Expo SDK 51+）或 React Native Widget Extension

**状态：** 📋 待开发

---

## P2 — Group Oracle（群体问卦房间）

### 产品逻辑
> 直接复刻拼多多"砍一刀"核心逻辑：**没有他人参与，体验不完整。**

**用户流程：**
```
发起人设定共同问题（"Should we take this deal?"）
  → 生成房间链接，最多 4 人
  → 每人分别完成投币（可异步，48小时内）
  → 所有人投完后，系统合并爻值
  → AI 生成"集体卦象"+ 群体动态解读
  → 结果页含所有参与者的卦象贡献可视化
  → 一键生成群组分享截图
```

**文件改动范围：**
- `src/screens/GroupOracleScreen.tsx` — 新建
- `src/lib/api.ts` — 群体卦象 API
- 后端：房间状态管理（需服务端支持）

**状态：** 📋 待开发（依赖后端）

---

## P2 — Gift a Reading（赠卦功能）

### 产品逻辑
> 用已付费用户的社交关系完成精准引流。送礼场景天然是高质量口碑传播。

**用户流程：**
```
付费用户 → "Gift a Reading to a friend"
  → 生成礼品链接（含一次完整 AI 深度解读权限）
  → 朋友无需付费即可体验
  → 体验结束 → 推送订阅转化弹窗
  → 礼品送出者：每成功转化一个朋友，延长订阅 7 天
```

**状态：** 📋 待开发

---

## P3 — Sound Design

**音效清单：**

| 场景 | 音效 | 风格 |
|------|------|------|
| 投币落地 | 三枚铜钱 ASMR | 真实录音，轻微混响 |
| 卦象揭晓 | 低频钵钵碗共鸣 | 延音 2 秒，自然衰减 |
| 流式文字出现 | 极轻微纸页翻动声 | 几乎感知不到 |
| 每日卦推送点击 | 单声铜锣 | 一击即止 |
| 环境音选项 | 古琴 / 溪流 / 静默 | 循环，可调音量 |

**技术方案：** `expo-av`（已安装）

**状态：** 📋 待开发

---

## P3 — Weekly Oracle Digest

**内容结构（每周日推送）：**
```
This week, you cast the oracle 3 times.

✦ Monday — Heaven 乾  "A threshold moment"
✦ Wednesday — Water 坎  "Navigating the unknown"
✦ Friday — Fire 離  "Clarity emerging"

The thread: You've been circling the same crossroads.
The oracle sees movement beginning.

[See your full week →]
```

**分享价值：** 可视化个人叙事弧线，极具 Instagram 分享欲

**状态：** 📋 待开发

---

## P3 — Trending Questions（匿名社区墙）

**展示内容（完全匿名）：**
- "This week, 12,400 people asked about love. Most received Water 坎."
- 按话题分类的热度气泡图（Love / Career / Change / Loss）
- 用户可"resonate"（共鸣）某个问题类别

**作用：** 社会证明（"我不是唯一一个在问这个"）+ 转化提升

**状态：** 📋 待开发

---

## 已完成项

| 功能 | 完成时间 | 备注 |
|------|---------|------|
| P0 Story 分享卡 9:16 重设计 + 钩子句 | 2026-04-28 | ShareCard.tsx, hookSentence.ts |
| P0 Oracle Match 客户端流程 | 2026-04-28 | OracleMatchScreen.tsx, sharing.ts |
| 卦象淡入动效（opacity + translateY） | 2026-04-28 | HexagramDisplay.tsx |
| 起卦 Haptic Feedback | 2026-04-28 | HomeScreen.tsx |
| StatusBar light-content | 2026-04-28 | App.tsx（已就位） |
| Onboarding 引导页 | — | OnboardingScreen.tsx |
| 投币动画 | — | CoinAnimation.tsx |
| 历史记录 | — | HistoryScreen.tsx |
| 学习模块 | — | LearnScreen.tsx |
| 本命卦基础页 | — | NatalChartScreen.tsx |
| 分享卡（初版） | — | ShareCard.tsx |
| 连续签到 Streak | — | StreakBadge.tsx |
| 每日名言 | — | DailyQuoteBanner.tsx |
| 内购系统 | — | purchases.ts |
| 推送通知 | — | notifications.ts |

---

## 版本规划

| 版本 | 内容 | 目标 |
|------|------|------|
| v1.0（当前） | 核心问卦 + P3 小改进 | App Store 上架就绪 |
| v1.1 | P0：Story 分享卡重设计 | 分享率提升 |
| v1.2 | P0：Oracle Match | K 因子突破 0.3 |
| v1.3 | P1：本命卦 Profile 完整版 | 留存提升 |
| v1.4 | P1：Widget | DAU 提升 |
| v2.0 | P2：Group Oracle + Gift | 社交飞轮启动 |
| v2.x | P3：Sound + Digest + Trending | 体验完善 |

---

*最后更新：2026-04-28*
*下一步：实施 P1 — 本命卦 Profile 完整版 + 人格叙事系统*
