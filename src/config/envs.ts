import 'dotenv/config';
import { get } from 'env-var';

export const envs = {
  NODE_ENV: get('NODE_ENV').default('development').asString(),

  PORT: get('PORT').required().asPortNumber(),
  PUBLIC_PATH: get('PUBLIC_PATH').default('public').asString(),

  POSTGRES_URL: get('POSTGRES_URL').required().asString(),
  POSTGRES_USER: get('POSTGRES_USER').required().asString(),
  POSTGRES_DB: get('POSTGRES_DB').required().asString(),
  POSTGRES_PASSWORD: get('POSTGRES_PASSWORD').required().asString(),

  // MONGO_URL: get('MONGO_URL').required().asString(),
  // MONGO_DB_NAME: get('MONGO_DB_NAME').required().asString(),
  // MONGO_DB_USER: get('MONGO_DB_USER').required().asString(),
  // MONGO_DB_PASS: get('MONGO_DB_PASS').required().asString(),

  JWT_SECRET: get('JWT_SECRET').required().asString(),
  JWT_EXPIRES_IN: get('JWT_EXPIRES_IN').default('1800').asPortNumber(),
  DAYS_TO_EXPIRE_REFRESH_TOKEN: get('DAYS_TO_EXPIRE_REFRESH_TOKEN').default('5').asPortNumber(),

  MAILER_SERVICE: get('MAILER_SERVICE').required().asString(),
  MAILER_EMAIL: get('MAILER_EMAIL').required().asString(),
  MAILER_SECRET_KEY: get('MAILER_SECRET_KEY').required().asString(),

  WEB_SERVER_URL: get('WEB_SERVER_URL').required().asString(),
}



