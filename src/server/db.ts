import "server-only";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

type Param = string | number | null;

// Spelled exactly as the variable is named in Hostinger hPanel.
const databaseUrl = () => process.env.DTABASE_URL;

export const isDatabaseConfigured = () => Boolean(databaseUrl());

const store = globalThis as typeof globalThis & { __sgPool?: Pool };

export function pool(): Pool {
  if (!store.__sgPool) {
    const url = databaseUrl();
    if (!url || !/^(mysql|mariadb):\/\//.test(url)) throw new Error("Database is not configured with a mysql:// URL");
    store.__sgPool = mysql.createPool({
      uri: url.replace(/^mariadb:/, "mysql:"),
      timezone: "Z",
      charset: "utf8mb4",
      connectionLimit: 5, // shared hosting caps concurrent connections
      maxIdle: 2,
      idleTimeout: 60_000,
      queueLimit: 50,
      connectTimeout: 5_000,
      enableKeepAlive: true,
    });
  }
  return store.__sgPool;
}

export async function query<T>(sql: string, params: Param[] = []): Promise<T[]> {
  const [rows] = await pool().execute<RowDataPacket[]>(sql, params);
  return rows as T[];
}

export async function exec(sql: string, params: Param[] = []): Promise<ResultSetHeader> {
  const [res] = await pool().execute<ResultSetHeader>(sql, params);
  return res;
}

export async function transaction<T>(
  fn: (run: (sql: string, params?: Param[]) => Promise<ResultSetHeader>) => Promise<T>
): Promise<T> {
  const conn = await pool().getConnection();
  try {
    await conn.beginTransaction();
    const out = await fn(async (sql, params = []) => (await conn.execute<ResultSetHeader>(sql, params))[0]);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** Logs an error's code only: messages from the driver can contain hosts, users or values. */
export function logError(scope: string, e: unknown) {
  const code = (e as { code?: string })?.code ?? (e as Error)?.name ?? "unknown";
  console.error(`[${scope}] ${code}`);
}
