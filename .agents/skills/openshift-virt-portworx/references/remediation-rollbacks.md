# Approval-Gated Remediation & Rollback Playbooks

> **HARD SAFETY RULE:** Every playbook in this file **mutates cluster state**. Emit these as **copy-paste instructions** and **STOP for explicit user approval** (`cluster + exact command + backup verified`) before anything is executed.

Every mutation follows: **1. Backup -> 2. Risk & Impact -> 3. Approval Gate -> 4. Step-by-Step Fix -> 5. Rollback -> 6. Verify.**

---

## 1. Restart Single Stuck `virt-launcher` / `portworx` / `stork` Pod (`MEDIUM` Risk)

- **Backup:** Save target pod/VM/STC YAML via [node-kernel-diags.md](node-kernel-diags.md) Section 4.
- **Impact:** Deleting a `virt-launcher` pod **force-reboots/interrupts the VM**. Deleting a `portworx` pod briefly degrades replicas served by that node (do **one node at a time** only when all other replicas are `up`).
- **Step-by-step (copy-paste after approval):**
  ```bash
  # Check replica health FIRST before touching a Portworx pod
  oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl status
  # Delete ONE pod only
  oc delete pod <pod-name> -n <ns>
  ```
- **Rollback:** Pod is recreated by its controller/DaemonSet. If VM stays stopped, run `virtctl start <vm-name> -n <vm-ns>`.
- **Verify:** `oc get pod -n <ns> -w` (wait Ready) and re-run `pxctl status` / `oc get vmi <vm-name> -n <vm-ns>`.

## 2. Enable `PX_LOGLEVEL=debug` on `StorageCluster` (`MEDIUM` Risk)

- **Backup:** `oc get stc <stc-name> -n <px-ns> -o yaml > /tmp/px-virt-backup-stc-pre-debug.yaml`
- **Impact:** Triggers rolling restart of Portworx pods and increases disk/CPU log volume. **Must be reverted after log capture.**
- **Step-by-step (copy-paste after approval):**
  ```bash
  # Check existing spec.env first so you do NOT overwrite other env vars!
  oc get stc <stc-name> -n <px-ns> -o jsonpath='{.spec.env}{"\n"}'
  # Add/patch PX_LOGLEVEL=debug carefully (prefer editing saved YAML + diff)
  oc patch stc <stc-name> -n <px-ns> --type=merge -p '{"spec":{"env":[{"name":"PX_LOGLEVEL","value":"debug"}]}}'
  ```
  *(Note: If `spec.env` already contains entries, merge `PX_LOGLEVEL` into the saved YAML copy and run `oc diff -f <patched.yaml>` before applying — JSON merge patch replaces the entire `spec.env` list!)*
- **Rollback (MANDATORY after collecting logs):** Re-apply `/tmp/px-virt-backup-stc-pre-debug.yaml` (or remove `PX_LOGLEVEL` / set back to `info`) and verify pods roll back cleanly.
- **Verify:** `oc get stc -n <px-ns>` returns `Online` and `oc logs` shows expected log level.

## 3. Portworx Maintenance Mode (`HIGH` Risk)

- **Backup:** Full Section 4 backup from [node-kernel-diags.md](node-kernel-diags.md). Verify **no** degraded volumes (`pxctl status`).
- **Impact:** Stops Portworx on that node for host/kernel/drive work; replicas remain accessible only if HA >= 2 and remaining nodes are `Online`.
- **Step-by-step (copy-paste after approval):**
  ```bash
  oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service maintenance --enter
  # Confirm status before draining node / rebooting
  oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl status
  ```
- **Rollback / Exit:**
  ```bash
  oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service maintenance --exit
  ```
- **Verify:** `pxctl status` reports `PX is operational` and `alerts show` is clean.

## 4. Fix `CDIDefaultStorageClassDegraded` / `StorageProfile` (`MEDIUM` Risk)

- **Backup:**
  ```bash
  oc get sc -o yaml > /tmp/px-virt-backup-sc.yaml
  oc get storageprofile <px-sc-name> -o yaml > /tmp/px-virt-backup-sp-<px-sc-name>.yaml
  ```
- **Impact:** Affects **new** PVC/DataVolume defaults and CDI clone strategy; existing running VMs are not restarted.
- **Step-by-step (copy-paste after approval):**
  ```bash
  # Option 4a: Patch StorageProfile claimPropertySets (verify raw Block RWX matches your PX SC!)
  oc patch storageprofile <px-sc-name> --type=merge \
    -p '{"spec":{"claimPropertySets":[{"accessModes":["ReadWriteMany"],"volumeMode":"Block"}]}}'

  # Option 4b: Switch cluster default StorageClass (remove old default FIRST)
  oc patch storageclass <old-default-sc> \
    -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
  oc patch storageclass <px-rwx-block-sc> \
    -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
  ```
- **Rollback:** Re-apply `/tmp/px-virt-backup-sp-<px-sc-name>.yaml` and restore the original `is-default-class` annotations from `/tmp/px-virt-backup-sc.yaml`.
- **Verify:**
  ```bash
  oc get storageprofile <px-sc-name> -o jsonpath='{.status.claimPropertySets}{"\n"}'
  oc get sc
  ```
  Confirm `CDIDefaultStorageClassDegraded` clears in OpenShift Monitoring Alerts.

## 5. Pool Expansion / Drive Repair (`HIGH` / `CRITICAL` Risk)

- **Never** run pool resize, drive replacement, or `pxctl service pool` writes autonomously.
- **Required workflow:** Capture `pxctl service pool show`, `pxctl alerts show`, `pxctl service diags -a`, and full ConfigMap backups (`px-bootstrap`, `px-cloud-drive`) -> verify cloud/infra disk capacity & Change Request window -> follow vendor-specific procedure at [Portworx Enterprise Troubleshooting](https://docs.portworx.com/portworx-enterprise/operations/troubleshooting) with rollback plan approved by storage owner.
