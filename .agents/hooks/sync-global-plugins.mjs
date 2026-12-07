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
    description: 'Core cross-workspace skills (shell automation, context compression, plan review, contribution workflow, Gemini CLI guidelines, memory guidance).',
    skills: [
      'bash-linux',
      'brainstorming',
      'context-compression',
      'plan-writing',
      'plan-review',
      'github-contribution',
      'gemini-cli-development',
      'memory-system'
    ]
  },
  sre: {
    id: 'personal-sre-devops',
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
  }
};

function parseArgs(argv) {
  const options = {
    root: process.cwd(),
    target: path.join(os.homedir(), '.gemini', 'config', 'plugins'),
    pack: 'all',
    apply: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') options.root = path.resolve(argv[++i]);
    else if (arg === '--target' || arg === '--export') {
      options.target = path.resolve(argv[++i]);
      if (arg === '--export') options.apply = true;
    } else if (arg === '--pack') options.pack = argv[++i];
    else if (arg === '--apply') options.apply = true;
    else if (arg === '--check') options.apply = false;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['all', ...Object.keys(PLUGIN_PACKS)].includes(options.pack)) {
    throw new Error(`--pack must be one of: all, ${Object.keys(PLUGIN_PACKS).join(', ')}`);
  }
  return options;
}

/** Resolve which packs and skills exist on disk without reading rules or memory. */
export function planPluginSync({
  root = process.cwd(),
  target = path.join(os.homedir(), '.gemini', 'config', 'plugins'),
  pack = 'all'
} = {}) {
  const skillsRoot = path.join(root, '.agents', 'skills');
  if (!fs.existsSync(skillsRoot)) {
    throw new Error(`Skills directory not found: ${skillsRoot}`);
  }
  const selectedKeys = pack === 'all' ? Object.keys(PLUGIN_PACKS) : [pack];
  const packs = selectedKeys.map(key => {
    const spec = PLUGIN_PACKS[key];
    const included = [];
    const missing = [];
    for (const skill of spec.skills) {
      const skillDir = path.join(skillsRoot, skill);
      if (fs.existsSync(path.join(skillDir, 'SKILL.md'))) {
        included.push(skill);
      } else {
        missing.push(skill);
      }
    }
    return {
      key,
      id: spec.id,
      description: spec.description,
      destination: path.join(target, spec.id),
      included,
      missing
    };
  });
  return {root, target, skillsRoot, packs};
}

/** Write selected skill packs cleanly into the target directory. */
export function applyPluginSync(plan) {
  const written = [];
  for (const item of plan.packs) {
    if (item.included.length === 0) continue;
    fs.rmSync(item.destination, {recursive: true, force: true});
    const skillsDest = path.join(item.destination, 'skills');
    fs.mkdirSync(skillsDest, {recursive: true});

    const manifest = {name: item.id, description: item.description};
    fs.writeFileSync(path.join(item.destination, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

    for (const skill of item.included) {
      fs.cpSync(path.join(plan.skillsRoot, skill), path.join(skillsDest, skill), {recursive: true});
    }
    written.push({id: item.id, destination: item.destination, skillCount: item.included.length});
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
      console.log(`- ${item.id}: ${item.included.length} skill(s) [${item.included.join(', ') || 'none'}]`);
      if (item.missing.length) {
        console.log(`  skipped unavailable: ${item.missing.join(', ')}`);
      }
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
