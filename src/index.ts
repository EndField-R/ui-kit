// @endfield-r/ui-kit 主入口
// 注：与 Base UI 同名的动效组件（Button / DropdownMenu / Tooltip）请从 "@endfield-r/ui-kit/motion" 导入。

export * from "./ui"
export * from "./layout"
export * from "./data-display"
export * from "./feedback"

// 非重名动效组件与共享物理参数
export * from "./components/motion/animated-sidebar"
export {
  ButtonLink,
  MagneticButton,
  MetallicButton,
  StatefulButton,
  statefulButtonMessages,
  type ButtonLinkProps,
  type ButtonState,
  type MagneticButtonProps,
  type MetallicButtonProps,
  type StatefulButtonMessages,
  type StatefulButtonProps,
} from "./components/motion/button"
export * from "./components/motion/magnetic"
export * from "./components/motion/preview-rail"
export * from "./components/motion/shared-layout-bg"

// 通用工具与 hooks
export * from "./hooks/use-mobile"
export * from "./lib/ease"
export * from "./lib/format"
export * from "./lib/i18n"
export * from "./lib/layers"
export * from "./lib/presence-gate"
export * from "./lib/scroll-lock"
export * from "./lib/sound"
export * from "./lib/utils"
