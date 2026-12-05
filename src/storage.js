/**
 * Run persistence layer: Supabase REST API for production and
 * in-memory Map store for local development and tests.
 *
 * Security: sends Supabase sb_secret_ key in the `apikey` header only.
 * Concurrency: updates only when stored `turn` equals `expectedTurn`.
 */

/**
 * Create an in-memory store for local dev and testing.
 */
export function createMemoryStore() {
  const runs = new Map();

  return {
    async createRun({ id, state, view }) {
      const now = new Date().toISOString();
      const record = {
        id,
        turn: state.turn,
        done: state.done,
        label: state.label,
        state: structuredClone(state),
        view: structuredClone(view),
        teach: state.teachAttempts || 0,
        created_at: now,
        updated_at: now,
      };
      runs.set(id, record);
      return structuredClone(record);
    },

    async getRun(id) {
      const record = runs.get(id);
      return record ? structuredClone(record) : null;
    },

    async updateRun({ id, expectedTurn, state, view }) {
      const existing = runs.get(id);
      if (!existing) {
        return { ok: false, conflict: true, reason: 'not_found' };
      }
      if (existing.turn !== expectedTurn) {
        return { ok: false, conflict: true, reason: 'turn_mismatch' };
      }
      const updated = {
        ...existing,
        turn: state.turn,
        done: state.done,
        label: state.label,
        state: structuredClone(state),
        view: structuredClone(view),
        teach: state.teachAttempts || 0,
        updated_at: new Date().toISOString(),
      };
      runs.set(id, updated);
      return { ok: true, record: structuredClone(updated) };
    },
  };
}

/**
 * Create a Supabase Postgres REST API store.
 * Sends `SUPABASE_SECRET_KEY` in the `apikey` header only.
 */
export function createSupabaseStore({
  url = process.env.SUPABASE_URL,
  secretKey = process.env.SUPABASE_SECRET_KEY,
  fetchImpl = fetch,
} = {}) {
  if (!url || !secretKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are required');
  }

  const baseUrl = url.replace(/\/+$/, '');
  const headers = {
    apikey: secretKey,
    'Content-Type': 'application/json',
  };

  return {
    async createRun({ id, state, view }) {
      const res = await fetchImpl(`${baseUrl}/rest/v1/runs`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({
          id,
          turn: state.turn,
          done: state.done,
          label: state.label,
          state,
          view,
          teach: state.teachAttempts || 0,
        }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(`Supabase createRun failed (${res.status}): ${msg}`);
      }
      const rows = await res.json();
      return rows[0];
    },

    async getRun(id) {
      const res = await fetchImpl(
        `${baseUrl}/rest/v1/runs?id=eq.${encodeURIComponent(id)}&select=*`,
        {
          method: 'GET',
          headers,
        }
      );
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(`Supabase getRun failed (${res.status}): ${msg}`);
      }
      const rows = await res.json();
      return rows[0] || null;
    },

    async updateRun({ id, expectedTurn, state, view }) {
      const res = await fetchImpl(
        `${baseUrl}/rest/v1/runs?id=eq.${encodeURIComponent(id)}&turn=eq.${encodeURIComponent(
          String(expectedTurn)
        )}`,
        {
          method: 'PATCH',
          headers: { ...headers, Prefer: 'return=representation' },
          body: JSON.stringify({
            turn: state.turn,
            done: state.done,
            label: state.label,
            state,
            view,
            teach: state.teachAttempts || 0,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(`Supabase updateRun failed (${res.status}): ${msg}`);
      }
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        return { ok: false, conflict: true, reason: 'turn_mismatch_or_missing' };
      }
      return { ok: true, record: rows[0] };
    },
  };
}

let defaultMemoryStore = null;

/**
 * Return Supabase store when configured, otherwise a singleton in-memory store.
 */
export function getStore() {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) {
    return createSupabaseStore();
  }
  if (!defaultMemoryStore) {
    defaultMemoryStore = createMemoryStore();
  }
  return defaultMemoryStore;
}
