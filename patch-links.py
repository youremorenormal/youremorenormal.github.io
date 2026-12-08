# In-text links on inner pages follow the theme (the browser's blue is unreadable in dark mode). Safe to run again.
import glob
TAG = '<style id="a-css">:where(main a){color:var(--accent)}</style>'
for f in glob.glob("**/*.html", recursive=True):
    t = open(f, "rb").read().decode("utf8")
    if 'id="a-css"' in t or '<main class="wrap">' not in t:
        continue
    open(f, "wb").write(t.replace("</head>", TAG + "</head>", 1).encode("utf8"))
