import fs from 'fs';
import path from 'path';

class Logger {
  constructor() {
    this.logDir = 'logs';
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, meta = {}) {
    return {
      timestamp: this.getTimestamp(),
      level,
      message,
      ...meta
    };
  }

  writeToFile(filename, data) {
    const logFile = path.join(this.logDir, filename);
    const logEntry = JSON.stringify(data) + '\n';
    
    fs.appendFileSync(logFile, logEntry, { flag: 'a' });
  }

  info(message, meta = {}) {
    const logData = this.formatMessage('INFO', message, meta);
    console.log(`[${logData.timestamp}] INFO: ${message}`, meta);
    this.writeToFile('app.log', logData);
  }

  error(message, meta = {}) {
    const logData = this.formatMessage('ERROR', message, meta);
    console.error(`[${logData.timestamp}] ERROR: ${message}`, meta);
    this.writeToFile('error.log', logData);
  }

  warn(message, meta = {}) {
    const logData = this.formatMessage('WARN', message, meta);
    console.warn(`[${logData.timestamp}] WARN: ${message}`, meta);
    this.writeToFile('app.log', logData);
  }

  debug(message, meta = {}) {
    if (process.env.NODE_ENV === 'development') {
      const logData = this.formatMessage('DEBUG', message, meta);
      console.debug(`[${logData.timestamp}] DEBUG: ${message}`, meta);
      this.writeToFile('debug.log', logData);
    }
  }

  // Request logging
  logRequest(req, res, responseTime) {
    const logData = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      userId: req.user ? req.user._id : null
    };

    if (res.statusCode >= 400) {
      this.error('Request failed', logData);
    } else {
      this.info('Request completed', logData);
    }
  }

  // Error logging
  logError(error, req = null) {
    const logData = {
      message: error.message,
      stack: error.stack,
      name: error.name
    };

    if (req) {
      logData.request = {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
        userId: req.user ? req.user._id : null
      };
    }

    this.error('Application error', logData);
  }
}

export default new Logger();
