# Cloudflare Web Analytics (no cookies) on every page; safe to run again.
import glob
TAG = """<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "1d2cbc6b000946f8b576ad3186c1f394"}'></script>"""
for f in glob.glob("**/*.html", recursive=True):
    t = open(f, "rb").read().decode("utf8")
    if "cloudflareinsights" in t or "</body>" not in t:
        continue
    i = t.rindex("</body>")
    open(f, "wb").write((t[:i] + TAG + t[i:]).encode("utf8"))
