# builds index.html from template.html + parts.json (the traced parts)
import json, pathlib
here = pathlib.Path(__file__).parent
data = json.dumps(json.load(open(here / 'parts.json')), separators=(',', ':'))
(here / 'index.html').write_text((here / 'template.html').read_text().replace('__DATA__', data))
print('index.html', len((here / 'index.html').read_text()) // 1024, 'KB')
