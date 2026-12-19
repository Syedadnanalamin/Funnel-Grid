-- =============================================================================
-- DRAFT reference schema for PageFlow feature tables.
-- NOT applied automatically. Review, then run against your database when ready.
--
-- Better Auth manages its own tables ("user", "session", "account", "verification")
-- via `npx auth@latest migrate`. Do NOT create or alter those here.
-- Better Auth user ids are TEXT, so foreign keys below reference "user"(id) as TEXT.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Subscriptions: one row per client, holds plan limits + AI credit cycle
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
    id                  SERIAL PRIMARY KEY,
    user_id             TEXT NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
    plan                VARCHAR(20) NOT NULL DEFAULT 'starter'
                        CHECK (plan IN ('starter', 'growth', 'pro')),
    status              VARCHAR(20) NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'expired', 'suspended')),
    max_active_pages    INTEGER NOT NULL DEFAULT 1 CHECK (max_active_pages >= 0),
    ai_gen_limit        INTEGER NOT NULL DEFAULT 3 CHECK (ai_gen_limit >= 0),
    ai_gen_used         INTEGER NOT NULL DEFAULT 0 CHECK (ai_gen_used >= 0),
    ai_cycle_reset_at   TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    expires_at          TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Landing pages: AI generated (or manual) COD product pages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS landing_pages (
    id                    SERIAL PRIMARY KEY,
    user_id               TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    slug                  VARCHAR(120) NOT NULL UNIQUE,
    language              VARCHAR(2) NOT NULL DEFAULT 'bn' CHECK (language IN ('bn', 'en')),
    product_name          VARCHAR(255) NOT NULL,
    description           TEXT,
    regular_price         NUMERIC(10, 2) NOT NULL CHECK (regular_price >= 0),
    offer_price           NUMERIC(10, 2) NOT NULL CHECK (offer_price >= 0),
    offer_text            VARCHAR(255),
    delivery_inside_dhaka NUMERIC(10, 2) NOT NULL DEFAULT 70,
    delivery_outside_dhaka NUMERIC(10, 2) NOT NULL DEFAULT 130,
    stock                 INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    whatsapp_number       VARCHAR(20),
    layout_id             VARCHAR(30) NOT NULL DEFAULT 'classic',
    section_order         JSONB NOT NULL DEFAULT '["hero","cta","benefits","photo_grid","order_form"]'::jsonb,
    theme                 JSONB NOT NULL DEFAULT '{"accentColor":"#065F46","fontFamily":"bangla"}'::jsonb,
    hero_image            TEXT,
    gallery_images        JSONB NOT NULL DEFAULT '[]'::jsonb,
    content               JSONB NOT NULL DEFAULT '{}'::jsonb, -- AI generated section JSON
    is_active             BOOLEAN NOT NULL DEFAULT FALSE,
    status                VARCHAR(20) NOT NULL DEFAULT 'draft'
                          CHECK (status IN ('draft', 'active', 'paused')),
    meta_pixel_id         VARCHAR(50),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_landing_pages_user ON landing_pages(user_id);

-- ---------------------------------------------------------------------------
-- Orders: COD orders + incomplete leads
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id                SERIAL PRIMARY KEY,
    order_code        VARCHAR(20) NOT NULL UNIQUE,            -- e.g. PF-10241
    page_id           INTEGER NOT NULL REFERENCES landing_pages(id) ON DELETE CASCADE,
    user_id           TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE, -- page owner
    customer_name     VARCHAR(120) NOT NULL,
    customer_phone    VARCHAR(20) NOT NULL,
    customer_address  TEXT,
    delivery_zone     VARCHAR(20) NOT NULL DEFAULT 'inside_dhaka'
                      CHECK (delivery_zone IN ('inside_dhaka', 'outside_dhaka')),
    quantity          INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price        NUMERIC(10, 2) NOT NULL,
    delivery_fee      NUMERIC(10, 2) NOT NULL,
    total_amount      NUMERIC(10, 2) NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('incomplete', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned')),
    courier_provider  VARCHAR(30),                              -- 'steadfast'
    consignment_id    VARCHAR(60),
    tracking_code     VARCHAR(60),
    courier_status    VARCHAR(60),
    courier_synced_at TIMESTAMPTZ,
    ip_address        VARCHAR(64),
    user_agent        TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_status ON orders(user_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_page ON orders(page_id);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone);

-- ---------------------------------------------------------------------------
-- Blocked entities: fake-order protection per client
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blocked_entities (
    id          SERIAL PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    type        VARCHAR(10) NOT NULL CHECK (type IN ('phone', 'ip')),
    value       VARCHAR(64) NOT NULL,
    reason      VARCHAR(255),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, type, value)
);

-- ---------------------------------------------------------------------------
-- AI generation logs: audit + quota accounting
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_generation_logs (
    id            SERIAL PRIMARY KEY,
    user_id       TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    page_id       INTEGER REFERENCES landing_pages(id) ON DELETE SET NULL,
    model         VARCHAR(60),
    prompt        JSONB NOT NULL,
    response      JSONB,
    status        VARCHAR(20) NOT NULL DEFAULT 'success'
                  CHECK (status IN ('success', 'failed')),
    tokens_used   INTEGER,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_logs_user ON ai_generation_logs(user_id);

-- ---------------------------------------------------------------------------
-- Client integrations: Meta Pixel + CAPI (and future courier/domain configs)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS client_integrations (
    id                 SERIAL PRIMARY KEY,
    user_id            TEXT NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
    meta_pixel_id      VARCHAR(64) NOT NULL DEFAULT '',
    meta_capi_token    TEXT NOT NULL DEFAULT '',
    meta_test_code     VARCHAR(64) NOT NULL DEFAULT '',
    meta_events        JSONB NOT NULL DEFAULT '{"pageView":true,"viewContent":true,"initiateCheckout":true,"purchase":true}'::jsonb,
    meta_deduplication BOOLEAN NOT NULL DEFAULT TRUE,
    steadfast_api_key    TEXT NOT NULL DEFAULT '',
    steadfast_secret_key TEXT NOT NULL DEFAULT '',
    steadfast_base_url   VARCHAR(255) NOT NULL DEFAULT 'https://portal.packzy.com/api/v1',
    courier_auto_send    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe ALTER migrations for existing databases
ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_status VARCHAR(60);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_synced_at TIMESTAMPTZ;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('incomplete', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'));

ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS steadfast_api_key TEXT NOT NULL DEFAULT '';
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS steadfast_secret_key TEXT NOT NULL DEFAULT '';
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS steadfast_base_url VARCHAR(255) NOT NULL DEFAULT 'https://portal.packzy.com/api/v1';
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS courier_auto_send BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS pathao_config JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS redx_config JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE client_integrations ADD COLUMN IF NOT EXISTS default_courier VARCHAR(20) NOT NULL DEFAULT 'steadfast';
