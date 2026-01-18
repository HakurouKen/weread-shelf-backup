# 微信读书书架备份工具

备份微信读书书架为 Markdown 文件，自动下载封面图片。

## 快速开始（推荐）

1. 运行 `npm run build` 构建脚本（或直接使用预构建的 `weread-shelf-backup.js`）
2. 打开 https://weread.qq.com/web/shelf/
3. 按 `F12` 打开开发者工具
4. 切换到 **Console** 标签
5. 复制 `weread-shelf-backup.js` 全部内容
6. 粘贴到控制台，按 **Enter** 运行
7. 选择保存目录，等待完成

就这么简单！🎉

## 输出文件

执行完成后，会在选择的目录中生成：

- `书架.md` - 完整的书籍列表（Markdown 格式）
- `*.jpg` - 所有书籍的封面图片（以"标题-作者.jpg"命名）

## Markdown 格式示例

```markdown
# 微信读书书架

> 生成时间: 2026/1/18 12:30:00
> 总书籍数: 342

## 书籍列表

| 书籍ID | 标题 | 作者 | 分类 | 封面 |
|--------|------|------|------|------|
| 1234567 | 书名 | 作者 | 分类 | ![书名 - 作者](书名-作者.jpg) |
```

## 脚本特性

- ✅ 一键运行，复制粘贴即可
- ✅ 自动提取所有书籍信息
- ✅ 批量下载封面图片
- ✅ 智能跳过已下载的图片
- ✅ 失败自动重试机制
- ✅ 生成美观的 Markdown 表格
- ✅ 自动复制数据到剪贴板

## 自定义配置

项目支持通过修改 `src/config.ts` 来自定义行为：

```typescript
/**
 * 日志级别
 * 可选值: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'
 */
export const LOG_LEVEL = 'INFO';

/**
 * Markdown 文件名
 * 备份完成后生成的文件名（不含路径）
 */
export const MARKDOWN_FILENAME = '微信读书.md';
```

修改配置后需重新构建：

```bash
npm run build
```

### 配置说明

**LOG_LEVEL**: 控制输出日志的详细程度
- `ERROR`: 只显示错误信息
- `WARN`: 显示警告和错误
- `INFO`: 显示常规信息、警告和错误（默认）
- `DEBUG`: 显示所有日志，包括调试信息

**MARKDOWN_FILENAME**: 生成的 Markdown 文件名
- 默认值: `微信读书.md`
- 可修改为任意文件名（如 `my-books.md`）
- 保存时会自动在用户选择的目录下创建

## 注意事项

- 需要现代浏览器（Chrome 86+ 支持 File System Access API）
- 首次运行需要授权文件夹访问权限
- 下载封面时会自动限速，避免触发反爬
- **确保已登录微信读书网页版**
- 保持网络连接稳定

## 常见问题

**Q: 为什么部分图片下载失败？**
A: 某些封面 URL 可能被浏览器 CSP 限制，脚本会自动重试 3 次。

**Q: 为什么手动上传的图书封面下载失败？**
A: 手动上传的图书（如 PDF/EPUB）的封面使用 `res.weread.qq.com` 域名，该域名的图片会通过 302 重定向到带签名的临时 URL。由于浏览器跨域（CORS）限制，JavaScript 无法下载这类图片。脚本会自动标记这些为失败并继续处理其他书籍。如需下载这些封面，请直接在浏览器中打开封面 URL 手动保存。

**Q: 可以覆盖已下载的图片吗？**
A: 脚本默认跳过已存在的图片。如需重新下载，删除文件夹中的图片后重新运行。

**Q: 如何调整日志级别？**
A: 修改 `src/config.ts` 中的 `LOG_LEVEL` 常量，然后重新构建。
```typescript
export const LOG_LEVEL = 'DEBUG';  // 可选: 'ERROR', 'WARN', 'INFO', 'DEBUG'
```

**Q: 如何自定义输出文件名？**
A: 修改 `src/config.ts` 中的 `MARKDOWN_FILENAME` 常量，然后重新构建。

## 开发指南

### 安装依赖

```bash
pnpm install
```

### 构建命令

```bash
npm run build          # Build IIFE bundles to dist/
npm run dev            # Watch mode for development
npm run clean          # Clean dist directory

# Code formatting (Prettier)
npm run format         # Format all TypeScript files
npm run format:check   # Check formatting without modifying
```

### 文件结构

```
.
├── README.md                      # 本文件
├── tsdown.config.ts               # 构建配置
├── src/                          # TypeScript 源码
│   ├── types.ts
│   ├── logger.ts
│   ├── utils.ts
│   ├── fetcher.ts
│   ├── api.ts
│   ├── downloader.ts
│   ├── markdown.ts
│   ├── index.ts
│   └── README.md
└── dist/                         # 构建输出（运行 npm run build 生成）
    ├── weread-shelf-backup.js    # 主脚本（复制此文件）
    └── weread-shelf-backup.min.js # 压缩版本
```

### 代码风格

项目使用 Prettier 进行代码格式化，配置在 `package.json` 中。详见 [AGENTS.md](./AGENTS.md)。

### Git Hooks

项目配置了 **lint-staged** 和 **husky**，在提交代码时自动格式化修改的 TypeScript 文件：

```bash
pnpm add -D lint-staged husky
npx husky init
```

## 许可

本项目仅供个人学习使用，请遵守微信读书服务条款。
