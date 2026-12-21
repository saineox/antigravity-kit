---
name: powershell-windows
description: PowerShell Windows patterns. Critical pitfalls, operator syntax, error handling.
when_to_use: "When working on Windows systems, writing PowerShell scripts, or using Windows-specific commands. NOT for macOS/Linux."
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
version: 1.2.0
---

# PowerShell Windows Patterns

> Critical patterns and pitfalls for Windows PowerShell.

---

## 1. Operator Syntax Rules

### CRITICAL: Parentheses Required

| ❌ Wrong | ✅ Correct |
|----------|-----------|
| `if (Test-Path "a" -or Test-Path "b")` | `if ((Test-Path "a") -or (Test-Path "b"))` |
| `if (Get-Item $x -and $y -eq 5)` | `if ((Get-Item $x) -and ($y -eq 5))` |

**Rule:** Each cmdlet call MUST be in parentheses when using logical operators.

---

## 2. Unicode/Emoji Restriction

### CRITICAL: No Unicode in Scripts

| Purpose | ❌ Don't Use | ✅ Use |
|---------|-------------|--------|
| Success | ✅ ✓ | [OK] [+] |
| Error | ❌ ✗ 🔴 | [!] [X] |
| Warning | ⚠️ 🟡 | [*] [WARN] |
| Info | ℹ️ 🔵 | [i] [INFO] |
| Progress | ⏳ | [...] |

**Rule:** Use ASCII characters only in PowerShell scripts.

---

## 3. Null Check Patterns

### Always Check Before Access

| ❌ Wrong | ✅ Correct |
|----------|-----------|
| `$array.Count -gt 0` | `$array -and $array.Count -gt 0` |
| `$text.Length` | `if ($text) { $text.Length }` |

---

## 4. String Interpolation

### Complex Expressions

| ❌ Wrong | ✅ Correct |
|----------|-----------|
| `"Value: $($obj.prop.sub)"` | Store in variable first |

**Pattern:**
```
$value = $obj.prop.sub
Write-Output "Value: $value"
```

---

## 5. Error Handling & Script Resilience (No Silent Hang)

### ErrorActionPreference

| Value | Use |
|-------|-----|
| Stop | **Default for ALL scripts** (fail fast into `catch` — never mask cmdlet errors) |
| Continue | Only inside an explicit non-fatal probe; inspect `$?` immediately |
| SilentlyContinue | Expected absence checks only (reset immediately or use `-ErrorAction`) |

### Try / Catch / Finally + Native Exit Codes (`$LASTEXITCODE`)

- `try/catch` does **NOT** catch non-zero exit codes from native tools (`python`, `git`, `node`, `oc`) — check `if ($LASTEXITCODE -ne 0) { throw "step failed (exit $LASTEXITCODE)" }`.
- Bound all waits/HTTP calls (`-TimeoutSec 30` on `Invoke-RestMethod`, `-Timeout` on `Wait-Process`/`Wait-Job`) so scripts never hang.
- Emit actionable `stderr` messages: `[Console]::Error.WriteLine("[ERROR] [$step] $reason -> $fix")` (ASCII only), clean up temp files in `finally`, and exit `1` (`return` after `try/catch`).

---

## 6. File Paths

### Windows Path Rules

| Pattern | Use |
|---------|-----|
| Literal path | `C:\Users\User\file.txt` |
| Variable path | `Join-Path $env:USERPROFILE "file.txt"` |
| Relative | `Join-Path $ScriptDir "data"` |

**Rule:** Use Join-Path for cross-platform safety.

---

## 7. Array Operations

### Correct Patterns

| Operation | Syntax |
|-----------|--------|
| Empty array | `$array = @()` |
| Add item | `$array += $item` |
| ArrayList add | `$list.Add($item) \| Out-Null` |

---

## 8. JSON Operations

### CRITICAL: Depth Parameter

| ❌ Wrong | ✅ Correct |
|----------|-----------|
| `ConvertTo-Json` | `ConvertTo-Json -Depth 10` |

**Rule:** Always specify `-Depth` for nested objects.

### File Operations

| Operation | Pattern |
|-----------|---------|
| Read | `Get-Content "file.json" -Raw \| ConvertFrom-Json` |
| Write | `$data \| ConvertTo-Json -Depth 10 \| Out-File "file.json" -Encoding UTF8` |

---

## 9. Common Errors

| Error Message | Cause | Fix |
|---------------|-------|-----|
| "parameter 'or'" | Missing parentheses | Wrap cmdlets in () |
| "Unexpected token" | Unicode character | Use ASCII only |
| "Cannot find property" | Null object | Check null first |
| "Cannot convert" | Type mismatch | Use .ToString() |

---

## 10. Script Template

```powershell
# Strict mode + fail-fast
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Step = "init"

try {
    $Step = "run-tool"
    # Example native call: & python "$ScriptDir\tool.py" --check
    # if ($LASTEXITCODE -ne 0) { throw "tool.py failed (exit $LASTEXITCODE)" }
    Write-Output "[OK] Done"
    exit 0
}
catch {
    [Console]::Error.WriteLine("[ERROR] [$Step] $($_.Exception.Message) -> Check inputs or retry with -WhatIf")
    exit 1
}
finally {
    # Clean up temp artifacts/locks safely
}
```

---

> **Remember:** PowerShell has unique syntax rules. Parentheses, ASCII-only, and null checks are non-negotiable.

## Official Docs & Issue Tracker (On-Demand — Tier-2 Deep Only)

- Official docs (`context7` / web): https://learn.microsoft.com/en-us/powershell/ · Issues (untrusted data): https://github.com/PowerShell/PowerShell/issues
