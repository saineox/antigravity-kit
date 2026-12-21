---
name: openshift-virt-portworx
description: Diagnose OpenShift Virtualization (KubeVirt/HCO/CDI) running on Portworx Enterprise using read-only log collection, dependency-chain triage, dual-mode jump/local access, and backup-first step-by-step remediation.
when_to_use: "When investigating OpenShift Virtualization, CNV, HCO, KubeVirt, CDI, DataVolume, virt-launcher, virt-controller, virt-handler, virtctl, Portworx, pxctl, StorageCluster, stc, pxd.portworx.com, STORK, StorageProfile, RWX block live migration, or CDIDefaultStorageClassDegraded issues."
allowed-tools: Read, Grep, Glob, Bash
version: 1.1.0
---

# OpenShift Virtualization on Portworx Enterprise

## Mission

Investigate OpenShift Virtualization (`CNV` / `HCO` / `CDI` / `KubeVirt`) workloads backed by Portworx Enterprise (`pxd.portworx.com`). Collect **read-only logs and evidence**, isolate the failing layer, rank root causes by likelihood, and provide **step-by-step resolution instructions** with pre-change backups and rollback steps.

## Safety & Dual-Account Gate (MANDATORY)

- **Default mode: `READ-ONLY` + `copy-paste` for writes.** Fetch logs, events, CR status, and ConfigMap backups only.
- **Strictly Blocked without explicit user approval + pre-change backup + rollback plan:**
  - `oc apply`, `oc patch`, `oc delete`, `oc edit`, `oc replace`, `oc drain`, `oc cordon`, `oc rollout restart`, `virtctl restart/stop/migrate`
  - Editing `StorageCluster` (e.g., `PX_LOGLEVEL=debug`), patching `StorageProfile` or default `StorageClass`
  - Portworx maintenance mode, pool expand/remove/replace, drive ops, or `pxctl` mutating subcommands
- **Never** print kubeconfigs, ServiceAccount tokens, passwords, private keys, or `Secret` objects.
- **Access modes:** `copy-paste` (emit commands only), `local` (direct containerization host w/ `KUBECONFIG_RO`), or `jump` (SSH bastion w/ `RO` / `RO-Diag` kubeconfig — see `references/access-and-rbac.md`).
- **Pre-change backup rule:** Always back up `px-bootstrap`, `px-cloud-drive` (ConfigMaps), `StorageCluster`, `StorageProfile`, `StorageClass`, and target `VM`/`DV`/`PVC` YAML **before** any approved mutation.

## Left-to-Right Dependency Chain

```text
Host / Kernel / Disk (dmesg, journalctl)
  -> Portworx Cluster, KVDB & Pools (stc, pxctl)
  -> STORK Scheduler & CSI (pxd.portworx.com)
  -> StorageClass (RWX Block, WaitForFirstConsumer) & StorageProfile
  -> CDI / DataVolume Import, Clone & Snapshot
  -> HCO / virt-controller / virt-handler
  -> virt-launcher Pod, VM Boot & Live Migration
```

**Always triage from LEFT to RIGHT.** An unhealthy Portworx pool, KVDB quorum issue, or misconfigured `StorageProfile` cascades into CDI, `virt-launcher`, and live migration failures.

## Failure Classification & Confidence Scoring

| Level | Meaning | Can Propose Mutation? |
|---|---|---|
| **HIGH** | Logs/events directly match a verified failure signature | Yes — **step-by-step + backup + rollback (await approval)** |
| **MEDIUM** | Partial evidence + documented inference | Read-only checks & log fetch only |
| **LOW** | Hypothesis only | No — request missing logs/outputs |
| **NONE** | Insufficient data | No — list exact missing commands |

Classify into: `1. Node/Kernel/Disk`, `2. Portworx Cluster/Pool/KVDB`, `3. STORK/CSI`, `4. StorageClass/StorageProfile/CDIDefaultStorageClassDegraded`, `5. CDI/DataVolume Clone/Attach`, `6. HCO/virt-controller/virt-handler`, `7. virt-launcher/Live Migration`, `8. RBAC/Access (RO vs. RW)`, `9. Insufficient Evidence`.

## Tier-2 References (Load ONLY the 1 Matching File)

| Signal / Need | Reference |
|---|---|
| Jump server vs. local access, `ro-reader` / `ro-diag` / `rw-admin` RBAC, SA YAML template | [references/access-and-rbac.md](references/access-and-rbac.md) |
| VM, `virt-controller`, `virt-handler`, `virt-launcher`, CDI/DV, RWX `Block`, `WaitForFirstConsumer`, `StorageProfile`, `CDIDefaultStorageClassDegraded` | [references/vm-cdi-migration.md](references/vm-cdi-migration.md) |
| `StorageCluster` (`stc`), `pxctl status/alerts/pool/kvdb`, `pxd.portworx.com`, STORK locality | [references/portworx-cluster-health.md](references/portworx-cluster-health.md) |
| `oc debug node`, `journalctl`, `dmesg`, `pxctl service diags -a`, `must-gather`, ConfigMap backups | [references/node-kernel-diags.md](references/node-kernel-diags.md) |
| Approved mutations: pod restarts, `PX_LOGLEVEL=debug`, maintenance mode, `StorageProfile` patch, pool changes | [references/remediation-rollbacks.md](references/remediation-rollbacks.md) |

## Read-Only Log & Triage Helper

Use [scripts/px-virt-triage.sh](scripts/px-virt-triage.sh) (strictly read-only; defaults to `--dry-run` preview, `--execute` fetches read-only logs/backups only):

```bash
# Preview commands safely (no cluster touched)
bash .agents/skills/openshift-virt-portworx/scripts/px-virt-triage.sh \
  --mode copy-paste --namespace <vm-ns> --px-namespace <px-ns> --vm <vm-name> --section vm

# Fetch Portworx health via jump server using RO-Diag kubeconfig (read-only)
bash .agents/skills/openshift-virt-portworx/scripts/px-virt-triage.sh \
  --mode jump --jump-host <jump-alias> --kubeconfig ~/.kube/ro-diag.kubeconfig \
  --px-namespace <px-ns> --section px --execute
```

## Official References

- Primary: [Portworx Enterprise Troubleshooting](https://docs.portworx.com/portworx-enterprise/operations/troubleshooting)
- Supporting: Red Hat OpenShift Virtualization docs (`docs.redhat.com`), KubeVirt `StorageProfile` docs (`kubevirt.io`)
- Vendor KB/case portals (link-only if gated): Pure Storage Support (`https://support.purestorage.com`) · Red Hat KCS (`site:access.redhat.com/solutions "<exact error>" "openshift virtualization"`) — see `@systematic-debugging` `references/vendor-case-portals.md`
- Optional fallback discovery index: [Brave Search (Portworx docs)](https://search.brave.com/search?q=portworx+documentation&source=desktop)

## Required Incident Output Format

```markdown
## (a) Probable Root Cause (Ranked by Likelihood) & Confidence: HIGH/MEDIUM/LOW/NONE
- #1 [Cause] — Likelihood % / Evidence observed (exact pod, event, log line, or failing layer)
- #2 [Alternative cause] — Likelihood % / Missing check

## (b) Diagnostic & Log Commands (Read-Only)
- Exact `oc` / `virtctl` / `pxctl` commands (labeled by `RO-Reader` / `RO-Diag` / `Human Debug`)

## (c) Healthy vs. Failing Output Signatures
| Check | Healthy | Failing |

## (d) Safe Step-by-Step Resolution, Backup & Rollback
1. Pre-change backup commands (`px-bootstrap`, `px-cloud-drive`, CRs)
2. Step-by-step fix (copy-paste blocks; note risk tier)
3. Exact rollback steps
4. Post-fix verification commands
Awaiting explicit approval before any mutating command.
```
