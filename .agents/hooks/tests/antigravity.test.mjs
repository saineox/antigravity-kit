import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import test from 'node:test';

import {diagnose} from '../antigravity-doctor.mjs';
import {buildPlugin} from '../build-plugin.mjs';
import {applyPluginSync, planPluginSync} from '../sync-global-plugins.mjs';
import {evaluateCommand, extractCommand} from '../validate-tool-call.mjs';
import {planSync} from '../sync-mcp.mjs';

const root = path.resolve(import.meta.dirname, '../../..');

test('extracts Antigravity CommandLine payload', () => {
  assert.equal(extractCommand({tool_args: {CommandLine: 'npm test'}}), 'npm test');
});

test('allows normal project cleanup', () => {
  assert.equal(evaluateCommand('rm -rf ./dist').allowed, true);
  assert.equal(evaluateCommand('rm -rf node_modules').allowed, true);
});

test('blocks destructive root and disk commands', () => {
  assert.equal(evaluateCommand('sudo rm -rf /').allowed, false);
  assert.equal(evaluateCommand('mkfs.ext4 /dev/sda1').allowed, false);
  assert.equal(evaluateCommand('dd if=/dev/zero of=/dev/sda').allowed, false);
  assert.equal(evaluateCommand('format C:').allowed, false);
});

test('hook process returns non-zero for blocked command', () => {
  const result = spawnSync(process.execPath, [path.join(root, '.agents/hooks/validate-tool-call.mjs')], {
    input: JSON.stringify({tool_args: {CommandLine: 'rm -rf /'}}),
    encoding: 'utf8'
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /BLOCKED by AG Kit/);
});

test('doctor recognizes all six implementation phases', () => {
  const report = diagnose(root);
  assert.equal(report.runtime, 'antigravity');
  assert.equal(report.phases.discovery, true);
  assert.equal(report.phases.mcp, true);
  assert.equal(report.phases.hooks, true);
  assert.equal(report.phases.orchestration, true);
  assert.equal(report.phases.plugin, true);
  assert.equal(report.phases.validation, true);
  assert.equal(report.passed, true);
});

test('runtime contract uses documented CLI capabilities instead of an invented version floor', () => {
  const contract = JSON.parse(fs.readFileSync(path.join(root, '.agents/antigravity.json'), 'utf8'));
  assert.equal('minimumCliVersion' in contract, false);
  assert.deepEqual(contract.requiredCliCommands, ['changelog', 'plugin', 'update']);
});

test('MCP sync detects placeholders and plans without writing', () => {
  const plan = planSync({root, target: 'suite', force: false});
  assert.equal(plan.placeholders, true);
  assert.ok(Object.keys(plan.workspace.mcpServers).length > 0);
});

test('plugin builder creates manifest, commands, skills, and hook', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-kit-plugin-'));
  const output = path.join(temporary, 'plugin');
  const manifest = buildPlugin(root, output);
  assert.equal(manifest.runtime, 'antigravity');
  assert.ok(manifest.counts.skills > 0);
  assert.ok(manifest.counts.workflows > 0);
  assert.ok(fs.existsSync(path.join(output, 'gemini-extension.json')));
  assert.ok(fs.existsSync(path.join(output, 'commands/ag-kit/orchestrate.toml')));
  assert.ok(fs.existsSync(path.join(output, 'hooks/hooks.json')));
  assert.ok(fs.existsSync(path.join(output, 'PLUGIN_CONTENTS.json')));
  const firstInventory = fs.readFileSync(path.join(output, 'PLUGIN_CONTENTS.json'), 'utf8');
  buildPlugin(root, output);
  const secondInventory = fs.readFileSync(path.join(output, 'PLUGIN_CONTENTS.json'), 'utf8');
  assert.equal(secondInventory, firstInventory);
  fs.rmSync(temporary, {recursive: true, force: true});
});

test('global plugin sync installs modular skill packs without rules or memory', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-kit-global-'));
  try {
    const pluginsDir = path.join(temporary, 'plugins');
    const legacySkills = path.join(temporary, 'skills');
    fs.mkdirSync(path.join(legacySkills, 'old-skill'), {recursive: true});

    const plan = planPluginSync({root, target: pluginsDir, pack: 'all', cleanLegacy: true});
    assert.equal(plan.packs.length, 4);
    assert.equal(fs.existsSync(path.join(pluginsDir, 'personal-core')), false);

    const written = applyPluginSync(plan);
    assert.equal(written.length, 4);
    assert.equal(fs.existsSync(legacySkills), false);
    for (const pack of written) {
      const manifest = JSON.parse(fs.readFileSync(path.join(pack.destination, 'plugin.json'), 'utf8'));
      assert.equal(manifest.name, pack.id);
      assert.ok(fs.existsSync(path.join(pack.destination, 'skills')));
      assert.equal(fs.existsSync(path.join(pack.destination, 'rules')), false);
      assert.equal(fs.existsSync(path.join(pack.destination, 'memory')), false);
      assert.equal(fs.existsSync(path.join(pack.destination, 'SKILL_INDEX.md')), false);
    }

    const indexPath = path.join(temporary, 'SKILL_INDEX.md');
    assert.ok(fs.existsSync(indexPath));
    const indexText = fs.readFileSync(indexPath, 'utf8');
    assert.match(indexText, /Central AG Kit Root:/);
    assert.match(indexText, /`brainstorming` \| `personal-core` \| `\d+\.\d+\.\d+`/);
    assert.match(indexText, /`w-investigate` \| `personal-workflows`/);

    assert.ok(fs.existsSync(path.join(pluginsDir, 'personal-domain-skills', 'skills', 'coordinator-mode', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(pluginsDir, 'personal-domain-skills', 'skills', 'testing-patterns', 'SKILL.md')));
    assert.equal(fs.existsSync(path.join(pluginsDir, 'personal-domain-skills', 'skills', 'bash-linux')), false);

    const investigateSkill = fs.readFileSync(
      path.join(pluginsDir, 'personal-workflows', 'skills', 'w-investigate', 'SKILL.md'),
      'utf8'
    );
    assert.match(investigateSkill, /^---\nname: w-investigate\ndescription: "\[AG Kit\] /);
    assert.match(investigateSkill, /\/w-debug/);
    assert.equal(fs.existsSync(path.join(pluginsDir, 'personal-workflows', 'skills', 'investigate')), false);

    const brainstormSkill = fs.readFileSync(
      path.join(pluginsDir, 'personal-workflows', 'skills', 'w-brainstorm', 'SKILL.md'),
      'utf8'
    );
    assert.match(brainstormSkill, /\/w-plan/);
    assert.match(brainstormSkill, /\/w-create/);
    assert.doesNotMatch(brainstormSkill, /(?:^|\s)`?\/(?:brainstorm|plan|create|enhance)\b/);

    const exportDir = path.join(temporary, 'portable-bundle');
    const cli = spawnSync(
      process.execPath,
      [path.join(root, '.agents/hooks/sync-global-plugins.mjs'), '--root', root, '--pack', 'core', '--export', exportDir],
      {encoding: 'utf8'}
    );
    assert.equal(cli.status, 0);
    assert.ok(fs.existsSync(path.join(exportDir, 'personal-core', 'skills', 'bash-linux', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(exportDir, 'personal-core', 'skills', 'systematic-debugging', 'SKILL.md')));
    assert.equal(fs.existsSync(path.join(exportDir, 'SKILL_INDEX.md')), false);
    assert.equal(fs.existsSync(path.join(exportDir, 'personal-sre-devops')), false);
    assert.equal(fs.existsSync(path.join(exportDir, 'personal-workflows')), false);
  } finally {
    fs.rmSync(temporary, {recursive: true, force: true});
  }
});

test('global plugin sync mirrors .local_plans/skills into personal-local-skills when present', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-kit-local-skills-'));
  try {
    const tempRoot = path.join(temporary, 'repo');
    const tempSkills = path.join(tempRoot, '.agents', 'skills');
    const tempLocalSkill = path.join(tempRoot, '.local_plans', 'skills', 'custom-local-tool');
    const tempPlugins = path.join(temporary, 'plugins');

    fs.mkdirSync(path.join(tempSkills, 'bash-linux'), {recursive: true});
    fs.writeFileSync(path.join(tempSkills, 'bash-linux', 'SKILL.md'), '---\nname: bash-linux\nversion: 1.0.0\n---\n', 'utf8');
    fs.mkdirSync(tempLocalSkill, {recursive: true});
    fs.writeFileSync(
      path.join(tempLocalSkill, 'SKILL.md'),
      '---\nname: custom-local-tool\ndescription: Local workspace skill.\nversion: 1.0.0\n---\n',
      'utf8'
    );

    const plan = planPluginSync({root: tempRoot, target: tempPlugins, pack: 'all'});
    const written = applyPluginSync(plan);
    assert.ok(written.some(item => item.id === 'personal-local-skills'));
    assert.ok(fs.existsSync(path.join(tempPlugins, 'personal-local-skills', 'skills', 'custom-local-tool', 'SKILL.md')));
    const indexText = fs.readFileSync(written.indexPath, 'utf8');
    assert.match(indexText, /`custom-local-tool` \| `personal-local-skills` \| `1\.0\.0` \| `\.local_plans\/skills\/custom-local-tool\/SKILL\.md`/);
  } finally {
    fs.rmSync(temporary, {recursive: true, force: true});
  }
});

test('sync-global-plugins supports --list-bundles and rejects --bundle with --clean-legacy', () => {
  const listRes = spawnSync(process.execPath, [path.join(root, '.agents/hooks/sync-global-plugins.mjs'), '--list-bundles'], {
    encoding: 'utf8'
  });
  assert.equal(listRes.status, 0);
  assert.match(listRes.stdout, /sre-pack/);
  assert.match(listRes.stdout, /cloud-iac/);
  const unsafeRes = spawnSync(process.execPath, [path.join(root, '.agents/hooks/sync-global-plugins.mjs'), '--bundle', 'sre-pack', '--clean-legacy'], {
    encoding: 'utf8'
  });
  assert.notEqual(unsafeRes.status, 0);
});
