export function metabaseUrl(): string {
  return (process.env.METABASE_URL || '').replace(/\/+$/, '');
}

export function isConfigured(): boolean {
  return Boolean(metabaseUrl());
}
