// The companion on the website — for members only (a paid subscription, or early access).
//
// Whether a reader has it is decided by the app's backend (GET /auth/me → hasCompanion),
// and the backend enforces it again on every companion request: a reflection from someone
// without the companion is refused there, whatever the page shows. Signed-out readers and
// non-members never see the companion's controls; the page stays exactly as it was.
//
// On Android the companion lives in the Play Store app, so the website never offers it there:
// Android readers keep the "Get the app" cards, members included.

const ME_CACHE = 'gd_me_v1';
const ME_TTL = 10 * 60 * 1000;

type Me = { hasCompanion: boolean };

declare global {
  interface Window {
    GDCompanion?: {
      member: () => Promise<boolean>;
      api: (path: string, init?: RequestInit) => Promise<any>;
      lang: () => 'en' | 'hi' | 'ne';
    };
  }
}

function waitForAccount(): Promise<NonNullable<Window['GDAccount']> | null> {
  return new Promise((resolve) => {
    let tries = 0;
    const tick = () => {
      if (window.GDAccount) return resolve(window.GDAccount);
      if (++tries > 50) return resolve(null);
      setTimeout(tick, 100);
    };
    tick();
  });
}

let memberPromise: Promise<boolean> | null = null;

/** Android phones and tablets: the companion is in the app, not on the website. */
export const isAndroid = () => /Android/i.test(navigator.userAgent);

async function checkMember(): Promise<boolean> {
  if (isAndroid()) return false;
  const acc = await waitForAccount();
  if (!acc) return false;
  // Wait for the session to settle (signed out readers resolve at once).
  const user = await new Promise<any>((resolve) => {
    let done = false;
    const finish = (u: any) => {
      if (!done) {
        done = true;
        resolve(u);
      }
    };
    acc.onStatus((s: any) => {
      if (s.state === 'signed-out') finish(null);
      else if (s.user) finish(s.user);
    });
    setTimeout(() => finish(acc.status().user ?? null), 6000);
  });
  if (!user) return false;

  try {
    const cached = JSON.parse(sessionStorage.getItem(ME_CACHE) || 'null');
    if (cached && cached.uid === user.id && Date.now() - cached.at < ME_TTL) return !!cached.hasCompanion;
  } catch {}
  try {
    const me = (await acc.api('/auth/me')) as Me;
    const has = !!me?.hasCompanion;
    try {
      sessionStorage.setItem(ME_CACHE, JSON.stringify({ uid: user.id, at: Date.now(), hasCompanion: has }));
    } catch {}
    return has;
  } catch {
    return false;
  }
}

window.GDCompanion = {
  member() {
    if (!memberPromise) memberPromise = checkMember();
    return memberPromise;
  },
  async api(path: string, init: RequestInit = {}) {
    const acc = await waitForAccount();
    if (!acc) throw new Error('Not signed in');
    return acc.api(path, init);
  },
  lang() {
    const l = document.getElementById('reader')?.getAttribute('data-lang');
    return l === 'hi' || l === 'ne' ? l : 'en';
  },
};
