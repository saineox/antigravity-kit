---
name: chrome-extension-fixing
description: Diagnose, migrate, and harden legacy Chrome Manifest V2 extensions (including Native Messaging extensions) to production-safe Manifest V3 Service Workers.
when_to_use: "When fixing a Chrome extension that fails with 'unsupported manifest version', breaks after MV3/offscreen migration, throws 'Receiving end does not exist' errors, or loses native messaging, popup, options, or favicon functionality in modern Chrome (138â€“159+). NOT for building greenfield web apps."
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
version: 1.0.0
effort: medium
---

# Chrome Extension Fixing â€” MV2 to Production MV3 Playbook

> Fix root causes in the MV3 Service Worker lifecycle rather than masking missing APIs inside restricted offscreen documents.

## Overview

This skill captures the proven diagnostic and remediation workflow for restoring legacy Chrome Manifest V2 extensions (especially extensions paired with local Native Messaging desktop apps) on modern Google Chrome (MV3).

## When to Use

âœ… **Good for:**
- `Cannot install extension because it uses an unsupported manifest version`
- Extensions partially ported to MV3 `offscreen.html` where `tabs`, `windows`, `storage`, `webNavigation`, `scripting`, or `connectNative` silently fail
- `Uncaught (in promise) Error: Could not establish connection. Receiving end does not exist.` floods in Service Worker DevTools
- `chrome.extension.getBackgroundPage()` returning `null` in `popup.html` or `options.html`
- Broken `chrome://favicon/` requests, cold-start content-script races, or intermittent Native Messaging stalls

âŒ **Not for:**
- Building brand-new React/Next.js web applications
- Bypassing Chrome Web Store policies or browser security restrictions

---

## Core Architectural Decision: Native Service Worker vs. Offscreen Document

| Extension Requirement | Offscreen Document (`chrome.offscreen`) | MV3 Service Worker (`background.service_worker`) |
|---|---|---|
| `chrome.runtime.connectNative` | âŒ Unavailable | âœ… Native (and keeps SW alive while port is open) |
| `tabs`, `windows`, `storage`, `webNavigation`, `scripting`, `i18n` | âŒ `undefined` (only `chrome.runtime` messaging exposed) | âœ… All natively available |
| `DOMParser` / `<canvas>` / Audio | âœ… Available | âŒ Not available (only offload specific DOM calls if truly needed) |

**Rule:** If the background layer primarily orchestrates tabs, windows, storage, script injection, and Native Messaging, **run it directly in the Service Worker** instead of trying to shim 25+ Chrome namespaces across an offscreen IPC bridge.

---

## Step-by-Step Fixing Protocol

### Step 1: Audit `manifest.json` & Preserve Native Host Identity
1. Keep `"manifest_version": 3`.
2. **Preserve `"key"`** if the extension uses `nativeMessaging` â€” changing or deleting `"key"` alters the extension ID and breaks the desktop host's `allowed_origins` match.
3. Map MV2 manifest fields cleanly:
   - `browser_action` â†’ `action`
   - `background.scripts` â†’ `background.service_worker` (classic worker so `importScripts()` works without rewriting legacy modules)
   - URL host matches in `permissions` â†’ `host_permissions`
   - `web_accessible_resources` â†’ array of `{ "resources": [...], "matches": ["<all_urls>"] }`
   - `"chrome://favicon/"` â†’ `"favicon"` permission
   - Remove deprecated `"webRequestBlocking"` and any unused `"offscreen"` permission.

### Step 2: Build a Getter-Safe Service Worker Compatibility Shim
In modern Chromium, `chrome.runtime`, `chrome.tabs`, and `chrome.windows` may be exposed as **getter-only properties** on `chrome`. Reassigning `chrome.runtime = ...` under `"use strict"` can throw at startup.

1. Expose MV2-compatible wrappers on a dedicated `globalThis.__rfBrowser` (or `browser`) object instead of overwriting `chrome.*` namespace getters, and have shared utilities bind `var browser = globalThis.__rfBrowser || chrome;`.
2. Provide minimal non-DOM globals before `importScripts(...)`:
   - `globalThis.window = globalThis`
   - Safe `globalThis.alert` logging via `console.warn`
   - Minimal `document` stub only if legacy crypto/init libraries probe `document` at load time
   - Intercept `window.addEventListener("load" | "unload" | "beforeunload", ...)` (`"load"` never fires in a Service Worker; `"unload"` violates MV3 permissions policy)
3. Map deprecated MV2 APIs onto MV3 equivalents:
   - `browserAction` â†’ `chrome.action` (wrap promise-returning calls with `.catch()`)
   - `chrome.app.getDetails()` â†’ `chrome.runtime.getManifest()`
   - `chrome.extension.getURL` / `lastError` â†’ `chrome.runtime.getURL` / `chrome.runtime.lastError`
   - `chrome.tabs.getSelected` / `getAllInWindow` â†’ `chrome.tabs.query(...)`
   - `chrome.tabs.executeScript` â†’ `chrome.scripting.executeScript(...)` (catching restricted-URL rejections)
4. Invoke the background entrypoint explicitly after `importScripts(...)` (since `"load"` never fires).

### Step 3: Register Top-Level Synchronous Event Hubs & Cold-Start Gate
Chrome MV3 requires event listeners (`onMessage`, `onConnect`, `action.onClicked`, `tabs.*`, `windows.*`, `webNavigation.*`) to be registered **synchronously at top level** during initial SW script evaluation.

1. Create top-level event hubs before async init (`chrome.storage.local.get`, `connectNative`) runs.
2. Gate incoming events/messages behind a readiness promise (with a fallback timeout so a dead native host cannot deadlock startup forever).
3. **Prevent channel leaks:** When an `onMessage` call is queued behind the readiness promise and the dispatched listener does **not** return `true` (fire-and-forget message), explicitly call `sendResponse()` after dispatch so Chrome closes the channel cleanly.

### Step 4: Eliminate Unhandled Rejections & Stall Conditions
1. **Wrap fire-and-forget `sendMessage()` broadcasts:** In MV3, `chrome.runtime.sendMessage(msg)` without a callback returns a Promise that rejects with `Error: Could not establish connection. Receiving end does not exist.` whenever `popup.html` or `options.html` is closed. Wrap `sendMessage` to strip trailing `undefined` callback args and `.catch(() => {})` on the returned Promise when no callback function is supplied.
2. **Guard Native Messaging disconnects & polling:**
   - Remove early-connect `onDisconnect` listeners once the handshake succeeds so disconnect handlers do not double-fire.
   - Clear the port reference and pending callback map on disconnect, and reset extension mode state (`is-nm-starting = false`) so the UI never thinks a dead port is active.
   - Add an in-flight guard around any `setInterval` native-host polling so slow native dialogs do not stack queued requests.
3. **Check `runtime.lastError` and valid IDs** in all `tabs.get` and `windows.get` callbacks before accessing `tab` or `window` properties.

### Step 5: Migrate Favicons (`chrome://favicon/` â†’ `/_favicon/`)
MV3 removed `chrome://favicon/` and Service Workers lack `XMLHttpRequest`:
1. Construct URLs via `chrome.runtime.getURL("/_favicon/?pageUrl=" + encodeURIComponent(pageUrl) + "&size=16")`.
2. Fetch with `fetch()` + `AbortController` timeout, convert `arrayBuffer()` to base64 in chunks (`0x8000`) to avoid call-stack limits, and continue gracefully if the fallback/invalid-URL probe or any site icon returns non-200.

### Step 6: Refactor Extension UI Pages Off `getBackgroundPage()`
`chrome.extension.getBackgroundPage()` returns `null` in all MV3 contexts (`popup.html`, `options.html`, `about.html`):
1. Keep a minimal page bridge (`popup-bridge.js`) for `getDetails`, `extension.getURL`, `browserAction` no-op, and `"unload"` suppression.
2. Refactor `options.js` and `popup.js` to query state, version, properties, and native dialog actions asynchronously via `chrome.runtime.sendMessage`.
3. When Native Messaging is disconnected, render an explicit **Retry Connection** status panel in `popup.js` / `options.js` instead of falling back to broken legacy `getBackgroundPage()` UI branches.

---

## Step 7: Verification Protocol (Mandatory Before Shipping)

1. **Static & Schema Checks:**
   - Run `node --check` on every `.js` file in the extension directory.
   - Validate `manifest.json` with `python -m json.tool`.
   - Grep for leftover `chrome://favicon`, `getDetails`, `unload`, or unguarded `getBackgroundPage` calls.
2. **Node `vm` Service Worker Harness (Automated):**
   - Load `service-worker.js` in a strict `ServiceWorkerGlobalScope` sandbox (**no** `window`, `document`, `alert`, or `XMLHttpRequest` pre-populated) with **frozen, getter-only `chrome.*` namespaces**.
   - Install a global `process.on("unhandledRejection", ...)` failure trap and simulate `runtime.sendMessage()` rejecting with `Receiving end does not exist.` when no callback is passed.
   - Assert:
     - Cold-start messages queued before init completes resolve cleanly (`"hi"` and fire-and-forget messages).
     - Native host handshake sets NM mode active; early & late `onDisconnect` reset state cleanly.
     - `/_favicon/` happy path and HTTP 404 fallback both complete.
     - `options.js` and `popup.js` run with `getBackgroundPage() === null` in both NM-connected and NM-offline states.
3. **Live Chrome E2E Check:**
   - Remove old unpacked extension (or Reload cleanly), open Service Worker DevTools, and confirm **Errors = 0** across tab switches, popup opens, form autofill/submit, autosave, and `options.html`.

---

## Best Practices
- Never edit or overwrite the original working MV2 directory â€” always keep it intact as a rollback baseline.
- Never replace synchronous legacy popup code with an async `Proxy` over `getBackgroundPage()`; migrate UI calls to explicit `sendMessage` commands instead.
- Always test both happy-path Native Messaging **and** native-host-offline / closed-popup rejection paths before declaring a fix production-ready.
