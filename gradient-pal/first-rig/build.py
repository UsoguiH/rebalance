# builds index.html from template.html + parts.json (the traced parts) + arrive.json (Buddy's
# captured jumping entry, exported from buddy/ motion.js)
import json, pathlib
here = pathlib.Path(__file__).parent
data = json.dumps(json.load(open(here / 'parts.json')), separators=(',', ':'))
arrive = json.dumps(json.load(open(here / 'arrive.json')), separators=(',', ':'))
(here / 'index.html').write_text((here / 'template.html').read_text().replace('__DATA__', data).replace('__ARRIVE__', arrive))
print('index.html', len((here / 'index.html').read_text()) // 1024, 'KB')
