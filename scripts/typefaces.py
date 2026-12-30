"""Draw the eight original Nagi families in 1000-unit coordinates.

Run with Python 3.12 and fonttools[woff] 4.61.1. Only the web fonts are
required at build time. Arguments are the TTF and WOFF2 output folders.
Coordinates are relative to the baseline. No installed fonts are read.
"""

from pathlib import Path
import math
import sys
import tempfile
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.designspaceLib import DesignSpaceDocument, AxisDescriptor, SourceDescriptor
from fontTools import varLib

ROOT = Path(__file__).resolve().parents[1]
H, ASC, DESC = 705, 735, -205


class Design:
    square = False

    def __init__(self, display, weight):
        self.display = display
        self.t = (weight - 400) / 400
        self.x = 488 if display else 524
        self.v = 92 + 59 * self.t if display else 74 + 71 * self.t
        self.h = 28 + 20 * self.t if display else self.v * 0.89
        self.d = self.h * 1.22 if display else self.v * 0.93
        self.flare = 49 if display else 0
        self.ball = 0.61 * self.v if display else 0.45 * self.v
        self.glyphs = {}
        self.shapes = []

    def path(self, *pts, hole=False):
        # End point, quadratic, or cubic. A fixed subdivision keeps both
        # weight masters compatible, even on almost straight segments.
        path = [(*pts[0], True)]
        for seg in pts[1:]:
            if len(seg) == 6:
                x0, y0, _ = path[-1]
                x1, y1, x2, y2, x3, y3 = seg

                def at(t):
                    a = 1 - t
                    return (
                        a**3 * x0 + 3 * a * a * t * x1 + 3 * a * t * t * x2 + t**3 * x3,
                        a**3 * y0 + 3 * a * a * t * y1 + 3 * a * t * t * y2 + t**3 * y3,
                    )

                for k in range(4):
                    a, b = at(k / 4), at((k + 1) / 4)
                    mid = at((k + 0.5) / 4)
                    path.append((2 * mid[0] - (a[0] + b[0]) / 2, 2 * mid[1] - (a[1] + b[1]) / 2, False))
                    path.append((*b, True))
            else:
                if len(seg) == 4:
                    path.append((*seg[:2], False))
                path.append((*seg[-2:], True))
        if path[-1] == path[0]:
            path.pop()
        self.shapes.append((hole, path))

    def oval(self, l, b, r, t, hole=False, shear=0, k=None):
        k = k or (0.567 if self.display else 0.588)
        a = (r - l) / 2
        c = (t - b) / 2
        x = l + a
        y = b + c
        self.path(
            (x + shear, t),
            (x + a * k + shear, t, r, y + c * k, r, y),
            (r, y - c * k, x + a * k - shear, b, x - shear, b),
            (x - a * k - shear, b, l, y - c * k, l, y),
            (l, y + c * k, x - a * k + shear, t, x + shear, t),
            hole=hole,
        )

    def ring(self, l, b, r, t, v=None, h=None, k=None):
        v = v or self.v
        h = h or self.h
        stress = (r - l) * 0.034 if self.display else 0
        self.oval(l, b, r, t, shear=stress, k=k)
        self.oval(l + v, b + h, r - v, t - h, True, shear=-stress * 0.44, k=k)

    def box(self, l, b, r, t):
        self.path((l, b), (l, t), (r, t), (r, b))

    def stroke(self, x, y, u, w, width, ends="flat"):
        dx, dy = u - x, w - y
        a = width / 2
        if ends == "flat" and dy != 0:
            a *= math.hypot(dx, dy) / abs(dy)
            self.path((x - a, y), (x + a, y), (u + a, w), (u - a, w))
        else:
            c = math.hypot(dx, dy)
            i, j = dy * a / c, dx * a / c
            self.path((x - i, y + j), (x + i, y - j), (u + i, w - j), (u - i, w + j))

    def stem(self, l, b, t, v=None, top=True, foot=True, lean=False):
        v = self.v if v is None else v
        r = l + v
        self.box(l, b, r, t)
        if self.display:
            f = self.flare
            q = self.h * 0.72
            if top:
                # Ink catches on the left of the upright.
                if lean:
                    self.path((l - f, t - 24), (r, t + 8), (l, t - 93), (l - 3, t - 42, l - f, t - 43))
                else:
                    self.path(
                        (l - f, t),
                        (r + f, t),
                        (r + f, t - q),
                        (r, t - q, r, t - 77),
                        (l, t - 77),
                        (l, t - q, l - f, t - q),
                    )
            if foot:
                self.path(
                    (l - f, b),
                    (l - f, b + q),
                    (l, b + q, l, b + 72),
                    (r, b + 72),
                    (r, b + q, r + f, b + q),
                    (r + f, b),
                )
        elif top and lean:
            self.path((l, t - 8), (l, t + 6), (r, t - 8))

    def dot(self, x, y, r=None, leaf=False):
        r = r or self.ball
        if leaf or self.display:
            self.path(
                (x - r * 1.06, y),
                (x - 0.22 * r, y + 0.26 * r, x, y + 1.1 * r),
                (x + 0.22 * r, y + 0.26 * r, x + 1.06 * r, y),
                (x + 0.22 * r, y - 0.26 * r, x, y - 1.1 * r),
                (x - 0.22 * r, y - 0.26 * r, x - 1.06 * r, y),
            )
        else:
            # Softly cut rice-grain tittle.
            self.oval(x - r, y - r, x + r, y + r, shear=r * 0.18, k=0.74)

    def beam(self, l, r, t, arch=0, ends="LR", h=None):
        h = h or self.h
        a = (l + r) / 2
        self.path((l, t), (a, t - 2 * arch, r, t), (r, t - h), (a, t - h - 2 * arch, l, t - h))
        if self.display:
            depth = 72 + 0.05 * (r - l)
            if "R" in ends:
                self.path(
                    (r, t + 12),
                    (r + 9, t - depth),
                    (r - 9, t - depth + 4),
                    (r - 35, t - h, r - 99, t - h),
                    (r - 75, t - 9),
                )
            if "L" in ends:
                self.path(
                    (l, t + 12),
                    (l - 9, t - depth),
                    (l + 9, t - depth + 4),
                    (l + 35, t - h, l + 99, t - h),
                    (l + 75, t - 9),
                )

    def tail(self, x, y, direction=1):
        # Downward kick, as on Cyrillic Д, Ц, Щ.
        w = (self.v * 0.74 if self.display else self.v * 0.88) * direction
        self.path(
            (x - w, y + self.h),
            (x, y + self.h),
            (x, y - 119),
            (x - w * 0.56, y - 132),
            (x - w * 0.62, y + 4, x - 1.27 * w, y),
        )

    def save(self, chars, width):
        for ch in chars:
            self.glyphs[ch] = (width, self.shapes)
        self.shapes = []

    def copy(self, ch, x=0, y=0, sx=1, sy=1):
        for hole, c in self.glyphs[ch][1]:
            self.shapes.append((hole, [(x + sx * i, y + sy * j, on) for i, j, on in c]))

    def transform(self, x=0, y=0, sx=1, sy=1):
        self.shapes = [(hole, [(x + sx * i, y + sy * j, on) for i, j, on in c]) for hole, c in self.shapes]

    def build(self):
        D = self.display
        X = self.x
        V = self.v
        h = self.h
        d = self.d
        L = 83 if D else 67
        B = 36 if D else 44
        l = 70 if D else 59
        v = V * 0.94
        th = h * 0.94
        thin = d * 0.96
        stem = self.stem
        path = self.path
        box = self.box
        save = self.save
        copy = self.copy
        dot = self.dot
        stroke = self.stroke
        beam = self.beam
        ring = self.ring
        oval = self.oval
        tail = self.tail

        # Caps. The torii beam and the low, lifted crossbar reappear in
        # the corresponding Cyrillic letters and in the figures.
        ring(B, -11, 734 - B, H + 11)
        save("OО", 734)
        copy("O")
        if D:
            path((277, 96), (468, 170, 510, -126, 775, -64), (779, -84), (558, -225, 454, 36, 279, 74))
        else:
            stroke(429, 188, 683, -34, V * 0.81, "square")
        save("Q", 760)

        def open_c(w, Y, vr, hr, g=False):
            c = w * 0.527
            a = B
            b = w - 31
            # Open counter with a broad, oblique exit.
            path(
                (b, Y * 0.754),
                (c + Y * 0.346, Y * 0.935, c + Y * 0.211, Y + 10, c, Y + 10),
                (c - Y * 0.293, Y + 10, a, Y * 0.796, a, Y * 0.49),
                (a, Y * 0.185, c - Y * 0.279, -10, c, -10),
                (c + Y * 0.208, -10, b - Y * 0.04, Y * 0.104, b, Y * 0.257),
                (b - (hr * 0.84 if D else vr * 0.962), Y * 0.307),
                (c + Y * 0.205, Y * 0.118 + hr * 0.41, c + Y * 0.132, hr - 10, c, hr - 10),
                (a + vr + Y * 0.108, hr - 10, a + vr, Y * 0.245, a + vr, Y * 0.51),
                (a + vr, Y * 0.784, a + vr + Y * 0.122, Y + 10 - hr, c, Y + 10 - hr),
                (c + Y * 0.117, Y + 10 - hr, b - vr, Y * 0.87 - hr * 0.29, b - vr * 0.87, Y * 0.71),
                (b, Y * 0.754),
            )
            if D:
                path((b - 5, Y * 0.733), (b - 10, Y + 5), (b - 90, Y * 0.906), (b - vr * 0.87, Y * 0.71))

        open_c(681, H, V, h)
        save("CС", 681)
        open_c(689, H, V, h, True)
        box(387, H * 0.40, 658, H * 0.40 + h)
        stem(658 - V, 63, H * 0.40, V, False, False)
        save("G", 703)

        def archA(w, Y, bar=True):
            # Measured at the outside feet and the centre of the apex.
            m = w * 0.515
            left = (57 if D else 44) + d * 0.26
            right = w - (56 if D else 43) - V * 0.29
            tip = Y + (9 if D else 0)
            stroke(left, 0, m - (0 if D else V * 0.16), tip, d * 0.95)
            stroke(m + (0.24 * V if D else 0.13 * V), tip, right, 0, V * 0.96)
            if bar:
                # A shallow wave, like the horizon in the cover artwork.
                z = Y * 0.32
                x = left + (m - left) * 0.31
                r = right - (right - m) * 0.31
                k = 44 if D else 20
                path(
                    (x - 13, z),
                    (x + (r - x) * 0.36, z + k, m + 28, z - k, r + 6, z + 9),
                    (r + 6, z + 9 - h * 0.95),
                    (m + 28, z - k - h * 0.85, x + (r - x) * 0.36, z + k - h, x - 13, z - h),
                )
            if D:
                path((left - 62, 0), (left - 62, 22), (left - 21, 24, left, 81), (left + 66, 0))
                path((right - 0.85 * V, 0), (right + 0.79 * V, 0), (right + 0.79 * V, 22), (right, 22, right, 99))

        archA(686, H)
        save("AА", 686)
        for chars, w, n in [("HН", 710, 0), ("П", 701, 1), ("И", 726, 2), ("N", 716, 3)]:
            e = w - L - V
            stem(L, 0, H, V, n != 1)
            stem(e, 0, H, V, n != 1)
            if n == 0:
                beam(L + V * 0.5, e + 0.5 * V, 365 + h / 2, 15 if D else 0, "")
            if n == 1:
                beam(L, L + V + e - L, H, 8 if D else 0, "")
            if n == 2:
                stroke(L + V * 0.59, 0, e + V * 0.42, H, d)
            if n == 3:
                stroke(L + V * 0.46, H, e + V * 0.58, 0, V * 0.83)
            save(chars, w)
        # Uprights of the wide M remain slender next to the inner diagonals.
        for y, w, chars in [(H, 865, "MМ"), (X, 746, "м")]:
            a = L if y == H else l
            ac = d if D else v
            e = w - a - v
            mid = w * 0.507
            stem(a, 0, y, ac, False)
            stem(e, 0, y, v, False)
            stroke(a + v * 0.47, y, mid, 0, v * 0.97)
            stroke(mid, 0, e + v * 0.48, y, thin)
            if D:
                box(a - 46, y - h, a + v, y)
                box(e, y - h, w - a + 46, y)
            save(chars, w)
        for chars, w, low in [("EЕ", 604, True), ("F", 568, False), ("Г", 536, False)]:
            stem(L, 0, H, V, False, not low)
            beam(L, w - 49, H, 9 if D else 0, "R")
            if chars != "Г":
                box(L + V * 0.5, 355 - h * 0.44, w - 97, 355 + h * 0.56)
                if D:
                    box(w - 103, 292, w - 82, 424)
            if low:
                beam(L, w - 43, h, -8 if D else 0, "")
                if D:
                    path((w - 132, h), (w - 60, h, w - 39, 124), (w - 21, 123), (w - 43, 0))
            save(chars, w)
        stem(L, 0, H)
        save("IІ", 2 * L + V)
        stem(L, 0, H, V, True, False)
        beam(L, 525, h, -6 if D else 0, "")
        if D:
            path((433, h), (507, h, 525, 130), (545, 133), (525, 0))
        save("L", 563)

        # A bowed lintel on T is Tsuki's signature.
        def tee(w, Y, vr):
            stem((w - vr) * 0.5, 0, Y - h * 0.54, vr, False)
            beam(26, w - 26, Y, 24 if D else 7, "LR", h * 1.10 if D else h)

        tee(601, H, V)
        save("TТ", 601)

        def bowl(x, b, r, t, vr, hr):
            m = (t + b) / 2
            deep = (r - x) * 0.55
            path(
                (x, t),
                (r - deep * 0.55, t, r, m + (0.5 * (t - m)), r, m),
                (r, m - 0.62 * (m - b), r - deep * 0.54, b, x, b),
                (x, b + hr),
                (r - vr - 0.33 * deep, b + hr, r - vr, m - 0.47 * (m - b), r - vr, m),
                (r - vr, m + 0.51 * (t - m), r - vr - 0.34 * deep, t - hr, x, t - hr),
            )

        stem(L, 0, H, V, False, False)
        box(L, H - h, 301, H)
        box(L, 0, 301, h)
        path(
            (291, H),
            (534, H, 674, 600, 674, H / 2),
            (674, 120, 548, 0, 291, 0),
            (291, h),
            (488, h, 674 - V, 135, 674 - V, H / 2),
            (674 - V, 573, 484, H - h, 291, H - h),
        )
        save("D", 717)

        def belly(x, mid, r, y, vr, hr):
            box(x, mid, x + 30, y)
            bowl(x + 24, mid, r, y, vr, hr)

        def bowls(a, Y, w, vr, hr, kind):
            stem(a, 0, Y, vr, False, kind in ("P", "R"))
            x = a + vr - 3
            if kind in ("P", "R"):
                b = Y * 0.389
                end = w - 37 if kind == "P" else w - 74
                belly(x, b, end, Y, vr, hr)
                if kind == "R":
                    p = w * 0.43
                    if D:
                        path(
                            (p, b + 8),
                            (p + 190, b + 16, w - 159, 9, w, 14),
                            (w, -4),
                            (w - 242, -47, p + 116, b - 9, p - 12, b - 12),
                        )
                    else:
                        stroke(p + 48, b + 15, w - 57 - vr * 0.38, 0, vr * 0.98)
            else:
                y = Y * 0.52
                if kind == "B":
                    belly(x, y - hr * 0.5, w - 75, Y, vr * 0.94, hr * 0.94)
                elif kind == "Be":
                    beam(a, w - 77, Y, 7 if D else 0, "R")
                belly(x, 0, w - 40, y + hr * 0.5, vr, hr)

        for chars, w, kind in [
            ("PР", 629, "P"),
            ("R", 670, "R"),
            ("BВ", 642, "B"),
            ("Б", 620, "Be"),
            ("Ь", 615, "soft"),
        ]:
            bowls(L, H, w, V, h, kind)
            save(chars, w)

        def de_el(Y, w, vr, hr, a, kind):
            base = kind == "D"
            shift = 49 if base else 0
            r = w - a - vr - shift
            left = 165 + shift if Y == H else 126 + shift
            stem(r, 0, Y, vr, False, not base)
            beam(left, r + vr, Y, 10 if D else 0, "", hr)
            foot = 56 + shift
            f = hr if D else vr
            path(
                (left, Y),
                (left + f, Y),
                (left + f, Y * 0.27, left + f - 35, -4, foot, -4),
                (foot, hr),
                (left - 30, hr, left, Y * 0.36, left, Y),
            )
            if base:
                box(37, 0, w - 37, hr)
                tail(37, 0, -1)
                tail(w - 37, 0)
            elif D:
                oval(9, -7, foot + 40, 90)
            else:
                box(13, -4, foot, hr)

        for y, w, vr, hr, a, chars in [
            (H, 680, V, h, L, "Л"),
            (H, 761, V, h, L, "Д"),
            (X, 577, v, th, l, "л"),
            (X, 644, v, th, l, "д"),
        ]:
            de_el(y, w, vr, hr, a, chars in "Дд" and "D" or "L")
            save(chars, w)

        def curved_leg(x, Y, w, vr, hr):
            # A brush-cut upper arm and a fuller leg, used in К and Ж.
            mid = Y * 0.49
            if D:
                path(
                    (x, mid - 4),
                    (x + 145, mid - 4, w - 176, Y + 7, w - 20, Y + 7),
                    (w - 40, Y - 90),
                    (w - 183, Y - 42, x + 192, mid - hr, x, mid - hr),
                )
                path(
                    (x, mid),
                    (x + 270, mid + 45, w - 199, 24, w - 9, 14),
                    (w - 8, -4),
                    (w - 280, -49, x + 209, mid - 23, x, mid - hr - 1),
                )
            else:
                path(
                    (x, mid + hr * 0.4),
                    (x + 187, mid + hr * 0.4, w - 220, Y, w - 58, Y),
                    (w - 28, Y),
                    (w - 28, Y - hr),
                    (w - 51, Y - hr),
                    (w - 155, Y - hr, x + 219, mid - hr * 0.56, x, mid - hr * 0.56),
                )
                foot = w - 63 - vr * 0.25
                anchor = x + (w - x) * 0.26
                path(
                    (anchor - vr * 0.59, mid - hr * 0.15),
                    (anchor + vr * 0.4, mid + hr * 0.81),
                    (foot + vr * 0.58, 0),
                    (foot - vr * 0.58, 0),
                )

        for y, w, a, vr, hr, chars in [
            (H, 662, L, V, h, "KК"),
            (X, 549, l, v, th, "к"),
            (X, 898, l, v * 0.94, th, "ж"),
            (H, 1050, L, V * 0.94, h, "Ж"),
        ]:
            twin = chars in ("Ж", "ж")
            x = (w - vr) * 0.5 if twin else a
            curved_leg(x + vr - 8, y, w, vr, hr)
            if twin:
                a1 = self.shapes
                self.shapes = a1 + [(hole, [(w - i, j, on) for i, j, on in c]) for hole, c in a1]
            stem(x, 0, y, vr, True, True, y == X)
            save(chars, w)

        def cross(w, Y, vr, hr):
            stroke(65 + vr * 0.19, Y, w - 65 - vr * 0.19, 0, vr)
            stroke(55 + hr * 0.28, 0, w - 55 - hr * 0.28, Y, hr)
            if D:
                for x, y in [(64, Y), (w - 64, 0), (53, 0), (w - 53, Y)]:
                    box(x - 52, y - h if y else 0, x + 52, y if y else h)

        cross(651, H, V, d)
        save("XХ", 651)
        cross(535, X, v, thin)
        save("xх", 535)

        def fork(w, Y, vr, hr, ch):
            if ch == "Y":
                stem((w - vr) / 2, 0, Y * 0.46, vr, False)
                stroke(69 + vr * 0.19, Y, w / 2, Y * 0.398, vr)
                stroke(w - 58 - hr * 0.15, Y, w / 2, Y * 0.398, hr)
            elif ch == "V":
                stroke(51 + vr * 0.28, Y, w * 0.52, 0, vr)
                stroke(w - 50 - hr * 0.16, Y, w * 0.52, 0, hr)
            else:
                a = w * 0.29
                m = w * 0.755
                stroke(46 + vr * 0.27, Y, a, 0, vr * 0.95)
                stroke(a, 0, w * 0.496, Y, hr)
                stroke(w * 0.496, Y, m, 0, vr * 0.95)
                stroke(m, 0, w - 46 - hr * 0.19, Y, hr)
            if D:
                box(3, Y - h, 166, Y)
                box(w - 130, Y - h, w - 7, Y)

        fork(662, H, V, d, "Y")
        save("Y", 662)
        fork(676, H, V, d, "V")
        save("V", 676)
        fork(941, H, V, d, "W")
        save("W", 941)
        fork(560, X, v, thin, "V")
        save("v", 560)
        fork(777, X, v, thin, "W")
        save("w", 777)
        for y, w, vr, hr, chars in [(H, 663, V, d, "У"), (X, 551, v, thin, "yу")]:
            base = 0 if y == H else DESC
            p = w * 0.56
            path(
                (17, y),
                (17 + vr * 1.09, y),
                (p + hr * 0.27, y * 0.21 + 3),
                (p - hr * 0.43, y * 0.21 - 10),
                (p - vr * 0.78, y * 0.21 + 4),
            )
            path(
                (w - 38 - hr, y),
                (w - 32, y),
                (p + hr * 0.5, y * 0.21),
                (w * 0.39, base - 18, 155, base - 26, 53, base + 2),
                (58, base + (86 if D else hr)),
                (175, base - 8, p - hr * 0.7, y * 0.20),
                (w - 38 - hr, y),
            )
            if D:
                box(7, y - h, 158, y)
            save(chars, w)

        def valley(w, Y, vr, hr, a, b=0, join=False):
            r = w - a
            stem(a, Y * 0.36, Y, vr, True, False)
            stem(r - (hr if D else vr), Y * 0.36, Y, hr if D else vr, True, False)
            ri = r - (hr if D else vr)
            path(
                (a, Y * 0.38),
                (a, -6, w * 0.37, -10, w * 0.5, -10),
                (w * 0.704, -10, r, Y * 0.109, r, Y * 0.38),
                (ri, Y * 0.38),
                (ri, Y * 0.14, w * 0.65, hr - 10, w * 0.53, hr - 10),
                (w * 0.38, hr - 10, a + vr, Y * 0.10, a + vr, Y * 0.38),
            )

        valley(706, H, V, h, L)
        save("U", 706)
        for y, w, vr, hr, chars in [(H, 600, V, h, "Z"), (X, 506, v, th, "z")]:
            beam(49, w - 45, y, 0, "L", hr)
            beam(39, w - 38, hr, 0, "", hr)
            path((w - 45 - vr * 1.09, y - hr + 4), (w - 45, y - hr + 4), (39 + vr * 1.09, hr - 4), (39, hr - 4))
            if D:
                path((w - 113, hr), (w - 56, hr, w - 30, 112), (w - 19, 0), (w - 69, 0))
            save(chars, w)

        # Lower case, with open counters and a softly squared outside.
        ring(B, -10, 594 - B, X + 10, v, th)
        save("oо", 594)
        open_c(541, X, v, th)
        save("cс", 541)

        def eform(w, Y, vr, hr):
            x = w * 0.51
            a = B
            b = w - 36
            mid = Y * 0.47
            path(
                (b, mid),
                (b, Y * 0.855, x + Y * 0.294, Y + 9, x, Y + 9),
                (x - Y * 0.273, Y + 9, a, Y * 0.80, a, Y * 0.48),
                (a, Y * 0.166, x - Y * 0.244, -10, x, -10),
                (x + Y * 0.2, -10, b - 24, Y * 0.09, b, Y * 0.223),
                (b - (hr if D else vr), Y * 0.262),
                (x + Y * 0.135, hr - 10, x, hr - 10),
                (a + vr + Y * 0.128, hr - 10, a + vr, Y * 0.16, a + vr, mid),
            )
            path(
                (a + vr + 1, mid + hr * 0.83),
                (a + vr + 6, Y * 0.825, x - Y * 0.135, Y + 9 - hr, x, Y + 9 - hr),
                (b - vr - 30, Y + 9 - hr, b - vr, mid + hr * 0.83),
                hole=True,
            )

        eform(564, X, v, th)
        save("eе", 564)

        def shoulder(a, b, vr, hr, Y):
            # Shoulder joins are lighter at the stem.
            mid = Y * 0.61
            join = hr * 0.79
            path(
                (a - 6, mid),
                (a - 6, Y * 0.83, a + 62, Y + 10, (a + b) / 2 + 18, Y + 10),
                (b - 58, Y + 10, b, Y * 0.86, b, mid),
                (b - vr, mid),
                (b - vr, Y * 0.85, b - vr - 43, Y + 10 - hr, (a + b - vr) * 0.5 + 6, Y + 10 - hr),
                (a + join + 52, Y + 10 - hr, a + join, Y * 0.85, a + join, mid),
            )

        def en(a, b, vr, hr, Y):
            stem(b - vr, 0, Y * 0.625, vr, False)
            shoulder(a + vr - hr * 0.86, b, vr, hr, Y)

        for char, w, asc in [("n", 588, X), ("h", 588, ASC), ("m", 876, X), ("u", 588, X)]:
            stem(l, 0, asc, v, True, True, True)
            if char != "m":
                en(l, w - l, v, th, X)
            else:
                mid = (w + v) * 0.5
                en(l, mid, v, th, X)
                en(mid - v, w - l, v, th, X)
            if char == "u":
                self.transform(w, X, -1, -1)
            save(char, w)
        stem(l, 0, X, v, True, True, True)
        path(
            (l + v - th, 260),
            (l + v - th, 425, 201, X + 15, 359, X + 6),
            (353, X - v - 10),
            (220, X - v + 16, l + v, 401, l + v, 260),
        )
        if D:
            oval(271, X - 95, 371, X + 8)
        save("r", 383)

        def loopletter(w, asc, desc):
            stem(l, desc, asc, v, True, True, True)
            # Broad vertical on the outside, open white join at the left.
            a = l + v - th * 0.82
            r = w - B
            x = (r + a) / 2
            y = X / 2
            path(
                (a, y),
                (a, y + X * 0.29, x - X * 0.27, X + 10, x + 12, X + 10),
                (x + X * 0.309, X + 10, r, y + X * 0.288, r, y),
                (r, y - X * 0.297, x + X * 0.30, -10, x + 12, -10),
                (x - X * 0.27, -10, a, y - X * 0.265, a, y),
            )
            i = l + v - 1
            c = (i + r - v) * 0.5
            path(
                (i, y),
                (i, y + 0.273 * X, c - 0.227 * X, X + 10 - th, c, X + 10 - th),
                (c + 0.23 * X, X + 10 - th, r - v, y + 0.26 * X, r - v, y),
                (r - v, y - 0.27 * X, c + 0.229 * X, th - 10, c, th - 10),
                (c - 0.227 * X, th - 10, i, y - 0.27 * X, i, y),
                hole=True,
            )

        loopletter(618, X, DESC)
        save("pр", 618)
        loopletter(618, ASC, 0)
        save("b", 618)
        copy("b", 618, 0, -1, 1)
        save("d", 618)
        copy("p", 618, 0, -1, 1)
        save("q", 618)
        # Single storey option for a (OpenType ss01).
        loopletter(618, X, 0)
        self.transform(618, 0, -1, 1)
        save(["a.round"], 618)
        loopletter(618, X, 0)
        self.shapes = self.shapes[-2:]
        self.transform(618, 0, -1, 1)
        stem(618 - l - v, 0, X, v, True, False, True)
        path(
            (618 - l - v, 55),
            (618 - l - v, -61, 470, DESC + th - 3, 296, DESC + th - 3),
            (212, DESC + th - 3, 162, DESC + th + 31, 136, DESC + th + 67),
            (69 if D else 54, DESC + 86),
            (115, DESC + 14, 201, DESC - 7, 291, DESC - 7),
            (500, DESC - 7, 618 - l, DESC + 64, 618 - l, 55),
        )
        save("g", 618)
        # Double-storey a with a growing terminal and a generous aperture.
        a = 559 - l
        i = a - v
        x = 273
        mid = X * 0.56
        path(
            (65, X * 0.737),
            (87, X * 0.914, 185, X + 10, x + 9, X + 10),
            (442, X + 10, a, X * 0.849, a, X * 0.625),
            (a, 0),
            (i + 9, 0),
            (i - 3, mid),
            (i, X * 0.819, i - 25, X + 10 - th, x, X + 10 - th),
            (200, X + 10 - th, 142, X * 0.813, 143, X * 0.691),
        )
        if D:
            oval(56, X * 0.66, 153, X * 0.66 + 101)
            path((i + 1, 78), (a, 77), (a + 4, 9, 548, 37), (551, 19), (475, -28, i, 1, i + 1, 78))
        path(
            (i + 14, mid + 44),
            (i - 27, mid - 39, 40, mid + 72, 40, 150),
            (40, 40, 122, -10, 225, -10),
            (332, -10, i + 15, 63, i + 19, 178),
            (i + 14, mid + 44),
        )
        path(
            (i, mid - 20),
            (i - 54, mid - th * 0.77, 40 + v, mid - th + 23, 40 + v, 148),
            (40 + v, th - 1, 191, th - 10, 242, th - 10),
            (i - 56, th - 10, i, th + 34, i, 188),
            (i, mid - 20),
            hole=True,
        )
        save("aа", 559)

        def snake(w, y, vr, hr):
            a = w * 0.5
            k = vr * 0.86 if D else vr
            r = w - 40
            path(
                (r - 7, y * 0.73),
                (r - 22, y * 0.927, a + y * 0.182, y + 10, a, y + 10),
                (a - y * 0.221, y + 10, 48, y * 0.91, 48, y * 0.73),
                (48, y * 0.371, r - k, y * 0.49, r - k, y * 0.209),
                (r - k, hr + 18, a + 59, hr - 10, a, hr - 10),
                (a - 73, hr - 10, 57 + k, hr + 23, 34 + k, y * 0.287),
                (36, y * 0.25),
                (57, y * 0.073, a - y * 0.201, -10, a, -10),
                (a + y * 0.254, -10, r, y * 0.115, r, y * 0.267),
                (r, y * 0.64, 48 + k, y * 0.546, 48 + k, y * 0.798),
                (48 + k, y - hr + 1, a - 68, y + 10 - hr, a, y + 10 - hr),
                (a + 89, y + 10 - hr, r - k - 18, y - hr - 23, r - k, y * 0.694),
            )
            if D:
                path((r - 8, y * 0.73), (r - 14, y + 3), (r - 125, y - 42), (r - k, y * 0.694))
                path((37, y * 0.25), (35, 4), (158, 39), (34 + k, y * 0.287))

        snake(626, H, V, h)
        save("SЅ", 626)
        snake(503, X, v, th)
        save("sѕ", 503)
        for chars, top in [("l", ASC), ("iі", X)]:
            stem(l, 0, top, v, True, True, True)
            w = l * 2 + v
            if top == X:
                dot(w / 2, 671, v * 0.556)
            save(chars, w)

        def hook(x, b, t, vr, hr):
            stem(x, b + 182, t, vr, True, False, True)
            path(
                (x, b + 185),
                (x, b + hr + 12, x - 28, b + hr - 3, x - 121, b + hr - 3),
                (x - 130, b - 2),
                (x + vr, b - 29, x + vr, b + 128, x + vr, b + 185),
            )
            if D:
                oval(x - 148, b - 5, x - 67, b + 78)

        hook(260, -9, H, V, h)
        save("JЈ", 260 + L + V)
        hook(73, DESC, X, v, th)
        dot(73 + v / 2, 671, v * 0.556)
        save("jј", 73 + l + v)
        stem(l, 0, ASC, v, True, True, True)
        stroke(l + v - 14, 188, 439, X, thin, "square")
        stroke(253, 301, 461 - v * 0.11, 0, v)
        if D:
            box(325, X - th, 532, X)
        save("k", 546)
        a = 105
        stem(a, 0, 543, v, False)
        path(
            (a, 539),
            (a, 679, 160, ASC + 6, 365, ASC + 3),
            (369, ASC - th - 6),
            (a + v + 31, ASC - th + 19, a + v, 672, a + v, 539),
        )
        if D:
            oval(292, ASC - 84, 391, ASC + 4)
        beam(19, 345, X, 8 if D else 0, "", th)
        save("f", 406 if D else 389)
        a = 98
        path(
            (a, 665),
            (a + v, 681),
            (a + v, 158),
            (a + v, th, a + v + 14, th - 15, 334, th + 2),
            (342, 9),
            (112, -52, a, 54, a, 177),
        )
        beam(13, 332, X, 8 if D else 0, "", th)
        save("t", 373)
        # Additional Slavic forms. Use a true breve with a hollow centre.
        for ch, W in [("н", 601), ("п", 584), ("и", 606)]:
            Y, a = X, l
            r = W - l - v
            stem(a, 0, Y, v, ch != "п", True, True)
            stem(r, 0, Y, v, ch != "п", True, True)
            if ch == "н":
                beam(a + v * 0.6, r + v * 0.5, Y * 0.5 + th * 0.5, 9 if D else 0, "", th)
            if ch == "п":
                beam(a, r + v, Y, 7 if D else 0, "", th)
            if ch == "и":
                stroke(a + v * 0.52, 0, r + v * 0.46, Y, thin)
            save(ch, W)

        def breve(m, y):
            a = 145
            z = y + 66
            path(
                (m - a, z + 104),
                (m - a, z + 28, m - 67, z, m, z),
                (m + 74, z, m + a, z + 42, m + a, z + 104),
                (m + a - 55, z + 104),
                (m + a - 55, z + 56, m, z + 56),
                (m - 91, z + 56, m - a + 55, z + 104),
            )

        for ch, y, n in [("И", H, "Й"), ("и", X, "й"), ("У", H, "Ў"), ("у", X, "ў")]:
            copy(ch)
            width = self.glyphs[ch][0]
            breve(width * 0.5, y)
            save(n, width)
        tee(498, X, v)
        save("т", 498)
        beam(l, 457, X, 6 if D else 0, "R", th)
        stem(l, 0, X, v, False)
        save("г", 487)
        bowls(l, X, 531, v * 0.93, th, "B")
        save("в", 531)
        bowls(l, X, 537, v, th, "soft")
        save("ь", 537)

        def hard_sign(w, Y, a, vr, hr, low):
            skip = 87
            copy("ь" if low else "Ь", skip)
            beam(18, a + skip + vr, Y, 3, "L", hr)
            save("ъ" if low else "Ъ", w + skip)

        hard_sign(537, X, l, v, th, True)
        hard_sign(615, H, L, V, h, False)
        copy("ь")
        stem(566, 0, X, v, True, True, True)
        save("ы", 566 + l + v)
        copy("Ь")
        stem(660, 0, H, V)
        save("Ы", 660 + L + V)
        for Y, vr, hr, a in [(H, V, h, L), (X, v, th, l)]:
            small = Y == X
            for ch, n, w, edge in [("ц", 2, 639, True), ("ш", 3, 827, False), ("щ", 3, 888, True)]:
                w += 98 if not small else 0
                rr = w - a - vr - (51 if edge else 0)
                for j in range(n):
                    stem(a + j * (rr - a) / (n - 1), 0, Y, vr, True, False, small)
                beam(a, rr + vr, hr, -6 if D else 0, "", hr)
                if edge:
                    box(rr + vr - 2, 0, w - 31, hr)
                    tail(w - 31, 0)
                save(ch if small else ch.upper(), w)
            w = 560 if small else 662
            r = w - a
            stem(r - vr, 0, Y, vr, True, True, small)
            m = Y * 0.39
            stem(a, m + Y * 0.295, Y, vr, True, False, small)
            path(
                (a, m + Y * 0.30),
                (a, m + 22, a + 71, m - 5, 231, m - 5),
                (r - 106, m - 5, r - 13, m + 43, r - 13, m + 50 + hr),
                (r - 38, m + 80 + hr),
                (r - vr, m + hr + 23, 315, m + hr - 5, 262, m + hr - 5),
                (a + vr, m + hr - 5, a + vr, m + 99, a + vr, m + Y * 0.30),
            )
            save("ч" if small else "Ч", w)
            w = 827 if small else 979
            c = w * 0.654
            stem(a, 0, Y, vr, True, True, small)
            box(a + vr - 1, Y / 2 - hr * 0.5, c - 0.31 * w + vr * 0.5, Y / 2 + hr * 0.5)
            ring(c - 0.296 * w, -10, w - B, Y + 10, vr, hr)
            save("ю" if small else "Ю", w)
            w = 695 if small else 793
            b = -19 if small else 60
            t = Y + 18 if small else Y - 60
            ring(B, b, w - B, t, vr, hr)
            stem((w - vr) * 0.5, DESC if small else -8, ASC if small else H + 8, vr, True, True, small)
            save("ф" if small else "Ф", w)
            w = 559 if small else 655
            stem(a, 0, Y, vr, False)
            belly(a + vr - 3, Y * 0.388, w - 50, Y, vr, hr)
            stroke(w * 0.48, Y * 0.407, w - 64 - vr * 0.365, 0, vr * 0.977)
            self.transform(w, 0, -1, 1)
            save("я" if small else "Я", w)
            w = 528 if small else 621
            # Reversed open bowl with a tapered crossbar.
            open_c(w, Y, vr, hr)
            beam(B + vr * 0.55, w * 0.62, Y * 0.5 + 0.47 * hr, 6 if D else 0, "", hr * 0.95)
            self.transform(w, 0, -1, 1)
            save("э" if small else "Э", w)

        def three(w, y, vr, hr):
            r = w - 45
            mid = y * 0.505
            a = w * 0.48
            # Two lobes meet at an ink trap.
            path(
                (44, y * 0.736),
                (55, y * 0.91, a - 108, y + 9, a, y + 9),
                (a + 125, y + 9, r - 12, y * 0.948, r - 12, y * 0.75),
                (r - 12, y * 0.614, r - 74, mid + 17, r - 125, mid + 8),
                (r - 39, mid - 6, r, mid - 52, r, y * 0.247),
                (r, y * 0.108, r - 71, -10, a, -10),
                (a - 117, -10, 49, 60, 36, y * 0.25),
                (40 + (hr if D else vr), y * 0.28),
                (a - (76 if self.square else 107), hr + (16 if self.square else 34), a - 53, hr - 10, a, hr - 10),
                (r - vr - 38, hr - 10, r - vr, hr + 42, r - vr, y * 0.255),
                (r - vr, mid - hr * 0.56, r - vr - 53, mid - hr * 0.48, a - 46, mid - hr * 0.48),
                (a - 46, mid + hr * 0.48),
                (r - vr - 56, mid + hr * 0.48, r - vr - 13, mid + hr * 0.55, r - vr - 13, y * 0.75),
                (r - vr - 13, y - hr, r - vr - 68, y + 9 - hr, a, y + 9 - hr),
                (a - 98, y + 9 - hr, 48 + (hr if D else vr), y * 0.766),
            )
            if D:
                oval(32, y * 0.66, 120, y * 0.66 + 93)
                oval(29, y * 0.11, 118, y * 0.11 + 93)

        three(602, H, V, h)
        save("З", 602)
        three(502, X, v * (0.85 if self.square else 0.92), th * 0.90 if self.square else th)
        save("з", 502)
        ring(46, -9, 550, X - 26, v, th)
        path(
            (46, 229),
            (46, 541, 96, 638, 292, 678),
            (397, 698, 459, 694, 488, 751),
            (517, 738),
            (511, 599, 399, 621, 269, 601),
            (132, 578, 113, 478, 110, 252),
        )
        save("б", 593)
        self.symbols()

    def symbols(self):
        D = self.display
        X = self.x
        V = self.v
        h = self.h
        v = V * 0.94
        th = h * 0.94
        path = self.path
        save = self.save
        dot = self.dot
        ring = self.ring
        oval = self.oval
        box = self.box
        copy = self.copy
        stroke = self.stroke
        # The numerals keep the same advance across all weights, so status
        # counts and durations can update without shifting adjacent columns.
        W = 602
        ring(39, -10, 563, 715, V, h, 0.656)
        save("0", W)
        l = 326 - V * 0.5
        self.stem(l, 0, H, V, False, False)
        path((l + V, H), (l + V * 0.16, H), (110, 590), (110, 573 - h), (l, 594 - h * 0.36), (l + V, 658))
        self.beam(101, 532, h, 0, "")
        if D:
            path((130, 0), (130, 20), (l, 23, l, 112), (l + V, 117), (l + V, 26, 512, 22), (512, 0))
        save("1", W)
        k = h * 0.8 if D else V
        path(
            (46, 493),
            (57, 648, 166, 715, 307, 715),
            (439, 715, 542, 636, 542, 507),
            (542, 310, 324, 287, 131, h),
            (550, h),
            (550, 0),
            (49, 0),
            (49, h * 0.85),
            (131, 238, 542 - V, 330, 542 - V, 508),
            (542 - V, 610, 394, 715 - h, 291, 715 - h),
            (180, 715 - h, 61 + k, 565, 56 + k, 485),
        )
        if D:
            oval(46, 462, 145, 559)
            path((427, h), (523, h, 545, 150), (562, 148), (550, 0))
        save("2", W)
        copy("З")
        save("3", W)
        r = 501
        box(r - V, 0, r, H)
        box(27, 154, 576, 154 + h)
        path((27, 154 + h), (r - V * 0.96, H), (r, H), (113 if not D else 81, 154 + h))
        if D:
            box(307, 0, 545, h)
        save("4", W)
        path(
            (72, 318),
            (111, H),
            (520, H),
            (511, H - h),
            (115 + k, H - h),
            (92 + k, 399),
            (209, 453, 260, 469, 318, 469),
            (456, 469, 557, 387, 557, 235),
            (557, 74, 443, -10, 297, -10),
            (161, -10, 69, 59, 47, 188),
            (49 + k, 198),
            (78 + k, 80, 244, h - 10, 291, h - 10),
            (407, h - 10, 557 - V, 108, 557 - V, 224),
            (557 - V, 353, 378, 469 - h, 292, 469 - h),
            (217, 469 - h, 180, 380, 118, 307),
        )
        if D:
            oval(42, 124, 138, 218)
        save("5", W)
        ring(49, -10, 561, 463, V, h)
        path(
            (49, 222),
            (27, 498, 115, 715, 328, 715),
            (440, 715, 515, 655, 541, 556),
            (540 - k, 539),
            (430, 715 - h, 335, 715 - h),
            (205, 715 - h, 49 + V, 486, 49 + V, 233),
        )
        if D:
            oval(445, 527, 548, 627)
        save("6", W)
        copy("6", W, H, -1, -1)
        save("9", W)
        self.beam(45, 566, H, 14 if D else 0, "L")
        path((566, H - h), (380, 371, 322, 127, 320, 0), (320 - V, 0), (323 - V, 254, 508 - h, H - h))
        save("7", W)
        ring(65, 327, 537, 715, V * 0.95, h)
        ring(37, -10, 565, 327 + h, V, h)
        save("8", W)
        for c, Y, key in [("Е", H, "Ё"), ("е", X, "ё"), ("I", H, "Ї"), ("l", X, "ї")]:
            if key == "ї":
                self.stem(97, 0, X, v, True, True, True)
                w = 194 + v
            else:
                copy(c)
                w = self.glyphs[c][0]
            for shift in (-92, 92):
                dot(w / 2 + shift, Y + 119, 45 + 9 * self.t)
            save(key, w)
        for ch, Y, n in [("С", H, "Є"), ("с", X, "є")]:
            copy(ch)
            w = self.glyphs[ch][0]
            box(58, Y * 0.5 - h / 2, w * 0.62, Y * 0.5 + h / 2)
            save(n, w)
        for c, Y in [("Г", H), ("г", X)]:
            copy(c)
            w = self.glyphs[c][0]
            box(w - 65, Y - 8, w - 21, Y + 92)
            save("Ґ" if c == "Г" else "ґ", w)
        # Latin marks share a rhythm with the hanabi dots.
        for a, accents in [
            ("a", "áàâäãå"),
            ("A", "ÁÀÂÄÃÅ"),
            ("e", "éèêë"),
            ("E", "ÉÈÊË"),
            ("o", "óòôöõ"),
            ("O", "ÓÒÔÖÕ"),
            ("u", "úùûü"),
            ("U", "ÚÙÛÜ"),
            ("y", "ý  ÿ"),
            ("Y", "Ý  Ÿ"),
            ("n", "    ñ"),
            ("N", "    Ñ"),
            ("i", "íìîï"),
            ("I", "ÍÌÎÏ"),
        ]:
            for j, accent in enumerate(accents):
                if accent == " ":
                    continue
                w = self.glyphs[a][0]
                if a == "i":
                    self.stem(72, 0, X, v, True, True, True)
                    w = 144 + v
                else:
                    copy(a)
                x = w * 0.5
                y = (X if a.islower() else H) + 68
                if j < 2:
                    s = 1 if j == 0 else -1
                    path((x - s * 51, y), (x + 15 * s, y), (x + 146 * s, y + 118), (x + s * 36, y + 118))
                elif j == 2:
                    path(
                        (x - 154, y),
                        (x - 36, y + 113),
                        (x + 36, y + 113),
                        (x + 154, y),
                        (x + 67, y),
                        (x, y + 56),
                        (x - 67, y),
                    )
                elif j == 3:
                    dot(x - 96, y + 51, 46)
                    dot(x + 96, y + 51, 46)
                elif j == 4:
                    path(
                        (x - 140, y),
                        (x - 91, y + 180, x + 60, y - 43, x + 96, y + 111),
                        (x + 146, y + 111),
                        (x + 106, y - 97, x - 55, y + 115, x - 90, y),
                    )
                else:
                    ring(x - 85, y - 3, x + 85, y + 167, 41, 41)
                save(accent, w)
        for c, beta in [("C", "Ç"), ("c", "ç")]:
            copy(c)
            w = self.glyphs[c][0]
            m = w * 0.5
            path(
                (m - 23, 10),
                (m - 70, -83),
                (m + 56, -58, m + 54, -151, m - 82, -126),
                (m - 86, -171),
                (m + 104, -228, m + 135, -42, m - 1, -46),
                (m + 30, 10),
            )
            save(beta, w)
        # Punctuation and symbols.
        rad = 46 + 24 * self.t
        dot(134, rad, rad)
        save(".", 268)
        dot(134, rad, rad)
        dot(134, X - rad, rad)
        save(":", 268)
        dot(134, 300, rad)
        save("·", 268)
        oval(85, 205, 275, 395)
        save("•", 360)
        for i in range(3):
            copy(".", i * 244)
        save("…", 756)
        dot(129, 65, rad)
        path((97, 49), (145, 13, 111, -63, 59, -90), (88, -122), (148, -89, 198, 7, 129 + rad * 0.93, 70))
        save(",", 268)
        copy(",")
        dot(129, X - rad, rad)
        save(";", 268)
        dot(159, rad, rad)
        path((159 - V * 0.6, H), (159 + V * 0.6, H), (159 + h * 0.41, 202), (159 - h * 0.41, 202))
        save("!", 318)
        dot(241, rad, rad)
        path(
            (33, 523),
            (49, 645, 123, 715, 270, 715),
            (413, 715, 482, 636, 482, 530),
            (482, 364, 241 + th * 0.52, 375, 241 + th * 0.52, 201),
            (241 - th * 0.64, 201),
            (241 - th * 0.64, 386, 482 - V, 419, 482 - V, 522),
            (482 - V, 641, 305, 715 - h, 257, 715 - h),
            (178, 715 - h, 90 + k, 618, 37 + k, 515),
        )
        if D:
            oval(27, 489, 119, 581)
        save("?", 513)
        for key, w in [("-", 373), ("–", 549), ("—", 962), ("−", 619)]:
            box(42, 300 - th * 0.45, w - 42, 300 + th * 0.45)
            save(key, w)
        box(0, -138, 526, -138 + th * 0.78)
        save("_", 526)
        copy("−")
        box(310 - th * 0.45, 32, 310 + th * 0.45, 568)
        save("+", 619)
        copy("−", 0, 97)
        copy("−", 0, -97)
        save("=", 619)
        stroke(101, 105, 518, 513, th * 0.86, "square")
        stroke(101, 513, 518, 105, th * 0.86, "square")
        save("×", 619)
        stroke(45, -126, 392, 739, th * 0.84)
        save("/", 439)
        copy("/", 439, 0, -1, 1)
        save(chr(92), 439)
        box(114, -131, 114 + th * 0.86, 732)
        save("|", 228 + th * 0.86)
        path((254, 772), (23, 541, 14, 48, 254, -182), (301, -158), (96 + k, 58, 90 + k, 550, 301, 751))
        save("(", 344)
        copy("(", 344, 0, -1, 1)
        save(")", 344)
        for ch in ["[", "{"]:
            if ch == "[":
                box(81, -152, 81 + th * 0.95, 749)
                box(81, 749 - th * 0.8, 298, 749)
                box(81, -152, 298, -152 + th * 0.8)
            else:
                path(
                    (301, 750),
                    (38, 777, 208, 362, 51, 341),
                    (51, 259),
                    (208, 238, 38, -177, 301, -150),
                    (301, -98),
                    (210, -97, 310, 257, 115, 300),
                    (310, 343, 210, 697, 301, 698),
                )
            save(ch, 344)
            copy(ch, 344, 0, -1, 1)
            save("]" if ch == "[" else "}", 344)
        path(
            (43, 296),
            (400, 505),
            (400, 505 - th),
            (104 + th, 296),
            (400, 87 + th),
            (400, 87),
            (43, 296 - th * 0.48),
        )
        save("<", 467)
        copy("<", 467, 0, -1, 1)
        save(">", 467)
        for i in range(2):
            x = 60 + i * 187
            path((x, 256), (x + 146, 454), (x + 190, 437), (x + 94, 260), (x + 190, 83), (x + 146, 66))
        save("«", 546)
        copy("«", 546, 0, -1, 1)
        save("»", 546)
        path((73, 720), (92 + th, 720), (97 + th * 0.5, 495), (65 + th * 0.5, 495))
        save("'", 169 + th)
        copy("'")
        copy("'", 158)
        save('"', 327 + th)
        copy(",", 0, 625)
        save("’", 230)
        copy("’", 230, 1190, -1, -1)
        save("‘", 230)
        for c, chars in [("‘", "“"), ("’", "”"), (",", "„")]:
            copy(c)
            copy(c, 175)
            save(chars, 433)
        ring(38, 440, 314, 714, 51, 49)
        save("°", 352)
        ring(34, 398, 326, 713, th * 0.79, th * 0.73)
        ring(463, -8, 755, 307, th * 0.79, th * 0.73)
        stroke(116, 0, 678, H, th * 0.76)
        save("%", 789)
        copy("P")
        box(4, 133, 475, 133 + h * 0.82)
        box(4, H * 0.389, 152, H * 0.389 + h)
        save("₽", 632)
        copy("N", 0, 0, 0.84, 1)
        copy("o", 609, 283, 0.59, 0.70)
        box(645, 176, 938, 176 + h * 0.78)
        save("№", 983)
        for i in (-1, 1):
            copy("−", 0, 98 * i)
            stroke(252 + 94 * i, 0, 364 + 94 * i, 618, th * 0.85)
        save("#", 619)
        copy("S")
        box(282, -88, 331, 802)
        save("$", 626)
        for i in range(3):
            c = math.cos(math.pi * i / 3)
            s = math.sin(math.pi * i / 3)
            stroke(225 - 174 * s, 572 - 174 * c, 225 + 174 * s, 572 + 174 * c, th * 0.84, "square")
        save("*", 450)
        # Ampersand with a crossing ribbon.
        ring(85, 316, 434, 715, th, th * 0.91)
        path(
            (420, 517),
            (420, 358, 39, 340, 39, 151),
            (39, -85, 512, -99, 606, 387),
            (538, 387),
            (454, 12, 39 + V, 5, 39 + V, 161),
            (39 + V, 298, 469, 354, 433, 522),
        )
        path((94, 498), (120, 389, 319, 187, 527, 0), (672, 0), (337, 279, 182, 431, 161, 515))
        save("&", 699)
        ring(244, 102, 644, 538, v * 0.72, th * 0.72)
        path(
            (651, 526),
            (605, 85),
            (760, 89, 796, 262, 796, 367),
            (796, 730, 131, 846, 113, 285),
            (96, -42, 461, -111, 670, 37),
            (695, -3),
            (444, -196, 15, -82, 37, 298),
            (55, 911, 868, 822, 855, 362),
            (845, 85, 726, 13, 541, 24),
            (591, 526),
        )
        save("@", 900)
        path((109, 760), (194, 760), (281, 637), (214, 637))
        save("`", 354)
        path((58, 264), (185, 526, 366, 125, 484, 373), (533, 353), (436, 68, 200, 430, 113, 247))
        save("~", 591)
        path((34, 427), (252, 700), (303, 700), (519, 427), (437, 427), (277, 618), (114, 427))
        save("^", 553)
        dot(404, 330, 305, True)
        save("✦", 808)
        ring(55, -8, 765, 711, 49, 49)
        copy("C", 208, 143, 0.58, 0.59)
        save("©", 821)
        # Crescent with a suspended star. Also available without a ligature.
        path(
            (504, 712),
            (338, 604, 249, 283, 532, 111),
            (644, 51, 739, 101),
            (572, -69, 70, -104, 49, 342),
            (33, 649, 332, 768, 504, 712),
        )
        dot(587, 419, 128, True)
        save("☾", 803)
        save(" ", 165)
        # Three hand drawn logographs for the names on the type specimen.
        # They are individual signs, not a CJK fallback.
        sp = V * 0.77
        br = h * 0.87

        def moon(x, y, w, t):
            a = x + sp
            path(
                (x, y + t),
                (a, y + t),
                (a, y + 70, x + 10, y + 21, x - 122, y - 66),
                (x - 143, y - 46),
                (x - 35, y + 100, x, y + 184, x, y + 377),
            )
            self.beam(x, x + w, y + t, 14, "", br)
            box(x + w - sp, y + 2, x + w, y + t)
            path(
                (x + w - sp, y + 25),
                (x + w - sp, y - 30, x + w - 222, y + 11),
                (x + w - 222, y - 7),
                (x + w - 7, y - 173, x + w, y + 12),
            )
            for dy in (0.367, 0.686):
                self.beam(x + 16, x + w - 24, y + t * dy, 7, "", br)

        moon(266, -21, 554, 815)
        save("月", 1000)
        self.beam(155, 851, 772, 15, "", br)
        path(
            (155, 768),
            (155 + sp, 768),
            (155 + sp, 100, 130, -23, 39, -83),
            (17, -64),
            (161, 99, 155, 382, 155, 768),
        )
        path(
            (851 - sp, 767),
            (853, 767),
            (835, 52, 882, -15, 948, 124),
            (967, 109),
            (941, -132, 820, -84, 783, 46),
            (851 - sp, 179, 851 - sp, 767),
        )
        self.stem(471, 97, 642, sp, False, False)
        self.beam(491, 702, 430, 7, "", br)
        self.stem(295, 94, 475, sp, False, False)
        self.beam(201, 733, 119, 14, "", br)
        save("凪", 1000)
        for x, y in [(95, 789), (31, 562)]:
            path((x, y), (x + 26, y + 21), (x + 212, y - 53, x + 133, y - 129), (x + 115, y - 131))
        path((82, 137), (202, 309, 302, 516), (318, 502), (243, 180, 211, 129, 210, 5), (173, -45, 82, 137))
        self.stem(601, 456, 841, sp, False, False)
        self.beam(355, 888, 699, 7, "", br)
        path(
            (339, 698),
            (339 + sp, 698),
            (339 + sp, 150, 301, -35, 224, -87),
            (202, -68),
            (339, 56, 339, 391, 339, 698),
        )
        path(
            (394, 481),
            (863, 487),
            (864, 383, 707, 6, 372, -72),
            (362, -49),
            (681, 73, 772, 394, 772, 449),
            (405, 445),
        )
        path((465, 457), (531, 457), (621, 130, 871, 44, 968, 9), (880, -64), (585, 32, 486, 272, 465, 457))
        save("波", 1000)
        # Alternates keep the same advance across Cyrillic and Latin.
        for ch in "aа":
            self.copy("a.round", sx=self.glyphs[ch][0] / 618)
            save([gname(ch) + ".ss01"], self.glyphs[ch][0])
        del self.glyphs["a.round"]

    def compile(self):
        # Consistent nonzero winding and explicit overlap flags let the
        # joins interpolate without raster seams in variable TTF readers.
        result = {}
        widths = {}
        for key, (advance, shapes) in self.glyphs.items():
            pen = TTGlyphPen(None)
            for hole, c in shapes:
                area = sum(x * j - y * i for (x, y, _), (i, j, _) in zip(c, c[1:] + c[:1]))
                if (area > 0) != hole:
                    c = [c[0]] + c[:0:-1]
                pen.moveTo(c[0][:2])
                i = 1
                while i < len(c):
                    if c[i][2]:
                        pen.lineTo(c[i][:2])
                    else:
                        pen.qCurveTo(c[i][:2], c[(i + 1) % len(c)][:2])
                        i += 1
                    i += 1
                pen.closePath()
            name = gname(key)
            g = pen.glyph(dropImpliedOnCurves=False)
            if g.numberOfContours > 1:
                g.flags[0] |= flagOverlapSimple
            g.recalcBounds({})
            result[name] = g
            widths[name] = (round(advance), g.xMin)
        return result, widths


class QuietDesign(Design):
    """Sora and Kaku share the grid, accent anchors and basic vertical metrics.
    Sora opens at an angle. Kaku repeats the cut corner of a folded sheet.
    """

    def __init__(self, square, weight):
        super().__init__(False, weight)
        self.square = square
        self.x = 513 if square else 536
        self.v = (79 + 65 * self.t) if square else (73 + 67 * self.t)
        self.h = self.v * (0.935 if square else 0.845)
        self.d = self.v * (0.964 if square else 0.89)
        self.ball = self.v * 0.54

    def stem(self, l, b, t, v=None, top=True, foot=True, lean=False):
        v = v or self.v
        c = 0.24 * v if self.square and top else 0
        self.path((l, b), (l, t), (l + v - c, t), (l + v, t - c), (l + v, b)) if c else self.box(l, b, l + v, t)

    def beam(self, l, r, t, arch=0, ends="LR", h=None):
        h = h or self.h
        c = h * 0.36 if self.square and "R" in ends else 0
        self.path((l, t), (r - c, t), (r, t - c), (r, t - h), (l, t - h)) if c else self.box(l, t - h, r, t)

    def tail(self, x, y, direction=1):
        w = self.v * 0.85 * direction
        if self.square:
            self.path((x - w, y + 1), (x, y + 1), (x, y - 87), (x - w * 0.43, y - 114), (x - w, y - 114))
        else:
            self.path(
                (x - w * 1.48, y + 5),
                (x, y + 5),
                (x, y - 107),
                (x - w * 0.72, y - 116),
                (x - w * 0.74, y - 22, x - w * 1.48, y),
            )

    def dot(self, x, y, r=None, leaf=False):
        r = r or self.ball
        if leaf:
            return super().dot(x, y, r, True)
        if self.square:
            self.path((x - r, y - r), (x - r, y + r), (x + r * 0.31, y + r), (x + r, y + 0.31 * r), (x + r, y - r))
        else:
            self.oval(x - r, y - r, x + r, y + r, k=0.5523)

    def oval(self, l, b, r, t, hole=False, shear=0, k=None):
        if self.square:
            k = 0.736 if k is None else min(0.80, k + 0.09)
        else:
            k = 0.5523 if k is None else k * 0.943
        super().oval(l, b, r, t, hole, shear, k)

    def symbols(self):
        # Redraw before building composites so diacritics sit on the new base.
        v, h = self.v, self.h
        X = self.x
        q = self.square
        path, box, save = self.path, self.box, self.save
        # A straight lintel and a high crossbar. Smaller inner peak in bold.
        for chars, y, w, thick, bar in [
            ("AА", H, 682, v, True),
            ("Л", H, 666, v, False),
            ("л", X, 545, v * 0.94, False),
        ]:
            m = w * 0.5
            j = thick * 0.50
            path(
                (22, 0),
                (m - j, y),
                (m + j, y),
                (w - 22, 0),
                (w - 25 - thick, 0),
                (m, y - thick * 1.13),
                (25 + thick * 0.94, 0),
            )
            if bar:
                level = 246 if q else 259
                box(135, level - h * 0.92, w - 135, level)
            save(chars, w)
        for ch, y, w, thick in [("Д", H, 769, v), ("д", X, 642, 0.94 * v)]:
            # Wide stance, two cut feet. The lower rail is continuous.
            r = w - 104
            path(
                (84, 46),
                (208, y),
                (r, y),
                (r, 45),
                (r - thick, 45),
                (r - thick, y - h),
                (208 + thick * 0.82, y - h),
                (84 + thick, 46),
            )
            box(34, 0, w - 34, h * 0.94)
            self.tail(34, 0, -1)
            self.tail(w - 34, 0)
            save(ch, w)
        # K and Ж use two straight, splayed strokes meeting a short tongue.
        for chars, y, w, z in [
            ("КK", H, 657, v),
            ("к", X, 550, 0.94 * v),
            ("Ж", H, 1020, 0.93 * v),
            ("ж", X, 845, 0.9 * v),
        ]:
            twin = chars in ("Ж", "ж")
            left = (w - z) * 0.5 if twin else 60
            a = left + z - 4
            p = a + (w - a) * (0.24 if q else 0.179)
            mid = y * 0.50
            c = z * 0.44
            path(
                (a, mid + c),
                (p, mid + c),
                (w - 33 - z * 1.15, y),
                (w - 25, y),
                (p + z * 0.73, mid + 5),
                (w - 19, 0),
                (w - 26 - z * 1.16, 0),
                (p, mid - c),
                (a, mid - c),
            )
            if twin:
                self.shapes += [(hole, [(w - i, j, on) for i, j, on in contour]) for hole, contour in self.shapes]
            self.stem(left, 0, y, z)
            save(chars, w)
        # Oblique open mouth versus the vertical cuts on Kaku.
        for chars, y, w, V, T in [("СC", H, 685, v, h), ("сc", X, 550, v * 0.94, h * 0.94), ("G", H, 711, v, h)]:
            m = w * 0.526
            mid = y * 0.50
            a = 42
            r = w - 39
            exit = y * (0.30 if q else 0.255)
            rise = 0.02 * y if q else 0.092 * y
            k = 0.765 if q else 0.555
            dx = (m - a) * k
            dy = (mid + 10) * k
            x = a + V
            b = T - 10
            top = y - b
            path(
                (r, y - exit),
                (r, y - 20 if q else y * 0.888, r - 0.26 * (r - m), y + 10, m, y + 10),
                (m - dx, y + 10, a, mid + dy, a, mid),
                (a, mid - dy, m - dx, -10, m, -10),
                (r - 0.26 * (r - m), -10, r, 20 if q else y * 0.112, r, exit),
                (r - V, exit + rise * 0.42),
                (r - V, b + rise * 0.46, r - V - (r - V - m) * 0.26, b, m, b),
                (m - (m - x) * k, b, x, mid - (mid - b) * k, x, mid),
                (x, mid + (mid - b) * k, m - (m - x) * k, top, m, top),
                (r - V - (r - V - m) * 0.26, top, r - V, top - rise * 0.46, r - V, y - exit - rise * 0.42),
            )
            if chars == "G":
                box(m + 3, y * 0.43, r, y * 0.43 + h)
                box(r - V, exit - 3, r, y * 0.43 + 2)
            save(chars, w)
        # The e has a high open aperture and a quiet, nearly horizontal bar.
        r = 524
        a = 42
        j = 0.94 * v
        t = 0.94 * h
        y = X
        mid = y * 0.454
        k = 0 if q else 22
        z = t * 0.87
        path(
            (r, mid + k),
            (r, y * 0.90 if q else y * 0.80, 460 if q else 435, y + 9, 288, y + 9),
            (95 if q else 141, y + 9, a, 457 if q else 417, a, mid + 12),
            (a, 49 if q else 95, 105 if q else 127, -10, 296, -10),
            (431, -10, 496, 48, 522, 110),
            (522 - j * 0.90, 137 if not q else 118),
            (416, t + 1, 360, t - 10, 296, t - 10),
            (173, t - 10, a + j, t + 55, a + j, mid),
        )
        path(
            (a + j, mid + z),
            (a + j + 3, y + 8 - t, 219, y + 8 - t, 288, y + 8 - t),
            (r - j - 31, y + 8 - t, r - j, mid + k + z),
            hole=True,
        )
        save("eе", 568)
        # Shoulders. The outside and the inside have different radii.
        l = 59
        for char, w, asc in [("n", 587, X), ("m", 877, X), ("h", 587, ASC), ("u", 587, X)]:
            self.stem(l, 0, asc, j)
            for x, r in [(l, (w + j) / 2), ((w - j) / 2, w - l)] if char == "m" else [(l, w - l)]:
                mx = (r + x) * 0.5 + 18
                mid = X * 0.528
                cut = 0.095 if q else 0.21
                path(
                    (x + 6, mid),
                    (x + 6, X - X * cut, mx - (mx - x) * 0.70, X + 8, mx, X + 8),
                    (r - (r - mx) * (0.16 if q else 0.41), X + 8, r, X - X * cut, r, mid),
                    (r, 0),
                    (r - j, 0),
                    (r - j, mid),
                    (r - j, X - 2 * t, r - j - 22, X + 8 - t, mx - 8, X + 8 - t),
                    (x + j + 28, X + 8 - t, x + j, X - 2 * t, x + j, mid),
                )
            if char == "u":
                self.transform(w, X, -1, -1)
            save(char, w)
        # Full-height loops. Keep the counters tangent to the stem.
        for char, top, base in [("b", ASC, 0), ("pр", X, DESC), (["a.round"], X, 0)]:
            self.stem(58, base, top, j)
            self.ring(58, -9, 566, X + 9, j, t)
            if char == ["a.round"]:
                self.transform(624, 0, -1, 1)
            save(char, 624)
        for char, src in [("q", "p"), ("d", "b")]:
            self.copy(src, 624, 0, -1, 1)
            save(char, 624)
        self.ring(48, -9, 556, X + 9, j, t)
        path(
            (556, X),
            (556, 18),
            (556, -154, 484, DESC - 7, 295, DESC - 7),
            (159, DESC - 7, 80, DESC + 42, 53, DESC + 104),
            (56 + j * 0.91, DESC + 133),
            (176, DESC + t, 231, DESC + t, 295, DESC + t),
            (445, DESC + t, 556 - j, -77, 556 - j, 18),
            (556 - j, X),
        )
        save("g", 614)
        if q:
            old = self.glyphs["a"]
            self.glyphs["a"] = self.glyphs["а"] = self.glyphs["a.round"]
        else:
            # Two-storey a with a nearly vertical, unbracketed finish.
            r = 499
            l = 40
            mid = y * 0.551
            path(
                (66, y * 0.782),
                (105, y * 0.91, 175, y + 8, 285, y + 8),
                (430, y + 8, r, y * 0.865, r, y * 0.61),
                (r, 0),
                (r - j + 6, 0),
                (r - j, mid),
                (r - j, y * 0.77, 410, y + 8 - t, 280, y + 8 - t),
                (207, y + 8 - t, 158, y * 0.806, 139, y * 0.713),
            )
            path(
                (r - j + 9, mid + 10),
                (314, mid + 10),
                (120, mid + 10, l, 251, l, 141),
                (l, 37, 121, -10, 222, -10),
                (351, -10, r - j + 11, 74, r - j + 8, 144),
                (r - j + 4, 186),
                (r - j, 98, 321, t - 11, 238, t - 11),
                (151, t - 11, l + j, 92, l + j, 144),
                (l + j, 216, 192, mid + 10 - t * 0.87, 306, mid + 10 - t * 0.87),
                (r - j + 4, mid + 10 - t * 0.87),
            )
            save("aа", 563)
        # Latin l ends in a short curved foot. A crossbar disambiguates I / l / 1.
        path(
            (62, ASC),
            (62, 134),
            (62, 29, 106, -4, 198, -4),
            (240, -4),
            (235, t - 2),
            (62 + j + 12, t - 6, 62 + j, t + 21, 62 + j, 155),
            (62 + j, ASC),
        )
        save("l", 275)
        box(171 - v / 2, 0, 171 + v / 2, H)
        box(41, 0, 301, h * 0.87)
        box(41, H - h * 0.87, 301, H)
        save("IІ", 342)
        if q:
            # The broad back of D is a near-square interrupted by a soft corner.
            path((67, 0), (67, H), (363, H), (606, H, 667, 637, 667, 393), (667, 312), (667, 72, 606, 0, 363, 0))
            path(
                (67 + v, h),
                (67 + v, H - h),
                (363, H - h),
                (603 - v, H - h, 667 - v, 618 - h, 667 - v, 393),
                (667 - v, 312),
                (667 - v, h + 83, 607 - v, h, 363, h),
                hole=True,
            )
            save("D", 711)
        super().symbols()
        if q:
            for ch in "aа":
                self.glyphs[gname(ch) + ".ss01"] = old
        # Proportional-style figure one with a constant tabular advance.
        x = 329 - v * 0.5
        path((x, 0), (x, H - v * 0.95), (120, 476), (120, 476 + h * 1.24), (x, H), (x + v, H), (x + v, 0))
        if q:
            box(108, 0, 511, h)
        save("1", 602)
        if q:
            self.ring(53, -8, 549, H + 8, v, h)
            inset = 26 + 42 * self.t
            self.stroke(207 + inset * 0.65, 188 + inset, 395 - inset * 0.65, 517 - inset, h * 0.6, "square")
            save("0", 602)
        # Two family seals. Both are available in either face.
        pen = 57 + 16 * self.t
        box(465, 702, 465 + pen, 843)
        box(110, 658, 890, 658 + pen)
        box(110, 525, 110 + pen, 661)
        box(890 - pen, 525, 890, 661)
        path((346, 616), (413, 597), (386, 452, 254, 387, 111, 346), (90, 389), (254, 439, 310, 512, 346, 616))
        path(
            (568, 608),
            (568, 461),
            (568, 348, 655, 356, 860, 370),
            (872, 429),
            (646, 404, 568 + pen, 427, 568 + pen, 492),
            (568 + pen, 608),
        )
        box(195, 231, 805, 231 + pen)
        box(465, -12, 465 + pen, 243)
        box(88, -42, 912, pen - 42)
        save("空", 1000)
        path((345, 842), (409, 821), (293, 567, 89, 445), (63, 477), (272, 691, 345, 842))
        box(319, 714, 682, 714 + pen)
        self.stroke(649, 729, 517, 556, pen)
        box(228, 498, 818, 498 + pen)
        path((227, 531), (227, 143, 186, -4, 80, -66), (101, -102), (286, 13, 227 + pen, 271, 227 + pen, 543))
        box(818 - pen, -49, 818, 549)
        box(687, -63, 818, -63 + pen)
        box(252, 302, 800, 302 + pen)
        box(236, 102, 793, 102 + pen)
        box(482, 126, 482 + pen, 532)
        save("角", 1000)
        # Rebalance widths after composition to keep accents centred.
        for name, (width, shapes) in list(self.glyphs.items()):
            if width == 1000 or name in ("✦", "☾"):
                continue
            scale = 1.024 if q else 0.94
            extra = (20 if name in "VYvy" else 4) if q else 13
            self.shapes = shapes
            self.transform(x=extra / 2, sx=scale)
            save([name], width * scale + extra)


def gname(ch):
    if len(ch) > 1:
        return ch
    if ch == " ":
        return "space"
    if ch.isascii() and ch.isalpha():
        return ch
    return f"uni{ord(ch):04X}"


def master(display, weight, family):
    design = (
        QuietDesign(family == "Nagi Kaku", weight)
        if family in ("Nagi Sora", "Nagi Kaku")
        else Design(display, weight)
    )
    design.build()
    if family in ("Nagi Mochi", "Nagi Raijin"):
        from festival import festival
        festival(design, family == "Nagi Raijin")
    if family in ("Nagi Fude", "Nagi Kairo"):
        from yomi import yomi
        yomi(design, family == "Nagi Fude")
    design.glyphs[" "] = (254, [])
    design.box(50, 0, 484, 705)
    design.path((95, 46), (438, 46), (438, 659), (95, 659), hole=True)
    design.dot(266, 359, 124, True)
    design.save([".notdef"], 534)
    chars = {ord(ch): gname(ch) for ch in design.glyphs if len(ch) == 1}
    chars[160] = "space"
    g, m = design.compile()
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder([".notdef"] + sorted(set(g) - {".notdef"}))
    fb.setupCharacterMap(chars)
    fb.setupGlyf(g)
    fb.setupHorizontalMetrics(m)
    fb.setupHorizontalHeader(ascent=961, descent=-264, lineGap=0)
    revision = "1.100" if family == "Nagi Raijin" else "1.000"
    fb.setupNameTable(
        dict(
            familyName=family,
            styleName="Regular",
            uniqueFontIdentifier=revision + ";NAGI;" + family.replace(" ", "") + "-Regular",
            fullName=family + " Regular",
            psName=family.replace(" ", "") + "-Regular",
            version="Version " + revision,
            designer="Nagi",
            manufacturer="Nagi",
            description="Drawn for Nagi. Cyrillic and Latin, variable weight.",
        )
    )
    fb.setupOS2(
        version=4,
        sTypoAscender=961,
        sTypoDescender=-264,
        sTypoLineGap=0,
        usWinAscent=990,
        usWinDescent=278,
        sxHeight=design.x,
        sCapHeight=H,
        usWeightClass=weight,
        fsSelection=0xC0,
        achVendID="NAGI",
        fsType=0,
    )
    fb.setupPost(underlinePosition=-95, underlineThickness=54)
    fb.setupMaxp()
    # Optical pairs, deliberately keeping figures tabular.
    pairs = {}

    def pair(left, right, amount):
        for a in left:
            for b in right:
                pairs[a, b] = amount

    pair("АA", "ТТTVУYW", -62)
    pair("АA", "ОСФGOCQЮU", -21)
    pair("ТT", "АAЛД", -59)
    pair("ТT", "аеёздлоуфсэяacdegnopqrsuvwy", -54 if display else -71)
    pair("ТT", "ОСФGCQO", -24)
    pair("F", "AАДЛ", -48)
    pair("F", "eaoe.,", -32)
    pair("РP", "АAДЛ", -53)
    pair("РP", "аaoe", -21)
    pair("РP", ".,", -76)
    pair("Г", "ЛДА", -63)
    pair("Г", "аедлоряуфцичс", -58 if display else -71)
    pair("YVWУ", "AАЛД", -52)
    pair("YVWУ", "аоеёярцйсфиюaegopqu", -39)
    pair("YVWУ", ".,", -58)
    pair("ЖКKХX", "ОOCСФQ", -24)
    pair("КЖK", "оеёсуаюaeouy", -17)
    pair("Л", "ТУ", -15)
    pair("LC", "TYVWO", -26)
    pair("ОФQO", "AVWТАУYTХХ", -19)
    pair("оеoе", "талхуяxyv", -9)
    pair("уyv", "аоеёяaoec", -14)
    pair("уyvr", ".,", -39)
    pair("N", "a", -11)
    pair("ВB", "ТУАTAY", -15)
    pair("вьъ", "туя", -13)
    pair("лт", "оа", -12)
    pair("ДЦЩщцд", "уфру", 19)
    pair("f", "ijfl", 21)
    pair("pgn", "j", 22)
    pair("эоe", "т", -11)
    if isinstance(design, QuietDesign):
        pair("АЛA", "ТTYVWУ", -54)
        pair("Лл", "оуеёOОСс", -19)
        pair("ТГT", "ДдЛл", -55)
        pair("ТГT", "аоеряуaeop", -48 if design.square else -60)
        pair("ЖжКкK", "оеёаoey", -12)
        pair("vwyу", "аоae", -16)
    if display:
        pair("уy", "дД", 24)
        pair("АA", "мжнпш", 14)
        pair("Дд", "Лл", 30)
        pair("ьъ", "я", 6)
    lines = [
        "languagesystem DFLT dflt;",
        "languagesystem latn dflt;",
        "languagesystem cyrl dflt;",
        "feature kern {",
    ]
    for (a, b), adj in pairs.items():
        lines.append(f"pos {gname(a)} {gname(b)} {adj};")
    lines += ["} kern;", "feature ss01 {", "sub a by a.ss01;", "sub uni0430 by uni0430.ss01;", "} ss01;"]
    addOpenTypeFeaturesFromString(fb.font, "\n".join(lines))
    fb.font["head"].fontRevision = float(revision)
    fb.font["head"].created = fb.font["head"].modified = 3850070400
    fb.font.recalcTimestamp = False
    return fb.font


def make(family, out, web):
    display = family == "Nagi Tsuki"
    name = family.replace(" ", "-")
    with tempfile.TemporaryDirectory() as tmp:
        doc = DesignSpaceDocument()
        axis = AxisDescriptor()
        axis.tag, axis.name = "wght", "Weight"
        axis.minimum, axis.default, axis.maximum = 350, 400, 800
        doc.addAxis(axis)
        for w in (350, 400, 800):
            src = SourceDescriptor()
            src.path = str(Path(tmp) / f"master{w}.ttf")
            src.name = f"master{w}"
            src.location = {"Weight": w}
            master(display, w, family).save(src.path)
            doc.addSource(src)
        for w, n in [
            (350, "Book"),
            (400, "Regular"),
            (500, "Medium"),
            (600, "SemiBold"),
            (700, "Bold"),
            (800, "ExtraBold"),
        ]:
            inst = doc.newInstanceDescriptor()
            inst.familyName = family
            inst.styleName = n
            inst.location = {"Weight": w}
            doc.addInstance(inst)
        font, _, _ = varLib.build(doc)
        font.recalcTimestamp = False
        if out:
            font.save(out / (name + ".ttf"))
        font.flavor = "woff2"
        font.save(web / (name.lower() + ".woff2"))
        print(family, len(font.getBestCmap()))


if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if out:
        out.mkdir(exist_ok=True, parents=True)
    web = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "public"
    web.mkdir(exist_ok=True, parents=True)
    for style in ("Nami", "Tsuki", "Sora", "Kaku", "Mochi", "Raijin", "Fude", "Kairo"):
        make("Nagi " + style, out, web)
