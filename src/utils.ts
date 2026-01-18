export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return minutes > 0 ? `${minutes}分${secs}秒` : `${secs}秒`;
}

export function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[<>:"/\\|?*]/g, '_');
}

export function sanitizeMarkdown(text: string): string {
  return text.replace(/\|/g, '\\|');
}

export function escapeMarkdownLink(text: string): string {
  return text.replace(/\]/g, '\\]');
}
