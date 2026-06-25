import { describe, expect, test as testRaw } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { PGLiteEngine } from '../src/core/pglite-engine.ts';

const repoRoot = new URL('..', import.meta.url).pathname;

function test(name: string, fn: () => void | Promise<unknown>): void {
  testRaw(name, fn, 30000);
}

interface Rig {
  root: string;
  home: string;
  cwd: string;
}

function isolatedEnv(home: string): Record<string, string> {
  return {
    ...process.env,
    GBRAIN_HOME: home,
    GBRAIN_DATABASE_URL: '',
    DATABASE_URL: '',
    OPENAI_API_KEY: '',
    ANTHROPIC_API_KEY: '',
  };
}

async function setupRig(): Promise<Rig> {
  const root = mkdtempSync(join(tmpdir(), 'gbrain-empty-source-hint-'));
  const home = join(root, 'home');
  const cwd = join(root, 'repo');
  const dbPath = join(root, 'db');
  mkdirSync(join(home, '.gbrain'), { recursive: true });
  mkdirSync(cwd, { recursive: true });
  writeFileSync(join(home, '.gbrain', 'config.json'), JSON.stringify({
    engine: 'pglite',
    database_path: dbPath,
  }, null, 2) + '\n');
  writeFileSync(join(cwd, '.gbrain-source'), 'empty\n');

  const engine = new PGLiteEngine();
  await engine.connect({ engine: 'pglite', database_path: dbPath });
  try {
    await engine.initSchema();
    await engine.putPage('topics/seed', {
      type: 'note',
      title: 'Seed Page',
      compiled_truth: 'Seed content for an otherwise populated brain.',
      timeline: '',
    }, { sourceId: 'default' });
    await engine.executeRaw(
      `INSERT INTO sources (id, name, config)
         VALUES ('empty', 'empty', '{"federated": true}'::jsonb)`,
    );
  } finally {
    await engine.disconnect();
  }

  return { root, home, cwd };
}

async function runCli(rig: Rig, args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const proc = Bun.spawn(['bun', join(repoRoot, 'src/cli.ts'), ...args], {
    cwd: rig.cwd,
    stdout: 'pipe',
    stderr: 'pipe',
    env: isolatedEnv(rig.home),
  });
  const stdout = await new Response(proc.stdout).text();
  const stderr = await new Response(proc.stderr).text();
  const exitCode = await proc.exited;
  return { stdout, stderr, exitCode };
}

describe('empty source hint', () => {
  test('list/search/query print a scoped-empty hint when --source is omitted', async () => {
    const rig = await setupRig();
    try {
      for (const args of [['list'], ['search', 'seed'], ['query', 'seed']]) {
        const res = await runCli(rig, args);
        expect(res.exitCode).toBe(0);
        expect(res.stderr).toContain(
          '0 results in source empty (0 pages). Try `gbrain sources list` to see all sources,',
        );
        expect(res.stderr).toContain('or pass --source default to use the global tenant.');
      }
    } finally {
      rmSync(rig.root, { recursive: true, force: true });
    }
  });

  test('explicit --source suppresses the scoped-empty hint', async () => {
    const rig = await setupRig();
    try {
      const res = await runCli(rig, ['list', '--source', 'empty']);
      expect(res.exitCode).toBe(0);
      expect(res.stdout).toContain('No pages found.');
      expect(res.stderr).not.toContain('0 results in source empty');
    } finally {
      rmSync(rig.root, { recursive: true, force: true });
    }
  });
});
