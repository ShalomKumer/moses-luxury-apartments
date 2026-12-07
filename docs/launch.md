# Launch runbook

How the site goes live, step by step: who does what, how each step is checked, and how to go back. Written 2026-11-16 (stage 7, `chore/launch-prep`).
**Nothing here has been run against a real account yet**: the steps follow the host's documentation (checked with context7 on 2026-11-16), and the
section "What this guide could not test" lists what the first deployment must confirm.

## Who does what

- **The user** buys the domain and sets up the host account, with Claude guiding each step (Claude cannot register a domain, open an account,
  accept terms or enter payment details). **The client pays** for everything that costs money; Claude states the amount before each purchase.
- **Accounts and the domain belong to the client's business.** Register the domain with the client's details, or make sure it can be
  transferred to him (row E2-E4, `docs/roadmap.md` "Before launch"). Two-step verification on every account, the client's email as recovery.
- **Claude** prepares the code, the checks and this runbook, and runs `npm run launch:live` with the user at each stage.

## Before pressing go

- `npm run launch:check` is green (the owner's business details, the photographers' names, the lawyer's texts, the accessibility coordinator, the
  check-in and check-out times). It is red until they arrive. The runbook's rule was not to connect the domain while it is red; **the user overrode it on 2026-11-17** (see "Launch decision"), so the site goes public with
  placeholders and drafts, and this list is what is left.
- The screen-reader pass (`docs/screen-reader-check.md`) is done and its findings are fixed.
- The release PR from `dev` to `main` is merged by the user. Production is the `main` branch; every other branch is a preview.
- Improvements still wanted are merged into `dev` first. After the launch they go the same way: `dev`, a PR, a release PR to `main`.

## Launch decision (2026-11-17)

The runbook said: do not connect the domain while `npm run launch:check` is red. **The user decided to launch now, open to search engines, as the site is**, so that the client sees it on the
real address and corrects it there (the owner's details and texts, the lawyer's texts, the photographers, the screen-reader pass, the improvements list and `feature/directions` all follow the launch).
Claude stated what a visitor and a search engine will see, and the user chose to go on. What is live, and not yet right:

- the business details are dashed boxes that start with "To fill:" (the legal name, the business number, the address, one more point on the home page), in Hebrew and English;
- the privacy policy, the terms, the cancellation policy and the accessibility statement are marked as drafts, with their own places to fill (L1, L2, L11 stay open);
- most photos have no confirmed creator (C3): a photo whose rights holder objects is taken down at once, and the owner is asked in `docs/owner-requests.md`;
- the screen-reader pass (A5) is not done, and `feature/directions` (E5, structured data) is not built.

Each of these is a row in `docs/compliance.md` that stays open and is scheduled in `docs/roadmap.md`. `launch:check` stays red and is **not** part of `verify`, so nothing breaks; it is the list of what is left.

## Steps

### 1. Register the domain

`mosesluxuryapartments.com`, with the client's details, auto-renewal on, two-step verification on the account, the registrar's privacy for the
contact details on. Registering it in the same Cloudflare account that hosts the site (Cloudflare Registrar, sold at cost) keeps the DNS in one place;
any other registrar works if its name servers are pointed at Cloudflare (step 3).
If the name cannot be had, change the one line in `src/config/site-url.ts` and rebuild: every canonical link, `hreflang`, sitemap and robots address follows it.

### 2. The host account

A Cloudflare account on the client's email, two-step verification on, the user added as an administrator. The site is deployed as a **Worker with static
assets** (the Astro adapter builds for Workers, `docs/architecture.md`).

### 3. First deployment, with no domain yet

```bash
npm run verify
npx astro build
npx wrangler deploy
```

`wrangler deploy` asks the user to log in (a browser window; Claude never sees the login). It prints an address like `ahuzot-moses.<account>.workers.dev`.
That address is a **preview address**: check that it is closed to search engines.

```bash
curl -sI https://ahuzot-moses.<account>.workers.dev/ | grep -i x-robots-tag
```

It must print `x-robots-tag: noindex` (the rule at the end of `public/_headers`; the test `tests/policy/headers.test.ts` pins how it is written, it cannot prove the host honours it). An alternative to the
manual deploy is Workers Builds (a git connection, build command `npx astro build`, deploy command `npx wrangler deploy`, production branch `main`).

**Before step 4, deploy production from `main`.** The first deployment above was built from `dev` and is only a preview. Once the user has merged the release PR (`dev` into `main`), run
`git checkout main && git pull --ff-only`, then `npm run verify`, `npx astro build` and `npx wrangler deploy` again, so the version the domain serves is `main`.

### 4. Connect the domain

In the Cloudflare dashboard: the Worker, Settings, Domains and routes, Add, **Custom domain**: `www.mosesluxuryapartments.com`. Cloudflare creates the
DNS record and the certificate. Wait until the status says active.

### 5. Send the bare domain to `www`

1. DNS: a **proxied** record for the bare domain (an `A` record `192.0.2.1`, proxied, is the usual placeholder: it only has to exist so the request reaches Cloudflare).
2. Rules, Redirect Rules, a custom rule: when the URL matches the wildcard `https://mosesluxuryapartments.com/*`, redirect to
   `https://www.mosesluxuryapartments.com/${1}`, status **301**, preserve the query string.

### 6. HTTPS

SSL/TLS: encryption mode **Full (strict)**; Edge Certificates: **Always Use HTTPS** on and the minimum TLS version 1.2. **HSTS comes from the site's own
`_headers` file** (`max-age=31536000; includeSubDomains`): do not also switch on the dashboard's HSTS, it would send the header twice.

### 7. Check it

```bash
npm run launch:live -- --preview https://ahuzot-moses.<account>.workers.dev
```

It asks the live site (and the preview address, when given) and prints `ok` or `FAIL` for each check: HTTP goes to HTTPS with a permanent redirect, the bare
domain goes to `www` keeping the path and the query, the home page answers with exactly the headers of `public/_headers` and no `noindex`,
`robots.txt` names the sitemap on a `Sitemap:` line and does not shut out every crawler, the sitemap lists the home page, and the preview address answers 200 and is `noindex`.
A relative `Location` is read against the address that was asked, as a browser does. Every line must be `ok`. It proves only these checks: it is not a security audit,
and the HTTPS settings of the dashboard (the mode, the minimum TLS version) are not among them.

**Also by hand, once the domain answers:** a proxied zone can add things to a page that the build never had. Compare the live home page with the preview address: search the body for
`cdn-cgi`, `email-protection`, `cloudflareinsights` and `rocket-loader`, and look at the response headers for a `Set-Cookie` (for example `__cf_bm`). Email Address Obfuscation or a similar
setting could rewrite the booking links or add a script or a cookie (iron rules 2 and 6); whatever shows up is switched off in the dashboard, and the date is written here. If `live-indexable`
fails in `launch:live`, the `noindex` rule reached the live domain and the site is invisible to Google: stop and fix `public/_headers`.

### 8. Search Console

Add the domain as a property (a DNS `TXT` record verifies it), then submit `https://www.mosesluxuryapartments.com/sitemap.xml` (E4). Do it after step 7, not before.

## Going back

- **A bad deployment:** `npx wrangler rollback` (or the dashboard: the Worker, Deployments, the previous version, Rollback). It activates the previous version on
  every route at once. Then fix on a branch.
- **The domain must come down:** remove the custom domain from the Worker; the preview address stays up and stays `noindex`.
- **The rollback was tried on 2026-11-18** (S18). The custom domain and the `workers.dev` addresses are **the same Worker**, so a rollback changes what the live domain serves too: there is no way to try it on the
  preview address alone (that would need a second Worker). The steps that worked, from the repository root:
  1. `npx wrangler deployments list --name ahuzot-moses` shows the deployments and their version ids (the newest is the active one).
  2. `npx wrangler rollback <version-id> --name ahuzot-moses --message "<why>" -y` deploys that version to 100% of traffic (about ten seconds).
  3. Roll forward the same way, with the id of the version you want, or deploy again from `main` (`git checkout main`, `npx astro build`, `npx wrangler deploy`).
  4. Check `npm run launch:live`.

  The trial went back to the first version and forward to the current one; both were reported as deployed to 100% of traffic, the site answered 200 throughout the checks, and `launch:live` passed after it. The two builds
  serve byte-identical home pages, so a visitor could not have told them apart: the trial proves the mechanism and its speed, not what a visitor saw during it.

## The first deployment (2026-11-17)

Done by the user with Claude, to the host's preview address only; the domain is **not** connected.

- Worker `ahuzot-moses`, preview address `https://ahuzot-moses.ahuzot-moses.workers.dev` (the account's `workers.dev` name is `ahuzot-moses`). Built from `dev` after `npm run verify`
  (every step green; one browser test stalled once at the end of a run and passed alone; `audit:prod` was red for an advisory with no fix, since handled by the reviewed list, S14).
- `npx wrangler deploy` uploaded 456 files in about three minutes; later deployments upload only what changed.
- A new `workers.dev` name may not resolve on the local DNS resolver for a while. Ask a public resolver for the address (`nslookup <host> 1.1.1.1`) and pin it
  (`curl --resolve <host>:443:<ip> https://<host>/`) until it does; `npm run launch:live` uses the local resolver and fails with `ENOTFOUND` or a timeout until then.

### Accounts and ownership (decide before launch)

- The Cloudflare account is **the user's own**; the domain `mosesluxuryapartments.com` was bought there (2026-11-17, USD 11.17 a year, renewing at the same price,
  auto-renewal on) with **the client as registrant**: the registrant's email must confirm the registration (the client did so on 2026-11-17), or the registrar may suspend the domain.
- So the user controls DNS, the Worker and the renewal payment, and the client is the registrant of record.
- **Decision (the user, 2026-11-18): the Cloudflare account stays the user's own.** The client is only the registrant of the domain; he is neither moved in as the account's owner nor added as
  an administrator for now. The runbook's first rule (accounts belong to the client's business) is therefore **knowingly not met**: if the client ever asks for the account, the steps are to
  add him as a Super Administrator (Manage Account, Members) or to transfer the domain and the Worker, and this decision is reopened then.

## Dashboard settings log

Settings that live in the Cloudflare dashboard and not in git. One line per change, with its date; add to it whenever one changes.

**2026-11-17, the go-live** (done by the user in the dashboard, with Claude):

- Production deployed from `main` (`04d1466`, release PR #54): Worker version `774ea829`, after `npm run verify` was green on `main`.
- Workers and Pages, `ahuzot-moses`, Domains: custom domain **`www.mosesluxuryapartments.com`** added for Production (status Active). The `workers.dev` addresses stay on and stay `noindex`.
- DNS: an `A` record for `@` (`192.0.2.1`, Proxied; a placeholder address that only has to exist so that a request reaches Cloudflare); `www` is the Worker's own record.
- Redirect Rules, rule **`bare to www`**: Request URL `https://mosesluxuryapartments.com/*`, Target URL `https://www.mosesluxuryapartments.com/${1}`, status 301, **Preserve query string** on.
- SSL/TLS: encryption mode **Full (strict)**; Edge Certificates: **Always Use HTTPS** on, **Minimum TLS Version 1.2**; **HSTS left off** in the dashboard (the site sends it from `public/_headers`; a second one would be sent twice).

**Checked the same day:** `npm run launch:live -- --preview https://ahuzot-moses.ahuzot-moses.workers.dev` passed 11 checks (HTTP to HTTPS 301, the home page, every header of `public/_headers`, `live-indexable`, `robots.txt`, the sitemap). Two checks failed
only because the local DNS resolver did not yet know the new names (`bare-to-www`: ENOTFOUND; `preview-noindex`: timeout); both were checked by hand with `curl --resolve` against an address from `nslookup <host> 1.1.1.1`:
the bare domain answers 301 to `www` and keeps the path and the query string (`/cabins/x?b=2&c=3`), and the preview address answers `x-robots-tag: noindex`. The live home page carries no `cdn-cgi`, `email-protection`,
`cloudflareinsights` or `rocket-loader`, and no `Set-Cookie`. `http://` on the bare domain makes two hops (HTTPS on the bare domain, then `www`); both are 301.

**2026-11-18:**

- **Search Console (step 8):** a *Domain* property for `mosesluxuryapartments.com` (it covers `www`, the bare domain, `http` and `https`), verified with the DNS `TXT` record `google-site-verification=...`
  (**keep that record**: removing it loses the verification). The sitemap `https://www.mosesluxuryapartments.com/sitemap.xml` was submitted, in its full form (a Domain property refuses a bare `sitemap.xml`), and Search Console shows it as successful.
- **Web Analytics switched off.** Cloudflare was injecting its Web Analytics script (`static.cloudflareinsights.com/beacon.min.js`) into every page of the zone, in the browser's page but not in the HTML a plain `curl` or `fetch` returns, so the by-hand check of step 7 has to be done in a
  browser. Our content security policy blocked it (a console error on every load, and nothing was sent), but a third-party script on the site touches iron rules 2 and 6. Set in the dashboard under Observability, Analytics, **Web analytics**, **Manage site** for `mosesluxuryapartments.com`:
  Real User Measurements (RUM) from "Enable, excluding visitor data in the EU" to **Disable**. Checked afterwards in a browser: the script is gone from `/`, `/en/` and `/en/cabins/artist-estate/`, and no new policy error appears.

**2026-11-19, the second release** (release PR #62, `dev` into `main`; `main` at `8da0cd5`; it carries PRs #55 to #61: the counters and the photo viewer, the apartment page's band and fold, the budget ceiling for apartment pages):

- `npm run verify` on `main`: 527 unit and 1,237 browser tests green; the last step (`audit:prod`) failed once with "the audit report could not be read" (a network blip, nothing checked) and passed on its own at once.
- `npx astro build` and `npx wrangler deploy`: Worker version **`99f3665e-cece-4ce7-93c7-28853e5ffcff`** (46 files changed, 411 already there). The version the domain served before was `774ea829-d053-4b70-a7a7-5eee5becffa7` (the main build of the first release), so `npx wrangler rollback 774ea829-d053-4b70-a7a7-5eee5becffa7 --name ahuzot-moses --message "<why>" -y` goes back.
- `npm run launch:live -- https://www.mosesluxuryapartments.com --preview https://ahuzot-moses.ahuzot-moses.workers.dev`: 13 checks passed; `preview-noindex` timed out (the local resolver, as on the first day) and was checked by hand with `curl --resolve` against an address from `nslookup <host> 1.1.1.1`: 200 and `x-robots-tag: noindex`. The live apartment page carries the new link `/#all-cabins` and the fold; no `Set-Cookie` on the home page.
- No dashboard setting changed.

**2026-11-19, the third release** (release PR #64, `dev` into `main`; `main` at `cc1ead8`; it carries PR #63, the email button on computers):

- `npm run verify` on `main`: one browser test (the Gmail test on a touch computer) failed once with `SyntaxError: Unexpected end of JSON input` and passed 12 of 12 alone; the other steps passed when run one by one. There was no single green run of the whole chain.
- `npx wrangler deploy`: Worker version **`291daf28-828c-4b4c-adc1-b32c10ff1372`**; the version before was `99f3665e-cece-4ce7-93c7-28853e5ffcff`.
- `npm run launch:live`: 13 checks passed; `preview-noindex` was checked by hand, as on the second release.

**2026-11-29, the fourth release** (release PR #67, `dev` into `main`, a merge commit; `main` at `f10d153`; it carries PR #65, the villa, and PR #66, the new photos of eleven apartments):

- `npm run verify` on `main`: every step passed, run in parts because of a tool's time limit (536 unit and 1,315 browser tests, 19 skipped).
- `npx astro build` and `npx wrangler deploy`: 794 files uploaded, 91 already there. Worker version **`caa263f6-debe-4a18-92ff-66e8886d2788`**; the version before was `291daf28-828c-4b4c-adc1-b32c10ff1372`, so `npx wrangler rollback 291daf28-828c-4b4c-adc1-b32c10ff1372 --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live -- https://www.mosesluxuryapartments.com --preview https://ahuzot-moses.ahuzot-moses.workers.dev`: all 14 checks passed, `preview-noindex` included.
- By hand: all 819 photo files of the build answered 200, and 10 sampled removed photos answered 404. In a browser (the Artist's Estate, Ma'ayan A, the home page and the villa in English) the line about AI was in place, with no request or script from another host, no cookie and no console error.
- No dashboard setting changed.

**2026-11-29, the fifth release** (release PR #69, `dev` into `main`, a merge commit; `main` at `dca8f22`; it carries PR #68: the new menu, the about, Safed and property management pages, the returning bar, the floating WhatsApp button and the date picker's panel):

- `npm run verify` on `main`: every step passed, run in parts because of a tool's time limit (553 unit tests; 1,538 browser tests, 44 skipped, in one run; 45 pages built).
- `npx astro build` and `npx wrangler deploy`: 57 files uploaded, 838 already there. Worker version **`105df99c-e191-47e3-a7df-93d5c1c3273b`**; the version before was `caa263f6-debe-4a18-92ff-66e8886d2788`, so `npx wrangler rollback caa263f6-debe-4a18-92ff-66e8886d2788 --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live`: 13 checks passed; `preview-noindex` timed out twice (the local resolver, as on the second release) and was checked by hand with `curl --resolve` against an address from `nslookup <host> 1.1.1.1`: 200 and `x-robots-tag: noindex`.
- By script: the 44 index pages were identical to the build, 850 other files answered 200 (821 of them photos), `wrangler.json` answered 404 as `.assetsignore` intends, no page set a cookie, the six new pages are in the sitemap and a missing page answers 404.
- In a browser (the home page at 375 px with its menu and date sheet; the English Safed page and Atzulat HaKikar A at 1280 px): no console error, no other host, no cookie, no sideways scroll.
- No dashboard setting changed.

**2026-12-01, the sixth release** (release PR #72, `dev` into `main`, a merge commit; `main` at `ab1e7b4`; it carries PR #70, the prices, the flag language switch and the new main photos, and PR #71: the stay's price under the dates and in the calendar's panel, the Waze and Google Maps links, the three-column footer with a WhatsApp form of a name and a phone, the property management text with its owners' form, the line of guests, bedrooms and bathrooms, the check-in and check-out times, the four legal pages (terms, cancellation policy, accessibility statement, privacy policy), the logo as the tab's icon, the photo viewer that floats, the WhatsApp button's entrance, the back-to-top button and the blue of Safed; the line about AI photos left both languages by the user's decision):

- `npm run verify` on `main`, in one run: every step passed (645 unit tests, 45 pages, 1,768 browser tests with 50 skipped, the budget, the photo check, the secret scan, the licence list and the audit gate, which passed on the reviewed exception for `cross-spawn`, GHSA-ghv9-86vm-4v8m, until **2026-12-15**).
- The user said "yes" to the deployment in the chat, after the release PR was merged. `npx astro build` and `npx wrangler deploy`: 62 files uploaded, 839 already there. Worker version **`7f69fc43-c678-4e28-b9a4-c02186fd858a`**; the version before was `105df99c-e191-47e3-a7df-93d5c1c3273b`, so `npx wrangler rollback 105df99c-e191-47e3-a7df-93d5c1c3273b --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live -- https://www.mosesluxuryapartments.com --preview https://ahuzot-moses.ahuzot-moses.workers.dev`: all 14 checks passed.
- By script: the 44 index pages were identical to the build, 857 other files answered 200, no page set a cookie and a missing page answered 404.
- In a browser (the home page at 375 px and Atzulat HaKikar A at 1280 px): no console error, no other host, no cookie, no browser storage and no sideways scroll.
- No dashboard setting changed.
- **Not done:** the screen-reader pass, the two map links tried on a real map, and a real contact-form message sent to the owner's WhatsApp.

**2026-12-02, the seventh release** (release PR #78, `dev` into `main`, a merge commit; `main` at `0b81ad8`; it carries PR #73 to #77: the footer in black with gold words and plain contact lines, the phone number shown in the footer (`053-` in Hebrew, `+972` in English), "contact" in the menu scrolling to the page's footer, the phone's jump-to-request button removed, the lines under the home page's three points, the wider and taller "about us" block with its rise on scroll, the carousel of small photos under each home-page row with a 320 px thumbnail beside every photo, and the two audit exceptions closed):

- `npm run verify` on `main`, in one run: every step passed (960 unit tests, 45 pages, 1,851 browser tests with 55 skipped, the budget, the photo check, the secret scan, the licence list and the audit gate, which has no reviewed exception left: `cross-spawn` is at 7.1.2 and `ws` is held at 8.23.1 by the `overrides` entry in `package.json`, to be taken off once a Miniflare release takes ws 8.23 or later).
- The user said "yes" to the deployment in the chat, after the release PR was merged. `npx astro build` and `npx wrangler deploy`: 346 files uploaded, 852 already there. Worker version **`9cbd1dfa-f0ce-4fd2-9542-e314c3943005`**; the version before was `7f69fc43-c678-4e28-b9a4-c02186fd858a`, so `npx wrangler rollback 7f69fc43-c678-4e28-b9a4-c02186fd858a --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live`: all 13 checks passed. By `curl`: the home page answered 200 with the carousel's markup, `/carousel/tarpat-18.json` answered 200 as JSON, and the English page shows `+972 53-436-9490`.
- No dashboard setting changed. A first `npm ci` on `main` failed on a locked file in `node_modules` and left it empty; `npm install` rebuilt it from the same lock file before `verify`.
- **Not done:** a walk through the live site in a browser (the carousel, the footer and the rise on scroll were checked in the browser tests, not on the live address), the screen-reader pass, the two map links tried on a real map, and a real contact-form message sent to the owner's WhatsApp.

**2026-12-02, evening, the eighth release** (release PR #81, `dev` into `main`, a merge commit; `main` at `0357656`; it carries PR #79 and #80: the seventh release logged here, and the main photo's hover look of the home page's rows):

- What changed for the visitor: the main photo of each row zooms to 110% and darkens to 78% brightness under a mouse or a pen, easing in 0.5 s (it was 106%, 88% and 0.4 s, and never showed on the user's touch-screen laptop); the arrows' light background shows under a mouse or a pen the same way. The look is drawn for `data-mouse-hover`, which `mouse-hover.ts` sets from each pointer event's type, and not for `:hover` or a hover media query: the user's Chrome reports `any-hover: none` and `pointer: coarse` with ten touch points, and a phone keeps `:hover` on a tapped photo, which would come back zoomed and dark.
- `npm run verify` on `main`, in one run: every step passed (963 unit tests, 45 pages, 1,857 browser tests, the budget, the photo check, the secret scan, the licence list and the audit gate). The feature branch also went through `/code-review` (four findings, three fixed, one a roadmap note done) and `/security-review` (no findings).
- The user said "תעשה בדיקות ועלה לאוויר" in the chat after the release PR was merged, which was the separate yes to deploy. `npx astro build` and `npx wrangler deploy`: 4 files uploaded, 1,194 already there. Worker version **`a5680242-6d05-4ac7-92b7-c4cb2fc66930`**; the version before was `9cbd1dfa-f0ce-4fd2-9542-e314c3943005`, so `npx wrangler rollback 9cbd1dfa-f0ce-4fd2-9542-e314c3943005 --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live`: all 13 checks passed. In the user's own Chrome (the touch laptop) on the live address: pointing the mouse at the first row's main photo gave `matrix(1.1, 0, 0, 1.1, 0, 0)`, `brightness(0.78)` and a 0.5 s transition, and it went back when the mouse left; the arrow showed its 45% background under the mouse. The carousel and its three small photos ran there too.
- No dashboard setting changed. The built-in browser pane was hidden during the check, and a hidden pane never fires the page's visibility observer, so the carousel does not start there: the check was made in Chrome.
- **Not done:** a real phone with a tap and Back (only a simulated touch pointer was tried), the screen-reader pass, the two map links tried on a real map (their links are still built from the address's words, and Waze may not land on the exact spot: each apartment needs its coordinates, a separate feature), the pause button that only the keyboard sees, and a real contact-form message sent to the owner's WhatsApp.

**2026-12-03, the ninth release** (release PR #84, `dev` into `main`, a merge commit; `main` at `782ff71`; it carries PR #83: a small centred line at the top of the header, `בס"ד` on the Hebrew pages and `BS"D` on the English ones, `brand.blessing` in the dictionaries, pinned by `tests/e2e/header-blessing.spec.ts`):

- `npm run verify` on `main` did not pass clean in one run: the browser step failed twice on timing tests (the phone's gallery-frame and header-return checks; then the real apartments' "viewer opens the largest file" on two apartments), each of which passed alone or with `--workers=2`; every other step passed. The cause looks like six workers on a loaded machine, as in the note on `fix/e2e-load-stability` in `docs/roadmap.md`: a failing run is read by rerunning that spec alone before suspecting the change.
- The user answered "כן" to the deploy question in the chat after the release PR was merged. `npx astro build` and `npx wrangler deploy`: Worker version **`c0cb0b66-9747-4a21-876c-dcac133cfd7e`**; the version before was `a5680242-6d05-4ac7-92b7-c4cb2fc66930`, so `npx wrangler rollback a5680242-6d05-4ac7-92b7-c4cb2fc66930 --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live`: all 13 checks passed. By `curl`, `/` shows `בס"ד` and `/en/` shows `BS"D`.
- No dashboard setting changed. **Not done:** the line was not looked at on a real phone, and the one-line-per-language choice (the user wrote both forms) was an assumption.

**2026-12-03, the tenth release** (release PR #86, `dev` into `main`, a merge commit; `main` at `dff2f3b`; it carries PR #85: the guests' reviews, the contact button and the page ornaments):

- What changed for the visitor: eleven real Google reviews, shown by initials only (Latin letters on the English page, which marks the words as our translation), three of them on the home page between the apartments and the three points and all of them on `/reviews` (`/en/reviews`, titled "לקוחות כתבו עלינו" in Hebrew); "Reviews" is the last link of the menu; "Contact" is a blue button at the far end of the header and at the foot of the phone's drawer; the BS"D line sits lower in the bar; the soft contour lines and a rise on scroll are on the home reviews, `/about`, `/safed` and `/property-management`. The home page's code ceiling was raised to 160 KB by the user (Hebrew 155.4 KB, English 152.0 KB). Not part of the rise: the owners' form block, which moved under the pointer between press and release and lost the click.
- Checks: `/code-review` (two findings, both fixed: a block taller than the window never rose, and a mouse press could move its target) and `/security-review` (no findings) on the branch. `npm run verify` was green on the branch tip `5c0e1ab`, whose tree is identical to `main`'s, so it was not run again on `main`; the browser step was rerun alone after the test server died in the middle of the first run (1,951 passed, 53 skipped), then the budget, photo, secret, licence and audit steps passed.
- The user said "כן, עלה" in the chat after the release PR was merged. `npx astro build` and `npx wrangler deploy`: 59 files uploaded, 1,148 already there. Worker version **`54b079be-4e42-4356-b033-34fe1bec3bc8`**; the version before was `c0cb0b66-9747-4a21-876c-dcac133cfd7e`, so `npx wrangler rollback c0cb0b66-9747-4a21-876c-dcac133cfd7e --name ahuzot-moses --message "<why>"` goes back.
- `npm run launch:live`: all 13 checks passed. By `curl`: `/reviews/` and `/en/reviews/` answer 200 with their titles, the home page holds the contact button and the reviews section, and the sitemap lists the reviews page.
- No dashboard setting changed. **Not done:** a walk through the live site in a browser, a real phone, the screen-reader pass, and the lawyer's answer on quoting Google reviews by initials without a source line or the writers' consent (H2 in `docs/compliance.md`).

**2026-12-05, the eleventh release** (release PR #91, `dev` into `main`, a merge commit; `main` at `70374b1`; it carries PR #88, #89 and #90):

- What changed for the visitor: the menu's link to the reviews says "לקוחות כתבו עלינו", and the reviews page ends with a source note and a link to the business's Google profile (#88); "צימרים" in the home page's and the apartment pages' titles and descriptions, the home page's third point, a section of the Safed page and a line under the footer, and a `LodgingBusiness` JSON-LD block on the home page with the business address (#89); the landing page "צימרים בצפת" at `/zimmerim-safed` and `/en/zimmerim-safed`, linked from the footer and the Safed page (#90).
- Checks: `/code-review` and `/security-review` on each branch (no blocking finding). `npm run verify` on `main`, in the cloud session: 988 unit tests, 49 pages, 2,017 browser tests, the budget, the photo check and the secret scan passed; `licenses:check` failed on four Linux-only binaries of that container (`@img/sharp-libvips-linux-x64`, `@img/sharp-libvips-linuxmusl-x64`, `lightningcss-linux-x64-gnu`, `lightningcss-linux-x64-musl`), which have no entry on the allow-list, so `audit:prod` was not reached on `main` (it passed on the feature branches). `astro check` needed `@types/node`, which the lockfile lacks; it was installed there with `--no-save`.
- The user said "אתה יכול להתקדם לפריסה" in the chat after the release PR was merged. The user ran `npm run build` and `npx wrangler deploy` on their own computer (the cloud session has no Cloudflare login): 55 files uploaded, 1,155 already there. Worker version **`13e91fbe-f863-4386-b127-0471f58c2c19`**.
- `npm run launch:live` (run by the user): all 13 checks passed. By `curl`: `/zimmerim-safed/`, `/en/zimmerim-safed/` and `/reviews/` answer 200, the home page's title is the new one and carries the JSON-LD with the postal code, and the sitemap lists the landing page.
- No dashboard setting changed. **Not done:** asking Search Console to index the home page and the landing page (the user), a walk in a real phone, a review of the English wording.

**2026-12-05, the twelfth release** (release PR #96, `dev` into `main`, a merge commit; `main` at `1ff4c24`; it carries PR #92 to #95):

- What changed for the visitor: a plain "send this apartment on WhatsApp" link under the booking card of every apartment page (#93, #94); on the home page the opening photo drifts closer slowly on a computer, the first five rows rise into place, and the "about us" block is a quarter taller (#93); the carousel under each row has no pause button any more, at the user's decision (#95; a WCAG 2.2.2 gap, `docs/compliance.md` A5); `@types/node` is a dev dependency, so the type check works from a clean install (#95); the eleventh release is logged (#92).
- Checks: `/code-review` and `/security-review` on each branch (no blocking finding; the one important finding was the 2.2.2 gap, which the user accepted). `npm run verify` on each branch, and again on `main` after the deployment: 993 unit tests, 49 pages, 2,031 browser tests, the budget, the photo check and the secret scan passed; `licenses:check` failed on the four Linux-only binaries of the cloud container (`@img/sharp-libvips-linux-x64`, `@img/sharp-libvips-linuxmusl-x64`, `lightningcss-linux-x64-gnu`, `lightningcss-linux-x64-musl`), so the chain stopped there; `audit:prod` passed when run alone. One keyboard test (`header-return`, `/en/`) timed out under load once and passed alone; its helper no longer waits for the opening photo's 24-second drift (#94).
- The user said "אשר שחרור" in the chat after merging PR #95, and ran `git pull`, `npm ci`, `npm run build` and `npx wrangler deploy` on their own computer **before** the verify on `main` had run (it ran after): 33 files uploaded, 1,177 already there. Worker version **`fc6f141b-9a47-40b1-bae0-ea3b27517f2d`**.
- `npm run launch:live` (run by the user): all 13 checks passed. By `curl`: `/`, `/en/`, `/zimmerim-safed/` and an apartment page answer 200, the apartment page holds the share link, and the home page has no `data-pause`.
- No dashboard setting changed. **Not done:** asking Search Console to index the home page and `/zimmerim-safed/` (the user), a walk through the live site on a real phone, a review of the English wording, and the lawyer's answer on the 2.2.2 gap.

**2026-12-07, the thirteenth and fourteenth releases, deployed together** (release PR #102 and release PR #104, `dev` into `main`, merge commits; `main` at `46bb744`; they carry PR #97 to #101 and PR #103). Release 13 was merged into `main` first, but the user asked for more changes before it went live, so nothing was deployed until release 14 was merged; one deployment carries both.

- What changed for the visitor: all fourteen apartments have a page of their own, `/apartments` and `/en/apartments`, and the home page shows three and a gold "all apartments" button (#99); a strip of eight chosen photos drifts slowly above the reviews, smoothly and edge to edge of its panel, with the keyboard's focus ring drawn inside it (#100, #101, #103); every part of the home page and of `/apartments` is a panel of the same wide width (84rem) with square corners, no border and a gap of at least 1.5rem, and the footer is unchanged (#101, #103); the button is longer and a little taller, at the end of the line (on the left of the Hebrew page) and level with the bottom of the last row's small photos (#103); the blessing line sits nearer the links (#101); every apartment page carries `VacationRental` structured data (#98); the Hebrew name is "דירות מוזס" in the whole dictionary and the Hebrew home title and description say "האתר הרשמי" (#103). The English texts did not change.
- Checks: `/code-review` and `/security-review` on the branches (no findings). `npm run verify` on each branch: 1,031 unit tests, 2,146 browser tests, the budget, the photo check, the secret scan and the audit gate passed; `licenses:check` failed on the four Linux-only binaries of the cloud container (`sharp-libvips-linux-x64` and `-linuxmusl-x64`, `lightningcss-linux-x64-gnu` and `-musl`), as on every release since the second. `npm run verify` on `main` (`46bb744`, run before the deployment): 1,031 unit tests and 2,145 browser tests passed, with **one failure**, `row-carousel.spec.ts` "stands still while the pointer is on it" on a phone (the three small photos had moved one place during the 3.2 seconds); the same test passed 32 times out of 32 when run again, and the carousel's code did not change between the two releases, so it is a timing test that is unreliable in a slow 20-minute run, not a fault of the site. The budget, the photo check, the secret scan, the audit gate and `launch:check`'s expected leftovers were run by hand after it, because the failed test stopped the chain: all passed.
- The user said "כן, תעלה לאוויר" in the chat after the release PR was merged, and ran `git pull`, `npm run build` and `npx wrangler deploy` on their own computer: 31 files uploaded, 1,185 already there. Worker version **`cbd7b3ed-e5f7-4f0f-a495-93d3cb82861e`**; the version before it was `fc6f141b-9a47-40b1-bae0-ea3b27517f2d` (`npx wrangler rollback` goes back to it).
- By `curl` after the deployment: `https://www.mosesluxuryapartments.com/` answers 200 and serves the title "צימרים בצפת | דירות מוזס – האתר הרשמי" and the description "האתר הרשמי של דירות מוזס: …". `npm run launch:live` (run by the user the same day): all 13 checks passed (http to https, the bare domain to www, the home page 200, the seven headers, the live site not forbidding indexing, `robots.txt` naming the sitemap, `sitemap.xml` listing the home page).
- Google still shows the old title ("דירת מוזס") from its stored copy; it changes when Google crawls the page again (days to two weeks). **Not done:** asking Search Console to submit the sitemap and to index `/`, `/en/`, `/zimmerim-safed/`, `/safed/` and `/apartments/` (the user), a walk through the live site on a real phone, the lawyer's answers (the strip's photos are marked as made with AI; the 2.2.2 gap), and the weight of Ahuzat HaMaayan (999.9 of 1,000 KB: a lighter photo is needed before any addition).

**Not done yet:** the screen-reader pass (A5). The `wrangler rollback` trial (S18) and the decision on whose Cloudflare account this is were both made on 2026-11-18 (above).

## What this guide could not test

What the first deployment settled, and what it did not:

1. **The `noindex` rule for the preview addresses: confirmed 2026-11-17.** The home page, `/en/` and the 404 page of the preview address answer `x-robots-tag: noindex`; the home page also
   sends the headers of `public/_headers` (HSTS, the content security policy, `x-frame-options`, the referrer and permissions policies), and `robots.txt` answers. The pattern is
   `https://:version.:subdomain.workers.dev/*` (placeholders, each one label of the address; a pattern may hold only one `*`). There is no rule for `pages.dev`: the site is not deployed to Pages.
2. **The generated Worker config: checked.** The build writes `dist/client/wrangler.json` with the name `ahuzot-moses` and a `SESSION` KV binding that the adapter adds by default and
   the site never uses. `wrangler deploy` printed the binding but `wrangler kv namespace list` shows **no namespace**: nothing was created and nothing is charged. The unused binding stays.
3. **The preview addresses of other branches** (version and preview URLs under `workers.dev`) are covered by the same rule but **not tested**: only the one Worker version was deployed. Confirm with one `curl` the first time a version address is opened.
4. **Redirect rules and HTTPS settings** are dashboard settings, not code: they are not in git, and `launch:live` is what checks them. **Done on 2026-11-17** (see "Dashboard settings log"); write down the date of each later change there.

Iron rules: S2 (HTTPS and HSTS), S18 (environments, rollback), E3 and E4 (canonical address, sitemap, robots).
