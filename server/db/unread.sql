ALTER TABLE messages ADD COLUMN read_at TIMESTAMPTZ;
-- Treat everything sent so far as already read
UPDATE messages SET read_at = created_at WHERE read_at IS NULL;
