PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS events (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  title           TEXT    NOT NULL,
  notes           TEXT,
  date            TEXT    NOT NULL,
  start_time      TEXT,
  end_time        TEXT,
  all_day         INTEGER NOT NULL DEFAULT 0,
  category        TEXT    NOT NULL DEFAULT 'other',
  owner           TEXT    NOT NULL DEFAULT 'both',
  color_override  TEXT,
  is_recurring    INTEGER NOT NULL DEFAULT 0,
  recurrence_rule TEXT,
  recurrence_end  TEXT,
  parent_event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  is_exception    INTEGER NOT NULL DEFAULT 0,
  exception_date  TEXT,
  deleted         INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_events_date     ON events(date);
CREATE INDEX IF NOT EXISTS idx_events_owner    ON events(owner);
CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
CREATE INDEX IF NOT EXISTS idx_events_parent   ON events(parent_event_id);

CREATE TRIGGER IF NOT EXISTS events_updated_at
  AFTER UPDATE ON events
BEGIN
  UPDATE events SET updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = NEW.id;
END;
