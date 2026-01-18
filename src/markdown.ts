import { Book } from './types';
import { sanitizeMarkdown, escapeMarkdownLink } from './utils';

export function generateMarkdown(books: Book[]): string {
  return `# 微信读书书架

> 生成时间: ${new Date().toLocaleString('zh-CN')}  
> 总书籍数: ${books.length}

## 书籍列表

| 书籍ID | 标题 | 作者 | 分类 | 封面 |
|--------|------|------|------|------|
${books.map((book) => generateBookRow(book)).join('\n')}
`;
}

function generateBookRow(book: Book): string {
  const safeTitle = sanitizeMarkdown(book.title);
  const safeAuthor = sanitizeMarkdown(book.author);
  const safeCategory = sanitizeMarkdown(book.category);

  if (book.localCover) {
    const safeFileName = escapeMarkdownLink(book.localCover);
    return `| ${book.bookId} | ${safeTitle} | ${safeAuthor} | ${safeCategory} | ![${safeTitle} - ${safeAuthor}](${safeFileName}) |`;
  } else {
    return `| ${book.bookId} | ${safeTitle} | ${safeAuthor} | ${safeCategory} | ❌ |`;
  }
}
