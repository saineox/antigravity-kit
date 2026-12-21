# Portworx Cluster, Pool, KVDB, CSI (`pxd.portworx.com`) & STORK Health

> Load this reference for `StorageCluster` (`stc`) degraded status, pool full/offline, KVDB quorum loss, CSI attach/mount delays, or STORK scheduling/locality issues.

## 1. Pod Discovery Note (Never Assume Namespace or Local `pxctl`)

`pxctl` is normally **inside** Portworx pods (`/opt/pwx/bin/pxctl`), not on your laptop or jump server. Always discover namespace and pod first (`RO-Diag` required for `oc exec`):

```bash
# Discover StorageCluster namespace & status (RO-Reader OK)
oc get stc -A
PX_NS="$(oc get stc -A -o jsonpath='{.items[0].metadata.namespace}')"
echo "Portworx namespace: ${PX_NS}"

# List Portworx, STORK & CSI pods
oc get pods -n "$PX_NS" -o wide | grep -vE 'Running|Completed' || true
oc get pods -n "$PX_NS" -l name=portworx -o wide
oc get pods -n "$PX_NS" -l name=stork -o wide
oc get pods -n "$PX_NS" -l app=px-csi-driver -o wide

# Pick one Ready Portworx pod for pxctl (RO-Diag / pods/exec in $PX_NS)
PX_POD="$(oc get pods -n "$PX_NS" -l name=portworx --field-selector=status.phase=Running -o jsonpath='{.items[0].metadata.name}')"
echo "Using PX_POD: ${PX_POD}"
```

## 2. Core Read-Only `pxctl` & Cluster Checks

```bash
# 1. StorageCluster CR & events (RO-Reader OK)
oc describe stc -n "$PX_NS"
oc get events -n "$PX_NS" --sort-by='.lastTimestamp' | tail -n 50

# 2. Portworx cluster, alerts, pools & KVDB (RO-Diag required for oc exec)
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl status
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl alerts show
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service pool show
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service kvdb members
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl service kvdb endpoints

# 3. Inspect a specific PVC's backing Portworx volume & replicas
VOL_HANDLE="$(oc get pv "$(oc get pvc <pvc-name> -n <vm-ns> -o jsonpath='{.spec.volumeName}')" -o jsonpath='{.spec.csi.volumeHandle}')"
oc exec -n "$PX_NS" "$PX_POD" -- /opt/pwx/bin/pxctl volume inspect "$VOL_HANDLE"

# 4. CSI driver & volume attachments (RO-Reader OK)
oc get csidriver pxd.portworx.com -o yaml
oc get volumeattachment | grep -E "NAME|pxd.portworx.com|${VOL_HANDLE:-__none__}" || true

# 5. Logs (bounded tails — RO-Reader OK)
oc logs -n "$PX_NS" "$PX_POD" --tail=200
oc logs -n "$PX_NS" -l name=stork --tail=150
oc logs -n "$PX_NS" -l app=px-csi-driver -c csi-provisioner --tail=150
```

## 3. Healthy vs. Failing Output Signatures

| Check | Healthy | Failing |
|---|---|---|
| `oc get stc -A` | `STATUS: Online`, all nodes up | `Degraded`, `NotReady`, `Initializing`, `Error` |
| `pxctl status` | `Status: PX is operational`, all storage nodes `Online` | `PX is degraded`, `Not in quorum`, `Maintenance mode`, `Offline` nodes |
| `pxctl alerts show` | No critical/alarm alerts | `NodeDown`, `PoolFull`, `VolumeDegraded`, `KvdbQuorumLost`, `DriveFailure` |
| `pxctl service pool show` | `Status: Online`, utilization `< 80%` (plan expand above `80%`) | `Offline`, `ReadOnly`, `> 90%` full, `MEDIUM_UNSPECIFIED` / missing drives |
| `pxctl service kvdb members` | All expected leaders/members `healthy`, single leader elected | Missing leader, unhealthy peer, TLS/port timeout, split-brain |
| `pxctl volume inspect <vol>` | `HA` matches SC `repl`, replicas `up`, `State: Attached/Detached` clean | `Degraded` replicas, `Detached` while VMI expects attach, stale attach on dead node |
| `STORK` logs / locality | Pod scheduled onto node holding volume replica (`hyperconvergence`) | `FailedScheduling`, repeated reschedules, scheduler timeouts |

## 4. Escalation & Next Tier-2 Reference

- If a **specific node** is `Offline`, stuck in `Maintenance`, or shows drive/I/O errors -> load [node-kernel-diags.md](node-kernel-diags.md).
- If Portworx is healthy (`PX is operational`) and the error is on PVC/CDI/VMI/StorageProfile -> load [vm-cdi-migration.md](vm-cdi-migration.md).
- Before restarting Portworx pods, toggling `PX_LOGLEVEL=debug`, entering maintenance mode, or modifying pools -> **back up first** and load [remediation-rollbacks.md](remediation-rollbacks.md).
