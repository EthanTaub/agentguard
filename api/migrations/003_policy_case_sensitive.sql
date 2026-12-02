-- Optional case-sensitive matching for keywords/patterns (0 = insensitive, 1 = sensitive).

ALTER TABLE policies ADD COLUMN case_sensitive INTEGER NOT NULL DEFAULT 0;
