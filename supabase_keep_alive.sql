-- Tabla liviana opcional para registrar una escritura (UPSERT) diaria desde /api/keep-alive.
-- Ejecutar una sola vez en el SQL Editor de Supabase para máxima garantía contra pausas por inactividad.

CREATE TABLE IF NOT EXISTS keep_alive_heartbeat (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    last_ping_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE keep_alive_heartbeat ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public keep-alive access" ON keep_alive_heartbeat;
CREATE POLICY "Public keep-alive access" ON keep_alive_heartbeat
    FOR ALL
    USING (true)
    WITH CHECK (true);

INSERT INTO keep_alive_heartbeat (id, last_ping_at)
VALUES (1, NOW())
ON CONFLICT (id) DO UPDATE SET last_ping_at = EXCLUDED.last_ping_at;
