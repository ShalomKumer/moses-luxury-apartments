// Advisories in our dependencies that a person looked at and accepted for now (iron rule S14). Every entry has a reason and
// a date up to which it stands; after that date the audit fails again, so the decision is looked at, not forgotten. An
// entry the audit no longer reports fails too: take it off. A new entry is the user's decision, never added to make the
// audit pass (docs/compliance.md, S14).
//
// Empty since 2026-11-18: the picomatch advisory GHSA-fc5q-39xc-vjpf, accepted on 2026-11-17 because no patched release
// existed, stopped being reported by npm, and the gate demanded its removal.

/** @type {{ id: string, package: string, reason: string, reviewUntil: string }[]} */
export const REVIEWED_ADVISORIES = [
  {
    id: 'GHSA-ghv9-86vm-4v8m',
    package: 'cross-spawn',
    reason:
      'Accepted by the user on 2026-12-01. It comes with ESLint only: nothing the site ships holds it (npm audit --omit=dev finds nothing). The flaw is in starting batch files on Windows with arguments from outside. The patched 7.1.x releases were days old that day; update once they have aged.',
    reviewUntil: '2026-12-15',
  },
  {
    id: 'GHSA-37g9-w4hg-h9qr',
    package: 'ws',
    reason:
      'Accepted by the user on 2026-12-02. A memory-exhaustion flaw in the WebSocket library (automatic pong replies). It comes with Wrangler and the Cloudflare plugin, the tools that run and deploy the site; nothing the site ships holds it (npm audit --omit=dev finds nothing). The fixed ws 8.23 is pinned out by Miniflare: update Wrangler once a release takes it.',
    reviewUntil: '2026-12-15',
  },
];
