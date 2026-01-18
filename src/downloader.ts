import { Book } from './types';
import { sanitizeFileName } from './utils';

interface DownloadStats {
  downloaded: number;
  skipped: number;
  failed: number;
  books: Book[];
}

export class ImageDownloader {
  private readonly batchSize = 5;
  private readonly maxRetries = 3;
  private readonly retryDelay = 1000;
  private readonly downloadDelay = 800;

  async downloadImages(
    books: Book[],
    dirHandle: FileSystemDirectoryHandle
  ): Promise<DownloadStats> {
    const stats: DownloadStats = {
      downloaded: 0,
      skipped: 0,
      failed: 0,
      books: [],
    };

    for (const book of books) {
      if (!book.cover) {
        stats.failed++;
        stats.books.push(book);
        continue;
      }

      const fileName = `${book.title}-${book.author}.jpg`;
      const safeFileName = sanitizeFileName(fileName);

      const exists = await this.fileExists(dirHandle, safeFileName);

      if (exists) {
        stats.books.push({ ...book, localCover: safeFileName });
        stats.skipped++;
        continue;
      }

      try {
        const blob = await this.downloadImage(book.cover);
        await this.saveImage(dirHandle, safeFileName, blob);

        stats.books.push({ ...book, localCover: safeFileName });
        stats.downloaded++;

        if (stats.downloaded % this.batchSize === 0) {
          await this.delay(this.downloadDelay);
        }
      } catch (error) {
        stats.failed++;
        stats.books.push(book);
      }
    }

    return stats;
  }

  private async fileExists(
    dirHandle: FileSystemDirectoryHandle,
    fileName: string
  ): Promise<boolean> {
    try {
      await dirHandle.getFileHandle(fileName);
      return true;
    } catch (error) {
      if ((error as Error).name === 'NotFoundError') {
        return false;
      }
      throw error;
    }
  }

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
      redirect: 'follow',
      mode: 'cors',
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
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('无法创建 Canvas 上下文'));
            return;
          }

          ctx.drawImage(img, 0, 0);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error('Canvas 转换失败'));
              }
            },
            'image/jpeg',
            0.95
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('图片加载失败'));
      };

      img.src = url;
    });
  }

  private async saveImage(
    dirHandle: FileSystemDirectoryHandle,
    fileName: string,
    blob: Blob
  ): Promise<void> {
    const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
