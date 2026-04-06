import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 4000),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://127.0.0.1:3001',
  DATABASE_URL: process.env.DATABASE_URL || '',
};
