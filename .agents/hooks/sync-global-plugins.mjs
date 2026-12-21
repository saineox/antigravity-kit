#!/usr/bin/env node
/**
 * Sync modular, rule-free skill packs into Antigravity's global plugins
 * directory (~/.gemini/config/plugins/) or export a portable bundle for
 * copying across machines. Strictly excludes workspace rules and memory.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import {pathToFileURL} from 'node:url';

export const PLUGIN_PACKS = {
  core: {
    id: 'personal-core',
    sourceType: 'skills',
    description: 'Core cross-workspace skills (shell automation, context compression, planning, plan review, systematic debugging, verification, contribution workflow, Gemini CLI guidelines, memory guidance).',
    skills: [
      'bash-linux',
      'brainstorming',
      'context-compression',
      'plan-writing',
      'plan-review',
      'systematic-debugging',
      'verify-changes',
      'github-contribution',
      'gemini-cli-development',
      'memory-system'
    ]
  },
  sre: {
    id: 'personal-sre-devops',
    sourceType: 'skills',
    description: 'Enterprise OpenShift, Kubernetes, Linux KVM, Red Hat Satellite, Ansible, Jenkins, and Tekton SRE skills.',
    skills: [
      'openshift-platform',
      'openshift-gitops',
      'openshift-gpu',
      'openshift-virt-portworx',
      'openshift-ansible',
      'openshift-tekton',
      'jenkins-pipeline',
      'cicd-architecture',
      'kvm-linux-virtualization',
      'linux-virtualization-correlator',
      'redhat-satellite-lifecycle',
      'ansible-automation'
    ]
  },
  workflows: {
    id: 'personal-workflows',
    sourceType: 'workflows',
    description: 'Cross-workspace AG Kit slash-command skills exported from .agents/workflows/ (/investigate, /debug, /plan, /brainstorm, /orchestrate, /test, /verify, etc.).',
    skills: [
      'brainstorm',
      'coordinate',
      'create',
      'debug',
      'deploy',
      'enhance',
      'investigate',
      'orchestrate',
      'plan',
      'preview',
      'remember',
      'status',
      'test',
      'verify'
    ]
  },
  domain: {
    id: 'personal-domain-skills',
    sourceType: 'all-remaining-skills',
    description: 'All remaining AG Kit specialist domain skills (backend, frontend, architecture, coordinator-mode, parallel-agents, testing, security, deployment, languages, etc.).',
    skills: []
  },
  local: {
    id: 'personal-local-skills',
    sourceType: 'local-plans-skills',
    description: 'Workspace-backed custom/local skills preserved in .local_plans/skills/ (excluded from public Git via ~/.gitignore_global) and auto-synced globally.',
    skills: []
  }
};

function parseArgs(argv) {
  const options = {
    root: process.cwd(),
    target: path.join(os.homedir(), '.gemini', 'config', 'plugins'),
    pack: 'all',
    bundle: null,
    listBundles: false,
    workflowPrefix: 'w-',
    cleanLegacy: false,
    apply: false,
    isExport: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') options.root = path.resolve(argv[++i]);
    else if (arg === '--target' || arg === '--export') {
      options.target = path.resolve(argv[++i]);
      options.apply = true;
      if (arg === '--export') options.isExport = true;
    } else if (arg === '--pack') options.pack = argv[++i];
    else if (arg === '--bundle') options.bundle = argv[++i];
    else if (arg === '--list-bundles') options.listBundles = true;
    else if (arg === '--workflow-prefix') options.workflowPrefix = argv[++i] ?? '';
    else if (arg === '--clean-legacy') options.cleanLegacy = true;
    else if (arg === '--apply') options.apply = true;
    else if (arg === '--check') options.apply = false;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['all', ...Object.keys(PLUGIN_PACKS)].includes(options.pack)) {
    throw new Error(`--pack must be one of: all, ${Object.keys(PLUGIN_PACKS).join(', ')}`);
  }
  if (options.bundle && options.cleanLegacy) {
    throw new Error('--bundle cannot be combined with --clean-legacy (prevents wiping unrelated global packs)');
  }
  return options;
}

export function loadBundles(root) {
  const file = path.join(root, '.agents', 'bundles.json');
  if (!fs.existsSync(file)) return {bundles: {}, aliases: {}};
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return {bundles: data.bundles || {}, aliases: data.aliases || {}};
}

/** Read version string from YAML frontmatter when present. */
function readFrontmatterVersion(markdownText) {
  const normalized = markdownText.replace(/\r\n/g, '\n');
  const fmMatch = normalized.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) return 'unversioned';
  const verLine = fmMatch[1].split('\n').find(line => line.startsWith('version:'));
  return verLine ? verLine.slice('version:'.length).trim().replace(/^['"]|['"]$/g, '') : 'unversioned';
}

/** Rewrite repo slash commands inside exported w-* workflow bodies cleanly. */
function rewriteWorkflowCommandRefs(body, workflowPrefix, workflowNames) {
  if (!workflowPrefix || !workflowNames || workflowNames.length === 0) return body;
  const escaped = workflowNames.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const pattern = new RegExp(`(^|[\\s\`(\\[\\"'>])\\/(${escaped})(?![\\w/-])`, 'gm');
  const rewritten = body.replace(pattern, (_, lead, cmd) => `${lead}/${workflowPrefix}${cmd}`);
  return rewritten.replace(new RegExp(`\\s*\\(or \\/${workflowPrefix}(${escaped})\\)`, 'g'), '');
}

/** Extract frontmatter description and body from a workflow Markdown file. */
function convertWorkflowToSkill(workflowText, workflowName, exportedName = workflowName, workflowPrefix = '', workflowNames = []) {
  const normalized = workflowText.replace(/\r\n/g, '\n');
  let description = `Run AG Kit /${exportedName} workflow`;
  let body = normalized;
  const fmMatch = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (fmMatch) {
    const descLine = fmMatch[1].split('\n').find(line => line.startsWith('description:'));
    if (descLine) {
      description = descLine.slice('description:'.length).trim().replace(/^['"]|['"]$/g, '');
    }
    body = fmMatch[2].replace(/^\n+/, '');
  }
  body = rewriteWorkflowCommandRefs(body, workflowPrefix, workflowNames);
  const taggedDesc = description.startsWith('[AG Kit]') ? description : `[AG Kit] ${description}`;
  return `---\nname: ${exportedName}\ndescription: ${JSON.stringify(taggedDesc)}\n---\n\n${body}`;
}

/** Resolve which packs and skills exist on disk without reading rules or memory. */
export function planPluginSync({
  root = process.cwd(),
  target = path.join(os.homedir(), '.gemini', 'config', 'plugins'),
  pack = 'all',
  workflowPrefix = 'w-',
  cleanLegacy = false,
  isExport = false
} = {}) {
  const skillsRoot = path.join(root, '.agents', 'skills');
  const workflowsRoot = path.join(root, '.agents', 'workflows');
  const localSkillsRoot = path.join(root, '.local_plans', 'skills');
  if (!fs.existsSync(skillsRoot)) {
    throw new Error(`Skills directory not found: ${skillsRoot}`);
  }
  const selectedKeys = pack === 'all' ? Object.keys(PLUGIN_PACKS) : [pack];
  const assignedSkills = new Set([
    ...PLUGIN_PACKS.core.skills,
    ...PLUGIN_PACKS.sre.skills
  ]);
  const packs = selectedKeys.map(key => {
    const spec = PLUGIN_PACKS[key];
    const sourceType = spec.sourceType || 'skills';
    const included = [];
    const exported = [];
    const entriesMeta = [];
    const missing = [];
    let entries = spec.skills;
    if (sourceType === 'all-remaining-skills') {
      entries = fs.readdirSync(skillsRoot, {withFileTypes: true})
        .filter(d => d.isDirectory() && !assignedSkills.has(d.name) && fs.existsSync(path.join(skillsRoot, d.name, 'SKILL.md')))
        .map(d => d.name)
        .sort();
    } else if (sourceType === 'local-plans-skills') {
      entries = fs.existsSync(localSkillsRoot)
        ? fs.readdirSync(localSkillsRoot, {withFileTypes: true})
            .filter(d => d.isDirectory() && fs.existsSync(path.join(localSkillsRoot, d.name, 'SKILL.md')))
            .map(d => d.name)
            .sort()
        : [];
    }
    for (const entry of entries) {
      if (sourceType === 'workflows') {
        const wfFile = path.join(workflowsRoot, `${entry}.md`);
        if (fs.existsSync(wfFile)) {
          const exportedName = `${workflowPrefix}${entry}`;
          included.push(entry);
          exported.push(exportedName);
          entriesMeta.push({
            name: exportedName,
            version: readFrontmatterVersion(fs.readFileSync(wfFile, 'utf8')),
            source: `.agents/workflows/${entry}.md`
          });
        } else {
          missing.push(entry);
        }
      } else if (sourceType === 'local-plans-skills') {
        const localSkillFile = path.join(localSkillsRoot, entry, 'SKILL.md');
        if (fs.existsSync(localSkillFile)) {
          included.push(entry);
          exported.push(entry);
          entriesMeta.push({
            name: entry,
            version: readFrontmatterVersion(fs.readFileSync(localSkillFile, 'utf8')),
            source: `.local_plans/skills/${entry}/SKILL.md`
          });
        } else {
          missing.push(entry);
        }
      } else {
        const skillFile = path.join(skillsRoot, entry, 'SKILL.md');
        if (fs.existsSync(skillFile)) {
          included.push(entry);
          exported.push(entry);
          entriesMeta.push({
            name: entry,
            version: readFrontmatterVersion(fs.readFileSync(skillFile, 'utf8')),
            source: `.agents/skills/${entry}/SKILL.md`
          });
        } else {
          missing.push(entry);
        }
      }
    }
    return {
      key,
      id: spec.id,
      sourceType,
      workflowPrefix: sourceType === 'workflows' ? workflowPrefix : '',
      description: spec.description,
      destination: path.join(target, spec.id),
      included,
      exported,
      entriesMeta,
      missing
    };
  }).filter(item => pack === item.key || item.sourceType !== 'local-plans-skills' || item.included.length > 0);
  return {
    root,
    target,
    skillsRoot,
    workflowsRoot,
    localSkillsRoot,
    cleanLegacy,
    isExport,
    legacySkillsDir: path.join(path.dirname(target), 'skills'),
    packs
  };
}

/** Discover non-AG-Kit plugins already installed alongside modular packs. */
function detectExternalPlugins(targetDir) {
  const managedIds = new Set(Object.values(PLUGIN_PACKS).map(item => item.id));
  if (!fs.existsSync(targetDir)) return [];
  return fs.readdirSync(targetDir, {withFileTypes: true})
    .filter(d => d.isDirectory() && !managedIds.has(d.name))
    .map(d => {
      const pluginDir = path.join(targetDir, d.name);
      const skillsDir = path.join(pluginDir, 'skills');
      const skills = fs.existsSync(skillsDir)
        ? fs.readdirSync(skillsDir, {withFileTypes: true})
            .filter(s => s.isDirectory() && fs.existsSync(path.join(skillsDir, s.name, 'SKILL.md')))
            .map(s => s.name)
            .sort()
        : [];
      return {id: d.name, path: pluginDir, skills};
    })
    .filter(item => item.skills.length > 0 || fs.existsSync(path.join(item.path, 'plugin.json')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Generate compact cross-workspace SKILL_INDEX.md alongside global plugins. */
export function renderSkillIndex(plan, written) {
  const syncTime = new Date().toISOString();
  const totalSkills = written.reduce((sum, item) => sum + item.skillCount, 0);
  const external = detectExternalPlugins(plan.target);
  const packSummary = written.map(item => `${item.id} (${item.skillCount})`).join(', ');
  const lines = [
    '# Global Skill & Workflow Index (Auto-Generated)',
    '',
    `- **Central AG Kit Root:** \`${plan.root}\``,
    `- **Last Global Sync:** \`${syncTime}\` (\`${totalSkills}\` skills/workflows across \`${written.length}\` packs: ${packSummary})`,
    `- **Central Changelog:** \`${path.join(plan.root, '.agents', 'CHANGELOG.md')}\``,
    `- **Re-Sync Command:** \`node "${path.join(plan.root, '.agents', 'hooks', 'sync-global-plugins.mjs')}" --apply --clean-legacy\``,
    `- **Bundle Command:** \`powershell -File "${path.join(plan.root, '.local_machine_bundle', '00-main-machine-pack-bundle.ps1')}"\``,
    '- **Centralization Rule:** Never edit `~/.gemini/config/plugins/personal-*` directly (overwritten on sync). Propose reusable updates in Central AG Kit (or stage in `.local_plans/skill-proposals/` if central repo is unavailable) and re-sync.',
    external.length
      ? `- **External / Private Plugins:** ${external.map(p => `\`${p.id}\` (${p.skills.length} skills)`).join(', ')}`
      : '- **External / Private Plugins:** None detected',
    '',
    '## Centralized Inventory',
    '',
    '| Name | Pack | Version | Central Source | Installed Path |',
    '|---|---|---|---|---|'
  ];

  for (const item of plan.packs) {
    if (item.included.length === 0) continue;
    for (const entry of item.entriesMeta || []) {
      const installed = path.join(item.destination, 'skills', entry.name, 'SKILL.md');
      lines.push(`| \`${entry.name}\` | \`${item.id}\` | \`${entry.version}\` | \`${entry.source}\` | \`${installed}\` |`);
    }
  }

  if (external.length) {
    lines.push('', '## External / Private Plugins', '');
    for (const plugin of external) {
      lines.push(`- **\`${plugin.id}\`** (\`${plugin.path}\`): ${plugin.skills.map(s => `\`${s}\``).join(', ') || 'manifest-only'}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

/** Write selected skill packs cleanly into the target directory. */
export function applyPluginSync(plan) {
  if (plan.cleanLegacy && plan.legacySkillsDir && fs.existsSync(plan.legacySkillsDir)) {
    fs.rmSync(plan.legacySkillsDir, {recursive: true, force: true});
  }
  const written = [];
  for (const item of plan.packs) {
    if (item.included.length === 0) continue;
    fs.rmSync(item.destination, {recursive: true, force: true});
    const skillsDest = path.join(item.destination, 'skills');
    fs.mkdirSync(skillsDest, {recursive: true});

    const manifest = {name: item.id, description: item.description};
    fs.writeFileSync(path.join(item.destination, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

    for (let i = 0; i < item.included.length; i += 1) {
      const skill = item.included[i];
      const exportedName = item.exported?.[i] || skill;
      if (item.sourceType === 'workflows') {
        const wfText = fs.readFileSync(path.join(plan.workflowsRoot, `${skill}.md`), 'utf8');
        const skillOutDir = path.join(skillsDest, exportedName);
        fs.mkdirSync(skillOutDir, {recursive: true});
        fs.writeFileSync(
          path.join(skillOutDir, 'SKILL.md'),
          convertWorkflowToSkill(wfText, skill, exportedName, item.workflowPrefix, PLUGIN_PACKS.workflows.skills),
          'utf8'
        );
      } else if (item.sourceType === 'local-plans-skills') {
        fs.cpSync(path.join(plan.localSkillsRoot, skill), path.join(skillsDest, exportedName), {recursive: true});
      } else {
        fs.cpSync(path.join(plan.skillsRoot, skill), path.join(skillsDest, exportedName), {recursive: true});
      }
    }
    written.push({id: item.id, destination: item.destination, skillCount: item.included.length, exported: item.exported});
  }
  let indexPath = null;
  if (!plan.isExport && written.length > 0) {
    indexPath = path.join(path.dirname(plan.target), 'SKILL_INDEX.md');
    fs.mkdirSync(path.dirname(indexPath), {recursive: true});
    fs.writeFileSync(indexPath, renderSkillIndex(plan, written), 'utf8');
  }
  return Object.assign(written, {indexPath});
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.listBundles) {
      const {bundles, aliases} = loadBundles(options.root);
      const names = Object.keys(bundles);
      console.log(`Available bundles (${names.length}):`);
      for (const name of names) {
        const b = bundles[name];
        console.log(`- ${name}: ${(b.skills || []).join(', ')} (${b.description || ''})`);
      }
      console.log(`Aliases (${Object.keys(aliases).length}): ${Object.entries(aliases).map(([k, v]) => `${k}->${v}`).join(', ')}`);
      process.exit(0);
    }
    if (options.bundle) {
      const {bundles} = loadBundles(options.root);
      const spec = bundles[options.bundle];
      if (!spec) {
        throw new Error(`Unknown bundle '${options.bundle}'. Available: ${Object.keys(bundles).join(', ')}`);
      }
      const skillsRoot = path.join(options.root, '.agents', 'skills');
      const included = (spec.skills || []).filter(s => fs.existsSync(path.join(skillsRoot, s, 'SKILL.md')));
      const missing = (spec.skills || []).filter(s => !included.includes(s));
      const dest = path.join(options.target, `personal-bundle-${options.bundle}`);
      console.log(`Bundle: ${options.bundle} -> ${dest}`);
      console.log(`- personal-bundle-${options.bundle}: ${included.length} skill(s) [${included.join(', ')}]`);
      if (missing.length) console.log(`  skipped unavailable: ${missing.join(', ')}`);
      if (options.apply) {
        const plan = {
          root: options.root,
          target: options.target,
          skillsRoot,
          workflowsRoot: path.join(options.root, '.agents', 'workflows'),
          localSkillsRoot: path.join(options.root, '.local_plans', 'skills'),
          cleanLegacy: false,
          isExport: true,
          packs: [{
            key: options.bundle,
            id: `personal-bundle-${options.bundle}`,
            sourceType: 'skills',
            workflowPrefix: '',
            description: spec.description || `Curated AG Kit bundle: ${options.bundle}`,
            destination: dest,
            included,
            exported: included,
            entriesMeta: [],
            missing
          }]
        };
        applyPluginSync(plan);
        console.log(`Synced isolated bundle personal-bundle-${options.bundle} (other packs untouched).`);
      } else {
        console.log('Check only. Run with --bundle <name> --apply to install isolated bundle.');
      }
      process.exit(0);
    }
    const plan = planPluginSync(options);
    console.log(`Source skills: ${plan.skillsRoot}`);
    console.log(`Target plugins: ${plan.target}`);
    for (const item of plan.packs) {
      const listed = (item.exported || item.included).join(', ') || 'none';
      console.log(`- ${item.id}: ${item.included.length} skill(s) [${listed}]`);
      if (item.missing.length) {
        console.log(`  skipped unavailable: ${item.missing.join(', ')}`);
      }
    }
    if (options.cleanLegacy && fs.existsSync(plan.legacySkillsDir)) {
      console.log(`Legacy cleanup: ${plan.legacySkillsDir}`);
    }
    if (options.apply) {
      const result = applyPluginSync(plan);
      console.log(`Synced ${result.length} modular plugin pack(s) (rules and memory excluded).`);
      if (result.indexPath) {
        console.log(`Updated centralized skill index: ${result.indexPath}`);
      }
    } else {
      console.log('Check only. Run with --apply to install globally or --export <dir> for portable transfer.');
    }
  } catch (error) {
    console.error(`Global plugin sync failed: ${error.message}`);
    process.exitCode = 1;
  }
}
