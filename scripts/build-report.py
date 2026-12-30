"""docs/PROJE-RAPORU.md dosyasından Word ve PDF raporu üretir.

Kurulum : python -m pip install -r requirements-belgeler.txt
Çalıştır: python scripts/build-report.py
Çıktı   : teslim/Bayes-Vault-Proje-Raporu.docx  (Chrome, Edge ya da Chromium varsa PDF de üretilir)
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import pypandoc
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "docs" / "PROJE-RAPORU.md"
TARGET = ROOT / "teslim" / "Bayes-Vault-Proje-Raporu.docx"
INK, SEAM = RGBColor(0x0F, 0x22, 0x26), "B9C6C2"


def set_font(style, name, size, bold=None, color=INK):
    style.font.name, style.font.size, style.font.color.rgb = name, Pt(size), color
    style.font.italic = False
    if bold is not None:
        style.font.bold = bold
    fonts = style.element.get_or_add_rPr().get_or_add_rFonts()
    for key in list(fonts.attrib):
        if "Theme" in key:
            del fonts.attrib[key]
    for key in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(key), name)


def style_table(table):
    table.autofit = True
    properties = table._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "bottom", "insideH"):
        line = OxmlElement(f"w:{edge}")
        for key, value in (("val", "single"), ("sz", "4"), ("space", "0"), ("color", SEAM)):
            line.set(qn(f"w:{key}"), value)
        borders.append(line)
    # Word şeması: tblBorders, aşağıdaki öğelerden önce gelmelidir.
    later = [n for n in properties if n.tag in {qn(f"w:{x}") for x in ("shd", "tblLayout", "tblCellMar", "tblLook", "tblCaption", "tblDescription")}]
    later[0].addprevious(borders) if later else properties.append(borders)
    for index, row in enumerate(table.rows):
        row._tr.get_or_add_trPr().insert(0, OxmlElement("w:cantSplit"))
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.space_before = Pt(3)
                paragraph.paragraph_format.space_after = Pt(3)
                paragraph.paragraph_format.keep_with_next = index < len(table.rows) - 1
                for run in paragraph.runs:
                    run.font.size = Pt(10)
                    if index == 0:
                        run.font.bold = True


def add_page_number(section):
    paragraph = section.footer.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    paragraph.add_run("İrem Aydın, 2544001003, sayfa ").font.size = Pt(9)
    run = paragraph.add_run()
    run.font.size = Pt(9)
    for kind, text in (("begin", None), (None, "PAGE"), ("end", None)):
        node = OxmlElement("w:fldChar" if kind else "w:instrText")
        if kind:
            node.set(qn("w:fldCharType"), kind)
        else:
            node.text = text
        run._r.append(node)


CSS = """
@page { size: A4; margin: 23mm 25mm; @bottom-right { content: "İrem Aydın, 2544001003, sayfa " counter(page); font: 9pt Calibri, Carlito, sans-serif; color: #40565a; } }
body { font: 11pt/1.45 Calibri, Carlito, "Segoe UI", sans-serif; color: #0f2226; margin: 0; max-width: none; padding: 0; }
h1, h2, h3 { font-family: Cambria, Caladea, Georgia, serif; line-height: 1.15; break-after: avoid; }
h1 { font-size: 28pt; margin: 0 0 14pt; text-align: left; } h2 { font-size: 18pt; margin: 22pt 0 6pt; } h3 { font-size: 13pt; margin: 14pt 0 4pt; }
p { margin: 0 0 7pt; orphans: 3; widows: 3; } li { margin-bottom: 2pt; } li p { margin: 0; } a { color: #0b5c6b; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 11pt; font-size: 10pt; break-inside: avoid; }
th, td { padding: 4pt 6pt 4pt 0; border-bottom: .5pt solid #b9c6c2; vertical-align: top; text-align: left; } thead th { border-bottom: 1pt solid #0f2226; }
figure { margin: 8pt 0 12pt; break-inside: avoid; } figcaption { font-size: 9.5pt; margin-top: 4pt; } img { max-width: 100%; display: block; }
math[display="block"] { margin: 8pt 0; font-size: 12pt; } code { font-size: 10pt; }
"""


def find_browser():
    """PDF için sistemdeki Chrome, Edge ya da Chromium'u bulur."""
    for name in ("google-chrome", "chromium", "chromium-browser", "chrome", "msedge", "microsoft-edge"):
        if shutil.which(name):
            return shutil.which(name)
    places = [Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
              Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge")]
    for base in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        if os.environ.get(base):
            places += [Path(os.environ[base]) / "Google/Chrome/Application/chrome.exe",
                       Path(os.environ[base]) / "Microsoft/Edge/Application/msedge.exe"]
    return next((str(p) for p in places if p.exists()), None)


def build_pdf():
    """Markdown'ı HTML'e, HTML'i tarayıcıyla PDF'e çevirir; formüller MathML olarak çizilir."""
    browser, target = find_browser(), TARGET.with_suffix(".pdf")
    if not browser:
        print("Chrome ya da Edge bulunamadı. PDF için Word'de Dosya > Farklı Kaydet > PDF kullan.")
        return
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        page = Path(folder) / "rapor.html"
        header = Path(folder) / "stil.html"
        header.write_text(f"<style>{CSS}</style>", encoding="utf-8")
        pypandoc.convert_file(
            str(SOURCE), "html5", format="markdown+tex_math_dollars", outputfile=str(page),
            extra_args=["--standalone", "--mathml", "--embed-resources", f"--resource-path={SOURCE.parent}",
                        f"--include-in-header={header}", "-V", "document-css=false"])
        command = [browser, "--headless", "--disable-gpu", "--no-pdf-header-footer",
                   f"--user-data-dir={Path(folder) / 'profil'}", f"--print-to-pdf={target}", page.as_uri()]
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            command.insert(1, "--no-sandbox")
        subprocess.run(command, check=True, timeout=120, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"{target.relative_to(ROOT)} yazıldı")


def main():
    TARGET.parent.mkdir(exist_ok=True)
    pypandoc.convert_file(
        str(SOURCE), "docx", format="markdown+tex_math_dollars", outputfile=str(TARGET),
        extra_args=[f"--resource-path={SOURCE.parent}"])
    document = Document(str(TARGET))
    for section in document.sections:
        section.page_width, section.page_height = Cm(21), Cm(29.7)
        section.left_margin = section.right_margin = Cm(2.5)
        section.top_margin = section.bottom_margin = Cm(2.3)
        section.header_distance = section.footer_distance = Cm(1.2)
        section.gutter = Cm(0)
        add_page_number(section)

    styles = document.styles
    for name in ("Normal", "Body Text", "First Paragraph", "Compact"):
        set_font(styles[name], "Calibri", 11)
    for name in ("Body Text", "First Paragraph"):
        styles[name].paragraph_format.space_before = Pt(0)
        styles[name].paragraph_format.space_after = Pt(7)
        styles[name].paragraph_format.line_spacing = 1.12
    set_font(styles["Title"], "Cambria", 28, True)
    styles["Title"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    # Markdown'daki ## ve ### başlıkları Word'de Başlık 1 ve Başlık 2 olur.
    for paragraph in document.paragraphs:
        if paragraph.style.name == "Heading 2":
            paragraph.style = styles["Heading 1"]
        elif paragraph.style.name == "Heading 3":
            paragraph.style = styles["Heading 2"]
    for name, size, before in (("Heading 1", 18, 18), ("Heading 2", 13, 12)):
        set_font(styles[name], "Cambria", size, True)
        layout = styles[name].paragraph_format
        layout.space_before, layout.space_after, layout.keep_with_next = Pt(before), Pt(5), True
    for style in styles:
        if style.name in ("Image Caption", "Caption"):
            set_font(style, "Calibri", 9.5)
    for paragraph in document.paragraphs:
        if paragraph.style.name == "Captioned Figure":
            paragraph.paragraph_format.keep_with_next = True
    for table in document.tables:
        if len(table.rows) > 1:  # tek hücreli şekil tablolarına dokunma
            style_table(table)
            following = table._tbl.getnext()
            for paragraph in document.paragraphs:
                if paragraph._p is following and not paragraph.style.name.startswith("Heading"):
                    paragraph.paragraph_format.space_before = Pt(9)
    document.core_properties.author = "İrem Aydın"
    document.core_properties.title = "Bayes's Vault: Proje Raporu"
    document.core_properties.language = "tr-TR"
    document.save(str(TARGET))
    print(f"{TARGET.relative_to(ROOT)} yazıldı")

    build_pdf()
    if "[DOLDURULACAK]" in SOURCE.read_text(encoding="utf-8"):
        print("UYARI: raporda [DOLDURULACAK] işaretli alanlar var.", file=sys.stderr)


if __name__ == "__main__":
    main()
