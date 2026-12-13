// Values that change per machine. Read from the environment, with defaults.
export const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/twa-projeto-dia-11',
  env: process.env.NODE_ENV ?? 'development',
}
