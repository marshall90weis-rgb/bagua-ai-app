# DESIGN.md — 易经问卦 · I Ching Oracle

> iOS App 设计系统文件。AI 编程助手读取此文件后将理解本项目的视觉语言和交互规范。

---

## 视觉方向

**暗黑奢华 · 东方神秘主义 (Dark Luxury + Eastern Mysticism)**

- 深空底色营造"苍穹"感，不是纯黑而是带微蓝底的深空色调
- 金色作为唯一强调色，象征易经的尊贵与智慧
- 大面积留白 + 精准金线分隔，传递"少即是多"的东方哲学
- 克制装饰，让卦象符号和文字本身成为视觉焦点

参考意象：深夜观星、青铜器铭文、古籍善本

---

## 调色板

### 主色 (Gold)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-gold` | `#C9A84C` | 主强调色：标题、按钮背景、卦象符号、分隔线 |
| `--color-gold-light` | `#E8C97A` | 亮金：问题文本、卦名、高亮文字 |
| `--color-gold-dim` | `rgba(201,168,76,0.5)` | 暗金：次要图标、禁用态 |

### 背景 (Deep Space)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-bg` | `#0A0A0F` | 根视图背景 |
| `--color-surface` | `rgba(255,255,255,0.02)` | 卡片/面板背景 |
| `--color-surface-raised` | `rgba(255,255,255,0.04)` | 输入框、交互卡片背景 |

### 金色表面 (Gold-Tinted Surfaces)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-gold-surface` | `rgba(201,168,76,0.05)` | 卦象卡片背景 |
| `--color-gold-surface-hover` | `rgba(201,168,76,0.08)` | 金色卡片按压态 |

### 文字 (Text)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-text-primary` | `#E0D5B8` | 正文、解卦文字、输入文字 |
| `--color-text-secondary` | `#A89880` | 次要文字、象传文字 |
| `--color-text-dim` | `#666666` | 标签、提示、占位符 |
| `--color-text-muted` | `#444444` | 字数计数等极次要信息 |

### 边框 (Border)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-border-gold` | `rgba(201,168,76,0.25)` | 输入框描边 |
| `--color-border-gold-light` | `rgba(201,168,76,0.15)` | 卡片描边 |
| `--color-border-gold-subtle` | `rgba(201,168,76,0.12)` | 解卦卡片描边 |

### 语义色 (Semantic)

| 令牌 | 色值 | 用途 |
|------|------|------|
| `--color-error-bg` | `rgba(180,60,60,0.12)` | 错误提示背景 |
| `--color-error-text` | `#EE8888` | 错误提示文字 |
| `--color-error-border` | `rgba(180,60,60,0.3)` | 错误提示边框 |

---

## 排版

### 字体族

| 用途 | 字体 | 备选 |
|------|------|------|
| 中文正文 | PingFang SC | System |
| 英文/数字 | SF Pro Display | System |
| 卦象符号 | System（Unicode 符号） | — |

### 字体大小与行高

| 层级 | fontSize | fontWeight | lineHeight | letterSpacing | 用途 |
|------|----------|------------|------------|---------------|------|
| Hero | 42pt | 300 (Light) | — | 16 | 顶部"易经"标题 |
| Display | 22pt | 700 (Bold) | — | — | 卦名 |
| Title | 18pt | 700 (Bold) | — | 3 | 按钮文字 |
| Body | 15pt | 400 | 26 | — | AI解卦正文、输入框 |
| Body-Small | 14pt | 400 | 22 | — | 卦辞 |
| Caption | 13pt | 400 | 20 | 4 | 副标题"问苍穹，听天命" |
| Label | 12pt | 400 | — | 2 | 输入框标签 |
| Micro | 10-11pt | 400 | — | 2-4 | 分类标签、字数计数 |

### Dynamic Type 映射

用户可在 iOS 系统设置中调节文字大小。应用必须响应：

```
默认 → Large → Extra Large → Accessibility 1-5
```

本应用文字层级与系统 Dynamic Type 样式映射：
- Hero → `.largeTitle`
- Display → `.title1`
- Body → `.body`
- Caption → `.caption1`

---

## 间距系统

基于 4pt 基准网格：

| 令牌 | 值 | 用途 |
|------|-----|------|
| `--space-xs` | 4pt | 紧凑元素间距 |
| `--space-sm` | 8pt | 标签与内容间距 |
| `--space-md` | 12-14pt | 段落内边距、按钮内边距 |
| `--space-lg` | 16pt | 水平安全边距、组件间距 |
| `--space-xl` | 20-24pt | 区块间距、标题下方 |
| `--space-2xl` | 32pt | 大区块间隔 |
| `--space-3xl` | 60pt | 顶部留白（避开灵动岛） |

### 安全区域

| 区域 | 最小留白 |
|------|---------|
| 顶部 (Top) | 60pt（避开灵动岛 + 状态栏） |
| 底部 (Bottom) | 40pt（避开 Home Indicator） |
| 水平 (Horizontal) | 16pt |
| 底部操作区 | 额外 20pt 视觉留白 |

---

## 圆角

| 令牌 | 值 | 用途 |
|------|-----|------|
| `--radius-sm` | 4pt | 卦辞/象传左侧装饰条 |
| `--radius-md` | 8pt | 按钮、错误提示、变卦卡片 |
| `--radius-lg` | 10pt | 输入框 |
| `--radius-xl` | 12pt | 大卡片（卦象、解卦） |

---

## 触控目标

遵循 Apple HIG 最低要求：

- **最小触控区域**: 44×44pt
- 按钮垂直内边距 ≥ 14pt，确保高度 ≥ 44pt
- 小文字链接（如"恢复购买"）额外扩展触控区域

---

## 动效

### 时机

| 类型 | 时长 | 缓动 |
|------|------|------|
| 起卦脉冲动画 | 1200ms（循环周期） | ease-in-out |
| 页面过渡 | 300ms | ease-out |
| 按钮按压 | 200ms | ease-in-out |

### 使用规范

- 使用 React Native `Animated` API，开启 `useNativeDriver: true`
- 动画只作用于 `transform` / `opacity`（不触发 layout 重计算）
- 起卦阶段：金色 ☯ 符号做呼吸脉冲效果
- 卦象出现：可添加从下往上的淡入效果（待实现）
- 禁用系统 `LayoutAnimation`，避免与流式文字冲突

---

## 阴影与层次

不使用系统 shadow（iOS shadow 性能开销大）。用以下方式代替：

- 金色边框 + 半透明背景 → 营造"发光卡片"感
- 不同透明度的背景层 → 区分层级
- 金色分隔线 → 代替阴影分隔

---

## 图标

- 优先使用 Unicode 符号（☯ ☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷）
- 如需补充图标，使用 SF Symbols（与系统风格统一）
- 不在应用中引入第三方图标库

---

## 深色模式

本应用为 **仅深色模式 (Dark Mode Only)**：

- 根背景固定 `#0A0A0F`，不随系统切换
- 金色在深色背景下对比度充足（WCAG AA 级别）
- 如需支持浅色模式，参考此为 reverse 版本（深金文字 + 浅米色背景）

---

## 组件速查

### CastButton（起卦按钮）

```
背景: gold (#C9A84C)
文字: #0A0A0F (深色, bold, letterSpacing 3)
内边距: vertical 16pt, horizontal 48pt
圆角: 8pt
最小宽度: 160pt
高度: ≥ 48pt (满足 44pt 触控要求)
状态动画: 呼吸脉冲 scale(1→1.08→1)
```

### HexagramDisplay（卦象展示）

```
布局: 垂直居中
卦象符号: 52pt, gold, 顶部居中
卦名: 22pt bold, light gold
六爻线: 阳爻整线 8px高 / 阴爻断线 8px高 间距20px，gold色
卦辞/象传: 左侧金色竖线装饰(2px)，半透明金色背景
变卦: 虚线分隔后居中显示
```

### 输入框

```
背景: rgba(255,255,255,0.04)
边框: 1px rgba(201,168,76,0.25)
圆角: 10pt
内边距: 14pt
文字: 15pt, #E0D5B8
占位符: #444
最小高度: 80pt
最大字符数: 200
```

### AI 流式文字卡片

```
背景: rgba(255,255,255,0.02)
边框: 1px rgba(201,168,76,0.12)
圆角: 12pt
内边距: 20pt
文字: 15pt, #D4C9A8, lineHeight 26
标签: "✦ 易 解 ✦", 11pt, gold, letterSpacing 4
流式光标: gold "▋" 闪烁
```

---

## iOS 特性适配

- **[x] 灵动岛**: 顶部 paddingTop 60pt
- **[x] Home Indicator**: 底部额外 20pt 留白
- **[x] 键盘避让**: KeyboardAvoidingView, behavior="padding"
- **[x] Dynamic Type**: 文字跟随系统字号设置
- **[x] Haptic Feedback**: `onDone` 时调用 `notificationAsync(Success)`，CoinAnimation 内也有 `impactAsync`
- **[x] 深色模式固定**: StatusBar `style="light"` + `backgroundColor="#0A0A0F"`

---

## 设计禁忌

- 不使用纯白 `#FFFFFF` 文字（在深色背景过于刺眼）
- 不使用纯黑 `#000000` 背景（过于单调）
- 不过度使用金色（除主按钮外，金色只作点缀）
- 不引入非系统字体（保证加载速度和一致性）
- 不模仿 iOS 原生控件样式（如系统弹窗），保持品牌独特性
- 不使用 emoji 代替 Unicode 卦象符号（emoji 跨平台显示不一致）

---

## P4 新增组件

### PaywallScreen（付费解锁）

```
入口：QUOTA_EXCEEDED 时由 HomeScreen 导航进入（modal presentation）
布局：全屏滚动，关闭按钮 top-right
定价方案：月订阅 $5.99（高亮 BEST VALUE）/ 单次 $1.99
购买成功：navigate('Main', { screen: 'Home', params: { freshToken } })
HomeScreen：监听 freshTokenTs 参数，自动注入 token 并重新起卦
```

### SettingsScreen（设置）

```
Tab 图标：⚙️ · 标签 "Settings"
功能区：通知开关（Morning Oracle / Evening Reflection）、账号管理、
        关于（版本号、隐私、条款）、高级（Reset Onboarding、Clear Data）
Switch 颜色：trackColor true → rgba(201,168,76,0.5)，thumb → #C9A84C
```

---

## 参考来源

- Apple Human Interface Guidelines — iOS
- Google Stitch DESIGN.md 概念
- 本文件基于 `/bagua-ai-app/src/` 现有代码提取和规范化
