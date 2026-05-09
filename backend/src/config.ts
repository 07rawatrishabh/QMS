import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwtSecret: process.env.JWT_SECRET ?? 'qms-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  dbPath: path.resolve(__dirname, '..', process.env.DB_PATH ?? './qms.sqlite'),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:4200').split(','),
  uploadsDir: path.resolve(__dirname, '..', process.env.UPLOADS_DIR ?? './uploads'),
  smtp: {
    host: process.env.SMTP_HOST ?? 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT ?? '587', 10),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.EMAIL_FROM ?? 'qms@company.com',
  },
  isDev: (process.env.NODE_ENV ?? 'development') === 'development',
};
