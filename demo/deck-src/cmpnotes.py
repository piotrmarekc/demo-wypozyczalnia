import sys
from pptx import Presentation
a,b=Presentation(sys.argv[1]),Presentation(sys.argv[2])
assert len(a.slides)==len(b.slides),(len(a.slides),len(b.slides))
same=0
for i,(x,y) in enumerate(zip(a.slides,b.slides),1):
    nx=x.notes_slide.notes_text_frame.text; ny=y.notes_slide.notes_text_frame.text
    T=lambda s: [sh.text_frame.text for sh in s.shapes if sh.is_placeholder]; tx=T(x); ty=T(y)
    if nx==ny and tx==ty: same+=1
    else: print('ROZNICA slajd',i, nx==ny, tx==ty)
print(f'notatki i tytuly identyczne {same}/{len(a.slides)}')
