---
name: server-management
description: Server management principles. Process management, monitoring, scaling, and SRE fleet practices.
when_to_use: "When managing servers, configuring process managers (PM2/systemd), monitoring, scaling, or running fleet operations."
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
version: 1.2.0
---

# Server Management

> Production server principles. **Learn to THINK, not memorize commands.**

---

## 1. Process Management

### Runtime Selection

- **Node.js:** PM2 (clustering, reload)
- **Linux native:** `systemd`
- **Containers:** Docker / Podman
- **Orchestration:** Kubernetes

### Core Goals

- Auto-restart on crash
- Zero-downtime reload
- Multi-core clustering
- Survive server reboot

---

## 2. Monitoring & Logs

### Golden Signals

- **Availability:** Uptime, health probes
- **Performance:** Latency, throughput
- **Errors:** Rate and failure classes
- **Resources:** CPU, memory, disk, inodes

### Alerts & Logs

- **Severity:** Critical (immediate), Warning (soon), Info (daily)
- **Logs:** Rotate (`logrotate`), structured JSON, proper levels, zero secrets

---

## 3. Scaling & Health Checks

### Scaling Triggers

- **High CPU** → Horizontal scale (add instances)
- **High Memory** → Fix leaks first, then vertical scale
- **Slow Response** → Profile before scaling
- **Traffic Spikes** → Auto-scaling

### Health Probes

- **Shallow:** HTTP 200 liveness
- **Deep:** DB + critical dependency readiness

---

## 4. Production SRE & Fleet Operations

1. **Kernel `boot_id` Reboot Confirmation:**
   Verify `/proc/sys/kernel/random/boot_id` changed (`NEW != ORIG`), never TCP/SSH reconnects alone.
2. **Elevated Dual-Probe Socket Inspection:**
   Use `sudo ss -tanp` (names hidden without root/`CAP_NET_ADMIN`) + fallback port probing for root/eBPF daemons.
3. **Dual-Profile Pre/Post-Migration Audits:**
   Mark target-hypervisor agents (e.g., `qemu-guest-agent`) `[N/A]` pre-migration and `MANDATORY` post-migration.
4. **Per-Endpoint Sliding-Window Throttling:**
   Cap in-flight tasks per API, hypervisor, or bastion to avoid rate limits and resets.
5. **On-the-Fly Session Health Guards:**
   Probe and re-establish stale sockets/sessions dynamically before critical ops.

---

## 5. Security & Triage

### Security Baseline

- Key-only SSH (no password auth)
- Minimal open firewall ports
- Regular security patching
- Secrets in env/vault, audit logging enabled

### Triage Order

1. Process state
2. Error logs
3. Disk / RAM / CPU
4. Network / ports / DNS
5. DB & upstream dependencies

---

## 6. Anti-Patterns

| Don't | Do |
|---|---|
| Run as root | Non-root service user |
| Ignore log growth | Enforce `logrotate` |
| Skip monitoring | Instrument day one |
| Manual restarts | Auto-restart supervisor |
| Trust TCP reboot | Verify kernel `boot_id` |
| Skip backups | Automate & test restores |

---

> **Remember:** A well-managed server is boring. That is the goal.

## Official Docs & Case Portals (On-Demand — Tier-2 Deep Only)

- Universal matrix: `@systematic-debugging` `references/vendor-case-portals.md` (RHEL KCS · Ubuntu `https://bugs.launchpad.net/ubuntu` & USN `https://ubuntu.com/security/notices` · Oracle Linux MOS `https://support.oracle.com` & Errata `https://linux.oracle.com/errata/` · Kubernetes `https://github.com/kubernetes/kubernetes/issues`).
