import { createLogger, format, transports } from 'winston';
const { combine, timestamp, colorize, printf } = format;

const consoleFmt = printf(({ level, message, timestamp }) =>
  `${timestamp} [${level}]: ${message}`
);

export const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), format.json()),
  transports: [
    new transports.Console({
      format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), consoleFmt),
    }),
  ],
});
