# Node-Level, Kernel, Log Collection & ConfigMap Backups

> Load this reference for host crashes, disk/I/O errors, `portworx` systemd/service failures, `pxctl service diags -a`, `oc adm must-gather`, or mandatory pre-change backups.

## 1. RBAC Reminder Before Running Node Debug

- **`oc debug node/<node>`** spawns a privileged pod on the target node -> requires **`rw-admin` / human execution**. In `ro-reader` or `ro-diag` mode, emit these commands as **copy-paste blocks**.
- Always pass bounded flags (`-n 300`, `--since "2 hours ago"`) to `journalctl` — never run an unbounded `journalctl -f` in automated log collection (it hangs).

## 2. Node-Level & Kernel Checks (Human / Approved `RW-Admin`)

```bash
# Run read-only inspection inside node chroot (do NOT edit host files)
oc debug node/<node-name> -- chroot /host sh -c '
  echo "=== UPTIME & MEMORY ==="; uptime; free -h
  echo "=== DISK SPACE ==="; df -h /var/lib/osd /opt/pwx /var/log 2>/dev/null || df -h
  echo "=== PORTWORX SERVICE (bounded) ==="
  systemctl status portworx* --no-pager 2>/dev/null || true
  journalctl -u "portworx*" --since "2 hours ago" --no-pager -n 300 2>/dev/null || true
  echo "=== KERNEL ERRORS ==="
  dmesg -T | grep -iE "error|fail|timeout|nvme|scsi|dm-|xfs|ext4|i/o|blocked for more" | tail -n 100 || true
'

# Interactive follow mode (human terminal ONLY — Ctrl+C to exit)
# oc debug node/<node-name> -- chroot /host journalctl -lfu "portworx*"
```

## 3. Diagnostic Bundles (`pxctl service diags` & `must-gather`)

> **Caution:** `pxctl service diags -a` writes a diagnostic archive inside the pod/node. Confirm free space first and get approval if running on a degraded/full node.

```bash
# 1. Portworx diagnostics bundle (writes under /var/cores inside pod)
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service diags -a

# 2. OpenShift standard + Virtualization must-gather (run outside git repo!)
OUT_DIR="/tmp/must-gather-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT_DIR" && chmod 700 "$OUT_DIR"
# Standard cluster gather
oc adm must-gather --dest-dir="${OUT_DIR}/ocp"
# OpenShift Virtualization gather (adjust image tag to match cluster version)
oc adm must-gather --image=registry.redhat.io/container-native-virtualization/cnv-must-gather-rhel9:v<ocp-minor> --dest-dir="${OUT_DIR}/cnv"
```

## 4. Mandatory Pre-Change Backup Commands (`RO-Reader` / `RO-Diag`)

Save timestamped backups outside any Git repo (`/tmp/px-virt-backup-*`, `chmod 700`) **before** any approved mutation. **ConfigMaps only — never dump `Secret` data.**

```bash
BACKUP_DIR="/tmp/px-virt-backup-$(date +%Y%m%d-%H%M%S)"
umask 077 && mkdir -p "$BACKUP_DIR" && chmod 700 "$BACKUP_DIR"

# Portworx ConfigMaps (bootstrap & cloud drive maps)
oc get cm -n "$PX_NS" px-bootstrap -o yaml > "${BACKUP_DIR}/cm-px-bootstrap.yaml" 2>/dev/null || echo "[WARN] px-bootstrap not found in $PX_NS"
oc get cm -n "$PX_NS" px-cloud-drive -o yaml > "${BACKUP_DIR}/cm-px-cloud-drive.yaml" 2>/dev/null || echo "[WARN] px-cloud-drive not found in $PX_NS"
# Check kube-system as fallback for legacy Portworx installs
oc get cm -n kube-system px-bootstrap -o yaml > "${BACKUP_DIR}/cm-kube-system-px-bootstrap.yaml" 2>/dev/null || true

# Cluster storage & virtualization CRs
oc get stc -A -o yaml > "${BACKUP_DIR}/storageclusters.yaml"
oc get sc -o yaml > "${BACKUP_DIR}/storageclasses.yaml"
oc get storageprofile -o yaml > "${BACKUP_DIR}/storageprofiles.yaml"
oc get hco -n openshift-cnv -o yaml > "${BACKUP_DIR}/hco.yaml" 2>/dev/null || true

# Target workload objects (replace <vm-ns> / <vm-name> if scoped)
oc get vm,vmi,dv,pvc -n <vm-ns> -o yaml > "${BACKUP_DIR}/ns-<vm-ns>-virt.yaml" 2>/dev/null || true

ls -lh "$BACKUP_DIR"
```

## 5. Healthy vs. Failing Host Signatures

| Check | Healthy | Failing |
|---|---|---|
| `df -h` (`/var/lib/osd`, `/var/log`) | `< 80%` used | `95–100%` (blocks KVDB/logs/diags) |
| `dmesg -T` | No recurring disk/bus resets | `I/O error`, `nvme reset`, `task blocked for more than 120 seconds`, `XFS corruption` |
| `journalctl -u "portworx*"` | Steady heartbeat, clean startup | Crash loops, license/KVDB TLS errors, kernel module build/mount errors |
