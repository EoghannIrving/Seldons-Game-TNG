// Runs every smoke and regression test. New files matching the pattern are picked up
// automatically. `npm test` skips the slow suites; `npm run test:all` includes them.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SLOW = new Set([
  'demographics-retention-smoke.ts',
  'empire-dominance-smoke.ts',
  'rise-fall-baseline-smoke.ts',
  'rise-fall-scenarios-smoke.ts',
]);

const includeSlow = process.argv.includes('--all');
const testsDir = fileURLToPath(new URL('.', import.meta.url));
const projectDir = fileURLToPath(new URL('..', import.meta.url));

const files = readdirSync(testsDir)
  .filter((name) => /-(smoke|regression)\.ts$/.test(name) || name === 'determinism-migration.ts')
  .filter((name) => includeSlow || !SLOW.has(name))
  .sort();

const failed = [];
for (const name of files) {
  const started = Date.now();
  // The simulation logs heavily, so output is only shown for failures.
  const result = spawnSync(process.execPath, ['--import', 'tsx', `tests/${name}`], {
    cwd: projectDir,
    encoding: 'utf8',
    maxBuffer: 512 * 1024 * 1024,
  });
  const passed = result.status === 0;
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}  (${Math.round((Date.now() - started) / 1000)}s)`);
  if (!passed) {
    failed.push(name);
    console.log(`${result.stdout ?? ''}${result.stderr ?? ''}`.split('\n').slice(-30).join('\n'));
    if (result.error) console.log(result.error.message);
  }
}

console.log(`\n${files.length - failed.length} of ${files.length} test files passed.`);
if (!includeSlow) console.log(`Skipped ${SLOW.size} slow suites; run "npm run test:all" to include them.`);
if (failed.length > 0) {
  console.log(`Failed: ${failed.join(', ')}`);
  process.exit(1);
}
