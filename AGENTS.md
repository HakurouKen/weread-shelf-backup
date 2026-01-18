# AGENTS.md

This document provides guidelines for agentic coding systems working in this repository.

## Project Overview

WeChat Read (Weread) shelf backup tool - fetches book data from weread.qq.com and generates Markdown files.

**Tech Stack:** TypeScript, tsdown (rolldown bundler), Browser runtime (Chrome 86+)

---

## Build Commands

```bash
npm run build          # Build IIFE bundles to dist/
npm run dev            # Watch mode for development
npm run clean          # Clean dist directory

# Code formatting (Prettier)
npm run format         # Format all TypeScript files
npm run format:check   # Check formatting without modifying
```

**Output:** `dist/weread-shelf-backup.js` (unminified) and `dist/weread-shelf-backup.min.js`

**Note:** No test suite. Manual testing in browser console.

---

## Code Style Guidelines

### File Organization

```
src/
├── types.ts       # Shared interfaces (only Book)
├── config.ts      # User-configurable constants
├── utils.ts       # Pure utility functions
├── fetcher.ts     # Page fetching (InitialState, BookIdData local types)
├── api.ts        # WeRead API (SyncBookResponse local type)
├── downloader.ts # Image downloading (DownloadStats local type, no failedBooks tracking)
├── markdown.ts   # Markdown generation
└── index.ts      # Main entry point
```

**Type Scoping Rule:** Define types locally in file where used. Export to `types.ts` only if shared.

### Imports & Structure

```typescript
// Named imports only - no default exports
import { Book } from './types';
import { sanitizeFileName } from './utils';

// Classes for encapsulated logic, pure functions for utilities
export class ImageDownloader {
  private readonly batchSize = 5;  // Constants use readonly
}
```

### TypeScript Style

```typescript
// Explicit return types for public methods
async downloadImages(books: Book[]): Promise<DownloadStats> {
  // ...
}

// Optional properties with ? suffix
interface Book {
  title: string;
  localCover?: string;
}

// Type assertions only when necessary
(error as Error).message

// Return null for expected failures
extractInitialState(): InitialState | null {
  return null;
}
```

### Naming Conventions

- Classes: PascalCase (`PageFetcher`)
- Functions/Methods: camelCase (`sanitizeFileName`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`)
- Interfaces: PascalCase (`Book`)

### Error Handling

```typescript
try {
  const data = await this.operation();
} catch (error) {
  throw new Error(`Failed: ${(error as Error).message}`);
}
```

### Pure Functions

```typescript
// ✅ Pure - returns new object
stats.books.push({ ...book, localCover: safeFileName });

// ❌ Impure - modifies input
books[i].localCover = safeFileName;
```

### Logging

```typescript
const logger = new Logger(LOG_LEVEL);
logger.info('Message');  // User-facing
logger.debug('Debug');   // Implementation details
logger.error('Error');
```

### Comments

```typescript
/**
 * 格式化时间间隔 (Chinese for user-facing)
 * @param ms - 毫秒数
 */
```

### Browser-Specific Patterns

```typescript
// Use window as any for browser APIs
const dirHandle = await (window as any).showDirectoryPicker({
  mode: 'readwrite',
  startIn: 'documents',
});

// Canvas for CSP workaround
img.crossOrigin = 'anonymous';
```

---

## Common Patterns

### Batch Processing

```typescript
private readonly batchSize = 100;
for (let i = 0; i < items.length; i += this.batchSize) {
  const batch = items.slice(i, i + this.batchSize);
  await this.processBatch(batch);
}
```

### Retry with Delay

```typescript
private async downloadImage(url: string): Promise<Blob> {
  for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
    try {
      return await this.fetch(url);
    } catch (error) {
      if (attempt < this.maxRetries) {
        await this.delay(this.retryDelay);
      } else {
        throw error;
      }
    }
  }
}
```

### Image Download with Fallback

```typescript
private async downloadImage(url: string): Promise<Blob> {
  for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
    try {
      const blob = await this.downloadViaFetch(url);
      return blob;
    } catch (error) {
      try {
        return await this.downloadViaCanvas(url);
      } catch (canvasError) {
        if (attempt < this.maxRetries) {
          await this.delay(this.retryDelay);
        } else {
          throw new Error(`下载失败 (尝试 ${attempt} 次): ${(canvasError as Error).message}`);
        }
      }
    }
  }
  throw new Error('下载失败');
}

private async downloadViaFetch(url: string): Promise<Blob> {
  const response = await fetch(url, {
    credentials: 'include',
    mode: 'cors'
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return await response.blob();
}

private async downloadViaCanvas(url: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject()),
        'image/jpeg',
        0.95,
      );
    };
    img.src = url;
  });
}
```

**Strategy:**
1. Primary: `fetch()` with `credentials: 'include'` (sends cookies for authenticated resources)
2. Fallback: Canvas approach (for public images with CORS restrictions)

---

## Key Principles

1. **Separation of Concerns:** Single responsibility per module
2. **Pure Functions:** Prefer immutability, avoid side effects
3. **Explicit Types:** Leverage TypeScript type safety
4. **Error Handling:** Graceful degradation with context
5. **Type Scoping:** Define types locally, export only if shared
6. **Configurability:** User settings in `config.ts`

---

## When Adding Features

1. Define types locally, move to `types.ts` only if shared
2. Add logging for user-facing operations
3. Handle errors gracefully
4. Maintain pure function principles
5. Run `npm run format` before committing
6. Update AGENTS.md if introducing new patterns
7. Test by building: `npm run build`, then run in browser console
