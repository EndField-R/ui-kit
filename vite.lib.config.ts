import fs from "node:fs"
import path from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf8")
) as {
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

const externalPackages = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
])

function isExternal(id: string): boolean {
  if (externalPackages.has(id)) return true
  for (const dep of externalPackages) {
    if (id.startsWith(`${dep}/`)) return true
  }
  return false
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: {
        index: path.resolve(import.meta.dirname, "src/index.ts"),
        ui: path.resolve(import.meta.dirname, "src/ui.ts"),
        motion: path.resolve(import.meta.dirname, "src/motion.ts"),
        layout: path.resolve(import.meta.dirname, "src/layout.ts"),
        "data-display": path.resolve(import.meta.dirname, "src/data-display.ts"),
        feedback: path.resolve(import.meta.dirname, "src/feedback.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: isExternal,
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
      },
    },
  },
})
