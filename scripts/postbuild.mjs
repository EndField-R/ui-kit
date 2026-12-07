import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const distDir = path.join(root, "dist")
const srcStylesDir = path.join(root, "src", "styles")

function walk(dir, predicate, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath, predicate, results)
    } else if (predicate(fullPath)) {
      results.push(fullPath)
    }
  }
  return results
}

function toPosixRelative(fromFile, targetRelativeToDist) {
  const rel = path
    .relative(path.dirname(fromFile), path.join(distDir, targetRelativeToDist))
    .split(path.sep)
    .join("/")
  return rel.startsWith(".") ? rel : `./${rel}`
}

// 1) 将 dist/**/*.d.ts 中的 "@/..." 路径别名重写为标准相对路径，确保任意消费方 TS 均可解析。
const dtsFiles = walk(distDir, (file) => file.endsWith(".d.ts"))
let rewrittenImports = 0

for (const file of dtsFiles) {
  const original = fs.readFileSync(file, "utf8")
  const updated = original.replace(
    /((?:from|import)\s*["'])@\/([^"']+)(["'])/g,
    (_, prefix, target, suffix) => {
      rewrittenImports += 1
      return `${prefix}${toPosixRelative(file, target)}${suffix}`
    }
  )
  if (updated !== original) {
    fs.writeFileSync(file, updated, "utf8")
  }
}

// 2) 输出 Tailwind CSS v4 样式入口：tokens.css 与 styles.css（自动声明 @source "./" 扫描库产物）。
const tokensCss = fs.readFileSync(path.join(srcStylesDir, "tokens.css"), "utf8")
const globalsCss = fs.readFileSync(path.join(srcStylesDir, "globals.css"), "utf8")

fs.writeFileSync(path.join(distDir, "tokens.css"), tokensCss, "utf8")

const distStylesCss = globalsCss.replace(
  '@import "./tokens.css";',
  '@import "./tokens.css";\n@source "./";'
)

fs.writeFileSync(path.join(distDir, "styles.css"), distStylesCss, "utf8")

console.log(
  `postbuild: processed ${dtsFiles.length} .d.ts files (${rewrittenImports} alias rewrites), emitted dist/tokens.css & dist/styles.css`
)
