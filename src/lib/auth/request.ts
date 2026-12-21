export const fail = (error: string, status: number, headers?: HeadersInit) =>
  Response.json({ error }, { status, headers });

export function originMatchesHost(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
