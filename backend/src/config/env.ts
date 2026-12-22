import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'change_me_jwt_secret',
  webhookSecret: process.env.WEBHOOK_SECRET || 'secret_examen_2027',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiBaseUrl:
    process.env.OPENAI_BASE_URL ||
    'https://generativelanguage.googleapis.com/v1beta/openai/',
  openaiModel: process.env.OPENAI_MODEL || 'gemini-3.5-flash-lite',
};