import { useState } from "react"
import { toast } from "sonner"
import { Plus, Server, ShieldCheck, Terminal } from "lucide-react"

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  DataTable,
  DescriptionList,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  ErrorState,
  FileUploadQueue,
  Input,
  Markdown,
  Marker,
  MarkerContent,
  MarkerIcon,
  PageHeader,
  PageRefreshProvider,
  Panel,
  RefreshButton,
  Section,
  SharedLayoutBg,
  StatefulButton,
  Status,
  TablePagination,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeProvider,
  ThemeToggle,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  formatFileSize,
  resolveStatus,
  usePageRefresh,
  usePageRefreshController,
  type ButtonState,
  type DataTableColumn,
  type FileUploadQueueItem,
  type StatusDefinition,
} from "../src"

type DemoNode = {
  id: string
  hostname: string
  region: string
  role: string
  state: "running" | "healthy" | "degraded" | "offline"
  cpu: string
  memory: string
}

const nodeStatuses: Record<DemoNode["state"], StatusDefinition> = {
  running: { label: "部署中", tone: "running", terminal: false },
  healthy: { label: "运行正常", tone: "success", terminal: false },
  degraded: { label: "告警降级", tone: "warning", terminal: false },
  offline: { label: "已离线", tone: "danger", terminal: true },
}

const DEMO_NODES: DemoNode[] = [
  {
    id: "node-cn-bj-01",
    hostname: "redinfra-edge-01",
    region: "cn-beijing",
    role: "gateway",
    state: "healthy",
    cpu: "18%",
    memory: "4.2 / 16 GiB",
  },
  {
    id: "node-cn-bj-02",
    hostname: "redinfra-worker-02",
    region: "cn-beijing",
    role: "runner",
    state: "running",
    cpu: "64%",
    memory: "11.4 / 32 GiB",
  },
  {
    id: "node-cn-sh-03",
    hostname: "redinfra-relay-03",
    region: "cn-shanghai",
    role: "relay",
    state: "degraded",
    cpu: "89%",
    memory: "14.8 / 16 GiB",
  },
  {
    id: "node-hk-04",
    hostname: "redinfra-sandbox-04",
    region: "ap-hongkong",
    role: "sandbox",
    state: "offline",
    cpu: "0%",
    memory: "0 / 8 GiB",
  },
]

const REGION_OPTIONS = [
  { value: "cn-beijing", label: "华北（北京）", description: "cn-beijing · 主控制面" },
  { value: "cn-shanghai", label: "华东（上海）", description: "cn-shanghai · 中继集群" },
  { value: "ap-hongkong", label: "香港节点", description: "ap-hongkong · 边界出口" },
]

const MARKDOWN_SAMPLE = `### RedInfra 控制面接入示例

支持 **GFM 表格**、行内代码 \`@endfield-r/ui-kit\` 与代码块：

\`\`\`bash
npm install github:EndField-R/ui-kit
\`\`\`

| 导出入口 | 说明 |
| --- | --- |
| \`@endfield-r/ui-kit\` | 主入口（UI + Layout + Data Display + Feedback） |
| \`@endfield-r/ui-kit/motion\` | 动效原语、物理参数与浮层栈 |
| \`@endfield-r/ui-kit/styles.css\` | 完整 Tailwind v4 样式与双主题 Token |
`

function PlaygroundShell() {
  const [region, setRegion] = useState("cn-beijing")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [updatedAt, setUpdatedAt] = useState(() => Date.now())
  const [refreshing, setRefreshing] = useState(false)
  const [deployState, setDeployState] = useState<ButtonState>("idle")
  const [uploads, setUploads] = useState<FileUploadQueueItem[]>([
    {
      id: "demo-1",
      name: "inventory.yaml",
      size: 24_810,
      status: "success",
      badge: "配置文件",
    },
    {
      id: "demo-2",
      name: "cluster-bundle.tar.gz",
      size: 4_820_112,
      status: "queued",
      badge: "离线包",
    },
  ])

  const handleRefresh = async () => {
    setRefreshing(true)
    await new Promise((r) => setTimeout(r, 350))
    setUpdatedAt(Date.now())
    setRefreshing(false)
    toast.success("已刷新 Playground 示例数据")
  }

  usePageRefresh(handleRefresh, "刷新示例数据")
  const refreshController = usePageRefreshController()

  const triggerStatefulDemo = async () => {
    setDeployState("loading")
    await new Promise((r) => setTimeout(r, 600))
    setDeployState("success")
    toast.success("演练操作执行完成")
    setTimeout(() => setDeployState("idle"), 1200)
  }

  const columns: DataTableColumn<DemoNode>[] = [
    {
      key: "hostname",
      header: "节点名称",
      render: (row) => (
        <div className="min-w-0">
          <div className="font-medium text-heading">{row.hostname}</div>
          <div className="font-mono text-xs text-muted-foreground">{row.id}</div>
        </div>
      ),
    },
    {
      key: "region",
      header: "区域",
      render: (row) => <Badge variant="outline">{row.region}</Badge>,
    },
    {
      key: "state",
      header: "状态",
      render: (row) => (
        <Status
          definition={resolveStatus(nodeStatuses, row.state)}
          pulse={row.state === "running"}
        />
      ),
    },
    {
      key: "cpu",
      header: "CPU",
      align: "right",
      render: (row) => <span className="tabular-nums">{row.cpu}</span>,
    },
    {
      key: "memory",
      header: "内存占用",
      align: "right",
      render: (row) => <span className="tabular-nums">{row.memory}</span>,
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-heading">
            <Terminal className="size-4 text-muted-foreground" />
            <span>@endfield-r/ui-kit</span>
            <Badge variant="secondary">v0.1.0</Badge>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton
              label={refreshController?.label ?? "刷新"}
              loading={refreshing}
              updatedAt={updatedAt}
              onClick={() => void refreshController?.run()}
            />
            <ThemeToggle />
          </div>
        </div>
      </div>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8">
        <PageHeader
          title="EndField-R UI Kit Playground"
          description="对齐 Claude Platform Docs 审美的控制面设计系统（Light / Dark 双主题，按 D 键快速切换）。"
          meta={
            <>
              <span>React 19 · Tailwind v4 · Base UI · Motion</span>
              <span>·</span>
              <span>零业务耦合 · 支持 RedInfra / OMV 复用</span>
            </>
          }
          actions={
            <>
              <Dialog>
                <DialogTrigger render={<Button variant="outline" size="sm" />}>
                  <Plus />
                  新建节点弹窗示例
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>注册基础设施节点</DialogTitle>
                    <DialogDescription>
                      基于 Base UI Dialog 原语，支持键盘焦点管理与双主题自适应。
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    <Input placeholder="例如：redinfra-worker-05" />
                    <Combobox
                      value={region}
                      items={REGION_OPTIONS}
                      onChange={setRegion}
                      placeholder="选择或输入部署区域"
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      size="sm"
                      onClick={() => toast.success(`已模拟提交区域：${region}`)}
                    >
                      确认注册
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <StatefulButton
                state={deployState}
                onClick={triggerStatefulDemo}
                className="h-8 px-3 text-xs"
              >
                动效状态按钮
              </StatefulButton>
            </>
          }
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <Card size="sm">
            <CardHeader>
              <CardTitle>活跃节点</CardTitle>
              <CardDescription>集群在线率</CardDescription>
              <CardAction>
                <Server className="size-4 text-muted-foreground" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="text-metric font-semibold tabular-nums">3 / 4</div>
              <Status definition={nodeStatuses.healthy} />
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>策略合规</CardTitle>
              <CardDescription>基线检查通过率</CardDescription>
              <CardAction>
                <ShieldCheck className="size-4 text-success" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="text-metric font-semibold tabular-nums">98.4%</div>
              <Status definition={nodeStatuses.running} pulse />
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>语义色阶</CardTitle>
              <CardDescription>6 档统一状态色</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap flex-row gap-3">
              <Status definition={nodeStatuses.healthy} />
              <Status definition={nodeStatuses.running} pulse />
              <Status definition={nodeStatuses.degraded} />
              <Status definition={nodeStatuses.offline} />
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="table">
          <TabsList>
            <TabsTrigger value="table">数据表与表单</TabsTrigger>
            <TabsTrigger value="upload">上传队列与 Markdown</TabsTrigger>
            <TabsTrigger value="motion">动效与异步反馈态</TabsTrigger>
          </TabsList>

          <TabsContent value="table" className="mt-4 space-y-6">
            <Panel
              title="基础设施节点列表"
              description="基于 DataTable + TablePagination + Status 注册表构建。"
              actions={
                <div className="w-56">
                  <Combobox
                    value={region}
                    items={REGION_OPTIONS}
                    onChange={setRegion}
                    placeholder="按区域筛选"
                  />
                </div>
              }
            >
              <DataTable
                columns={columns}
                rows={DEMO_NODES}
                rowKey={(row) => row.id}
                onRowClick={(row) =>
                  toast.info(`已选中 ${row.hostname}（${row.id}）`)
                }
              />
              <div className="mt-4">
                <TablePagination
                  page={page}
                  pageSize={pageSize}
                  total={DEMO_NODES.length}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
              <Section title="元数据描述列表（DescriptionList）" className="mt-6">
                <DescriptionList
                  columns={3}
                  items={[
                    { term: "主控区域", children: region, mono: true },
                    { term: "队列总大小", children: formatFileSize(4_844_922), mono: true },
                    {
                      term: "主题快捷键",
                      children: "按 D 键在浅色 / 深色间切换",
                    },
                  ]}
                />
              </Section>
            </Panel>
          </TabsContent>

          <TabsContent value="upload" className="mt-4 grid gap-6 lg:grid-cols-2">
            <Panel title="BeUI 风格文件上传队列" description="支持拖拽、文件类型识别与进度状态。">
              <FileUploadQueue
                items={uploads}
                onFilesAdded={(files) => {
                  const next: FileUploadQueueItem[] = files.map((file, idx) => ({
                    id: `${file.name}-${Date.now()}-${idx}`,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    status: "queued",
                    file,
                  }))
                  setUploads((prev) => [...prev, ...next])
                }}
                onRemove={(target) =>
                  setUploads((prev) => prev.filter((item) => item.id !== target.id))
                }
              />
            </Panel>

            <Panel title="轻量 Markdown 渲染" description="无需 typography 插件，自动绑定阅读表面 Token。">
              <Markdown text={MARKDOWN_SAMPLE} />
            </Panel>
          </TabsContent>

          <TabsContent value="motion" className="mt-4 space-y-6">
            <Panel title="共享滑动高亮列表（SharedLayoutBg）" description="悬停或键盘 Tab 聚焦时胶囊平滑跟随。">
              <SharedLayoutBg as="ul" inset={8} className="gap-1">
                {["基础控件按钮变体（6 Variants × 8 Sizes）", "Base UI 浮层与统一 Escape 层栈", "控制面单层面板与状态注册表"].map(
                  (label) => (
                    <li
                      key={label}
                      tabIndex={0}
                      className="cursor-pointer rounded-xl px-3 py-2 text-sm text-foreground outline-none"
                    >
                      {label}
                    </li>
                  )
                )}
              </SharedLayoutBg>

              <Section title="按钮变体与标记条" className="mt-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button>Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="link">Link</Button>
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="outline" size="sm" />}>
                      Tooltip 示例
                    </TooltipTrigger>
                    <TooltipContent>使用 Base UI render 属性组合触发器</TooltipContent>
                  </Tooltip>
                </div>

                <Marker variant="separator">
                  <MarkerIcon>
                    <Server />
                  </MarkerIcon>
                  <MarkerContent>异步空态与错误态示例</MarkerContent>
                </Marker>

                <div className="grid gap-4 md:grid-cols-2">
                  <EmptyState
                    title="暂无匹配节点"
                    description="可调整筛选条件或点击下方按钮注册新节点。"
                    actionLabel="重新加载"
                    onAction={() => void handleRefresh()}
                  />
                  <ErrorState
                    description="无法连接到控制面代理接口（示例错误态）。"
                    onRetry={() => void handleRefresh()}
                  />
                </div>
              </Section>
            </Panel>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

export function App() {
  return (
    <ThemeProvider storageKey="endfield-ui-kit-theme">
      <TooltipProvider>
        <PageRefreshProvider>
          <Toaster position="top-center" closeButton />
          <PlaygroundShell />
        </PageRefreshProvider>
      </TooltipProvider>
    </ThemeProvider>
  )
}
