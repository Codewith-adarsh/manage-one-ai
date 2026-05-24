import mysql from "mysql2/promise"

declare global {
  var manageOneDbPool: mysql.Pool | undefined
  var manageOneDbPoolKey: string | undefined
}

const dbConfig = {
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "taskflow_auth",
}

const dbPoolKey = JSON.stringify(dbConfig)

if (globalThis.manageOneDbPool && globalThis.manageOneDbPoolKey !== dbPoolKey) {
  globalThis.manageOneDbPool.end().catch(() => {
    // Ignore close errors; a fresh pool is created below with the latest env.
  })
  globalThis.manageOneDbPool = undefined
}

export const db =
  globalThis.manageOneDbPool ??
  mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
  })

if (process.env.NODE_ENV !== "production") {
  globalThis.manageOneDbPool = db
  globalThis.manageOneDbPoolKey = dbPoolKey
}
