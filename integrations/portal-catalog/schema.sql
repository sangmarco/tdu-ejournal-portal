-- Apply ONLY to a separate portal PostgreSQL database, after approval. Never to OJS DB.
CREATE SCHEMA IF NOT EXISTS portal_catalog;
CREATE TABLE portal_catalog.journal (
  path text PRIMARY KEY,
  token text,
  lease_until timestamptz,
  retry_after timestamptz,
  failures integer NOT NULL DEFAULT 0,
  observed_at timestamptz,
  expires_at timestamptz,
  CHECK (expires_at IS NULL OR expires_at <= observed_at + interval '240 seconds')
);
CREATE TABLE portal_catalog.article (
  journal text NOT NULL REFERENCES portal_catalog.journal(path) ON DELETE CASCADE,
  id bigint NOT NULL CHECK (id > 0),
  publication_id bigint NOT NULL CHECK (publication_id > 0),
  payload jsonb NOT NULL,
  search_document tsvector NOT NULL,
  PRIMARY KEY (journal, id)
);
CREATE INDEX article_search ON portal_catalog.article USING gin(search_document);
-- Grant reader SELECT only; writer requires SELECT/INSERT/UPDATE/DELETE only in this schema.
-- Set statement_timeout=5s and lock_timeout=2s on both application roles.
