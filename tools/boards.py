from PIL import Image,ImageDraw,ImageChops,ImageStat
import glob
def frame(i,t):return Image.open('boards/%d-%03d.jpg'%(i,1+round(t*4)))
for i in range(2):
 prev=None
 for j in range(len(glob.glob(f'boards/{i}-*.jpg'))):
  a=frame(i,j/4).resize((32,24))
  if prev and sum(ImageStat.Stat(ImageChops.difference(a,prev)).mean)>70:print(i,j/4)
  prev=a
for name,times in zip('night day interior architecture rural industry light scale surface composition transition'.split(),[[0,1,45,38],[16,36,72,41],[4,7,10,5],[8,2,9,0],[41,64,76,16],[29,27,82,12],[0,18,46,37],[4,36,72,29],[16,1,63,37],[8,9,36,16],[5,6,6.5,7,8,9,10,11,12,13,14,15]]):
 b=Image.new('RGB',(720,240*((len(times)+1)//2)))
 for j,t in enumerate(times):
  i=int(j%4 in [1,2] or name=='transition')
  a=frame(i,t);a.thumbnail((360,215));x=j%2*360;y=j//2*240;b.paste(a,(x,y));ImageDraw.Draw(b).text((x,y+216),f'{"AB"[i]} {t}s')
 b.save('boards/'+name+'.jpg',quality=90)
