# @endfield-r/ui-kit

EndField-R 共享前端设计系统与控制面基础组件库，面向 **RedInfra**、**OMV** 及后续同系列控制台产品，基于 **React 19 + Tailwind CSS v4 + Base UI (`shadcn` `base-vega`) + Motion** 构建。

## 包含能力

- **L0 设计令牌与主题系统**（`@endfield-r/ui-kit/tokens.css`、`@endfield-r/ui-kit/styles.css`）：
  - 对齐 Claude Platform Docs 的 Light / Dark 双主题语义色板、超细边线与中性表面层级；
  - `Google Sans Code Variable` + `Maple Mono CN` 排版与字号阶梯；
  - `ThemeProvider`（无闪烁切换、`D` 键快捷键避让输入框、跨标签同步）与 `ThemeToggle`。
- **L1 基础 UI 原语（35 个）**（`@endfield-r/ui-kit/ui`）：
  - 完整 `@base-ui/react` 表单、浮层、导航、表格原语；
  - 定制通用组件：`Combobox`、`FileUploadQueue`（BeUI 风格上传队列）、`Markdown`、`MessageScroller`、`TablePagination`、`Marker`、`Chart`、`Sonner`。
- **L1+ 微动效原语与交互底座**（`@endfield-r/ui-kit/motion`）：
  - 统一物理参数（`EASE_OUT`、`SPRING_PRESS`、`SPRING_LAYOUT` 等）；
  - `AnimatedSidebar`、`SharedLayoutBg`、`Magnetic`、`PreviewRail`、`StatefulButton`、`MetallicButton`、统一浮层栈 `layers` 及无障碍交互 Hooks。
- **L2 通用控制面骨架**（`@endfield-r/ui-kit/layout`、`data-display`、`feedback`）：
  - `PageHeader`、`Panel` + `Section`（单层边框不嵌套）；
  - `DataTable`（支持拖拽/键盘调节列宽与整行点击过滤）、`DescriptionList`、`Status` / `StatusDot` + 通用 6 档语义状态底座 `status-tone`；
  - `AsyncContentState`（`ListSkeleton` / `DetailSkeleton` / `EmptyState` / `ErrorState`）、`PageRefreshProvider` / `usePageRefresh` / `RefreshButton`。

## 快速开始

### 1. 在业务项目中安装

```bash
# 方式 A：通过 GitHub 直接安装
npm install github:EndField-R/ui-kit

# 方式 B：本地联调（例如在 D:\ASecuritySearch\ToolsDev\RedInfra\app 中）
npm install file:../ui-kit
```

确保宿主项目已安装 peerDependencies：`react@^19`、`react-dom@^19`、`tailwindcss@^4`（推荐配合 `@tailwindcss/vite`）。

### 2. 引入样式入口

在应用主样式文件（如 `src/index.css`）顶部引入：

```css
@import "@endfield-r/ui-kit/styles.css";
```

> `styles.css` 已内置 `@source "./";`，Tailwind CSS v4 会自动扫描组件库产物内的工具类；若只想复用色彩与字号变量，可改为 `@import "@endfield-r/ui-kit/tokens.css";`。

### 3. 使用组件

```tsx
import {
  Button,
  PageHeader,
  Panel,
  Status,
  ThemeProvider,
  ThemeToggle,
  Toaster,
  type StatusDefinition,
} from "@endfield-r/ui-kit"

const onlineStatus: StatusDefinition = {
  label: "运行正常",
  tone: "success",
  terminal: false,
}

export function App() {
  return (
    <ThemeProvider storageKey="redinfra-theme">
      <Toaster position="top-center" closeButton />
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <PageHeader
          title="RedInfra 控制面"
          actions={<ThemeToggle />}
        />
        <Panel title="集群状态">
          <div className="flex items-center justify-between">
            <Status definition={onlineStatus} />
            <Button size="sm">刷新状态</Button>
          </div>
        </Panel>
      </div>
    </ThemeProvider>
  )
}
```

> 需要动效版 `Button` / `DropdownMenu` / `Tooltip` 时，请从子路径 `@endfield-r/ui-kit/motion` 导入。

## 本地开发与 Playground 预览

```bash
npm install
npm run dev        # 启动本地组件 Playground 预览
npm run typecheck  # TypeScript 类型检查
npm test           # 运行 Vitest 单元测试
npm run lint       # ESLint 检查
npm run build      # 构建 ESM + .d.ts + Tailwind v4 CSS 产物到 dist/
```

## 文档

- 完整设计系统与开发规范见 [docs/design-system-and-dev-guide.md](docs/design-system-and-dev-guide.md)
- AI 辅助开发红线见 [AGENTS.md](AGENTS.md)
