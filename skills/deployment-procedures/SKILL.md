---
name: deployment-procedures
description: Production deployment principles. Safe workflows, rollbacks, sandbox promotion, and post-incident codification.
when_to_use: "When deploying to production, promoting sandbox artifacts, planning rollbacks, or setting up CI/CD. Use with /deploy workflow."
allowed-tools: Read, Glob, Grep, Bash
version: 1.1.0
---

# Deployment Procedures

> Safe production release principles.
> **Understand WHY, then adapt to your platform.**

---

## 1. Platform & Rollback Map

| Platform | Deploy | Rollback |
|---|---|---|
| **Static** (Vercel, Netlify) | Git push auto-deploy | Redeploy prior commit |
| **Managed** (Railway, Render) | Git push or CLI | Dashboard rollback |
| **VPS / Linux** (PM2, systemd) | Promote + reload | Restore backup + restart |
| **Containers** (Docker/Podman) | Push immutable tag | Deploy prior tag |
| **Kubernetes / OpenShift** | `kubectl`/`oc` apply | `kubectl rollout undo` |

---

## 2. Pre-Deployment Verification

### Core Gates

- **Code Quality:** Tests pass, lint clean, peer-reviewed
- **Build:** Clean production build, zero blocking warnings
- **Environment:** Env vars, secrets, DB migrations verified
- **Safety:** Backup taken, rollback documented, team notified

---

## 3. The 5-Phase Process

```
1. PREPARE
   └── Verify tests, build, migrations, env vars
2. BACKUP
   └── Snapshot current state before mutating
3. DEPLOY
   └── Execute while watching logs & metrics
4. VERIFY
   └── Check health, error logs, key flows, latency
5. CONFIRM or ROLLBACK
   └── Hold steady or rollback immediately
```

### Verification Window

- **0–5 min:** Active log & health-endpoint watch
- **15 min:** Confirm stability under live traffic
- **1 hr:** Final latency & error-rate check
- **Next day:** Review baseline trends

---

## 4. "Verify Twice" Sandbox → Production Promotion

1. **Timestamped Backup:**
   Save active production artifact as `<name>.bak_<yyyyMMdd-HHmmss>`.
2. **Promote + LF Normalize:**
   Copy verified sandbox artifact and normalize to Unix LF (`\n`).
3. **Static Syntax / Schema Gate:**
   Validate the *promoted production path* (`bash -n`, linter, parser).
4. **Re-Run Verification Suite:**
   Execute automated checks against the production artifact before closing.

---

## 5. Zero-Downtime Strategies

- **Rolling:**
  Replace instances one by one (standard releases)
- **Blue-Green:**
  Switch traffic between twin envs (instant rollback)
- **Canary:**
  Gradual traffic shift (live validation first)

---

## 6. Rollback Principles

### Triggers

- **Immediate rollback:** Service down, critical errors, or `> 50%` performance drop
- **Fix forward:** Trivial, isolated minor issues only

### Execution Rules

1. **Speed over perfection:** Rollback first, debug later
2. **Never compound errors:** One clean rollback, not ad-hoc patches
3. **Communicate:** Notify stakeholders immediately
4. **Post-mortem:** Analyze root cause once stable

---

## 7. Emergency Triage Priority

1. **Assess** user symptom and blast radius
2. **Stabilize** via restart (if transient) or rollback
3. **Investigate in order:**
   - Error logs & exceptions
   - Resources (disk, RAM, CPU)
   - Network (DNS, ports, firewall)
   - Dependencies (DB, upstream APIs)

---

## 8. "Standards Permanence" (Post-Incident Codification)

Codify every non-trivial outage or platform trap permanently in docs, skills, or memory:

- **The Trap:**
  What failed and its symptom
- **The Reality:**
  Underlying OS, protocol, or runtime constraint
- **The Mandate:**
  Enforceable rule or check preventing recurrence

---

## 9. Anti-Patterns

| Don't | Do |
|---|---|
| Deploy late Friday | Ship early in week |
| Skip staging or backup | Test staging & snapshot prod |
| Walk away after deploy | Monitor 15+ minutes |
| Bundle risky changes | Small, feature-flagged releases |
| Leave rollback untested | Test rollback before incidents |

---

## 10. Decision Checklist

- [ ] Platform-appropriate deploy & rollback ready?
- [ ] Timestamped backup taken?
- [ ] LF normalization + static syntax gate passed?
- [ ] Monitoring open & team notified?
- [ ] Post-incident lessons codified permanently?

---

## 11. Core Release Habits

- Small, frequent deploys over massive releases
- Feature flags for risky behavior changes
- Automate repeatable release & check steps
- Test rollback drills before incidents happen

---

> **Remember:** Minimize release risk through preparation, double verification, and permanent standards.
