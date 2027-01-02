"""docs/SUNUM-SLAYTLARI.md dosyasından PowerPoint sunumu üretir.

Kurulum : python -m pip install -r requirements-belgeler.txt
Çalıştır: python scripts/build-slides.py
Çıktı   : teslim/Bayes-Vault-Sunum.pptx

Metin Markdown dosyasından, grafik sayıları docs/deney-sonuclari.json dosyasından okunur.
Grafikler ve tablolar PowerPoint içinde düzenlenebilir.
"""
import json
import re
from pathlib import Path

from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION, XL_LEGEND_POSITION
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
TARGET = ROOT / "teslim" / "Bayes-Vault-Sunum.pptx"
DATA = json.loads((DOCS / "deney-sonuclari.json").read_text(encoding="utf-8"))

PETROL, DEEP = RGBColor(0x0F, 0x22, 0x26), RGBColor(0x09, 0x17, 0x19)
BONE, WHITE = RGBColor(0xEE, 0xF0, 0xE2), RGBColor(0xFF, 0xFF, 0xFF)
MIST, SLATE = RGBColor(0xA9, 0xBD, 0xB9), RGBColor(0x40, 0x56, 0x5A)
BRASS, OCHRE = RGBColor(0xF5, 0xB9, 0x3F), RGBColor(0x83, 0x54, 0x00)
SEAM, PALE = RGBColor(0xC9, 0xD2, 0xC8), RGBColor(0xEC, 0xF1, 0xEF)
DARK_LAYOUTS = {"kapak", "gorsel", "sayilar", "kapanis"}
LEFT, WIDTH = 0.75, 11.83


# ---------- Markdown okuma ----------
def parse(text):
    slides = []
    for block in re.split(r"^## \d+\. ", text, flags=re.M)[1:]:
        title, rest = block.split("\n", 1)
        meta = dict(re.findall(r"^- (Düzen|Süre|Yerleşim): (.+)$", rest, flags=re.M))
        content, note = rest.split("### Slaytta", 1)[1].split("### Not", 1)
        columns, before, after, table, items = [], [], [], [], []
        target = before
        for paragraph in re.split(r"\n\s*\n", content.strip()):
            lines = [line.strip() for line in paragraph.splitlines() if line.strip()]
            if lines[0].startswith("#### "):
                columns.append((lines[0][5:], lines[1:]))
                target = after
            elif lines[0].startswith("|"):
                rows = [[c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", line)[1:-1]] for line in lines]
                table = [rows[0]] + rows[2:]
                target = after
            elif re.match(r"(- |\d+\. )", lines[0]):
                items = [re.sub(r"^(- |\d+\. )", "", line) for line in lines]
                target = after
            else:
                target.append("\n".join(lines))
        slides.append({"title": title.strip(), "layout": meta["Düzen"], "minutes": float(meta["Süre"].split()[0].replace(",", ".")),
                       "columns": columns, "before": before, "after": after, "table": table, "items": items, "note": note.strip()})
    return slides


# ---------- Çizim yardımcıları ----------
def text(slide, content, x, y, w, h, size=20, color=PETROL, bold=False, align=None, anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    frame = box.text_frame
    frame.word_wrap, frame.vertical_anchor = True, anchor
    frame.margin_left = frame.margin_right = frame.margin_top = frame.margin_bottom = 0
    for index, line in enumerate(content if isinstance(content, list) else content.split("\n")):
        paragraph = frame.paragraphs[0] if index == 0 else frame.add_paragraph()
        run = paragraph.add_run()
        run.text = line
        run.font.size, run.font.bold, run.font.color.rgb = Pt(size), bold, color
        if align is not None:
            paragraph.alignment = align
    return box


def numbered(slide, items, x, y, w, h, size, color, bullet):
    box = text(slide, items, x, y, w, h, size, color)
    for paragraph in box.text_frame.paragraphs:
        paragraph.space_after = Pt(12)
        properties = paragraph._p.get_or_add_pPr()
        properties.set("marL", "342900")
        properties.set("indent", "-342900")
        node = properties.makeelement(qn("a:buAutoNum" if bullet == "num" else "a:buChar"),
                                      {"type": "arabicPeriod"} if bullet == "num" else {"char": "•"})
        properties.append(node)


def panel(slide, x, y, w, h, color):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    style = shape._element.find(qn("p:style"))  # tema gölgesi ve çizgisi kalkar
    shape._element.remove(style)
    return shape


def picture(slide, name, x, y, h, description):
    image = slide.shapes.add_picture(str(DOCS / name), Inches(x), Inches(y), height=Inches(h))
    image._element.nvPicPr.cNvPr.set("descr", description)
    return image


def table(slide, rows, y, sizes, font=18, row_height=0.56):
    total = sum(sizes)
    shape = slide.shapes.add_table(len(rows), len(rows[0]), Inches(LEFT), Inches(y), Inches(WIDTH), Inches(row_height * len(rows)))
    grid = shape.table
    style = shape._element.graphic.graphicData.tbl.tblPr.find(qn("a:tableStyleId"))
    style.text = "{2D5ABB26-0587-4C30-8999-92F81FD0307C}"  # PowerPoint'in "Stil Yok, Kılavuz Yok" tablosu
    for index, size in enumerate(sizes):
        grid.columns[index].width = Inches(WIDTH * size / total)
    for r, row in enumerate(rows):
        for c, value in enumerate(row):
            cell = grid.cell(r, c)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_left, cell.margin_right = Inches(0.14), Inches(0.1)
            cell.fill.solid()
            cell.fill.fore_color.rgb = PETROL if r == 0 else (PALE if r % 2 else WHITE)
            paragraph = cell.text_frame.paragraphs[0]
            run = paragraph.add_run()
            run.text = value
            run.font.size, run.font.bold = Pt(font), r == 0 or c == 0
            run.font.color.rgb = BONE if r == 0 else PETROL


def style_axis(axis, size=14):
    axis.tick_labels.font.size = Pt(size)
    axis.tick_labels.font.color.rgb = SLATE
    axis.format.line.color.rgb = SEAM


# ---------- Slayt düzenleri ----------
def kapak(slide, s):
    slide.shapes.title.left, slide.shapes.title.top = Inches(LEFT), Inches(1.7)
    slide.shapes.title.width, slide.shapes.title.height = Inches(5.3), Inches(1.1)
    slide.shapes.title.text_frame.paragraphs[0].runs[0].font.size = Pt(60)
    text(slide, s["before"][0], LEFT, 2.95, 4.9, 1.0, 24, BONE)
    text(slide, s["before"][1], LEFT, 5.45, 5.2, 0.4, 20, BONE, True)
    text(slide, s["before"][2], LEFT, 5.9, 5.2, 0.8, 15, MIST)
    picture(slide, "kadran.png", 6.35, 0.6, 6.3, "Kasa kadranı: 24'ün bölenleri halkası parlıyor, belirsizlik 0,63 bit.")


def kolon(slide, s):
    y = 1.75
    if s["before"]:
        text(slide, s["before"][0], LEFT, y, 10.8, 1.0, 22, SLATE)
        y = 3.15
    count, gap = len(s["columns"]), 0.3
    w = (WIDTH - gap * (count - 1)) / count
    for i, (head, body) in enumerate(s["columns"]):
        x = LEFT + i * (w + gap)
        panel(slide, x, y, w, 3.4, PALE)
        text(slide, head, x + 0.28, y + 0.28, w - 0.5, 0.5, 26, PETROL, True)
        text(slide, " ".join(body), x + 0.28, y + 0.98, w - 0.5, 2.2, 21 if count < 4 else 19, PETROL)


def gorsel(slide, s):
    title = slide.shapes.title
    title.left, title.top, title.width, title.height = Inches(LEFT), Inches(0.55), Inches(4.3), Inches(1.5)
    numbered(slide, s["items"], LEFT, 2.6, 4.0, 4.0, 20, BONE, "num")
    picture(slide, "tahta.png", 5.35, 0.55, 6.35, "Oyun ekranı: solda kadran, sağda kuralların olasılıkları ve güven kaydırıcısı.")


def formul(slide, s):
    for i, (head, body) in enumerate(s["columns"]):
        y = 1.65 + i * 1.95
        panel(slide, LEFT, y, WIDTH, 1.75, PALE)
        text(slide, head, LEFT + 0.3, y + 0.25, 3.0, 1.2, 24, PETROL, True)
        text(slide, body[0].lstrip("= "), LEFT + 3.5, y + 0.22, 8.1, 0.55, 25, OCHRE, True)
        text(slide, " ".join(body[1:]), LEFT + 3.5, y + 0.95, 8.1, 0.7, 18, PETROL)
    text(slide, s["after"][0], LEFT, 5.75, 11.2, 0.9, 21, PETROL)


def tablo(slide, s):
    columns = len(s["table"][0])
    sizes = {2: [4.6, 7.2], 3: [2.7, 5.2, 4.6], 5: [4.4, 1.3, 2.4, 1.7, 1.7]}[columns]
    if s["title"].startswith("Oyun"):
        sizes = [2.7, 6.2, 2.9]
    height = 0.72 if len(s["table"]) <= 4 else 0.62
    table(slide, s["table"], 1.75, sizes, 18, height)
    source = s["after"] and s["after"][0].startswith("Kaynaklar")
    if source:
        text(slide, s["after"][0], LEFT, 6.75, WIDTH, 0.35, 12, SLATE)
    elif s["after"]:
        text(slide, s["after"][0], LEFT, 1.75 + height * len(s["table"]) + 0.4, 11.2, 1.0, 20, PETROL)


def sayilar(slide, s):
    names, answers = s["table"]
    weights = [1.9 if n == "Kalibrasyon" else 1 for n in names]
    unit = (WIDTH - 0.12 * (len(names) - 1)) / sum(weights)
    x = LEFT
    for name, answer, weight in zip(names, answers, weights):
        w = unit * weight
        panel(slide, x, 1.85, w, 1.15, DEEP)
        text(slide, name, x, 1.98, w, 0.35, 15, MIST, align=PP_ALIGN.CENTER)
        text(slide, answer, x, 2.36, w, 0.45, 22, BONE, True, PP_ALIGN.CENTER)
        x += w + 0.12
    for i, (value, label) in enumerate(s["columns"]):
        text(slide, value, LEFT + i * 4.0, 3.55, 3.8, 1.1, 66, BRASS, True)
        text(slide, " ".join(label), LEFT + i * 4.0, 4.75, 3.6, 0.8, 19, BONE)
    text(slide, s["after"][0], LEFT + 8.2, 3.75, 3.6, 2.0, 23, BONE)


def cubuk(slide, s):
    chart_data = CategoryChartData(number_format='"%"0.0')
    names = {"temel": "Temel", "gurultulu": "Gürültülü", "aldatici": "Aldatıcı"}
    chart_data.categories = [names[k] for k in DATA["stratejiler"]]
    for label, key in (("En yüksek EIG", "ortak"), ("Rastgele", "rastgele")):
        chart_data.add_series(label, [round(v[key]["dogruluk"] * 100, 1) for v in DATA["stratejiler"].values()])
    frame = slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(LEFT), Inches(1.6), Inches(WIDTH), Inches(4.35), chart_data)
    chart = frame.chart
    chart.has_title, chart.has_legend = False, True
    chart.legend.position, chart.legend.include_in_layout = XL_LEGEND_POSITION.TOP, False
    chart.legend.font.size = Pt(16)
    plot = chart.plots[0]
    plot.gap_width, plot.overlap, plot.has_data_labels = 70, -8, True
    plot.data_labels.font.size, plot.data_labels.font.bold = Pt(18), True
    plot.data_labels.position = XL_LABEL_POSITION.OUTSIDE_END
    plot.data_labels.number_format, plot.data_labels.number_format_is_linked = '"%"0.0', False
    for series, color in zip(plot.series, (BRASS, SEAM)):
        series.format.fill.solid()
        series.format.fill.fore_color.rgb = color
        # Etiketler metin olarak yazılır; ondalık virgül bilgisayarın diline bağlı kalmaz.
        for index, value in enumerate(series.values):
            label = series.points[index].data_label
            label.position = XL_LABEL_POSITION.OUTSIDE_END
            run = label.text_frame.paragraphs[0].add_run()
            run.text = f"%{value:.1f}".replace(".", ",")
            run.font.size, run.font.bold, run.font.color.rgb = Pt(18), True, PETROL
    chart.value_axis.visible, chart.value_axis.has_major_gridlines = False, False
    chart.value_axis.minimum_scale, chart.value_axis.maximum_scale = 0, 100
    style_axis(chart.category_axis, 18)
    text(slide, s["before"][0], LEFT, 6.1, WIDTH, 0.8, 16, SLATE)


def cizgi(slide, s):
    chart_data = CategoryChartData(number_format='"%"0')
    rows = DATA["gurultuDuyarliligi"]
    chart_data.categories = [f"{r['gercek']:.2f}".replace(".", ",") for r in rows]
    chart_data.add_series("Doğruluk", [r["dogruluk"] * 100 for r in rows])
    chart_data.add_series("Ortalama güven", [r["ortalamaGuven"] * 100 for r in rows])
    chart = slide.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS, Inches(LEFT), Inches(1.55), Inches(7.7), Inches(5.0), chart_data).chart
    chart.has_title, chart.has_legend = False, True
    chart.legend.position, chart.legend.include_in_layout = XL_LEGEND_POSITION.TOP, False
    chart.legend.font.size = Pt(16)
    for series, color in zip(chart.plots[0].series, (PETROL, RGBColor(0xC9, 0x8A, 0x10))):
        series.smooth = False
        series.format.line.color.rgb, series.format.line.width = color, Pt(3)
        series.marker.format.fill.solid()
        series.marker.format.fill.fore_color.rgb = color
        series.marker.format.line.color.rgb = color
    axis = chart.value_axis
    axis.minimum_scale, axis.maximum_scale, axis.major_unit = 20, 100, 20
    axis.major_gridlines.format.line.color.rgb = SEAM
    axis.tick_labels.number_format, axis.tick_labels.number_format_is_linked = '"%"0', False
    style_axis(axis)
    style_axis(chart.category_axis)
    chart.category_axis.has_title = True
    run = chart.category_axis.axis_title.text_frame.paragraphs[0].add_run()
    run.text = "Gerçek çevirme olasılığı ε (model 0,28 varsayar)"
    run.font.size, run.font.bold, run.font.color.rgb = Pt(14), False, SLATE
    for i, item in enumerate(s["items"]):
        panel(slide, 8.85, 1.75 + i * 1.6, 3.73, 1.4, PALE)
        text(slide, item, 9.08, 1.75 + i * 1.6, 3.3, 1.4, 18, PETROL, anchor=MSO_ANCHOR.MIDDLE)


def kapanis(slide, s):
    title = slide.shapes.title
    title.left, title.top, title.width, title.height = Inches(LEFT), Inches(1.9), Inches(WIDTH), Inches(1.1)
    slide.shapes.title.text_frame.paragraphs[0].runs[0].font.size = Pt(52)
    text(slide, s["before"][0], LEFT, 3.3, 10.2, 1.0, 26, BONE)
    text(slide, s["before"][1], LEFT, 5.9, 11.0, 0.5, 18, MIST)


def soru(slide, s):
    w, h = (WIDTH - 0.3) / 2, 2.35
    for i, (question, answer) in enumerate(s["columns"]):
        x, y = LEFT + (i % 2) * (w + 0.3), 1.65 + (i // 2) * (h + 0.25)
        panel(slide, x, y, w, h, PALE)
        text(slide, question, x + 0.28, y + 0.25, w - 0.5, 0.5, 23, PETROL, True)
        text(slide, " ".join(answer), x + 0.28, y + 0.9, w - 0.5, 1.3, 18, PETROL)


LAYOUTS = {f.__name__: f for f in (kapak, kolon, gorsel, formul, tablo, sayilar, cubuk, cizgi, kapanis, soru)}


def prepare():
    """16:9 boyut, tema renkleri, yazı tipleri ve başlık yer tutucusunu ayarlar."""
    deck = Presentation()
    deck.slide_width, deck.slide_height = Inches(13.333), Inches(7.5)
    theme = deck.slide_master.part.part_related_by(RT.THEME)
    xml = theme.blob.decode("utf-8")
    colors = dict(dk2="0F2226", lt2="ECF1EF", accent1="F5B93F", accent2="0F2226", accent3="C9D2C8", accent4="835400", accent5="40565A", accent6="A9BDB9")
    for name, value in colors.items():
        xml = re.sub(rf"<a:{name}>.*?</a:{name}>", f'<a:{name}><a:srgbClr val="{value}"/></a:{name}>', xml, flags=re.S)
    theme._blob = xml.encode("utf-8")
    layout = deck.slide_layouts[5]
    for shape in list(layout.placeholders):
        if shape.placeholder_format.type is not None and shape.placeholder_format.idx != 0:
            shape._element.getparent().remove(shape._element)
    title = layout.placeholders[0]
    title.left, title.top, title.width, title.height = Inches(LEFT), Inches(0.55), Inches(WIDTH), Inches(0.85)
    return deck, layout


def main():
    slides = parse((DOCS / "SUNUM-SLAYTLARI.md").read_text(encoding="utf-8"))
    deck, layout = prepare()
    for s in slides:
        slide = deck.slides.add_slide(layout)
        dark = s["layout"] in DARK_LAYOUTS
        slide.background.fill.solid()
        slide.background.fill.fore_color.rgb = PETROL if dark else WHITE
        frame = slide.shapes.title.text_frame
        frame.word_wrap, frame.vertical_anchor = True, MSO_ANCHOR.TOP
        frame.margin_left = frame.margin_right = frame.margin_top = frame.margin_bottom = 0
        run = frame.paragraphs[0].add_run()
        run.text = s["title"]
        run.font.size, run.font.bold, run.font.color.rgb = Pt(35), True, BONE if dark else PETROL
        frame.paragraphs[0].alignment = PP_ALIGN.LEFT
        LAYOUTS[s["layout"]](slide, s)
        slide.notes_slide.notes_text_frame.text = s["note"]
    deck.core_properties.title = "Bayes's Vault: Proje Sunumu"
    deck.core_properties.author = "İrem Aydın"
    deck.core_properties.language = "tr-TR"
    TARGET.parent.mkdir(exist_ok=True)
    deck.save(str(TARGET))
    total = sum(s["minutes"] for s in slides)
    short = total - sum(slides[i - 1]["minutes"] for i in (5, 7, 10))
    print(f"{TARGET.relative_to(ROOT)} yazıldı: {len(slides)} slayt, tam {total:g} dk, kısa rota {short:g} dk")


if __name__ == "__main__":
    main()
