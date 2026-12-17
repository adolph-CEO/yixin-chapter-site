# 用法：python3 scripts/make-works.py <照片資料夾> <會員slug> public/images/works/<會員slug> content/works/<會員slug>.json
# 會轉正方向、縮到長邊 1400px、存成 webp、清掉 EXIF（含 GPS），並產生模糊占位圖
import sys, glob, json, base64, io, os
from PIL import Image, ImageOps
src, slug, outimg, outjson = sys.argv[1:5]
fs = sorted(glob.glob(os.path.join(src, '**/*.jpg'), recursive=True))
# finished works first, construction process after (by contact-sheet index)
order = list(range(len(fs)))  # 依檔名排序；要調整順序就改這行
os.makedirs(outimg, exist_ok=True)
items = []
for n, i in enumerate(order, 1):
    im = ImageOps.exif_transpose(Image.open(fs[i])).convert('RGB')  # drops EXIF incl. GPS
    im.thumbnail((1400, 1400), Image.LANCZOS)
    name = f'{slug}-{n:02d}.webp'
    im.save(os.path.join(outimg, name), 'WEBP', quality=78, method=6)
    t = im.copy(); t.thumbnail((16, 16))
    b = io.BytesIO(); t.save(b, 'WEBP', quality=40)
    items.append({'src': f'/images/works/{slug}/{name}', 'w': im.width, 'h': im.height,
                  'blur': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()})
json.dump({'member': slug, 'items': items}, open(outjson, 'w'), ensure_ascii=False, indent=1)
print(len(items), 'images')
