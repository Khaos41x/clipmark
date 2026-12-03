from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'extension/public';out.mkdir(exist_ok=True)
for size in [16,32,48,128]:
 scale=size*4;im=Image.new('RGBA',(scale,scale),(0,0,0,0));d=ImageDraw.Draw(im)
 d.rounded_rectangle((0,0,scale-1,scale-1),radius=scale*.18,fill='#F5F5F7')
 def point(x,y):return (x/40*scale,y/40*scale)
 d.polygon([point(8,5),point(32,5),point(32,35),point(20,28),point(8,35)],fill='#111112')
 d.polygon([point(17,12),point(17,24),point(26,18)],fill='#F5F5F7')
 im.resize((size,size),Image.Resampling.LANCZOS).save(out/f'icon-{size}.png')
print('Ícones derivados geometricamente do símbolo ClipMark.')
