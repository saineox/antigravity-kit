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
  }
};

function parseArgs(argv) {
  const options = {
    root: process.cwd(),
    target: path.join(os.homedir(), '.gemini', 'config', 'plugins'),
    pack: 'all',
    workflowPrefix: 'w-',
    cleanLegacy: false,
    apply: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') options.root = path.resolve(argv[++i]);
    else if (arg === '--target' || arg === '--export') {
      options.target = path.resolve(argv[++i]);
      if (arg === '--export') options.apply = true;
    } else if (arg === '--pack') options.pack = argv[++i];
    else if (arg === '--workflow-prefix') options.workflowPrefix = argv[++i] ?? '';
    else if (arg === '--clean-legacy') options.cleanLegacy = true;
    else if (arg === '--apply') options.apply = true;
    else if (arg === '--check') options.apply = false;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['all', ...Object.keys(PLUGIN_PACKS)].includes(options.pack)) {
    throw new Error(`--pack must be one of: all, ${Object.keys(PLUGIN_PACKS).join(', ')}`);
  }
  return options;
}

/** Extract frontmatter description and body from a workflow Markdown file. */
function convertWorkflowToSkill(workflowText, workflowName, exportedName = workflowName) {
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
  const taggedDesc = description.startsWith('[AG Kit]') ? description : `[AG Kit] ${description}`;
  return `---\nname: ${exportedName}\ndescription: ${JSON.stringify(taggedDesc)}\n---\n\n${body}`;
}

/** Resolve which packs and skills exist on disk without reading rules or memory. */
export function planPluginSync({
  root = process.cwd(),
  target = path.join(os.homedir(), '.gemini', 'config', 'plugins'),
  pack = 'all',
  workflowPrefix = 'w-',
  cleanLegacy = false
} = {}) {
  const skillsRoot = path.join(root, '.agents', 'skills');
  const workflowsRoot = path.join(root, '.agents', 'workflows');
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
    const missing = [];
    let entries = spec.skills;
    if (sourceType === 'all-remaining-skills') {
      entries = fs.readdirSync(skillsRoot, {withFileTypes: true})
        .filter(d => d.isDirectory() && !assignedSkills.has(d.name) && fs.existsSync(path.join(skillsRoot, d.name, 'SKILL.md')))
        .map(d => d.name)
        .sort();
    }
    for (const entry of entries) {
      if (sourceType === 'workflows') {
        const wfFile = path.join(workflowsRoot, `${entry}.md`);
        if (fs.existsSync(wfFile)) {
          included.push(entry);
          exported.push(`${workflowPrefix}${entry}`);
        } else {
          missing.push(entry);
        }
      } else {
        const skillDir = path.join(skillsRoot, entry);
        if (fs.existsSync(path.join(skillDir, 'SKILL.md'))) {
          included.push(entry);
          exported.push(entry);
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
      missing
    };
  });
  return {root, target, skillsRoot, workflowsRoot, cleanLegacy, legacySkillsDir: path.join(path.dirname(target), 'skills'), packs};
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
        fs.writeFileSync(path.join(skillOutDir, 'SKILL.md'), convertWorkflowToSkill(wfText, skill, exportedName), 'utf8');
      } else {
        fs.cpSync(path.join(plan.skillsRoot, skill), path.join(skillsDest, exportedName), {recursive: true});
      }
    }
    written.push({id: item.id, destination: item.destination, skillCount: item.included.length, exported: item.exported});
  }
  return written;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const options = parseArgs(process.argv.slice(2));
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
    } else {
      console.log('Check only. Run with --apply to install globally or --export <dir> for portable transfer.');
    }
  } catch (error) {
    console.error(`Global plugin sync failed: ${error.message}`);
    process.exitCode = 1;
  }
}
