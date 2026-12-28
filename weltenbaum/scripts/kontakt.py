# kontakt.py ordner aus.jpg spalten breite name… : Kontaktbogen
import sys; from PIL import Image
o,a,sp,b,*n=sys.argv[1:]; sp=int(sp); b=int(b); im=[Image.open(f'{o}/{x}.jpg').convert('RGB') for x in n]; h=int(im[0].height*b/im[0].width); S=Image.new('RGB',(sp*(b+6),((len(im)+sp-1)//sp)*(h+6)))
for i,x in enumerate(im): S.paste(x.resize((b,h)),((i%sp)*(b+6),(i//sp)*(h+6)))
S.save(a,quality=88)
