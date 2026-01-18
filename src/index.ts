import { Logger } from './logger';
import { PageFetcher } from './fetcher';
import { WeReadAPI } from './api';
import { ImageDownloader } from './downloader';
import { generateMarkdown } from './markdown';
import { formatTime } from './utils';
import { LOG_LEVEL, MARKDOWN_FILENAME } from './config';

async function main() {
  const logger = new Logger(LOG_LEVEL);
  const fetcher = new PageFetcher();
  const api = new WeReadAPI();
  const downloader = new ImageDownloader();
  const startTime = Date.now();

  try {
    logger.info('开始执行书架备份...');

    logger.info('获取页面数据...');
    const html = await fetcher.fetchPage();
    logger.info(`解析页面数据 (${html.length} 字符)`);

    const initialState = fetcher.extractInitialState(html);
    if (!initialState) {
      logger.error('未找到 __INITIAL_STATE__');
      return;
    }

    logger.debug('成功提取 __INITIAL_STATE__');

    const bookIds = fetcher.extractBookIds(initialState);
    const uniqueBookIds = [...new Set(bookIds)];

    logger.info(`提取到 ${uniqueBookIds.length} 个书籍ID`);

    logger.info('获取书籍详细信息...');
    const allBooks = await api.syncBooks(uniqueBookIds);
    logger.info(`获取到 ${allBooks.length} 本书的详细信息`);

    const bookList = allBooks.map((book: any) => ({
      bookId: book.bookId,
      title: book.title || '',
      author: book.author || '',
      category: book.category || book.categoryText || '',
      cover: book.cover || book.coverUrl || '',
    }));

    logger.info('请选择保存目录...');
    const dirHandle = await (window as any).showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents',
    });

    logger.info('开始下载封面图片...');
    const stats = await downloader.downloadImages(bookList, dirHandle);

    logger.info('封面下载完成');
    logger.info(`✅ 成功: ${stats.downloaded}`);
    logger.info(`⏭️ 跳过: ${stats.skipped}`);
    logger.info(`❌ 失败: ${stats.failed}`);

    logger.info('生成 Markdown 文件...');
    const markdown = generateMarkdown(stats.books);

    const fileHandle = await dirHandle.getFileHandle(MARKDOWN_FILENAME, {
      create: true,
    });

    const writable = await fileHandle.createWritable();
    await writable.write(markdown);
    await writable.close();

    logger.info(`已保存${MARKDOWN_FILENAME}`);

    const elapsedTime = Date.now() - startTime;
    logger.info('✅ 执行完成！');
    logger.info(`总耗时: ${formatTime(elapsedTime)}`);

    if (typeof (globalThis as any).copy !== 'undefined') {
      (globalThis as any).copy(JSON.stringify(bookList, null, 2));
      logger.info('已复制到剪贴板');
    }
  } catch (error) {
    logger.error(`执行失败: ${(error as Error).message}`);
  }
}

main();
