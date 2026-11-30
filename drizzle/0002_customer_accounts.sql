ALTER TABLE orders ADD COLUMN customer_id TEXT;
--> statement-breakpoint
CREATE INDEX orders_customer_recent ON orders (customer_id, created_at DESC);
--> statement-breakpoint
CREATE TABLE customer_sessions (
  token_hash TEXT PRIMARY KEY,
  google_subject TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX customer_sessions_expiry ON customer_sessions (expires_at);
