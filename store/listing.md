# Chrome Web Store listing

Source of truth for the fields the CWS API can't set. Paste into the Developer Dashboard
on first submission and whenever this file changes.
Keep the description free of keyword lists (e.g. lists of package managers): CWS rejects them as spam ("Yellow Argon").

## Package

- Zip: `npm run package` → `dist/gh-pr-diffstat-filter-<version>.zip` (CI attaches it to each GitHub Release).

## Store listing tab

**Name** (from manifest): GitHub PR Diffstat Filter

**Summary** (from manifest description, ≤132 chars):
Shows PR line counts without lockfiles and other paths you choose to ignore.

**Description:**

```
Shows GitHub pull request line counts without lockfiles and other generated files.

A one-line dependency bump can come with tens of thousands of changed lines in flake.lock, Cargo.lock or package-lock.json, which makes GitHub's +/− numbers useless for judging how big a change really is. This extension replaces them with counts that leave out files matching your patterns, and keeps the original counts next to them in brackets:

  +71 −211 (with flake.lock, Cargo.lock: +25,202 −56,795)

Hover over the numbers to see which files were excluded.

Left to review: once you mark files as Viewed, a pill next to the diffstat shows the line counts that are still unviewed and a pie that fills up as you go. This needs a GitHub token.

• Patterns use gitignore syntax: flake.lock, vendor/, *.snap, docs/**/gen.md
• Comes with defaults for the lockfiles of common package managers; edit or replace them in the options
• Optional fine-grained GitHub tokens, one per organization if you need private repos from several
• Works on every PR tab and in the classic Files changed view
• No analytics, no tracking, no server. Tokens stay on your device and are only sent to api.github.com

An independent project, not affiliated with or endorsed by GitHub.

Open source: https://github.com/igor-sirotin/github-pr-diffstat-filter
```

**Category:** Developer Tools
**Language:** English
**Icon:** `icons/icon128.png`
**Screenshots (1280×800):** `store/out/screenshot-1.png`, `store/out/screenshot-2.png`
**Small promo tile (440×280):** `store/out/promo-440x280.png`
**Homepage URL:** https://igorsirotin.dev/projects/github-pr-diffstat-filter/
**Support URL:** https://github.com/igor-sirotin/github-pr-diffstat-filter/issues

Regenerate images with `npm run store:assets` after changing `store/icon.svg`, `store/config.json` or the docs screenshots.

## Privacy tab

**Single purpose:**
Show GitHub pull request line counts that leave out files matching user-defined patterns, such as lockfiles.

**Permission justifications:**
- `storage`: Saves the user's path patterns and optional GitHub API tokens.
- Host permission (content script on `https://github.com/*`): Reads the diffstat on GitHub pull request pages and replaces it with counts that exclude the configured paths.

**Remote code:** No, I am not using remote code.

**Data usage:**
- Collected: **Authentication information** (optional GitHub tokens the user enters, stored locally and sent only to api.github.com to authorize API requests). Nothing else.
- Not ticked: *Website content*. The page is read locally to find the diffstat; only the repository and PR number leave the browser, in requests to api.github.com.
- Certify all three: not sold to third parties; not used or transferred for purposes unrelated to the single purpose; not used or transferred to determine creditworthiness or for lending.

**Privacy policy URL:** https://igorsirotin.dev/projects/github-pr-diffstat-filter/privacy/

## Distribution tab

Public, all regions.
