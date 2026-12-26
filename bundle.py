"""Run python3 bundle.py to refresh the standalone copy after edits."""
from base64 import b64encode
from pathlib import Path
root = Path(__file__).resolve().parent
html = (root/'index.html').read_text()
font = b64encode((root/'jersey.ttf').read_bytes()).decode()
html = html.replace('url(jersey.ttf)', f'url(data:font/ttf;base64,{font})')
for file in ('peerjs.min.js', 'online.js'):
    js = (root/file).read_text().split('//# sourceMappingURL=')[0]
    html = html.replace(f'<script src="{file}"></script>', '<script>\n'+js+'\n</script>')
for file in ('PeerJS-LICENSE.txt','OFL.txt'):
    html += '\n<!--\n'+(root/file).read_text()+'\n-->'
(root/'Chuddy Dads.html').write_text(html)
