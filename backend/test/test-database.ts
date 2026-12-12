export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || url === process.env.DATABASE_URL) {
    throw new Error('Set TEST_DATABASE_URL to a separate PostgreSQL test database.');
  }

  const target = new URL(url);
  const development = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : undefined;
  if (!['postgresql:', 'postgres:'].includes(target.protocol) || !target.pathname.slice(1)) {
    throw new Error('TEST_DATABASE_URL must identify a PostgreSQL database.');
  }
  if (development && target.hostname === development.hostname
    && (target.port || '5432') === (development.port || '5432')
    && decodeURIComponent(target.pathname) === decodeURIComponent(development.pathname)) {
    throw new Error('TEST_DATABASE_URL targets the development database.');
  }
  return url;
}
