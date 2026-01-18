interface InitialState {
  user: {
    vid?: { vid: number };
    avatar?: string;
    name?: string;
  };
  shelf: {
    books?: any[];
  };
  [key: string]: any;
}

interface BookIdData {
  bookId: string;
  [key: string]: any;
}

export class PageFetcher {
  private readonly url = 'https://weread.qq.com/web/shelf/';

  async fetchPage(): Promise<string> {
    const response = await fetch(this.url);
    return await response.text();
  }

  extractInitialState(html: string): InitialState | null {
    const patterns = [
      /window\.__INITIAL_STATE__\s*=\s*({[\s\S]*?});?\s*<\/script>/,
      /window\.__INITIAL_STATE__\s*=\s*({[\s\S]*?});/,
      /__INITIAL_STATE__\s*=\s*({[\s\S]*?});/,
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match) {
        try {
          return JSON.parse(match[1]);
        } catch (e) {
          return null;
        }
      }
    }

    return null;
  }

  extractBookIds(initialState: InitialState): string[] {
    const bookIds: string[] = [];

    function extractBookIds(obj: any): void {
      if (!obj || typeof obj !== 'object') return;

      if (Array.isArray(obj)) {
        obj.forEach((item: any) => {
          if (item && typeof item === 'object' && item.bookId) {
            bookIds.push(item.bookId);
          }
          extractBookIds(item);
        });
      } else {
        for (const key in obj) {
          if (key === 'bookId' && obj[key]) {
            bookIds.push(obj[key]);
          }
          extractBookIds(obj[key]);
        }
      }
    }

    extractBookIds(initialState);
    return bookIds;
  }

  async getBookIds(): Promise<string[]> {
    const html = await this.fetchPage();
    const initialState = this.extractInitialState(html);

    if (!initialState) {
      throw new Error('未找到 __INITIAL_STATE__');
    }

    const bookIds = this.extractBookIds(initialState);
    return [...new Set(bookIds)];
  }
}
