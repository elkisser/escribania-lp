import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Forzar renderizado dinámico para que nunca se almacene en caché
export const dynamic = 'force-dynamic';
// Dar margen suficiente por si la instancia de Supabase tarda en responder (cold start)
export const maxDuration = 30;

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true;

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${cronSecret}`) return true;

  const { searchParams } = new URL(request.url);
  if (searchParams.get('token') === cronSecret) return true;

  return false;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const startTime = Date.now();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        {
          success: false,
          message: 'Supabase credentials are not configured in environment variables',
          timestamp: new Date().toISOString(),
        },
        { status: 503, headers: NO_CACHE_HEADERS }
      );
    }

    // Cliente dedicado sin caché HTTP para asegurar que la petición llegue siempre a PostgreSQL
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: 'no-store',
          }),
      },
    });

    // 1. Consultas GET reales (NO head: true) contra PostgreSQL para registrar actividad genuina
    const [tramitesRes, usuariosRes] = await Promise.all([
      supabase
        .from('tramites_08')
        .select('id, created_at', { count: 'exact' })
        .limit(1)
        .abortSignal(AbortSignal.timeout(20_000)),
      supabase
        .from('usuarios')
        .select('id', { count: 'exact' })
        .limit(1)
        .abortSignal(AbortSignal.timeout(20_000)),
    ]);

    if (tramitesRes.error || usuariosRes.error) {
      const dbError = tramitesRes.error ?? usuariosRes.error;
      console.error('[keep-alive] Error al consultar Supabase:', dbError);
      return NextResponse.json(
        {
          success: false,
          message: 'Error al consultar Supabase',
          error: dbError?.message,
          timestamp: new Date().toISOString(),
        },
        { status: 500, headers: NO_CACHE_HEADERS }
      );
    }

    // 2. Escritura opcional de heartbeat (si existe la tabla keep_alive_heartbeat creada con supabase_keep_alive.sql)
    let heartbeatWritten = false;
    const heartbeatRes = await supabase
      .from('keep_alive_heartbeat')
      .upsert(
        { id: 1, last_ping_at: new Date().toISOString() },
        { onConflict: 'id' }
      )
      .abortSignal(AbortSignal.timeout(10_000));

    if (!heartbeatRes.error) {
      heartbeatWritten = true;
    }

    const durationMs = Date.now() - startTime;

    return NextResponse.json(
      {
        success: true,
        message: 'Actividad real en Supabase completada con éxito',
        heartbeatWritten,
        durationMs,
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
    console.error('[keep-alive] Excepción inesperada:', err);
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
