import { Book } from './types';

interface SyncBookResponse {
  books: Book[];
  errCode?: number;
  errMsg?: string;
}

export class WeReadAPI {
  private readonly apiUrl = 'https://weread.qq.com/web/shelf/syncBook';
  private readonly batchSize = 100;

  async syncBooks(bookIds: string[]): Promise<Book[]> {
    const allBooks: Book[] = [];

    for (let i = 0; i < bookIds.length; i += this.batchSize) {
      const batch = bookIds.slice(i, i + this.batchSize);
      const response = await this.fetchBatch(batch);

      if (response?.books) {
        allBooks.push(...response.books);
      }
    }

    return allBooks;
  }

  private async fetchBatch(bookIds: string[]): Promise<SyncBookResponse> {
    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        accept: 'application/json, text/plain, */*',
        'content-type': 'application/json;charset=UTF-8',
        origin: 'https://weread.qq.com',
        referer: 'https://weread.qq.com/web/shelf',
      },
      credentials: 'include',
      body: JSON.stringify({
        bookIds,
        count: this.batchSize,
        isArchive: null,
        currentArchiveId: null,
        loadMore: true,
      }),
    });

    return await response.json();
  }

  normalizeBooks(data: any[]): Book[] {
    return data.map((book: any) => ({
      bookId: book.bookId,
      title: book.title || '',
      author: book.author || '',
      category: book.category || book.categoryText || '',
      cover: book.cover || book.coverUrl || '',
    }));
  }
}
