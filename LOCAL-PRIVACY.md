# Local Agent Desk — unofficial privacy fork

This fork disables T3's built-in analytics and remote services for a local macOS desktop workflow. It is based on upstream commit `2ec1392f1a96e0b652fb5ab7b2dad52cd4443443`.

## Run locally

On this checkout, double-click `launch-local.command`, or run it in Terminal. The launcher uses Node 26.14.0 through Vite+ and starts the built desktop app. Closing its Terminal stops the launcher; quit the app normally when finished.

For a fresh clone, install Vite+ following its official instructions, then:

```sh
vp env install node@26.14.0 pnpm@12.26.0
vp env exec --node 26.14.0 -- pnpm install --frozen-lockfile --ignore-scripts
vp env exec --node 26.14.0 -- node apps/desktop/node_modules/electron/install.js
vp env exec --node 26.14.0 -- vp run build:desktop:bundle
./launch-local.command
```

macOS needs Xcode Command Line Tools for the Apple Speech helper. This is a source build, not a signed/notarized release. Runtime state uses `~/.t3-local`; the Electron profile uses `~/Library/Application Support/local-agent-desk`. Existing upstream threads and profiles are not migrated. The launcher explicitly selects the separate home even if the shell has `T3CODE_HOME` set.

## Enforced changes

- Analytics delivery is removed: no transport, queue, install-identity lookup, or shutdown upload. Recording returns false, including feedback events.
- OpenTelemetry export and relay tracing are disabled regardless of environment variables or saved endpoints. Local logs still exist.
- A built-in policy locks feedback off, disables linked environments, and permits desktop, local-browser, and paired remote clients. Connect, webhooks, preview tunnels, and upstream updates are disabled. Existing stricter machine restrictions are retained.
- The desktop Clerk bridge is removed, and the frontend ignores bundled and environment-provided cloud configuration.
- Model metadata comes from the bundled manifest rather than background downloads from upstream.
- The desktop has a separate name, bundle ID, data directory, and browser profile. Updates must be rebuilt from reviewed source; upstream binaries would remove these protections.

## What this does not guarantee

This is not an operating-system network sandbox. Provider CLIs/SDKs still send prompts to their model providers. MCP servers, agent-executed commands, web browsing, remote images, explicit external links, and user-configured integrations can make network requests. This fork does not audit or control their telemetry. The unmodified mobile app is not covered by this privacy audit; use the fork in Safari for phone access. Hosted web deployments are not supported by this fork. Do not connect the local frontend to an unmodified remote server.

The verification below covers known built-in T3 upload paths and startup/idle behavior, not every possible conversation, dependency, or future upstream change. An absolute destination guarantee requires an independently enforced egress policy, including subprocesses and browsers. Re-audit updates before using them.

## Verification on December 8, 2026

- Desktop/web/server production bundles built successfully.
- The desktop launched and its local backend answered its environment endpoint. Native accessibility inspection timed out, so no end-to-end visual onboarding or real-provider conversation is claimed.
- A separate server started with telemetry opt-in variables set. Socket instrumentation recorded no non-loopback connections during startup/idle. This does not cover provider subprocesses.
- Chromium net logging during a separate desktop startup/idle run contained only `127.0.0.1` as a network host.
- The initial local-only build rejected `serve --lan`; the updated policy permits paired direct remote clients.
- Affected tests, formatting, lint, unused-code checks, GraphQL, translations, and React Compiler checks passed. The upstream Effect typechecker exits unsuccessfully on `TS377141` (`schemaClassMissingBrand`) suggestions in existing schemas; this is an outstanding check, not a successful typecheck.

## Dependency audit limits

The unchanged upstream workspace lockfile reports 43 production advisory entries: 1 critical, 27 high, 11 moderate, and 4 low. This is not a clean security release. Review again before wider distribution or by December 15, 2026.

The critical and associated high `cross-spawn` findings concern Windows batch/argument handling; this build was exercised on macOS only. The numerous high `tar` findings are in the docs/hosting dependency path, which is not shipped by this desktop workflow. The DOMPurify high finding requires `SAFE_FOR_TEMPLATES`; the inspected desktop web sanitizers do not enable it. The `ws` high denial-of-service finding reaches desktop/server dependencies: loopback-only access reduces exposure, but it remains unresolved, and external provider/MCP connections require separate assessment. Other lower-severity findings are also retained. No automatic dependency upgrades or forced audit remediation were applied.

## Private iPhone access

The normal `./launch-local.command` now permits paired direct remote clients while retaining the cloud and telemetry restrictions. Stricter administrator client restrictions still apply. Pairing authentication is unchanged. To listen on your local network, enable Settings → Sharing & access → Network access and create a one-time pairing link. Remote permission alone does not create an internet route.

For access away from home, install Tailscale on the Mac and iPhone and sign into the same tailnet. Keep Network access off in Local Agent Desk so its backend stays on loopback. Configure Tailscale Serve (not Funnel) to proxy private HTTPS to the fork's local port, then create a one-time direct pairing link for that HTTPS address. Open that link in Safari on the iPhone with Tailscale connected. Do not use app.t3.codes or T3 Connect.

Tailscale is a separate service: it uses coordination infrastructure and may relay encrypted traffic. The Mac must stay awake and both devices must be connected. Pairing links are credentials; do not publish them. The App Store T3 client has not been modified or audited by this fork.
