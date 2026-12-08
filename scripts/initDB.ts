import 'dotenv/config';
import {
  addHalvaScoreColumns,
  addSearchIndexes,
  allowGameActivitySubject,
  createCommentsTable,
  createGamesTable,
} from './initSchema';

async function main() {
  await createGamesTable();
  await createCommentsTable();
  await allowGameActivitySubject();
  await addHalvaScoreColumns();
  await addSearchIndexes();
}

const isDirectRun =
  process.argv[1]?.endsWith('initDB.ts') || process.argv[1]?.endsWith('initDB.js');

if (isDirectRun) {
  void main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
