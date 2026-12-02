export const SESSIONS = [
  { id: 1, name: '1' },
  { id: 2, name: '2' },
];

export function getActiveSession(settings?: { activeSession?: number | null } | null): number {
  const fromSettings = Number(settings?.activeSession);
  if (fromSettings === 1 || fromSettings === 2) return fromSettings;

  const fromEnv = Number(process.env.NEXT_PUBLIC_ACTIVE_SESSION);
  if (fromEnv === 1 || fromEnv === 2) return fromEnv;

  return 1;
}
