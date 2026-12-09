# Bundle the mascot page into one self-contained HTML file (all CSS and JS inlined).
#   python3 tools/bundle.py            -> buddy-mascot.html
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + (root / 'style.css').read_text() + '</style>')
def inline(m):
    js = (root / m.group(1)).read_text().replace('</script', '<\\/script')
    return '<script>\n' + js + '\n</script>'
html = re.sub(r'<script src="([\w.-]+\.js)"></script>', inline, html)
out = root / 'buddy-mascot.html'
out.write_text(html)
print(out, len(html) // 1024, 'KB')
