# Dual-Mode Access & Least-Privilege RBAC (`local` / `jump` / `copy-paste`)

> Generic SSH bastion setup (`ProxyCommand`, `ControlMaster`, key auth) is maintained in `@bash-linux` — in-repo link: [ssh-bastion-patterns.md](../../bash-linux/references/ssh-bastion-patterns.md) *(in global plugin installs, load `@bash-linux` from `personal-core`)*.

## 1. Access Mode Matrix

| Mode | When to Use | Agent Execution Scope | Credentials Location |
|---|---|---|---|
| **`copy-paste`** *(default safest)* | Air-gapped clusters, unknown host, or any `RW` change | Emits annotated command blocks; never touches cluster | Human shell only |
| **`local`** | Containerization workstation with direct OCP API access | Read-only log/status/backup fetch via `--kubeconfig <ro-path>` | Local `~/.kube/` (`chmod 600`) |
| **`jump`** | Cluster reachable only via SSH bastion / jump server | Read-only log/status/backup fetch over SSH (`BatchMode=yes`, `ConnectTimeout=10`) | Jump host `~/.kube/` (`chmod 600`) |

**Never** accept, store, or echo ServiceAccount tokens, passwords, or kubeconfig contents in chat or tracked files. Use placeholders (`<jump-alias>`, `<px-namespace>`, `<ro-kubeconfig>`) in shared docs.

## 2. Three-Tier OpenShift RBAC Capability Matrix

OpenShift's built-in `cluster-reader` role **cannot** run `oc exec` (`pxctl`) or create privileged debug pods (`oc debug node`). Split access into three least-privilege accounts:

| Command / Capability | `ro-reader` (`cluster-reader`) | `ro-diag` (Custom Least-Privilege) | `rw-admin` (Break-Glass / Human-Gated) |
|---|:---:|:---:|:---:|
| `oc get/describe vm,vmi,dv,pvc,stc,sc,storageprofile` + events | Yes | Yes | Yes |
| `oc logs` (`virt-*`, `cdi-*`, `portworx`, `stork`) | Yes | Yes | Yes |
| Backup ConfigMaps (`px-bootstrap`, `px-cloud-drive` — **no Secrets**) | Yes | Yes | Yes |
| `/opt/pwx/bin/pxctl status / alerts / pool / kvdb` (via `oc exec`) | No | **Yes** | Yes |
| `pxctl service diags -a` (writes diag archive inside pod) | No | Caution *(if allowed)* | Yes |
| `oc debug node/<node>` (`journalctl`, `dmesg`) | No | No | **Yes** *(privileged pod)* |
| `oc adm must-gather` | Partial | Partial | **Yes** |
| Restarts, `PX_LOGLEVEL=debug`, `StorageProfile` patch, maintenance mode, pools | No | No | **Approval + Backup + Rollback** |

## 3. Least-Privilege `ro-diag` ServiceAccount Template (Review Before Applying)

Apply **only after human review** with an admin account. Never grant `secrets` read or wildcard `pods/exec` across the whole cluster — scope `pods/exec` strictly to `<px-namespace>`:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: px-virt-ro-diag
  namespace: <diag-namespace>
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: px-virt-ro-diag-reader
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-reader
subjects:
  - kind: ServiceAccount
    name: px-virt-ro-diag
    namespace: <diag-namespace>
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: px-virt-ro-diag-exec
  namespace: <px-namespace>
rules:
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create", "get"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: px-virt-ro-diag-exec
  namespace: <px-namespace>
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: px-virt-ro-diag-exec
subjects:
  - kind: ServiceAccount
    name: px-virt-ro-diag
    namespace: <diag-namespace>
```

> **Note:** On `OCP 4.11+`, prefer **short-lived bound tokens** instead of static ServiceAccount Secrets:
> ```bash
> # Run on jump server (do NOT paste token output into chat)
> oc create token px-virt-ro-diag -n <diag-namespace> --duration=1h
> # Lock kubeconfig permissions
> chmod 600 ~/.kube/ro-diag.kubeconfig ~/.kube/rw-admin.kubeconfig
> ```

## 4. `RW-Admin` Execution Gate (Mandatory)

Even if `~/.kube/rw-admin.kubeconfig` exists on the jump server:
1. **Default:** Emit step-by-step copy-paste command blocks for the human to run.
2. **Only execute `RW`** if the user explicitly names the target cluster + exact command + confirms `"Approve"` **after** pre-change backups are saved and verified.
3. **Never** fall back silently from `ro-diag` to `rw-admin` when a read-only check returns `Forbidden`. Report the RBAC gap and emit the exact command for the human instead.
