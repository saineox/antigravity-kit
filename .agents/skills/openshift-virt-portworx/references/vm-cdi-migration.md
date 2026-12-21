# VM, HCO, CDI / DataVolume & Live Migration Diagnostics

> Load this reference for VM boot stalls, DataVolume import/clone failures, `virt-launcher` attach errors, live migration blocks, `StorageProfile`, or `CDIDefaultStorageClassDegraded`.

## 1. Architecture Flow (Check Top-to-Bottom)

`HyperConverged (HCO) -> virt-controller -> virt-handler (DaemonSet) -> CDI / DataVolume -> PVC (pxd.portworx.com) -> virt-launcher Pod -> Guest VM`

- Live migration requires **`ReadWriteMany` (`RWX`)** shared access — on Portworx Enterprise for OpenShift Virtualization, typically raw **`Block`** (`px-rwx-block-kubevirt` or equivalent cluster-configured `StorageClass` with provisioner `pxd.portworx.com`).
- `WaitForFirstConsumer` keeps a PVC `Pending` until a `virt-launcher` / CDI importer/prime pod schedules; do not confuse normal WFFC waiting with a broken provisioner.

## 2. Read-Only Triage & Log Commands (`RO-Reader` / `RO-Diag`)

```bash
# 1. HCO & OpenShift Virtualization control-plane health
oc get hco -n openshift-cnv
oc get pods -n openshift-cnv -o wide | grep -vE 'Running|Completed' || true
oc get pods -n openshift-cnv -l 'kubevirt.io in (virt-controller,virt-handler)'
oc get pods -n openshift-cnv -l 'app.kubernetes.io/part-of=cdi'

# 2. Target VM, VMI, DataVolume, PVC & migration objects
oc get vm,vmi,dv,pvc,vmim -n <vm-ns> -o wide
oc describe vm <vm-name> -n <vm-ns>
oc describe vmi <vm-name> -n <vm-ns>
oc describe dv <dv-name> -n <vm-ns>
oc describe pvc <pvc-name> -n <vm-ns>
oc get events -n <vm-ns> --sort-by='.lastTimestamp' | tail -n 50

# 3. Logs (bounded tails to avoid huge streams)
oc logs -n <vm-ns> -l "kubevirt.io=virt-launcher,vm.kubevirt.io/name=<vm-name>" -c compute --tail=200
oc logs -n openshift-cnv -l kubevirt.io=virt-controller --tail=150
oc logs -n openshift-cnv -l cdi.kubevirt.io --all-containers --tail=150
# virt-handler on the specific node running the VMI
NODE="$(oc get vmi <vm-name> -n <vm-ns> -o jsonpath='{.status.nodeName}')"
oc logs -n openshift-cnv --field-selector spec.nodeName="$NODE" -l kubevirt.io=virt-handler --tail=150

# 4. StorageClass, VolumeSnapshotClass & StorageProfile checks (CDIDefaultStorageClassDegraded)
oc get sc -o custom-columns='NAME:.metadata.name,PROVISIONER:.provisioner,BINDING:.volumeBindingMode,DEFAULT:.metadata.annotations.storageclass\.kubernetes\.io/is-default-class'
oc get volumesnapshotclass
DEFAULT_SC="$(oc get sc -o jsonpath='{.items[?(@.metadata.annotations.storageclass\.kubernetes\.io/is-default-class=="true")].metadata.name}')"
echo "Default SC: ${DEFAULT_SC:-<none>}"
oc get storageprofile "${DEFAULT_SC}" -o yaml
# Or check a specific Portworx SC:
oc get storageprofile <px-sc-name> -o jsonpath='{.status.claimPropertySets}{"\n"}cloneStrategy={.status.cloneStrategy}{"\n"}'
```

## 3. Healthy vs. Failing Output Signatures

| Check | Healthy | Failing |
|---|---|---|
| `oc get hco -n openshift-cnv` | `Available: True`, `Progressing: False`, `Degraded: False` | `Degraded: True` or missing condition |
| `oc get dv -n <vm-ns>` | `PHASE: Succeeded`, `PROGRESS: 100.0%` | `Pending`, `ImportScheduled`, `CloneScheduled`, `Failed`, `WaitForFirstConsumer` stuck |
| `oc get pvc -n <vm-ns>` | `Bound`, `ACCESS MODES: RWX`, `VOLUME MODE: Block` *(for live migration)* | `Pending`, `RWO` only (blocks live migration), `Terminating` |
| `StorageProfile` `status.claimPropertySets` | Includes `accessModes: [ReadWriteMany]` + `volumeMode: Block` (and smart-clone `cloneStrategy: csi-clone` or `snapshot`) | Empty `[]`, `ReadWriteOnce` only, `Filesystem` mismatch on raw block SC, or `cloneStrategy: copy` (slow host-assisted) |
| `CDIDefaultStorageClassDegraded` alert | Not firing; default SC supports RWX + smart clone | Firing: default SC is RWO, lacks snapshot/CSI clone, or has misconfigured `StorageProfile` (common after `OCP 4.17+` upgrades) |
| `virt-launcher` events / logs | `Started container compute`; VMI `Phase: Running`, `LiveMigratable: True` | `FailedAttachVolume`, `Multi-Attach error`, `FailedMount`, `virt-handler` timeout, `LiveMigratable: False` |

## 4. Common Root Causes & Step-by-Step Resolution Direction

1. **`CDIDefaultStorageClassDegraded` / Missing RWX `StorageProfile`:**
   - **Why:** Default `StorageClass` lacks `RWX` `Block` support or `StorageProfile` `claimPropertySets` doesn't reflect Portworx capabilities (notably `OCP 4.17+`).
   - **Step-by-step:** Check `oc get sc` + `oc get storageprofile <px-sc>` -> back up both YAMLs -> route to [remediation-rollbacks.md](remediation-rollbacks.md) Section 4 to patch `StorageProfile` or switch default SC (approval required).
2. **`DataVolume` stuck in `Pending` (`WaitForFirstConsumer`):**
   - **Why:** Normal until consumer schedules, **or** consumer pod (`importer`/`prime`/`virt-launcher`) itself is `Unschedulable` due to taints, quotas, insufficient CPU/RAM, or STORK node locality.
   - **Step-by-step:** Inspect `oc describe pod <consumer-pod> -n <vm-ns>` -> check `FailedScheduling` events -> check Portworx node health in [portworx-cluster-health.md](portworx-cluster-health.md).
3. **Slow clone or `CloneFailed`:**
   - **Why:** Missing `VolumeSnapshotClass` or `cloneStrategy: copy` forcing host-assisted copy instead of CSI/snapshot smart clone.
   - **Step-by-step:** Check `oc get volumesnapshotclass` and `StorageProfile.status.cloneStrategy`; verify Portworx pool free space (`pxctl service pool show`).
4. **Live Migration Blocked (`LiveMigratable: False`):**
   - **Why:** Disk PVC uses `RWO`, host-device/local storage, or node CPU/network/Portworx replica mismatch.
   - **Step-by-step:** Inspect `oc get vmi <vm-name> -n <vm-ns> -o jsonpath='{range .status.conditions[*]}{.type}={.status} ({.reason}: {.message}){"\n"}{end}'`.
