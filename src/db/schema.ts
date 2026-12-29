import { pgTable, serial, text, doublePrecision, timestamp, index } from "drizzle-orm/pg-core";

export const holdings = pgTable("holdings", {
  id: serial("id").primaryKey(),
  owner: text("owner").notNull(),
  symbol: text("symbol").notNull(),
  quantity: doublePrecision("quantity").notNull(),
  buyPrice: doublePrecision("buy_price").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("holdings_owner_idx").on(t.owner)]);

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  owner: text("owner").notNull(),
  symbol: text("symbol").notNull(),
  direction: text("direction").notNull(), // above | below
  price: doublePrecision("price").notNull(),
  triggeredAt: timestamp("triggered_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("alerts_owner_idx").on(t.owner)]);
