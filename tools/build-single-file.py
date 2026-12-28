"""Pack the store into one HTML file that opens without a server: python3 tools/build-single-file.py out.html"""
import base64, json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
read = lambda p: (root / p).read_text(encoding="utf-8")
images = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted((root / "img").glob("*.webp"))}
html = read("index.html")
html = html.replace('<link rel="stylesheet" href="css/styles.css">', "<style>" + read("css/styles.css") + "</style>")
html = re.sub(r"img/([\w-]+)\.webp", lambda m: images[m[1]], html)
html = html.replace('<script src="js/i18n.js">', "<script>window.IMG=" + json.dumps(images) + '</script>\n<script src="js/i18n.js">')
html = re.sub(r'<script src="(js/[\w.]+)"></script>', lambda m: "<script>\n" + read(m[1]) + "</script>", html)
pathlib.Path(sys.argv[1]).write_text(html, encoding="utf-8")
