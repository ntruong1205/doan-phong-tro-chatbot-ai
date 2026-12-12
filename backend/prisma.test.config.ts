import baseConfig from './prisma.config';
import { testDatabaseUrl } from './test/test-database';

export default { ...baseConfig, datasource: { url: testDatabaseUrl() } };
