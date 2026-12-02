"""Inline style.css, data.js and app.js into one self-contained index.html.
   Also writes an artifact variant (no doctype/html wrapper) to the path given as argv[1]."""
import sys, re, pathlib
here = pathlib.Path(__file__).parent
src = (here / 'dev.html').read_text()
css = (here / 'style.css').read_text()
data = (here / 'data.js').read_text()
app = (here / 'app.js').read_text()
for s in (data, app):
    assert '</script' not in s.lower()
out = src.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '</style>')
out = out.replace('<script src="data.js"></script>', '<script>' + data + '</script>')
out = out.replace('<script src="app.js"></script>', '<script>\n' + app + '</script>')
assert 'src="app.js"' not in out and 'href="style.css"' not in out
(here / 'index.html').write_text(out)
if len(sys.argv) > 1:
    head = re.search(r'<head>(.*?)</head>', out, re.S).group(1)
    head = re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*', '', head)
    body = re.search(r'<body>(.*?)</body>', out, re.S).group(1)
    pathlib.Path(sys.argv[1]).write_text('<meta name="claude:viewport-fit-sides" content="cover">\n' + head.strip() + '\n' + body.strip() + '\n')
print('index.html', len(out))
