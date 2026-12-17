import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

// Keep PostgreSQL DATE (OID 1082) as a plain "YYYY-MM-DD" string to prevent timezone shifts.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

const connectionString = process.env.DATABASE_URL?.trim();

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function isLocalConnection() {
  if (connectionString) {
    try {
      const parsed = new URL(connectionString);
      return LOCAL_HOSTS.has(parsed.hostname);
    } catch {
      return false;
    }
  }

  const pgHost = process.env.PGHOST?.trim();
  return !pgHost || LOCAL_HOSTS.has(pgHost);
}

function resolveSslConfig() {
  const sslSetting = process.env.PGSSL?.trim().toLowerCase();

  if (sslSetting === "false" || sslSetting === "0" || sslSetting === "disable") {
    return false;
  }

  const shouldEnableSsl =
    sslSetting === "true" ||
    sslSetting === "1" ||
    sslSetting === "require" ||
    (!sslSetting && process.env.NODE_ENV === "production" && !isLocalConnection());

  if (!shouldEnableSsl) {
    return false;
  }

  const ca = process.env.PGSSL_CA?.trim().replace(/\\n/g, "\n");

  return {
    rejectUnauthorized:
      process.env.PGSSL_REJECT_UNAUTHORIZED?.trim().toLowerCase() !== "false",
    ...(ca ? { ca } : {}),
  };
}

const ssl = resolveSslConfig();

const poolConfig = connectionString
  ? {
      connectionString,
      ...(ssl ? { ssl } : {}),
    }
  : {
      user: process.env.PGUSER,
      host: process.env.PGHOST,
      database: process.env.PGDATABASE,
      password: process.env.PGPASSWORD,
      port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
      ...(ssl ? { ssl } : {}),
    };

const pool = new Pool(poolConfig);

export default pool;
