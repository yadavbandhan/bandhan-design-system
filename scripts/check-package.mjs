// Tests the package the way users get it: packs it into the same .tgz file
// that npm publishes, installs it in a new empty project, and checks that
// every entry point works there.
//
// Run `npm run build` first, then: npm run test:package
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'bds-package-check-'));

function run(command, args, cwd) {
  // Inside `npm run`, npm_execpath points to npm's own script: running it
  // with node avoids needing a shell for npm.cmd on Windows.
  if (command === 'npm' && process.env.npm_execpath) {
    [command, args] = [process.execPath, [process.env.npm_execpath, ...args]];
  }
  // Run directly with node on Windows, npm.cmd needs a shell.
  const shell = command === 'npm' && process.platform === 'win32';
  return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe', shell });
}

function step(name) {
  console.log(`- ${name}`);
}

try {
  step('Packing the package');
  const [{ filename }] = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', work], repo));
  const tarball = join(work, filename);

  step('Installing it in a new project');
  const app = join(work, 'app');
  mkdirSync(app);
  writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'app', private: true, type: 'module' }));
  // The exact versions this repo is tested with.
  const versionOf = (name) =>
    JSON.parse(readFileSync(join(repo, 'node_modules', name, 'package.json'), 'utf8')).version;
  run(
    'npm',
    [
      'install',
      '--no-audit',
      '--no-fund',
      tarball,
      `react@${versionOf('react')}`,
      `react-dom@${versionOf('react-dom')}`,
      `@types/react@${versionOf('@types/react')}`,
      `eslint@${versionOf('eslint')}`,
    ],
    app,
  );

  step('Rendering components from the package');
  writeFileSync(
    join(app, 'render.mjs'),
    `
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button, Input, Table, version } from '${pkg.name}';

if (version !== '${pkg.version}') throw new Error('version export is ' + version);

const html = renderToStaticMarkup(
  createElement('div', null,
    createElement(Button, null, 'Save changes'),
    createElement(Input, { label: 'Email' }),
    createElement(Table, {
      caption: 'Invoices',
      columns: [{ key: 'id', header: 'Invoice' }],
      rows: [{ id: 'INV-1' }],
      getRowKey: (row) => row.id,
    }),
  ),
);
for (const expected of ['<button type="button" class="bds-button', '<label', '<caption', 'INV-1']) {
  if (!html.includes(expected)) throw new Error('Rendered HTML is missing ' + expected);
}
`,
  );
  run(process.execPath, ['render.mjs'], app);

  step('Finding the styles, ESLint plugin and skill');
  writeFileSync(
    join(app, 'entries.mjs'),
    `
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import plugin from '${pkg.name}/eslint-plugin';

const css = readFileSync(fileURLToPath(import.meta.resolve('${pkg.name}/styles.css')), 'utf8');
for (const expected of ['--color-accent', 'data-theme=dark', '.bds-button']) {
  if (!css.includes(expected)) throw new Error('styles.css is missing ' + expected);
}
if (!plugin.rules['no-hardcoded-colors']) throw new Error('ESLint rule missing');
if (!plugin.configs.recommended) throw new Error('ESLint recommended config missing');

const skill = readFileSync('node_modules/${pkg.name}/skill/SKILL.md', 'utf8');
if (!skill.startsWith('---')) throw new Error('skill/SKILL.md is missing its frontmatter');
`,
  );
  run(process.execPath, ['entries.mjs'], app);

  step('Running the ESLint rule from the package');
  writeFileSync(
    join(app, 'eslint.config.js'),
    `import designSystem from '${pkg.name}/eslint-plugin';\nexport default [designSystem.configs.recommended];\n`,
  );
  writeFileSync(join(app, 'bad.js'), `export const style = { color: '#ff0000' };\n`);
  let eslintOutput = '';
  try {
    eslintOutput = run(process.execPath, [join('node_modules', 'eslint', 'bin', 'eslint.js'), 'bad.js'], app);
  } catch (error) {
    eslintOutput = error.stdout;
  }
  if (!eslintOutput.includes('no-hardcoded-colors')) {
    throw new Error('The ESLint rule did not report a hard-coded color:\n' + eslintOutput);
  }

  step('Type-checking an app that uses the package');
  writeFileSync(
    join(app, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        types: [],
      },
      include: ['app.tsx', 'css.d.ts'],
    }),
  );
  writeFileSync(
    join(app, 'app.tsx'),
    `
import '${pkg.name}/styles.css';
import { Badge, Button, Dialog, Input, ToastProvider, useToast } from '${pkg.name}';
import type { TableColumn } from '${pkg.name}';

const columns: TableColumn<{ id: string }>[] = [{ key: 'id', header: 'Invoice' }];

function Save() {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: 'Saved', tone: 'success' })}>Save</Button>;
}

export function App() {
  return (
    <ToastProvider>
      <Input label="Email" />
      <Badge tone="success">Paid</Badge>
      <Dialog open={false} onClose={() => {}} title="Delete?" />
      <Save />
      {columns.length}
    </ToastProvider>
  );
}

// @ts-expect-error Input requires a label.
export const missingLabel = <Input />;
`,
  );
  writeFileSync(join(app, 'css.d.ts'), `declare module '*.css';\n`);
  const tsc = join(repo, 'node_modules', 'typescript', 'bin', 'tsc');
  run(process.execPath, [tsc, '-p', 'tsconfig.json', '--pretty', 'false'], app);

  console.log(`\n${pkg.name}@${pkg.version} works when installed from its package file.`);
} catch (error) {
  console.error(`\nPackage check failed: ${error.message}`);
  if (error.stdout) console.error(error.stdout);
  if (error.stderr) console.error(error.stderr);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
