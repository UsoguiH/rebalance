"""Pack index.html + css + js + the tree picture into one offline file: family-tree.html"""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "css/app.css").read_text(encoding="utf-8")
img = base64.b64encode((root / "assets/tree.png").read_bytes()).decode()
html = html.replace('<link rel="stylesheet" href="css/app.css">', "<style>\n" + css + "</style>")
def inline(m):
    return "<script>\n" + (root / m.group(1)).read_text(encoding="utf-8") + "</script>"
html = html.replace('<script src="js/slots.js"></script>',
                    '<script>window.TREE_IMAGE_SRC = "data:image/png;base64,' + img + '";</script>\n<script src="js/slots.js"></script>')
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
(root / "family-tree.html").write_text(html, encoding="utf-8")
print("wrote family-tree.html", round(len(html) / 1e6, 2), "MB")
