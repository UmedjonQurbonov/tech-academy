import { prepareTestDatabase } from '../scripts/prepare-test-db.ts';
import { TEST_DATABASE_URL } from './helpers.ts';

export default () => prepareTestDatabase(TEST_DATABASE_URL);
