// Optional account sync with the Gita Daily app.
//
// Signed out (the default), nothing here runs beyond a localStorage check, and
// the Supabase library isn't even downloaded. Signed in — with the same Supabase
// account as the app (Google or email) — the browser's saved verses, chapter
// progress and streak are merged into the account through the app's own backend
// (POST /sync/web), and the account's state comes back into window.GD.
//
// Changes made while offline or before a request finishes wait in a small queue
// (localStorage) and are sent with the next sync; the backend treats every
// change as idempotent, so resending is safe.
import type { SupabaseClient, User } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bkkchxiaceblyjelajbi.supabase.co';
// Public "anon" key — the same one shipped in the app. It can't read or write
// any table (row-level security is on with no public rules); it only does sign-in.
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJra2NoeGlhY2VibHlqZWxhamJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc1NDc4NjEsImV4cCI6MjA4MzEyMzg2MX0.QqY9vZmnq8bv3vKs94mLJDfHtwYYbSYUCw5vhnkLVs8';
const API = 'https://backend-production-a8e8.up.railway.app';
const SESSION_KEY = 'sb-bkkchxiaceblyjelajbi-auth-token';
const QUEUE_KEY = 'gd_sync_queue_v1';
const LINKED_KEY = 'gd_sync_linked_v1'; // user id whose account this browser has merged into

type Queue = { add: string[]; remove: string[]; progress: Record<string, number>; readDay: string | null };
type Status = { state: 'signed-out' | 'syncing' | 'synced' | 'error' | 'offline'; user: User | null; at?: number; error?: string };

declare global {
  interface Window {
    GD?: any;
    GDAccount?: ReturnType<typeof makeAccount>;
  }
}

const read = <T,>(k: string, d: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? d;
  } catch {
    return d;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const emptyQueue = (): Queue => ({ add: [], remove: [], progress: {}, readDay: null });

function makeAccount() {
  let client: SupabaseClient | null = null;
  let status: Status = { state: 'signed-out', user: null };
  const listeners: ((s: Status) => void)[] = [];
  const setStatus = (s: Partial<Status>) => {
    status = { ...status, ...s };
    listeners.forEach((f) => {
      try {
        f(status);
      } catch {}
    });
    paintNav();
  };

  async function sb() {
    if (!client) {
      const { createClient } = await import('@supabase/supabase-js');
      client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });
      client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          setStatus({ state: 'signed-out', user: null });
          window.GD?.applyServer(null);
        } else if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
          const first = status.user?.id !== session.user.id;
          setStatus({ user: session.user });
          if (first) schedule(0);
        }
      });
    }
    return client;
  }

  // ---- the queue of changes waiting to be sent ----
  function enqueue(e: { type: string; ref: string; saved?: boolean }) {
    const q = read<Queue>(QUEUE_KEY, emptyQueue());
    if (e.type === 'save') {
      q.add = q.add.filter((r) => r !== e.ref);
      q.remove = q.remove.filter((r) => r !== e.ref);
      (e.saved ? q.add : q.remove).push(e.ref);
    } else if (e.type === 'read') {
      const [ch, v] = e.ref.split('.').map(Number);
      if (ch && v) q.progress[ch] = Math.max(q.progress[ch] || 0, v);
      q.readDay = localDay();
    }
    write(QUEUE_KEY, q);
  }

  /** Everything this browser has, for the first sync into an account. */
  function everythingLocal(): Queue & { streak?: { current: number; lastDay: string } } {
    const st = window.GD?.state() ?? { read: {}, saved: {}, days: [] };
    const progress: Record<string, number> = {};
    for (const ref of Object.keys(st.read)) {
      const [ch, v] = ref.split('.').map(Number);
      if (ch && v) progress[ch] = Math.max(progress[ch] || 0, v);
    }
    const days: string[] = [...(st.days || [])].sort();
    const current = window.GD?.streak() ?? 0;
    return {
      add: Object.keys(st.saved),
      remove: [],
      progress,
      readDay: days.includes(localDay()) ? localDay() : null,
      ...(current > 0 && days.length ? { streak: { current, lastDay: days[days.length - 1] } } : {}),
    };
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let inFlight = false;
  function schedule(ms = 800) {
    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  }

  async function flush() {
    if (inFlight) return schedule(1500);
    const c = await sb();
    const { data } = await c.auth.getSession();
    const session = data.session;
    if (!session) return setStatus({ state: 'signed-out', user: null });
    if (!navigator.onLine) return setStatus({ state: 'offline' });

    inFlight = true;
    setStatus({ state: 'syncing', user: session.user });
    const firstTime = read<string | null>(LINKED_KEY, null) !== session.user.id;
    const sent = read<Queue>(QUEUE_KEY, emptyQueue());
    write(QUEUE_KEY, emptyQueue());
    const local = firstTime ? everythingLocal() : null;
    const q: Queue = local ? mergeQueues(local, sent) : sent;
    const body: Record<string, unknown> = {
      bookmarks: { add: q.add, remove: q.remove },
      progress: Object.entries(q.progress).map(([chapter, lastVerse]) => ({ chapter: Number(chapter), lastVerse })),
      readToday: q.readDay === localDay(),
    };
    if (local?.streak) body.streak = local.streak;

    try {
      const res = await fetch(`${API}/sync/web`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const state = await res.json();
      const pending = read<Queue>(QUEUE_KEY, emptyQueue());
      window.GD?.applyServer(state, { add: pending.add, remove: pending.remove });
      write(LINKED_KEY, session.user.id);
      setStatus({ state: 'synced', at: Date.now(), error: undefined });
      if (pending.add.length || pending.remove.length || Object.keys(pending.progress).length || pending.readDay) schedule();
    } catch (err: any) {
      // Put what we tried to send back in the queue, under anything newer.
      write(QUEUE_KEY, mergeQueues(sent, read<Queue>(QUEUE_KEY, emptyQueue())));
      setStatus({ state: navigator.onLine ? 'error' : 'offline', error: String(err?.message || err) });
    } finally {
      inFlight = false;
    }
  }

  function mergeQueues(a: Queue, b: Queue): Queue {
    const add = new Set(a.add), remove = new Set(a.remove);
    b.add.forEach((r) => (remove.delete(r), add.add(r)));
    b.remove.forEach((r) => (add.delete(r), remove.add(r)));
    const progress = { ...a.progress };
    for (const [k, v] of Object.entries(b.progress)) progress[k] = Math.max(progress[k] || 0, v);
    return { add: [...add], remove: [...remove], progress, readDay: b.readDay || a.readDay };
  }

  // ---- header link: "Sign in" ↔ "Synced" ----
  function paintNav() {
    document.querySelectorAll<HTMLElement>('[data-account-link]').forEach((a) => {
      const label = a.querySelector('[data-account-label]');
      if (!label) return;
      label.textContent = status.user ? 'Synced' : 'Sign in';
      a.classList.toggle('is-synced', !!status.user);
    });
  }

  const redirectTo = () => `${location.origin}/account/`;

  return {
    status: () => status,
    onStatus(f: (s: Status) => void) {
      listeners.push(f);
      f(status);
    },
    /** Called on every page: only wakes up Supabase if this browser has a session. */
    boot() {
      window.addEventListener('gd:change', (e: Event) => {
        const d = (e as CustomEvent).detail;
        if (!d || !localStorage.getItem(SESSION_KEY)) return;
        enqueue(d);
        schedule();
      });
      window.addEventListener('online', () => localStorage.getItem(SESSION_KEY) && schedule(0));
      const needsAuth = !!localStorage.getItem(SESSION_KEY) || /[?&]code=/.test(location.search);
      if (needsAuth) sb();
      else paintNav();
    },
    async signInWithGoogle() {
      const c = await sb();
      const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } });
      if (error) throw error;
    },
    async signInWithPassword(email: string, password: string) {
      const c = await sb();
      const { error } = await c.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    /** Same as the app: create the account, then confirm with the 6-digit code emailed to you. */
    async signUp(email: string, password: string) {
      const c = await sb();
      const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo() } });
      if (error) throw error;
      return { needsCode: !data.session };
    },
    async verifyCode(email: string, code: string) {
      const c = await sb();
      const { error } = await c.auth.verifyOtp({ email, token: code, type: 'signup' });
      if (error) throw error;
    },
    async resetPassword(email: string) {
      const c = await sb();
      const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
      if (error) throw error;
    },
    async signOut() {
      const c = await sb();
      await c.auth.signOut();
      write(QUEUE_KEY, emptyQueue());
      try {
        localStorage.removeItem(LINKED_KEY);
      } catch {}
    },
    syncNow: () => schedule(0),
    /** Call the app's backend as the signed-in user (e.g. GET /auth/me). */
    async api(path: string, init: RequestInit = {}) {
      const c = await sb();
      const { data } = await c.auth.getSession();
      if (!data.session) throw new Error('Not signed in');
      const res = await fetch(`${API}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...(init.headers || {}), Authorization: `Bearer ${data.session.access_token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    },
    /** Permanently delete the account and everything stored with it (same as in the app). */
    async deleteAccount() {
      await this.api('/auth/me', { method: 'DELETE' });
      await this.signOut();
    },
  };
}

window.GDAccount = makeAccount();
window.GDAccount.boot();
