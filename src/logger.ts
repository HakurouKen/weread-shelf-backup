type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';

const LOG_LEVELS: Record<LogLevel, number> = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

export class Logger {
  private currentLevel: number;
  private icons: Record<LogLevel, string>;
  private colors: Record<LogLevel, string>;
  private readonly RESET = '\x1b[0m';

  constructor(logLevel: LogLevel = 'INFO') {
    this.currentLevel = LOG_LEVELS[logLevel] || LOG_LEVELS.INFO;

    this.icons = {
      ERROR: '❌',
      WARN: '⚠️ ',
      INFO: 'ℹ️ ',
      DEBUG: '🔍',
    };

    this.colors = {
      ERROR: '\x1b[31m',
      WARN: '\x1b[33m',
      INFO: '\x1b[36m',
      DEBUG: '\x1b[90m',
    };
  }

  log(level: LogLevel, message: string): void {
    if (LOG_LEVELS[level] > this.currentLevel) return;

    const coloredMessage = `${this.colors[level]}${this.icons[level]} ${message}${this.RESET}`;

    switch (level) {
      case 'ERROR':
        console.error(coloredMessage);
        break;
      case 'WARN':
        console.warn(coloredMessage);
        break;
      default:
        console.log(coloredMessage);
    }
  }

  error(message: string): void {
    this.log('ERROR', message);
  }

  warn(message: string): void {
    this.log('WARN', message);
  }

  info(message: string): void {
    this.log('INFO', message);
  }

  debug(message: string): void {
    this.log('DEBUG', message);
  }
}
