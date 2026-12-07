# OMV 前端设计系统、开发规范与 INFRA 复用指南

> 本文档整理自 `omv-Frontend/omvft`（`main` 基线）的实际源码，涵盖 **L0 设计令牌与主题系统**、**L1 基础 UI 与微动效组件**、**L2 控制面页面骨架与工程约定**，以及面向后续 **INFRA 前端** 的直接复用清单与组件库抽包蓝图。

---

## 1. 设计定位与技术栈基线

### 1.1 视觉语言定位

OMV 控制台对齐 **Claude Platform Docs** 的技术文档与控制台审美：

- **中性画布 + 超细边线**：Light 模式采用纯白画布（`#FFFFFF`）+ 低对比浅灰表面（`#F7F7F7`）+ 8% 黑边线；Dark 模式采用暖炭黑（`#191919`）+ 轻抬升表面（`#202020`）+ 9% 白边线，拒绝重投影与高饱和渐变。
- **克制的功能色**：仅用颜色表达状态语义（`--sky`、`--sage`、`--peach`、`--success`、`--warning`、`--destructive`），主按钮与主交互维持高对比中性墨黑/浅白（`--primary`）。
- **单层容器层级**：面板采用单层边框、无阴影、统一内边距；内部用 `Section`、水平分隔线与留白建立层级，**禁止卡片套卡片**。
- **工程化等宽排版**：全站统一 `Google Sans Code Variable` + `Maple Mono CN` 等宽中文回退，ID/指标/分页统一使用 `tabular-nums`，代码区域禁用连字（`font-variant-ligatures: none`）。

### 1.2 核心依赖基线

| 类别 | 选型 | OMV 当前版本 | 说明 |
| --- | --- | --- | --- |
| 框架与构建 | React + TypeScript + Vite | `react 19.2` / `typescript ~6` / `vite 8` | 路径别名 `@/* -> ./src/*` |
| 样式引擎 | Tailwind CSS v4 + `@tailwindcss/vite` | `tailwindcss ^4` | CSS-first 配置，无 `tailwind.config.js`，通过 `@theme inline` 映射变量 |
| 无头原语 | `@base-ui/react` + `shadcn` (`base-vega`) | `@base-ui/react ^1.6` / `shadcn ^4.13` | **非 Radix UI**，详见下方关键差异 |
| 样式变体 | `class-variance-authority` + `clsx` + `tailwind-merge` | `cva ^0.7` / `tailwind-merge ^3.6` | 统一通过 `cn()` 合并类 |
| 图标与动效 | `lucide-react` + `motion` + `tw-animate-css` | `lucide-react ^1.32` / `motion ^14.14` | 完整遵循 `prefers-reduced-motion` |
| 路由与通知 | `react-router` + `sonner` | `react-router ^8.3` / `sonner ^2.0` | URL 驱动路由，全局顶部居中 Toast |
| 富内容（按需） | `react-markdown` + `remark-gfm`、`recharts`、`@shadcn/react` | 见 `package.json` | Markdown 渲染、图表、流式消息滚动 |
| 图画布（按需） | `@xyflow/react` + `elkjs` | `^12.11` / `^0.12` | 仅拓扑/流程图页面懒加载，不进首屏 |
| 测试与质检 | Vitest + Testing Library + ESLint + Prettier | `vitest ^4.1` / `eslint ^10` | `npm run typecheck` / `npm test` / `npm run lint` |

### 1.3 Base UI (`base-vega`) 与传统 Radix shadcn 的关键差异

新建 INFRA 页面或由 AI 生成代码时，以下 4 点必须遵守，否则会出现类型错误或行为异常：

1. **组合子元素使用 `render` 属性，不使用 `asChild`**：
   ```tsx
   // 正确（Base UI）
   <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
     <Sun className="size-4" />
   </DropdownMenuTrigger>

   // 错误（Radix 写法，Base UI 不支持）
   <DropdownMenuTrigger asChild>...</DropdownMenuTrigger>
   ```
2. **所有组件根部与子槽位统一声明 `data-slot="..."`**，父组件可通过 Tailwind `has-data-[slot=...]`、`in-data-[slot=...]` 与 `group-data-[...]` 实现上下文样式联动（如 `CardHeader` 自动检测 `CardAction` 切换双列布局）。
3. **Tailwind v4 暗色模式变体**：在 `tokens.css` 顶部声明 `@custom-variant dark (&:is(.dark *));`，由 `ThemeProvider` 在 `<html>` 上切换 `.light` / `.dark`。
4. **shadcn CLI 配置基线**（`components.json`）：`"style": "base-vega"`、`"baseColor": "stone"`、`"css": "src/styles/globals.css"`、`"iconLibrary": "lucide"`。

---

## 2. L0：设计令牌、色彩、排版与主题系统

核心文件：
- `src/styles/tokens.css`（语义色板、圆角、排版阶梯、`@theme inline` 映射）
- `src/styles/globals.css`（Tailwind v4 入口、字体、全局滚动条、基础标签排版）
- `src/components/layout/theme-provider.tsx` + `theme-toggle.tsx`

### 2.1 语义色板对照表

业务组件**严禁硬编码十六进制色值**，必须使用语义 token（Tailwind 类或 `var(--...)`）：

| 语义用途 | CSS 变量 / Tailwind 类 | Light 值 | Dark 值 |
| --- | --- | --- | --- |
| 主画布背景 | `--background` (`bg-background`) | `#FFFFFF` | `#191919` |
| 卡片 / 面板表面 | `--card` (`bg-card`) | `#F7F7F7` | `#202020` |
| 浮层 / 下拉菜单 | `--popover` (`bg-popover`) | `#FFFFFF` | `#262626` |
| 侧边栏表面 | `--sidebar` (`bg-sidebar`) | `#FAFAFA` | `#1F1F1F` |
| 内嵌 / 表头 / 行内代码 | `--inset` (`bg-inset`) | `#F2F2F2` | `#232323` |
| 次要背景 / 弱化区 | `--muted` (`bg-muted`) | `#F5F5F5` | `#232323` |
| 代码块背景 | `--code-block` (`bg-code-block`) | `#FFFFFF` | `#1F1F1F` |
| 标题文字 | `--heading` (`text-heading`) | `#191919` | `#F2F2F2` |
| 正文文字 | `--foreground` (`text-foreground`) | `#262626` | `#E3E3E3` |
| 次要说明文字 | `--muted-foreground` (`text-muted-foreground`) | `#666666` | `#969696` |
| 主按钮 / 主强调 | `--primary` / `--primary-foreground` | `#191919` / `#FFFFFF` | `#EFEFEF` / `#191919` |
| 标准边框 / 强边框 | `--border` / `--border-strong` | `rgb(0 0 0 / 8%)` / `16%` | `rgb(255 255 255 / 9%)` / `18%` |
| 输入框边框 / 聚焦环 | `--input` / `--focus-ring` | `rgb(0 0 0 / 12%)` / `#257DE0` | `rgb(255 255 255 / 13%)` / `#257DE0` |
| 成功语义 | `--success` (`text-success`) | `#006C10` | `#53C556` |
| 警告语义 | `--warning` (`text-warning`) | `#895902` | `#E49C06` |
| 危险 / 错误语义 | `--destructive` (`text-destructive`) | `#A42528` | `#F49090` |
| 运行 / 信息强调色 | `--sky` / `--sage` / `--peach` | `#1757AC` / `#3D7362` / `#C6613F` | `#6AABF1` / `#7AB8A4` / `#D97757` |
| 严重度映射 | `--severity-critical/high/medium/low` | `destructive / peach / warning / sky` | 同左（随双主题自动适配） |

### 2.2 字体与排版阶梯

- **字体栈**：`@fontsource-variable/google-sans-code`（已在 `globals.css` 导入可变字重与斜体），中文依次回退 `Maple Mono NF CN` -> `Maple Mono CN` -> `Sarasa Mono SC` -> `Noto Sans SC` -> 系统字体。
- **自定义字号阶梯**（直接通过 Tailwind 类使用）：

| Token / Tailwind 类 | 字号 / 行高 | 适用场景 |
| --- | --- | --- |
| `text-page-title` | `24px / 32px` | `PageHeader` 一级页面标题（配合 `font-semibold tracking-tight`） |
| `text-metric` | `26px / 34px` | 概览页关键数字指标（配合 `tabular-nums`） |
| `text-section-title` | `15px / 22px` | 区块标题、Markdown 三级标题 |
| `text-body` / `text-sm` | `14px / 20px` | 控制台默认正文、表单标签、表格单元格 |
| `text-meta` / `text-xs` | `12.5px / 18px` | 时间戳、徽章、次要元信息、表格分页 |

### 2.3 圆角、阴影与滚动条规范

- **圆角阶梯**：`rounded-sm`（6px）微标签 -> `rounded-md`（8px）按钮与输入框 -> `rounded-lg`（10px）`Panel` 面板 -> `rounded-xl`（12px）`Card` 与代码块 -> `rounded-4xl` / `rounded-full` 胶囊徽章。
- **阴影策略**：Light 模式卡片仅保留极轻底影（`0 1px 2px rgb(11 11 11 / 4%)`），Dark 模式卡片 `--shadow-card: none`，仅浮层（`Popover` / `Dropdown` / `Dialog`）使用 `--shadow-popover`。
- **静默滚动条**：`globals.css` 全局统一 8px 细圆角滑块，静止态 15% 不透明度，悬停/聚焦平滑过渡至 35%/55%，与 `ScrollArea` 组件保持一致。

### 2.4 主题系统（`ThemeProvider` & `ThemeToggle`）

`ThemeProvider` 内置以下生产级细节，INFRA 可直接原样复用：

- 支持 `"light" | "dark" | "system"` 三态，持久化在 `localStorage`（默认 `storageKey="theme"`，INFRA 可改为 `"infra-theme"`）。
- 切换主题时调用 `disableTransitionsTemporarily()` 注入临时规则禁用 2 帧 CSS transition，避免整页色块异步闪变。
- 全局监听 `D` 键快速切换明暗主题，但会自动跳过 `input / textarea / select / contenteditable` 及组合键。
- 监听 `window` 的 `storage` 事件，多标签页实时同步主题。

---

## 3. L1：基础 UI 组件目录（`src/components/ui/`）

共 **35 个基础组件**，除 1 处微小工具函数导入外（详见 §6.2），**全部与 OMV 业务零耦合**。

### 3.1 完整组件清单

| 分组 | 组件文件 | 说明与关键特性 |
| --- | --- | --- |
| **操作与表单** | `button.tsx` | 6 种变体：`default` / `outline` / `secondary` / `ghost` / `destructive` / `link`；8 种尺寸：`default`(h-9) / `sm`(h-8) / `xs`(h-6) / `lg`(h-10) / `icon` / `icon-sm` / `icon-xs` / `icon-lg` |
| | `input.tsx`、`textarea.tsx`、`label.tsx`、`field.tsx`、`switch.tsx`、`select.tsx` | 标准表单原语，支持 `aria-invalid` 统一错误态与 `Field` 组合布局 |
| | `combobox.tsx` | **自研通用组件**：受控输入 + 过滤列表 + `ArrowUp/Down/Enter/Escape` 键盘导航 + 自定义 `filter` / `emptyText` |
| | `file-upload-queue.tsx` | **BeUI 风格上传队列**：支持 `default`（紧凑横条）与 `centered`（居中拖拽区）；自动识别文件扩展名图标、4 种状态（`queued/uploading/success/error`）、平滑进度条、`renderItemBody` 业务表单扩展槽位 |
| **浮层与反馈** | `dialog.tsx`、`sheet.tsx`、`popover.tsx`、`dropdown-menu.tsx`、`context-menu.tsx`、`tooltip.tsx` | 基于 `@base-ui/react`，触发器一律用 `render={...}` |
| | `sonner.tsx` | 封装 `sonner`，自动订阅 `useTheme()`，全局统一 `position="top-center" closeButton` |
| | `alert.tsx`、`skeleton.tsx` | 错误横幅（支持 `AlertAction` 右侧重试按钮）与加载骨架 |
| **容器与导航** | `card.tsx` | 支持 `size="default" \| "sm"`（通过 CSS 变量 `--card-spacing` 统一内边距），含 `CardHeader / CardTitle / CardDescription / CardAction / CardContent / CardFooter` |
| | `sidebar.tsx` | 完整响应式侧边栏系统（桌面折叠 icon 模式 + 移动端 Sheet 抽屉） |
| | `tabs.tsx`、`breadcrumb.tsx`、`accordion.tsx`、`collapsible.tsx`、`separator.tsx`、`scroll-area.tsx`、`carousel.tsx` | 标准布局与折叠导航原语 |
| **展示与富内容** | `badge.tsx` | 基于 Base UI `useRender`，6 种变体，胶囊圆角 |
| | `avatar.tsx`、`table.tsx`、`chart.tsx` | 头像、原生语义表格、`recharts` 主题适配容器 |
| | `table-pagination.tsx` | **自研通用分页**：支持页码窗口自动省略、条/页切换、越界页码自动修正、窄栏 `compact` 模式 |
| | `markdown.tsx` | **轻量 GFM 渲染**：基于 `react-markdown + remark-gfm`，样式直接绑定 `--reading` / `--inset` / `--code-block`，不依赖 typography 插件 |
| | `marker.tsx` | **区块标记条**：支持 `default` / `separator`（两侧横线居中）/ `border`（底边框），配合 `MarkerIcon` + `MarkerContent` |
| | `message-scroller.tsx` | **流式消息滚动器**：基于 `@shadcn/react/message-scroller`，支持自动贴底、`content-visibility: auto` 性能优化与「回到底部」浮钮 |

### 3.2 高频组件使用示范

**按钮与浮层触发器（Base UI 风格）**：
```tsx
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

<Tooltip>
  <TooltipTrigger render={<Button variant="outline" size="sm" />}>
    重启节点
  </TooltipTrigger>
  <TooltipContent>仅重启当前工作节点，不影响持久卷</TooltipContent>
</Tooltip>
```

**拖拽文件队列（`FileUploadQueue`）**：
```tsx
import { FileUploadQueue, type FileUploadQueueItem } from "@/components/ui/file-upload-queue"

<FileUploadQueue
  variant="centered"
  items={items}
  onFilesAdded={handleAddFiles}
  onRemove={handleRemove}
  renderItemBody={(item) => (
    <Input placeholder="补充文件用途说明（可选）" ... />
  )}
/>
```

---

## 4. L1+：微动效系统与交互底座（`src/components/motion/`）

OMV 沉淀了一套完整的 `motion/react` 物理动效与无障碍浮层基础设施，**全部零业务耦合**，INFRA 可直接复用或按需引入。

### 4.1 统一物理参数（`src/lib/ease.ts`）

所有动画禁止随意写 `duration: 0.3, ease: "easeInOut"`，统一从 `@/lib/ease` 取值：

| 常量 | 参数 | 适用场景 |
| --- | --- | --- |
| `EASE_OUT` / `EASE_OUT_CSS` | `[0.16, 1, 0.3, 1]` | 绝大多数进场与状态过渡（强缓出，干净利落） |
| `EASE_DRAWER` | `[0.32, 0.72, 0, 1]` | 抽屉 / 侧栏展开与收起 |
| `SPRING_PRESS` | `stiffness: 500, damping: 30, mass: 0.6` | 按钮按压反馈 |
| `SPRING_SWAP` | `stiffness: 460, damping: 30, mass: 0.55` | 按钮内部图标/文案状态切换（如成功打勾） |
| `SPRING_PANEL` | `stiffness: 420, damping: 40, mass: 0.5` | 弹窗 / 下拉面板弹出 |
| `SPRING_LAYOUT` | `stiffness: 360, damping: 32, mass: 0.6` | 共享 `layoutId` 滑块、导航高亮背景滑动 |
| `SPRING_MOUSE` | `stiffness: 200, damping: 15, mass: 0.3` | 磁吸/光标跟随装饰效果 |
| `SPRING_MORPH` | `duration: 0.5, bounce: 0.22` | 触发器展开为面板的共享形变 |

### 4.2 动效组件与底层工具清单

| 模块 | 路径 | 能力说明 |
| --- | --- | --- |
| **共享高亮列表** | `components/motion/shared-layout-bg.tsx` | 悬停/聚焦时背景胶囊通过 `layoutId` 平滑滑动，内置 `layoutRoot` 防滚动偏移与 `useReducedMotion` 降级 |
| **动效侧边栏** | `components/motion/animated-sidebar.tsx` + `animated-sidebar/*` | 支持 `B` 键折叠、悬浮共享背景、子菜单级联展开、移动端焦点陷阱抽屉 |
| **动效按钮组** | `components/motion/button/`（`base` / `magnetic` / `metallic` / `stateful`） | 按压弹簧反馈、态变按钮、金属质感按钮、磁吸按钮（自动屏蔽触屏与 reduced motion） |
| **浮层与菜单** | `components/motion/dropdown-menu.tsx`、`tooltip.tsx`、`preview-rail.tsx` | 带优雅退出、键盘导航、宽容区（grace area）与轻量音效的浮层系统 |
| **统一浮层栈** | `src/lib/layers.ts` | 管理嵌套弹窗/抽屉/菜单的 `Escape` 归属权与焦点陷阱优先级，解决 Portal 嵌套关错层问题 |
| **交互 Hooks** | `src/lib/hooks/`（`use-dismiss` / `use-focus-trap` / `use-hover-capable` / `use-hover-gesture` / `use-tap-gesture` / `use-row-cursor`） | 触屏兼容（防幽灵 hover）、统一外部点击关闭、焦点锁定 |
| **辅助基础设施** | `src/lib/presence-gate.tsx`、`scroll-lock.ts`、`merge-refs.ts`、`i18n.tsx`、`sound.tsx` + `sounds/*` | 退出动画保活、滚动锁定、轻量命名空间文案覆盖、Web Audio 微音效 |

---

## 5. L2：控制面页面骨架与核心开发逻辑

除 L0/L1 外，OMV 在控制面实践中总结出 5 套高价值工程模式，强烈建议 INFRA 沿用：

### 5.1 目录分层约定

```text
src/
├─ app/           # 应用装配层：AppProviders、AppRouter、AppShell（唯一全局入口）
├─ routes/        # 路由薄壳：仅做参数解析、向 PageRefreshContext 注册刷新，并渲染对应 feature
├─ features/      # 按业务域聚合的页面与领域子组件（列表页、详情页、弹窗等）
├─ components/
│  ├─ ui/         # L1 纯基础 UI 原语（严禁反向依赖 features/ 或业务类型）
│  ├─ motion/     # L1+ 通用动效原语
│  ├─ layout/     # L2 布局骨架（PageHeader、Panel/Section、ThemeProvider、LoginForm）
│  ├─ data-display/ # L2 DataTable、DescriptionList、Status/StatusDot
│  ├─ feedback/   # L2 AsyncContentState、PageRefreshContext、RefreshButton
│  └─ graph/      # （按需）React Flow + Web Worker ELK 异步图画布引擎
├─ hooks/         # 领域数据获取与订阅 hooks
├─ lib/           # API 客户端、状态注册表、格式化、工具函数
└─ styles/        # tokens.css、globals.css、graph.css
```

> **依赖方向铁律**：`styles / lib(通用) <- ui / motion <- layout / data-display / feedback <- features <- routes <- app`。下层组件**禁止**反向 import `features/` 或特定后端模型。

### 5.2 标准控制面页面组合模式

每个管理列表页或详情页采用统一骨架，保证不同模块观感一致：

1. **顶部 `PageHeader`**（`src/components/layout/page-header.tsx`）：承载 `title`（页面身份）、`description`、`actions`（主按钮区）和 `meta`（元信息行）；AppShell 顶栏只保留侧栏开关、面包屑、全局刷新和主题切换。
2. **容器 `Panel` + `Section`**（`src/components/layout/panel.tsx`）：外层 `Panel` 提供统一边框与内边距，内部用 `Section` 划分段落，禁止嵌套两层 `Panel`。
3. **统一表格 `DataTable`**（`src/components/data-display/data-table.tsx`）：
   - 声明式 `columns`（支持 `align`、`grow` 弹性分配剩余宽度、`render` 空值自动兜底 `"—"`）；
   - 可选 `columnSizing`：支持鼠标拖拽与键盘左右键调整列宽、双击恢复默认宽度；
   - 支持整行点击（`onRowClick`）且自动过滤行内 `button / a / input / select` 点击事件避免误触。
4. **统一异步四态 `AsyncContentState`**（`src/components/feedback/async-content-state.tsx`）：首屏加载用 `ListSkeleton` / `DetailSkeleton`，空数据用 `EmptyState`（虚线边框 + 引导动作），失败用 `ErrorState`（`Alert variant="destructive"` + 重试按钮）。
5. **状态展示法则**（`src/components/data-display/status.tsx`）：默认采用 **语义色圆点 + 文字**（`Status` / `StatusDot`），非终态且进行中时可传 `pulse`；仅在确有标签语义时才传 `variant="badge"`。

### 5.3 四条关键开发逻辑

1. **URL 是页面位置的唯一事实源**（`app-router.tsx` + `app-shell.tsx` + `workspace-routes.ts`）：
   - 侧边栏高亮、面包屑、页面标题全部从 `location.pathname` 派生，不再用 `useState` 维护当前 Tab/页面；
   - 所有重型页面路由使用 `React.lazy` + `Suspense` 懒加载；
   - 未登录时在 `BrowserRouter` 内渲染 `LoginGate`，**不重定向 URL**，登录验证通过后原地恢复深链页面（如 `/nodes/node-01?tab=metrics`）。
2. **状态注册表单一事实源**（`src/lib/status-registry.ts`）：
   - 将状态文案、语义色阶（6 档 `StatusTone`：`running / success / warning / danger / muted / info`）、是否终态、以及允许的操作权限集中登记在注册表中；
   - 页面和表格禁止写 `status === "running" ? "text-blue-500" : ...`，全部查表渲染。
3. **整页刷新上下文协调**（`src/components/feedback/page-refresh-context.tsx`）：
   - 各路由页面通过 `usePageRefresh(fetchFn, "刷新节点列表")` 注册自身刷新回调；
   - AppShell 顶栏的 `RefreshButton` 自动调用当前页面的刷新器并统一管理 loading 与成功动效。
4. **统一 `/api` 前缀与开发代理**（`vite.config.ts`）：
   - 前端所有接口请求走同源 `/api/...`，开发期由 Vite proxy 转发到后端，生产期由后端嵌入式静态文件服务直接承载，天然规避 CORS 与路径前缀漂移。

---

## 6. INFRA 复用清单与组件库抽包路线

### 6.1 逐层复用分级表

| 资产层 | 目标文件范围 | 复用就绪度 | INFRA 迁移方式 |
| --- | --- | --- | --- |
| **L0 主题与样式** | `src/styles/tokens.css`、`src/styles/globals.css`、`components.json`、`components/layout/theme-provider.tsx`、`theme-toggle.tsx` | **直接复用** | 原样拷入；按需修改 `ThemeProvider` 的 `storageKey` |
| **L1 基础 UI（32 个）** | `src/components/ui/*`（除下方 3 项外） | **直接复用** | 仅依赖 `@/lib/utils`（`cn`）和同级 `ui/*`，零改动即可使用 |
| **L1 轻耦合 UI（3 个）** | `file-upload-queue.tsx`、`sidebar.tsx`、`sonner.tsx` | **1 分钟轻解耦** | 见 §6.2 处理 1 处工具函数导入即可完全独立 |
| **L1+ 动效体系** | `src/components/motion/**`、`src/lib/ease.ts`、`layers.ts`、`merge-refs.ts`、`presence-gate.tsx`、`scroll-lock.ts`、`i18n.tsx`、`sound.tsx`、`sounds/*`、`lib/hooks/*` | **直接复用** | 全量零 OMV 业务依赖，按需整体拷入 |
| **L2 通用骨架** | `page-header.tsx`、`panel.tsx`、`data-table.tsx`、`description-list.tsx`、`async-content-state.tsx`、`page-refresh-context.tsx`、`refresh-button.tsx`、`status.tsx` | **极轻解耦** | 见 §6.2 拆分 `STATUS_TONE_*` 与 `formatClock` |
| **L2 图画布底座（可选）** | `components/graph/flow-canvas.tsx`、`compute-elk-layout.ts`、`fast-layered-layout.ts`、`layout-worker.ts`、`graph-layout-cache.ts`、`graph-error-boundary.tsx`、`styles/graph.css` | **按需复用** | 仅在 INFRA 需要拓扑/依赖图时引入，避免无图项目引入 `elkjs` |
| **L3 领域代码** | `features/*`、`routes/*`、`components/omv/*`、`components/agent-run/*`、`components/task-workbench/*`、`lib/omv-*.ts`、`lib/ioa-*.ts` | **不复用** | 仅参考其状态管理与交互组织范式 |

### 6.2 抽离前需解除的 3 处极小耦合（已逐行核实）

在将 L0/L1/L2 复制到 INFRA 或抽成独立组件库时，只需处理以下 3 处引用：

1. **`src/components/ui/file-upload-queue.tsx`（第 26 行）**：
   - 当前：`import { formatFileSize } from "@/lib/task-attachments"`
   - 解耦：将 `formatFileSize` 挪到通用 `@/lib/format.ts` 或组件内联，即可脱离 `task-attachments.ts`。
2. **`src/components/data-display/status.tsx`（第 2–7 行）**：
   - 当前：从 `@/lib/status-registry` 导入 `STATUS_TONE_DOT`、`STATUS_TONE_TEXT`、`unknownStatus`、`StatusDefinition`（该文件同时包含 OMV 的 `taskStatus`）。
   - 解耦：将通用 6 色阶映射与 `StatusDefinition` 类型拆为独立 `status-tone.ts`，各业务项目各自维护自己的状态表。
3. **`src/components/feedback/refresh-button.tsx`**：
   - 当前：导入 `formatClock`（来自 `@/lib/format`），一并带走 `lib/format.ts` 中的时间格式化函数即可。
4. **`src/components/ui/sidebar.tsx` & `sonner.tsx`**：
   - 分别依赖通用 `hooks/use-mobile.ts` 与 L0 `components/layout/theme-provider.tsx`，随底座一起迁移即可。

### 6.3 演进建议：先 Copy-in 起步，再按需抽成 `@omv/ui`

- **阶段 1（INFRA 0 -> 1 推荐）**：直接按 §6.1 拷贝 **L0 + L1 + L2 通用文件** 搭建 INFRA 前端仓库（与 shadcn 源码内聚理念一致）。零跨仓发包摩擦，AI 助手可直接读取并微调任何组件源码。
- **阶段 2（多项目稳定并行后）**：当 OMV 与 INFRA 都需要同步升级主题或基础控件时，再将上述已清理耦合的 L0 + L1 + L2 抽为独立包（建议拆分两个入口）：
  - `@omv/ui`：样式 `tokens.css` / `globals.css` + `ThemeProvider` + `ui/*` + `motion/*` + `PageHeader / Panel / DataTable / AsyncContentState / Status`；
  - `@omv/ui/graph`（可选 peerDependencies：`@xyflow/react`、`elkjs`）：异步 Web Worker 布局画布底座。

---

## 7. INFRA 前端开发红线速查（可直接放入 INFRA 的 `AGENTS.md`）

1. **禁止硬编码颜色**：所有颜色统一使用 `tokens.css` 语义变量（`bg-background` / `bg-card` / `text-heading` / `text-muted-foreground` / `border-border` / `text-success` 等），确保 Light/Dark 双主题零适配成本。
2. **Base UI 写法统一**：浮层触发器一律使用 `render={<Button ... />}`，禁用 `asChild`；新封装组件保持 `data-slot` 约定并用 `cn()` 合并 `className`。
3. **单层面板原则**：页面级区块用 `Panel`，内部划分用 `Section` 与分隔线，禁止卡片套卡片、禁止大面积重阴影。
4. **状态集中登记**：所有实体状态必须先在 `status-registry.ts` 登记文案、色阶、终态与动作权限，页面只查表渲染 `Status` / `StatusDot`。
5. **数字与表格规范**：ID、时间、计数、监控指标统一加 `tabular-nums`；表格统一基于 `DataTable` + `TablePagination`，空值展示 `"—"`。
6. **动效与无障碍**：动效统一从 `lib/ease.ts` 取预设弹簧/曲线，所有装饰动画必须尊重 `useReducedMotion()`，浮层嵌套接入 `lib/layers.ts`。
7. **路由与反馈规范**：页面位置由 URL 派生，重型路由用 `React.lazy` 懒加载，所有页面接入 `usePageRefresh` 与 `AsyncContentState`（加载骨架 / 空态 / 错误重试）。
8. **交付前必跑验证**：每次修改后至少执行 `npm run typecheck`、`npm test`（Vitest）与 `npm run lint`。
