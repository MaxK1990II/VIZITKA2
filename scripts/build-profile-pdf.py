"""Build the site's concise Russian profile. Requires reportlab and Pillow.

Run: python scripts/build-profile-pdf.py
Set PROFILE_FONT_DIR to a directory with DejaVuSans.ttf/DejaVuSans-Bold.ttf
when Segoe UI is unavailable. The catalogue and print totals are current
figures from the centre's head. The July article describes the centre's launch.
"""

from pathlib import Path
import os

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/files/maxim-kanochkin-profile-ru.pdf"
PHOTO = ROOT / "public/maxim-kanochkin-portrait.png"
SOURCE = "https://up-pro.ru/library/modernization/technologies_equipment/gaz-centr-additivnyh-tehnologij/"
WEBSITE = "https://kanochkinmm.ru/"
DEMO = WEBSITE + "#cobot-demo"
WIDTH, HEIGHT = 595.2756, 841.8898  # A4, points
MARGIN = 40
CONTENT = WIDTH - 2 * MARGIN
INK = colors.HexColor("#0D0E11")
MUTED = colors.HexColor("#413C39")
BRONZE = colors.HexColor("#804621")
COPPER = colors.HexColor("#DFB18A")
TINT = colors.HexColor("#F8F3EE")
RULE = colors.HexColor("#D8C7B9")


def fonts():
    configured = os.getenv("PROFILE_FONT_DIR")
    candidates = []
    if configured:
        candidates.append((Path(configured), "DejaVuSans.ttf", "DejaVuSans-Bold.ttf"))
    candidates.extend([
        (Path(os.getenv("WINDIR", "C:/Windows")) / "Fonts", "segoeui.ttf", "segoeuib.ttf"),
        (Path("/usr/share/fonts/truetype/dejavu"), "DejaVuSans.ttf", "DejaVuSans-Bold.ttf"),
    ])
    for folder, regular, bold in candidates:
        if (folder / regular).is_file() and (folder / bold).is_file():
            pdfmetrics.registerFont(TTFont("Profile", str(folder / regular)))
            pdfmetrics.registerFont(TTFont("ProfileBold", str(folder / bold)))
            pdfmetrics.registerFontFamily("Profile", normal="Profile", bold="ProfileBold")
            return
    raise RuntimeError("Set PROFILE_FONT_DIR to a directory containing DejaVu Sans regular and bold TTF files")


def paragraph(pdf, text, x, top, width, size=10, leading=14, color=INK, bold=False):
    style = ParagraphStyle(
        "profile", fontName="ProfileBold" if bold else "Profile",
        fontSize=size, leading=leading, textColor=color, alignment=TA_LEFT,
        spaceBefore=0, spaceAfter=0, allowWidows=0, allowOrphans=0,
    )
    item = Paragraph(text, style)
    _, height = item.wrap(width, HEIGHT)
    item.drawOn(pdf, x, top - height)
    return top - height


def rule(pdf, top):
    pdf.setStrokeColor(RULE)
    pdf.setLineWidth(0.6)
    pdf.line(MARGIN, top, WIDTH - MARGIN, top)


def header(pdf):
    pdf.setFillColor(INK)
    pdf.rect(0, HEIGHT - 151, WIDTH, 151, fill=1, stroke=0)
    # Clip the original portrait to the masthead, preserving its aspect ratio.
    width = 177
    with Image.open(PHOTO) as photo:
        height = width * photo.height / photo.width
    pdf.saveState()
    clip = pdf.beginPath()
    clip.rect(WIDTH - width, HEIGHT - 151, width, 151)
    pdf.clipPath(clip, fill=0, stroke=0)
    pdf.drawImage(ImageReader(str(PHOTO)), WIDTH - width, HEIGHT - height + 40, width, height)
    pdf.restoreState()

    paragraph(pdf, "Максим Каночкин", MARGIN, HEIGHT - 19, 364,
              size=29, leading=34, color=colors.white, bold=True)
    paragraph(pdf, "Руководитель направления<br/>технологического развития производства",
              MARGIN, HEIGHT - 64, 363, size=14, leading=18, color=COPPER, bold=True)
    paragraph(pdf, "Нижний Новгород  ·  Готов к командировкам и гибридной работе в Москве",
              MARGIN, HEIGHT - 115, 354, size=9, leading=12, color=colors.white)


def position(pdf, top, company, dates, role, detail):
    paragraph(pdf, company, MARGIN, top, 230, 10, 13, BRONZE, bold=True)
    pdf.setFont("Profile", 9.4)
    pdf.setFillColor(MUTED)
    pdf.drawRightString(WIDTH - MARGIN, top - 10, dates)
    bottom = paragraph(pdf, role, MARGIN, top - 17, CONTENT, 13, 16, bold=True)
    return paragraph(pdf, detail, MARGIN, bottom - 5, CONTENT, 10.3, 14, MUTED)


def results(pdf, top):
    height = 70
    pdf.setFillColor(TINT)
    pdf.rect(MARGIN, top - height, CONTENT, height, fill=1, stroke=0)
    # Catalogue size, printed units and serial-production items are distinct.
    metrics = [
        ("&gt; 5 млн ₽", "экономический эффект<br/>ЦАТ за год"),
        ("1 119", "позиций освоено в ЦАТ<br/>на декабрь 2026 года"),
        ("&gt; 3 000", "изделий напечатано в ЦАТ<br/>на декабрь 2026 года"),
    ]
    column = CONTENT / len(metrics)
    pdf.setStrokeColor(RULE)
    for index, (value, label) in enumerate(metrics):
        left = MARGIN + index * column
        if index:
            pdf.line(left, top - 12, left, top - height + 12)
        paragraph(pdf, value, left + 14, top - 7, column - 28, 20, 24, BRONZE, bold=True)
        paragraph(pdf, label, left + 14, top - 36, column - 28, 9, 12, INK)
    return top - height


def footer(pdf):
    rule(pdf, 94)
    paragraph(pdf, f'<link href="{SOURCE}">История создания ЦАТ · «Управление производством», 30.07.2026</link>',
              MARGIN, 83, 319, 8.7, 11, BRONZE)
    paragraph(pdf, f'<link href="{DEMO}">3D-модель · AL-FLOW / CS620</link>',
              382, 83, 175, 8.7, 11, BRONZE)
    pdf.setFillColor(INK)
    pdf.rect(0, 0, WIDTH, 57, fill=1, stroke=0)
    for x, label, href in [
        (MARGIN, "kanochkinmm.ru", WEBSITE),
        (222, "maxi.k@mail.ru", "mailto:maxi.k@mail.ru"),
        (385, "Telegram · @MaxSames", "https://t.me/MaxSames"),
    ]:
        paragraph(pdf, f'<link href="{href}">{label}</link>', x, 37, 174, 10.5, 14, COPPER, bold=True)


def build():
    fonts()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    pdf = canvas.Canvas(str(OUTPUT), pagesize=(WIDTH, HEIGHT), pageCompression=1, invariant=1)
    pdf.setTitle("Максим Каночкин | Технологическое развитие производства")
    pdf.setAuthor("Максим Каночкин")
    pdf.setSubject("Промышленная робототехника, автоматизация и цифровизация производства")
    pdf.setCreator("kanochkinmm.ru")
    header(pdf)

    y = position(
        pdf, HEIGHT - 169, "Группа ГАЗ", "С августа 2024 года",
        "Начальник отдела развития, инноваций и аддитивных технологий",
        "Создал и возглавляю Центр аддитивных технологий (ЦАТ). Руковожу командой из четырёх специалистов. "
        "Выполняем заказы шести подразделений, серийно выпускаем более 50 позиций. Освоили до 70% "
        "номенклатуры пластиковых вспомогательных деталей для окрасочных роботов.",
    )
    y = results(pdf, y - 10) - 10
    projects = [
        "<b>INSPECTOR.</b> Руковожу инвестиционным проектом роботизированного контроля качества окраски. "
        "Отвечаю за цели, сроки и бюджет. С командой разрабатываю систему компьютерного зрения.",
        "<b>Офлайн-программирование роботов.</b> Разработал программу для проверки траекторий нанесения "
        "мастики на 3D-модели кузова. Карта покрытия помогает найти пропуски.",
        "<b>Кобот на сборке.</b> Спроектировал оснастку, настроил траектории кобота и подачу герметика. "
        "Опытная партия автомобилей прошла аудит качества и была отгружена заказчикам.",
        "<b>MES для ЦАТ.</b> Разработал и внедрил систему управления заказами. В ней команда рассчитывает "
        "расход материалов, планирует загрузку принтеров и отслеживает печать и отгрузку.",
        "<b>ГАЗОН.</b> Создал панель мониторинга и голосового ассистента для цеха окраски. Ассистент "
        "обрабатывает запросы к производственным показателям в локальной сети завода.",
    ]
    for text in projects:
        y = paragraph(pdf, text, MARGIN, y, CONTENT, 10.3, 14) - 5

    rule(pdf, y - 5)
    y = position(
        pdf, y - 16, "Технопарк", "С октября 2026 года",
        "Главный специалист · совместительство",
        "Автоматизирую проверку проектной документации и обмен сметами. В пилоте импортировали и "
        "пересчитали три сметы (233 позиции). Итоги без НДС в ГРАНД-Смете и Excel совпали до копейки.",
    )

    rule(pdf, y - 10)
    y = position(
        pdf, y - 20, "Группа ГАЗ", "С июля 2013 по июль 2024 года",
        "От слесаря-ремонтника до главного специалиста по оборудованию",
        "Налаживал роботов и настраивал нанесение эмали в нескольких окрасочных камерах. Разработал "
        "траектории для более чем 100 типов кузовов и кабин. Обучил операторов программировать роботов. "
        "Завод стал выполнять эту работу без привлечения иностранных специалистов.",
    )

    rule(pdf, y - 10)
    y = paragraph(pdf, "<b>Образование</b>  ·  НГТУ им. Р. Е. Алексеева, 2023. Эксплуатация "
                  "транспортно-технологических машин и комплексов. Кинешемский педагогический колледж, 2013.",
                  MARGIN, y - 20, CONTENT, 10, 13, MUTED)
    if y < 100:
        raise ValueError(f"Content is too tall for this font. Footer clearance: {y - 94:.1f} pt")
    footer(pdf)
    pdf.showPage()
    pdf.save()
    print(f"Created {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
