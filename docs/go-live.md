# Putting the site live

Nothing here has been done yet. The plan (owner, December 22, 2026): the site gets its own subdomain,
`childrenoftheandes`, on the domain Sarahy's site for teachers will use. That domain is not bought yet, so it is
`DOMAIN` below. Don't write its name in this public repo before it is bought.

## Before

- The owner says yes to going live. Merging pull request 25 is part of that yes.
- Sarahy has checked the years (2013 to 2021), the founder line and the volunteer group photo.
- The domain is bought.

## 1. Make the Vercel project

Vercel treats the first build of a new project as the live one, so set the addresses before it.

1. Merge pull request 25 into `master`.
2. In Vercel, on the account that holds the owner's personal projects: **Add New**, **Project**, and import
   `gr8monk3ys/children-of-the-andes`. Leave the build settings alone: `vercel.json` has them. It is a static site and
   needs no paid feature.
3. Under **Environment Variables**, for **Production** only, add:
   - `SITE_URL` = `https://childrenoftheandes.DOMAIN`
   - `TEACHER_URL` = `https://DOMAIN` (only once Sarahy's site answers there; otherwise leave it out)
4. **Deploy**.

Production only, because preview builds have other addresses. Without `SITE_URL` they tell search engines to stay out.

## 2. Add the subdomain

1. In this project: **Settings**, **Domains**, **Add Domain**, and type `childrenoftheandes.DOMAIN`. Add only
   the subdomain. The bare domain belongs to Sarahy's project.
2. Vercel then shows the records it wants. Which case applies depends on where the domain's DNS is run:

**Bought through Vercel, or using Vercel's nameservers, in the same account.** Nothing to add. Vercel makes the record.

**Bought elsewhere (Namecheap, Cloudflare and so on), with DNS there.** Add this at that company:

| Type | Host | Value |
|---|---|---|
| `CNAME` | `childrenoftheandes` | the one shown on the Domains page. It is different for each project and looks like `xxxxxxxxxxxxxxxx.vercel-dns-017.com` |

Type only `childrenoftheandes` as the host, since most companies add the rest. On Cloudflare, set it to "DNS only".

**If Sarahy's domain is on another Vercel account or team**, Vercel also asks for a `TXT` record at `_vercel` on
the bare domain. Copy its value from the same page. If Vercel runs that domain's DNS, someone on the team that owns it adds the record.

3. Wait until the Domains page shows the subdomain as valid. The certificate is made by itself.

## 3. Check it

```sh
S=https://childrenoftheandes.DOMAIN
curl -sI $S/ | head -1                                   # 200
curl -s $S/ | grep -E 'canonical|hreflang|og:(url|image)' # every address starts with $S
curl -s $S/robots.txt                                    # Allow, and the sitemap
curl -s $S/sitemap.xml | grep -c '<loc>'                 # 4
curl -sI $S/photos/share.jpg | head -1                   # 200
curl -s -o /dev/null -w '%{http_code}\n' $S/no/such/page  # 404
```

Then open it on a real phone, in both languages, and print one worksheet.

## Changing the address later

Change `SITE_URL` in Vercel, then **Deployments**, the newest one, **Redeploy**. No file changes. Add the new
subdomain as in step 2, and set the old one to redirect to it.

## The link from Sarahy's site

Sarahy's site names the program on its About page and does not link to it yet. That is a change in its own repo,
`gr8monk3ys/elementary-teacher-website`: read the address from one setting there too, and show the link only when it is
set. Nothing here depends on it.

Sources: Vercel's pages on [adding a domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain) and
[setting up a custom domain](https://vercel.com/docs/domains/set-up-custom-domain), read December 22, 2026.
