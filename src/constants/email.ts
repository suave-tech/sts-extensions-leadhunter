export const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

export const EMAIL_NOISE = new Set([
  'noreply',
  'no-reply',
  'donotreply',
  'do-not-reply',
  'wordpress',
  'sentry',
  'privacy',
  'legal',
  'support',
  'admin',
  'webmaster',
  'postmaster',
  'mailer-daemon',
  'notifications',
  'notification',
  'bounce',
  'bounces',
  'newsletter',
  'unsubscribe',
  'reply',
  'help',
  'security',
  'billing',
  'invoice',
  'orders',
  'sales',
  'marketing',
]);

export const OWNER_PREFIXES = [
  'owner',
  'founder',
  'hello',
  'info',
  'contact',
  'hi',
  'hey',
  'team',
  'office',
  'us',
  'mail',
  'get',
];

export function filterEmail(email: string): string | null {
  if (!email?.includes('@')) return null;
  const lower = email.toLowerCase().trim();
  const [local, domainPart] = lower.split('@');
  if (!local || !domainPart) return null;
  const domainLabel = domainPart.split('.')[0];
  if (EMAIL_NOISE.has(local) || EMAIL_NOISE.has(domainLabel)) return null;
  for (const noise of EMAIL_NOISE) {
    if (local.includes(noise)) return null;
  }
  return lower;
}

export function rankEmail(email: string): number {
  const local = email.split('@')[0].toLowerCase();
  for (let i = 0; i < OWNER_PREFIXES.length; i++) {
    if (local.startsWith(OWNER_PREFIXES[i])) return i;
  }
  return OWNER_PREFIXES.length;
}
