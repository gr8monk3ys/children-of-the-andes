---
name: verify
description: Serves this static site with python's http.server and checks that the home page, the map page and their local assets come back 200.
---

# Verify the site

No install and no build: the repo is plain HTML, CSS and JS.

Start the server, probe it and stop it in one command (pick a free port):

```sh
python3 -m http.server 3100 --bind 127.0.0.1 >/dev/null 2>&1 & pid=$!
sleep 1
curl -s localhost:3100/ | grep -o '<title>.*</title>'
for p in / /map.html /css/style.css /Script.js; do
  curl -s -o /dev/null -w "%{http_code} $p\n" localhost:3100$p
done
kill $pid
```

Expected: `<title>Children of the Andes</title>` and `200` for all four paths.

Then run the CI link check, which is the inline Python in `.github/workflows/ci.yml`
(job `link-check`). Copy the script out of the workflow and run it from the repo root.
Expected: `all local references resolve`, exit 0.

To look at the page, open `http://localhost:3100` while the server is up. Bootstrap,
jQuery, fullPage.js, Mapbox GL and the Skyscanner widget load from CDNs, so the page
only renders fully online. After editing `css/style.scss`, recompile it to
`css/style.css`; the site serves the `.css`.
