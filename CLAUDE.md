# children-of-the-andes

## Agent skills

### Issue tracker

GitHub Issues on `gr8monk3ys/children-of-the-andes`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, label string equal to role name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Rules for this site

- Facts live in `src/content.js` with their sources. Add none without one. No invented numbers, quotes or partners.
- `docs/adr/0001-what-the-site-may-show.md` says which photos and downloads stay off the site. Ask the owner first.
- English and Spanish change together; `npm test` fails when one is missing a piece.
- No runtime dependency and no request to another site: the security headers in `vercel.json` block it.
- Run `npm test` before a push. CI also runs `npm run test:browser`.
- Merging can put the site live. That is the owner's yes, never an agent's.
