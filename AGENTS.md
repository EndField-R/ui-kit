# @endfield-r/ui-kit 开发约定

本仓库沉淀 EndField-R 系列控制台的通用设计系统与基础组件，**严禁引入任何特定业务（如 OMV 或 RedInfra 后端模型、API 客户端或业务文案）**。

## 必须遵守的红线

1. **禁止硬编码颜色**：所有颜色统一使用 `src/styles/tokens.css` 中的语义变量（`bg-background` / `bg-card` / `text-heading` / `text-muted-foreground` / `border-border` / `text-success` 等），确保 Light / Dark 双主题零额外适配成本。
2. **Base UI 写法统一**：浮层触发器一律使用 `render={<Button ... />}`，禁用 Radix 的 `asChild`；组件保持 `data-slot` 约定并使用 `cn()` 合并 `className`。
3. **单层面板原则**：区块容器使用 `Panel`，内部使用 `Section` 与分隔线，禁止卡片套卡片、禁止大面积重阴影。
4. **状态语义统一**：状态展示一律基于 `src/lib/status-tone.ts` 的 6 档语义色阶与 `Status` / `StatusDot`；业务实体状态表留在各业务仓库自行维护。
5. **数字与表格规范**：ID、时间、计数、指标使用 `tabular-nums`；数据表基于 `DataTable` + `TablePagination`，空值默认 `"—"`。
6. **动效与无障碍**：动效统一从 `src/lib/ease.ts` 取曲线与弹簧配置，尊重 `useReducedMotion()`，浮层嵌套接入 `src/lib/layers.ts`。
7. **出口与类型安全**：
   - `dist/**/*.d.ts` 中禁止残留 `@/` 路径别名（由 `scripts/postbuild.mjs` 自动重写为相对路径）；
   - `dist/styles.css` 必须保留 `@source "./";` 以确保 Tailwind CSS v4 消费方正确生成工具类。
8. **交付验证**：修改后必须通过 `npm run typecheck`、`npm test`、`npm run lint` 与 `npm run build`。
