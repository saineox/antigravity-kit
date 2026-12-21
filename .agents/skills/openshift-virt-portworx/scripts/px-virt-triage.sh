#!/usr/bin/env bash
# px-virt-triage.sh - Strictly READ-ONLY OpenShift Virtualization + Portworx log/evidence collector.
# ZERO mutating commands. Defaults to --dry-run (preview only).
# Supports: --mode copy-paste | local | jump

set -euo pipefail
export LC_ALL=C
export MSYS_NO_PATHCONV=1
umask 077

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/px-virt-triage.XXXXXX")"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT INT TERM

log_info()  { printf '[INFO] %s\n' "$1"; }
log_warn()  { printf '[WARN] %s\n' "$1" >&2; }
log_error() { printf '[ERROR] %s\n' "$1" >&2; }
trap 'log_error "px-virt-triage failed at line $LINENO: $BASH_COMMAND (exit $?)"' ERR

MODE="copy-paste"
JUMP_HOST=""
KUBECONFIG_PATH=""
VM_NS="<vm-ns>"
PX_NS="<px-ns>"
VM_NAME="<vm-name>"
NODE_NAME="<node-name>"
SECTION="all"
BACKUP_DIR="/tmp/px-virt-backup-$(date +%Y%m%d-%H%M%S)"
DRY_RUN=1
CMD_TIMEOUT="60s"

usage() {
  cat <<'EOF'
Usage: px-virt-triage.sh [options]

Strictly READ-ONLY log/evidence collector for OpenShift Virtualization + Portworx.
Never mutates cluster state, never dumps Secrets, and never accepts inline tokens.

Options:
  --mode <copy-paste|local|jump>   Access mode (default: copy-paste)
  --jump-host <ssh-alias>          Required when --mode jump
  --kubeconfig <path>              Path to RO / RO-Diag kubeconfig (remote path in jump mode)
  --namespace <ns>                 Target VM namespace (default: <vm-ns>)
  --px-namespace <px-ns>           Portworx namespace (default: <px-ns>)
  --vm <name>                      Target VM name (default: <vm-name>)
  --node <name>                    Target node name for copy-paste node checks
  --section <all|vm|px|node|backup-configs>   Triage section (default: all)
  --backup-dir <dir>               Backup output dir (default: /tmp/px-virt-backup-<ts>)
  --dry-run                        Print commands without executing (default)
  --execute                        Execute READ-ONLY checks (ignored in copy-paste mode)
  -h, --help                       Show this help
EOF
}

require_arg() {
  if [[ $# -lt 2 || -z "${2:-}" ]]; then
    log_error "[args] Missing value for $1 -> Pass a non-empty value (use --help)."
    exit 2
  fi
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)         require_arg "$@"; MODE="$2"; shift 2 ;;
    --jump-host)    require_arg "$@"; JUMP_HOST="$2"; shift 2 ;;
    --kubeconfig)   require_arg "$@"; KUBECONFIG_PATH="$2"; shift 2 ;;
    --namespace)    require_arg "$@"; VM_NS="$2"; shift 2 ;;
    --px-namespace) require_arg "$@"; PX_NS="$2"; shift 2 ;;
    --vm)           require_arg "$@"; VM_NAME="$2"; shift 2 ;;
    --node)         require_arg "$@"; NODE_NAME="$2"; shift 2 ;;
    --section)      require_arg "$@"; SECTION="$2"; shift 2 ;;
    --backup-dir)   require_arg "$@"; BACKUP_DIR="$2"; shift 2 ;;
    --dry-run)      DRY_RUN=1; shift ;;
    --execute)      DRY_RUN=0; shift ;;
    -h|--help)      usage; exit 0 ;;
    *)
      log_error "[args] Unknown flag '$1' -> Refusing to run (inline tokens/mutations are forbidden). Use --help."
      exit 2
      ;;
  esac
done

case "$MODE" in
  copy-paste|local|jump) ;;
  *)
    log_error "[args] Invalid --mode '$MODE' -> Must be one of: copy-paste, local, jump."
    exit 2
    ;;
esac

case "$SECTION" in
  all|vm|px|node|backup-configs) ;;
  *)
    log_error "[args] Invalid --section '$SECTION' -> Must be one of: all, vm, px, node, backup-configs."
    exit 2
    ;;
esac

if [[ "$MODE" == "jump" && -z "$JUMP_HOST" ]]; then
  log_error "[args] --mode jump requires --jump-host <ssh-alias> -> Add --jump-host and retry."
  exit 2
fi

if [[ "$DRY_RUN" -eq 0 && "$MODE" == "local" ]]; then
  if ! command -v oc >/dev/null 2>&1; then
    log_error "[local] 'oc' binary not found on PATH -> Install oc CLI or use --mode copy-paste."
    exit 3
  fi
  if [[ -n "$KUBECONFIG_PATH" ]]; then
    if [[ ! -f "$KUBECONFIG_PATH" ]]; then
      log_error "[local] Kubeconfig not found: '$KUBECONFIG_PATH' -> Verify path or use --mode copy-paste."
      exit 3
    fi
    export KUBECONFIG="$KUBECONFIG_PATH"
  elif [[ -z "${KUBECONFIG:-}" || ! -f "${KUBECONFIG}" ]]; then
    log_error "[local] No readable --kubeconfig or KUBECONFIG set -> Pass --kubeconfig <ro-path>."
    exit 3
  fi
fi

# Wrap read-only commands so benign non-zero exits (grep 0-match, missing optional CR) do not abort triage.
run_ro_cmd() {
  local label="$1"
  local cmd="$2"
  printf '\n# --- %s ---\n' "$label"
  if [[ "$DRY_RUN" -eq 1 || "$MODE" == "copy-paste" ]]; then
    printf '%s\n' "$cmd"
    return 0
  fi

  local rc=0
  if [[ "$MODE" == "local" ]]; then
    timeout "$CMD_TIMEOUT" bash -c "$cmd" || rc=$?
  else
    local remote_prefix=""
    if [[ -n "$KUBECONFIG_PATH" ]]; then
      remote_prefix="export KUBECONFIG=$(printf '%q' "$KUBECONFIG_PATH"); "
    fi
    timeout "$CMD_TIMEOUT" ssh -o BatchMode=yes -o ConnectTimeout=10 \
      -o ServerAliveInterval=15 -o ServerAliveCountMax=3 \
      "$JUMP_HOST" "${remote_prefix}${cmd}" || rc=$?
  fi

  if [[ "$rc" -ne 0 ]]; then
    log_warn "[${label}] exited ${rc} (continuing read-only triage — check RBAC/resource availability)."
  fi
  return 0
}

emit_vm_section() {
  run_ro_cmd "HCO & OpenShift Virtualization pods" \
    "oc get hco -n openshift-cnv; oc get pods -n openshift-cnv -o wide | grep -vE 'Running|Completed' || true"
  run_ro_cmd "Target VM, VMI, DV, PVC & Migration status" \
    "oc get vm,vmi,dv,pvc,vmim -n ${VM_NS} -o wide"
  run_ro_cmd "Target VM & VMI describe" \
    "oc describe vm ${VM_NAME} -n ${VM_NS}; oc describe vmi ${VM_NAME} -n ${VM_NS}"
  run_ro_cmd "Namespace events (recent 50)" \
    "oc get events -n ${VM_NS} --sort-by='.lastTimestamp' | tail -n 50"
  run_ro_cmd "virt-launcher compute logs (tail 200)" \
    "oc logs -n ${VM_NS} -l 'kubevirt.io=virt-launcher,vm.kubevirt.io/name=${VM_NAME}' -c compute --tail=200"
  run_ro_cmd "virt-controller & CDI logs (tail 150)" \
    "oc logs -n openshift-cnv -l kubevirt.io=virt-controller --tail=150; oc logs -n openshift-cnv -l cdi.kubevirt.io --all-containers --tail=150"
  run_ro_cmd "StorageClass, VolumeSnapshotClass & StorageProfile" \
    "oc get sc -o custom-columns='NAME:.metadata.name,PROVISIONER:.provisioner,BINDING:.volumeBindingMode,DEFAULT:.metadata.annotations.storageclass\\.kubernetes\\.io/is-default-class'; oc get volumesnapshotclass; oc get storageprofile -o custom-columns='NAME:.metadata.name,CLAIM:.status.claimPropertySets,CLONE:.status.cloneStrategy'"
}

emit_px_section() {
  run_ro_cmd "StorageCluster & Portworx / STORK / CSI pods" \
    "oc get stc -A; oc get pods -n ${PX_NS} -o wide | grep -vE 'Running|Completed' || true; oc get pods -n ${PX_NS} -l 'name in (portworx,stork)' -o wide"
  run_ro_cmd "StorageCluster describe & namespace events" \
    "oc describe stc -n ${PX_NS}; oc get events -n ${PX_NS} --sort-by='.lastTimestamp' | tail -n 50"
  run_ro_cmd "CSI driver & VolumeAttachments" \
    "oc get csidriver pxd.portworx.com -o yaml; oc get volumeattachment | grep -E 'NAME|pxd.portworx.com' || true"
  run_ro_cmd "pxctl cluster, alerts, pools & KVDB (via oc exec; requires RO-Diag)" \
    "PX_POD=\"\$(oc get pods -n ${PX_NS} -l name=portworx --field-selector=status.phase=Running -o jsonpath='{.items[0].metadata.name}')\"; echo \"PX_POD=\${PX_POD}\"; oc exec -n ${PX_NS} \"\${PX_POD}\" -- /opt/pwx/bin/pxctl status; oc exec -n ${PX_NS} \"\${PX_POD}\" -- /opt/pwx/bin/pxctl alerts show; oc exec -n ${PX_NS} \"\${PX_POD}\" -- /opt/pwx/bin/pxctl service pool show; oc exec -n ${PX_NS} \"\${PX_POD}\" -- /opt/pwx/bin/pxctl service kvdb members; oc exec -n ${PX_NS} \"\${PX_POD}\" -- /opt/pwx/bin/pxctl service kvdb endpoints"
  run_ro_cmd "STORK & CSI provisioner logs (tail 150)" \
    "oc logs -n ${PX_NS} -l name=stork --tail=150; oc logs -n ${PX_NS} -l app=px-csi-driver -c csi-provisioner --tail=150"
}

emit_node_section() {
  printf '\n# --- Node / Kernel Checks (HUMAN / APPROVED RW-ADMIN ONLY — creates privileged debug pod) ---\n'
  printf "oc debug node/%s -- chroot /host sh -c 'uptime; free -h; df -h /var/lib/osd /opt/pwx /var/log 2>/dev/null || df -h; systemctl status portworx* --no-pager 2>/dev/null || true; journalctl -u \"portworx*\" --since \"2 hours ago\" --no-pager -n 300 2>/dev/null || true; dmesg -T | grep -iE \"error|fail|timeout|nvme|scsi|dm-|xfs|ext4|i/o|blocked\" | tail -n 100 || true'\n" "$NODE_NAME"
  printf '# Optional (writes archive inside pod — verify disk space & approve first):\n'
  printf '# oc exec -n %s <px-pod> -- /opt/pwx/bin/pxctl service diags -a\n' "$PX_NS"
}

emit_backup_section() {
  run_ro_cmd "Pre-change ConfigMap & CR backups (NO Secrets)" \
    "umask 077 && mkdir -p '${BACKUP_DIR}' && chmod 700 '${BACKUP_DIR}' && (oc get cm -n ${PX_NS} px-bootstrap -o yaml > '${BACKUP_DIR}/cm-px-bootstrap.yaml' 2>/dev/null || true) && (oc get cm -n ${PX_NS} px-cloud-drive -o yaml > '${BACKUP_DIR}/cm-px-cloud-drive.yaml' 2>/dev/null || true) && oc get stc -A -o yaml > '${BACKUP_DIR}/storageclusters.yaml' && oc get sc -o yaml > '${BACKUP_DIR}/storageclasses.yaml' && oc get storageprofile -o yaml > '${BACKUP_DIR}/storageprofiles.yaml' && (oc get hco -n openshift-cnv -o yaml > '${BACKUP_DIR}/hco.yaml' 2>/dev/null || true) && (oc get vm,vmi,dv,pvc -n ${VM_NS} -o yaml > '${BACKUP_DIR}/ns-${VM_NS}-virt.yaml' 2>/dev/null || true) && ls -lh '${BACKUP_DIR}'"
}

log_info "mode=${MODE} section=${SECTION} dry_run=${DRY_RUN} (strictly read-only)"
case "$SECTION" in
  all)
    emit_vm_section
    emit_px_section
    emit_node_section
    emit_backup_section
    ;;
  vm)             emit_vm_section ;;
  px)             emit_px_section ;;
  node)           emit_node_section ;;
  backup-configs) emit_backup_section ;;
esac

log_info "Done (no cluster mutations performed)."
