CREATE TABLE IF NOT EXISTS site_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL,
  url VARCHAR(500) NOT NULL,
  normalized_url VARCHAR(500) NOT NULL,
  normalized_host VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL,
  region VARCHAR(8) NOT NULL,
  notes VARCHAR(500) NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'spam')),
  reviewed_by VARCHAR(64),
  reviewed_at TIMESTAMPTZ,
  review_note VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent duplicate pending/approved requests for the same host + region
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_requests_active_host_region
  ON site_requests (normalized_host, region)
  WHERE status IN ('pending', 'approved');

-- Fast inbox filtering and chronological sorting for Phase 4 Admin Inbox
CREATE INDEX IF NOT EXISTS idx_site_requests_status_created_at
  ON site_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_site_requests_region_created_at
  ON site_requests (region, created_at DESC);

-- Serverless-safe rate limiting table (HMAC-SHA256 IP digest, no raw PII stored)
CREATE TABLE IF NOT EXISTS request_rate_limits (
  ip_hash CHAR(64) NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (ip_hash, window_start)
);

CREATE INDEX IF NOT EXISTS idx_request_rate_limits_window_start
  ON request_rate_limits (window_start);
