"""Pack index.html + css + js + the tree picture into one offline file: family-tree.html"""
import base64, io, pathlib, re
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "css/app.css").read_text(encoding="utf-8")
# WebP keeps the single file small (~0.3 MB instead of 2.4 MB) with no visible loss
buf = io.BytesIO()
Image.open(root / "assets/tree.png").convert("RGB").save(buf, "WEBP", quality=90, method=6)
img = base64.b64encode(buf.getvalue()).decode()
html = html.replace('<link rel="stylesheet" href="css/app.css">', "<style>\n" + css + "</style>")
def inline(m):
    return "<script>\n" + (root / m.group(1)).read_text(encoding="utf-8") + "</script>"
html = html.replace('<script src="js/slots.js"></script>',
                    '<script>window.TREE_IMAGE_SRC = "data:image/webp;base64,' + img + '";</script>\n<script src="js/slots.js"></script>')
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
(root / "family-tree.html").write_text(html, encoding="utf-8")
print("wrote family-tree.html", round(len(html) / 1e6, 2), "MB")

# the exact traced tree with growing branches: everything is vector, no picture needed
html = (root / "exact.html").read_text(encoding="utf-8")
for css_file in ["css/app.css", "css/exact.css"]:
    html = html.replace(f'<link rel="stylesheet" href="{css_file}">', "<style>\n" + (root / css_file).read_text(encoding="utf-8") + "</style>")
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
(root / "family-tree-exact.html").write_text(html, encoding="utf-8")
print("wrote family-tree-exact.html", round(len(html) / 1e6, 2), "MB")
