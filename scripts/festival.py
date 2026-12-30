"""Original pen skeletons for Mochi and Raijin. Coordinates run up from the baseline.

A slash lifts the pen. ~ indicates a flowing stroke, ! a light stroke.
A point on its own is a hand-drawn tittle. The families share a writing
grid but use different pens, joins, rhythm, stress and letter variants.
"""
from math import hypot
import unicodedata


def festival(design, thunder):
    d = design
    r = (55 + d.t * 21 if thunder else 40 + d.t * 22)
    bx = 62 if thunder else 66
    by = 61 if thunder else 64
    side = r + (45 if thunder else 48)
    shear = .155 if thunder else .032
    d.x = round(7 * by + 2 * r)

    def finish(width, ch, shift=0):
        # Diagonal baseline accents stop short of the next letter.
        d.shapes = [(h, [(side + x + shear * (y - 320) + (0 if thunder else 12 * (1-((y-300)/350)**2)) + shift, y + r +
                              (.06 if thunder else .025) * (x - width * bx / 2), on)
                          for x, y, on in path]) for h, path in d.shapes]
        d.save(ch, width * bx + 2 * side)

    def mark(x, y, rad):
        if thunder:
            d.path((x-rad*1.3, y-rad), (x-rad*.68, y+rad),
                   (x+rad*1.32, y+rad*1.25), (x+rad*.5, y-rad*.82))
        else:
            # Tiny heart, the same asymmetric lobes as the festival stickers.
            s = rad * 1.45
            d.path((x,y-s), (x-2*s,y+.42*s,x-.62*s,y+1.45*s,x,y+.5*s),
                   (x+.55*s,y+1.55*s,x+2.07*s,y+.66*s,x,y-s))

    def stroke(text, yscale, start=True, end=True):
        flow, thin = '~' in text, '!' in text
        a = list(map(float, text.strip().lstrip('~!').split()))
        assert len(a) % 2 == 0, text
        pts = [(x * bx, y * by * yscale) for x,y in zip(a[::2], a[1::2])]
        radius = r * (.77 if thin else 1)
        if not flow and len(pts)>2:
            # Split hard turns so diagonals keep the full pen width.
            xy=list(zip(a[::2],a[1::2]))
            closed=xy[0]==xy[-1]
            for idx,((x,y),(u,v)) in enumerate(zip(xy,xy[1:])):
                stroke(('!' if thin else '')+f'{x} {y} {u} {v}',yscale,idx==0 and not closed,idx==len(xy)-2 and not closed)
            return
        if len(pts) == 1:
            mark(*pts[0], radius * 1.1)
            return
        closed = pts[0] == pts[-1]
        if closed:
            pts.pop()
        # Subdivision softens shoulders. Raijin leaves deliberate facets.
        for _ in range((1 if thunder else 2) if flow else 0):
            rounded = [] if closed else [pts[0]]
            for (x,y),(u,v) in zip(pts,pts[1:] + (pts[:1] if closed else [])):
                rounded.extend([(.75*x+.25*u,.75*y+.25*v),(.25*x+.75*u,.25*y+.75*v)])
            pts = rounded if closed else rounded + [pts[-1]]

        def normal(a,b):
            u,v = b[0]-a[0], b[1]-a[1]
            z = hypot(u,v)
            return -v/z, u/z

        left, right = [], []
        for i,(x,y) in enumerate(pts):
            p = normal(pts[i-1],pts[i]) if i or closed else normal(pts[0],pts[1])
            q = normal(pts[i],pts[(i+1)%len(pts)]) if closed or i<len(pts)-1 else p
            # Limit the mitre on the steep joints in Ж, W and М.
            u,v = p[0]+q[0],p[1]+q[1]
            z = max(.001,hypot(u,v))
            u,v = u/z,v/z
            width = radius * (1 - (.29 if thunder else .065)*v*v)
            width /= max(.72,u*p[0]+v*p[1])
            dx,dy = u*width,v*width
            left.append((x+dx,y+dy))
            right.append((x-dx,y-dy))
        def cap(a,b,free):
            x,y = a
            u,v = b
            dx,dy = (y-v)/2,(u-x)/2
            if thunder:
                if not free:
                    return [(x+dx*.5, y+dy*.5), (u+dx*.5,v+dy*.5), b]
                return [(x+dx*.34,y+dy*.34),(u+dx*.97,v+dy*.97),b]
            return [(x+dx,y+dy,(x+u)/2+dx,(y+v)/2+dy),(u+dx,v+dy,u,v)]

        if closed:
            # Closed loops need opposite winding on their counters.
            def area(c):
                return abs(sum(x*v-y*u for (x,y),(u,v) in zip(c,c[1:]+c[:1])))
            outer,inner = sorted((left,right), key=area, reverse=True)
            d.path(*outer)
            d.path(*inner,hole=True)
        else:
            d.path(*left,*cap(left[-1],right[-1],end),*right[-2::-1],*cap(right[0],left[0],start))

    def draw(ch,width,strokes,scale=1,shift=0):
        for text in strokes.split('/'):
            stroke(text,scale)
        finish(width,ch,shift)

    def both(ch,width,strokes,lower=None):
        draw(ch,width,strokes)
        if lower:
            draw(lower,width*.89,strokes,.7)
            w,shapes=d.glyphs[lower[0]]
            for letter in lower:
                d.glyphs[letter]=(w,[(hole,[(side+(x-side)*.89,y,on) for x,y,on in c])
                                    for hole,c in shapes])

    # Uppercase. The horizontal beams rise at the outer stroke, the
    # pitched roof and bell mouth recur in the lowercase Cyrillic.
    bowl = '~3.8 10.2 6.5 10 7.6 7.4 7.6 2.4 6 0 3.8 -.2 1 0 0 3 0 7 1.1 10 3.8 10.2'
    both('ОO',7.6,bowl)
    draw('Q',8,bowl+'/4.6 2.8 8 -.5')
    arch = '0 0 3.4 10 4.5 10 8 0' if thunder else '~0 0 2.9 9.3 4 10.8 5 9.3 8 0'
    draw('АA',8,arch+('/!.9 3 7.7 4' if thunder else '/!~1 3.1 3.7 2.8 7 3.2'))
    both('Л',8,arch,'л')
    both('П',7,'0 0 0 9.7 7 10 7 0','п')
    both('НH',7,'0 0 0 10/7 10 7 0/0 4.6 7 5.4','н')
    both('И',7,'0 10 0 0 7 10 7 0','и')
    draw('N',7,'0 0 0 10 7 0 7 10')
    both('МM',9,'0 0 .35 10 4.4 3 8.7 10 9 0','м')
    draw('EЕ',6,'6 10 0 9.8 0 0 6.1 .2/!0 4.8 4.6 5.3')
    draw('F',6,'6 10 0 9.8 0 0/0 4.6 4.6 5')
    both('Г',6,'6 10 0 9.6 0 0','г')
    draw('IІ',4,'0 9.8 4 10/2 10 2 0/0 0 4 .2')
    draw('L',6,'0 10 0 0 6 .4')
    both('TТ',7.6,'0 9.7 7.6 10/3.8 9.7 3.8 0','т')
    draw('D',7,'0 0 0 10/~0 10 4.8 10 7 8 7 3 5 0 0 0')
    top = '~0 9.9 5 10.4 6.8 9 6.6 6.1 4 5 0 4.7'
    bottom = '~0 4.8 4.7 5.2 7 4 7 1 4.5 -.1 0 0'
    draw('PР',6.5,'0 0 0 10/'+top.replace('5 0 4.7','4.4 0 4.1'))
    draw('R',7,'0 0 0 10/'+top+'/3 5 7 0')
    both('BВ',7,'0 0 0 10/'+top+'/'+bottom,'в')
    draw('Б',7,'0 0 0 9.8 6 10/'+bottom)
    both('Ь',7,'0 0 0 10/'+bottom,'ь')
    both('Д',9,'0 -1.7 0 0 9 0 9 -1.7/1 0 2.6 9.8 7 10 7 0','д')
    both('KК',7,'0 0 0 10/6.6 10 1 4.6 7 0','к')
    both('Ж',11,'0 10 4.9 5 0 0/5.5 10 5.5 0/11 10 6.1 5 11 0','ж')
    both('XХ',7,'0 10 7 0/0 0 7 10','xх')
    draw('Y',7.6,'0 10 3.8 5 7.6 10/3.8 5 3.8 0')
    both('V',7,'0 10 3.5 0 7 10','v')
    both('W',10,'0 10 2.3 0 5 6.6 7.6 0 10 10','w')
    draw('У',7,'0 10 3.8 4/~7 10 3 1 1 0 0 0')
    draw('U',7,'~0 10 0 2 1.6 -.1 5.3 -.1 7 2 7 10')
    both('Z',6.8,'0 9.6 6.8 10 0 0 6.8 .3','z')
    draw('JЈ',6,'~0 2 1.5 0 5 0 6 2 6 10/!2 9.8 6 10')
    curve = '~7 8.6 5.5 10.2 2 10 0 7.6 0 2.7 1.5 .1 5.5 -.2 7 1.5'
    draw('CС',7,curve)
    draw('G',7,curve+'/7 1.6 7 4.9 4.2 4.7')
    both('Э',7,'~0 8.6 1.5 10.2 5 10 7 7.6 7 2.7 5.5 .1 1.5 -.2 0 1.5/!3 4.8 7 5.2','э')
    both('З',6.6,'~0 8.5 2 10.3 6 10 6.6 7.6 5 5.5 2.3 5/~2.4 5 5.8 5.2 7 3.4 6 0 1.6 -.1 0 1.4','з')
    both('SЅ',6.7,'~6.5 8.9 5.2 10.2 1.2 10 0 8 .8 6 5.9 4.2 7 2.5 5.5 .1 1.8 -.2 0 1.3','sѕ')
    both('Я',7,'7 0 7 10/~7 10 2.5 10 0 8.5 0 5.5 2 4.5 7 4.5/4 4.5 0 0','я')
    both('Ц',8.5,'0 10 0 0 8.5 0 8.5 -1.7/6.6 10 6.6 0','ц')
    both('Ш',10,'0 10 0 0 10 0 10 10/5 10 5 0','ш')
    both('Щ',11.4,'0 10 0 0 11.4 0 11.4 -1.7/5 10 5 0/9.5 10 9.5 0','щ')
    both('Ч',7,'~0 10 0 5.2 2.7 3.8 7 5/7 10 7 0','ч')
    both('Ъ',8.5,'0 9.8 2 10 2 0/~2 4.8 7 5.2 8.5 4 8.5 1 6 -.1 2 0','ъ')
    both('Ы',10,'0 0 0 10/'+bottom+'/10 10 10 0','ы')
    both('Ю',11,'0 0 0 10/0 5 4 5/~7.5 10 11 10 11 0 7.5 0 4 0 4 10 7.5 10','ю')
    draw('Ф',10,'~5 8.8 10 8.8 10 1.2 5 1.2 0 1.2 0 8.8 5 8.8/5 10.5 5 -.4')
    draw('ф',9,'~4.5 7 9 7 9 0 4.5 0 0 0 0 7 4.5 7/4.5 10 4.5 -2.8')

    # Lowercase and numerals. The hooked descenders turn back like a
    # brush lifting off a festival placard.
    loop = '~3 7.1 5.5 7 6 4.7 6 1 4.2 -.1 1 -.1 0 2 0 5.3 1.3 7 3 7.1'
    draw('oо',6,loop)
    draw('cс',5.8,'~5.7 6 4.6 7.2 1 7 0 4.5 0 1.5 2 -.2 4.5 .1 5.7 1.1')
    draw('eе',6,'~.3 3.2 6 3.8 5.7 6.9 2.2 7.3 0 5.8 0 1.5 2 -.2 4.5 0 5.7 .9')
    shoulder = '~0 4 1.5 7 4.8 7.2 5.7 5.5 5.7 0'
    draw('n',5.7,'0 0 0 7/'+shoulder)
    draw('h',5.7,'0 0 0 10.6/'+shoulder)
    draw('m',9.4,'0 0 0 7/~0 4 1 7 4.7 7 4.7 4.6 4.7 0/~4.7 4 6 7 9.4 7 9.4 4.6 9.4 0')
    draw('u',5.8,'~0 7 0 1 1.6 -.2 4.5 .3 5.8 3/5.8 7 5.8 0')
    draw('r',4.5,'0 7 0 0/~0 3.2 2 7 4.5 7')
    draw('pр',6,loop+'/0 7 0 -2.9')
    draw('b',6,loop+'/0 10.6 0 0')
    draw('d',6,loop+'/6 10.6 6 0')
    draw('q',6,loop+'/6 7 6 -2.9')
    draw('g',6,loop+'/~6 7 6 -2.8 2 -3.1 .8 -2.1')
    draw('aа',6,loop+('/6 7 6 0' if thunder else '/~6 6.8 5.7 1 6.5 0'))
    draw(['a.ss01','uni0430.ss01'],6,'~.6 6.1 2.5 7.2 6 7 6 4 6 0/~6 3.9 1 3.8 0 2 1 -.3 4 0 6 1')
    draw('б',6,loop+'/~0 3 0 9 4.5 9.4 5.6 10.6')
    draw('l',2,'~.3 10.6 .3 0 2 0')
    draw('iі',1,'.5 6.7 .5 0/.5 9.8')
    draw('jј',2,'~1.7 6.7 1.7 -2.8 -.3 -2.8/1.7 9.8')
    draw('k',5.7,'0 10.6 0 0/5.2 7 .5 3.3 5.7 0')
    draw('f',4.4,'~1 0 1 9 2 10.6 4.3 10.6/0 6 4 6.3')
    draw('t',4.4,'~1.4 9 1.4 0 3.2 0 4.4 .5/0 6.4 4 6.8')
    draw('yу',6,'0 7 3 0/~6 7 2 -2.8 .1 -2.9')
    if thunder:
        # Split flashes echo lettering in a manga sound effect.
        both('И',7,'0 10 0 0/0 .3 4.7 6.4 2.4 4.6 7 9.8/7 10 7 0','и')
        draw('N',7,'0 0 0 10/0 9.7 4.7 3.6 2.4 5.4 7 .2/7 0 7 10')
        draw('EЕ',6,'6 10 0 9 0 0 6 .4/!.3 4.4 5 5.7')
        draw('TТ',8,'0 9.3 8 10/4 9.6 3 4.3 5.1 5.3 3.6 0')
        draw('т',6.3,'0 6.5 6.3 7/3.2 6.5 3.2 0')
        draw('AА',8,'0 0 3.8 9.6 5 10 8 0/!1 2 7 4')
        both('Z',7,'0 9 7 10 0 0 7 1/!2 4 6 6','z')
        draw('!',2,'1.6 10 .2 5 1.6 6 .7 3.2/.7 0')
    else:
        draw('m',9.4,'~0 0 0 6 .2 7 1 6.8 4.6 7 4.7 4.6 4.7 0/~4.7 4 6 7 9.4 7 9.4 4.6 9.4 0')
        draw('т',8.6,'~0 0 0 7 2 7.4 4.3 7 4.3 0/~4.3 4.8 5.2 7 8.6 7.3 8.6 0')
        draw('л',6.3,'~-.2 .1 1 .1 2.9 7.6 4.2 7 6.3 0')
        draw('д',7.4,'~0 -1.4 0 0 7.4 0 7.4 -1.5/~.6 .1 2 .5 2.6 7 6 7 6 0')
        draw('к',5.7,'0 7 0 0/~5.3 7 2 3.4 .2 3.3/~1.8 3.4 3.7 3 5.7 0')
        draw('НH',7,'0 0 0 10/7 10 7 0/~0 5 2 4.6 5 4.8 7 5.5')
    figures = [
        '~3.5 10 6.6 10 6.6 0 3.5 0 .4 0 .4 10 3.5 10/!3.5 5',
        '.8 7.3 3.9 10 3.9 0/!.8 0 6.4 .2',
        '~.2 8.2 2 10.2 6 10 7 7 5.8 5.3 0 0/0 0 6.8 .2',
        '~.4 8.5 2 10 6.5 10 6.5 6 2.5 5/~2.5 5 6 5 7 2 5 .1 2 0 .1 1.3',
        '5 0 5 10 0 3 7 3.1',
        '6.5 10 .8 9.8 .4 5/~.4 5 4 6 6.7 5 6.7 1 4 -.2 1 0 0 1.1',
        '~6 9 4 10.4 1 9.4 0 6 0 1 2 0 6 0 7 4 4.5 6 1.1 5 .2 3',
        '0 9.7 6.9 10 2 0/!1.7 4.8 6.4 5',
        '~3.5 10 6.3 10 6.3 5 3.5 5 .7 5 .7 10 3.5 10/~3.5 5 6.9 5 6.9 0 3.5 0 .1 0 .1 5 3.5 5',
        '~.6 1 3 -.3 5 .4 6.6 4 6.6 9 5 10 1 10 0 6 2 4 5.5 5 6.5 7'
    ]
    for i,strokes in enumerate(figures):
        draw(str(i),7,strokes)
    draw('.',1,'.5 0')
    if not thunder:
        draw('!',1,'.5 10 .5 3.2/.5 0')
    draw('?',6,'~0 8 1 10 5.8 10 6 7 3 5 3 3.3/3 0')
    draw(':',1,'.5 5.8/.5 .6')
    draw('…',7,'.5 0/3.5 0/6.5 0')
    draw('♥',9,'~4.5 0 -1 6 1 9 3 9 4.5 7 6 9 8 9 10 6 4.5 0')
    draw('★',10,'5 10 6.4 6.4 10 6.1 7 3.6 8 0 5 2 2 0 3 3.6 0 6.1 3.6 6.4 5 10')
    # The crooked roof of 雷 and the two dango on a skewer in 串.
    draw('雷',11,'!1 10 10 10/!0 5.6 0 8 11 8 11 5.6/!5.5 10 5.5 5/!2.5 6/!8.5 6/!1 3.5 10 3.5 10 -1.5 1 -1.5 1 3.5/!1 1 10 1/!5.5 3.5 5.5 -1.5')
    draw('串',10,'!1 9 9 9 9 6 1 6 1 9/!0 4 10 4 10 1 0 1 0 4/!5 11 5 -1.6')

    # Recompose accented letters on the new skeleton instead of leaving
    # the inherited face in multilingual titles.
    for ch in list(d.glyphs):
        if len(ch)!=1:
            continue
        parts=unicodedata.normalize('NFD',ch)
        if len(parts)!=2:
            continue
        base, accent = parts
        width,paths=d.glyphs[base]
        top=max(y for _,path in paths for x,y,_ in path)
        if base in 'iі':
            paths=paths[:1]
            top=max(y for _,path in paths for x,y,_ in path)
        mid=width/2+shear*(top-320)
        a=min(r*.72,43)
        y=top+85
        if accent=='\u0308':
            for x in [mid-92,mid+92]:
                mark(x,y,a)
        elif accent=='\u0306':
            d.path((mid-133,y+40),(mid,y-26,mid+133,y+40),(mid+126,y-21),(mid,y-103,mid-126,y-21))
        elif accent=='\u030a':
            d.ring(mid-74,y-62,mid+74,y+86,40,40)
        elif accent=='\u0327':
            d.path((mid,20),(mid+85,-95),(mid-55,-175),(mid-94,-137),(mid+5,-77),(mid-56,11))
        elif accent=='\u0302':
            d.path((mid-130,y-42),(mid,y+68),(mid+130,y-42),(mid+60,y-42),(mid,y+1),(mid-60,y-42))
        elif accent=='\u0303':
            d.path((mid-118,y+18),(mid-64,y+78,mid+68,y-28,mid+118,y+28),(mid+118,y-32),(mid+60,y-90,mid-65,y+23,mid-118,y-39))
        else:
            k=1 if accent=='\u0301' else -1
            d.path((mid-92*k,y-39),(mid+19*k,y+61),(mid+109*k,y+61),(mid-34*k,y-39))
        d.shapes=paths+d.shapes
        d.save(ch,width)
