// Creates the tables on server start so a fresh deployment needs no manual migration.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DATABASE_URL) {
    const { pool } = await import("@/db");
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS holdings (
          id serial PRIMARY KEY, owner text NOT NULL, symbol text NOT NULL,
          quantity double precision NOT NULL, buy_price double precision NOT NULL,
          created_at timestamp NOT NULL DEFAULT now());
        CREATE INDEX IF NOT EXISTS holdings_owner_idx ON holdings (owner);
        CREATE TABLE IF NOT EXISTS alerts (
          id serial PRIMARY KEY, owner text NOT NULL, symbol text NOT NULL,
          direction text NOT NULL, price double precision NOT NULL,
          triggered_at timestamp, created_at timestamp NOT NULL DEFAULT now());
        CREATE INDEX IF NOT EXISTS alerts_owner_idx ON alerts (owner);
      `);
    } catch (e) {
      console.error("table setup failed", e);
    }
  }
}
