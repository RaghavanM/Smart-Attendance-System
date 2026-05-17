import os
ROOT = os.path.join(os.path.dirname(__file__), 'src')
for dirpath, _, filenames in os.walk(ROOT):
    for fn in filenames:
        if not fn.endswith('.jsx'):
            continue
        path = os.path.join(dirpath, fn)
        with open(path, encoding='utf-8') as f:
            c = f.read()
        c = c.replace('</motion>', '</div>')
        c = c.replace('<motion>', '<div>')
        c = c.replace('<motion ', '<div ')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(c)
print('done')
