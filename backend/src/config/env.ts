import dotenv from "dotenv";

dotenv.config();

const readRequired = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const readOptional = (key: string, fallback: string): string => {
  return process.env[key] ?? fallback;
};

export const env = {
  port: Number(readOptional("PORT", "5000")),
  mongoUri: readRequired("MONGODB_URI"),
  jwtSecret: readRequired("JWT_SECRET"),
  jwtExpiresIn: readOptional("JWT_EXPIRES_IN", "1d"),
  frontendOrigin: readOptional("FRONTEND_ORIGIN", "*"),
  adminRegistrationKey: process.env.ADMIN_REGISTRATION_KEY
};
