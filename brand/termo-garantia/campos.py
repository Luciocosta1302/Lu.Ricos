"""Adiciona campos preenchíveis (AcroForm) ao termo-base.pdf nas posições de campos.json.
Uso: node gera-pdf.cjs && python3 campos.py  ->  termo-garantia.pdf
As assinaturas ficam como linha em branco (assinar à mão), sem campo."""
import json, sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import (ArrayObject, BooleanObject, DictionaryObject, FloatObject,
                           NameObject, NumberObject, TextStringObject)

D = Path(__file__).parent
BASE, JS, OUT = (sys.argv[1:4] if len(sys.argv) >= 4 else (D / 'termo-base.pdf', D / 'campos.json', D / 'termo-garantia.pdf'))
w = PdfWriter(clone_from=PdfReader(BASE))
H = float(w.pages[0].mediabox.height)
campos = [c for c in json.loads(Path(JS).read_text()) if not c['nome'].startswith('ass_')]

fonte = DictionaryObject({NameObject('/Type'): NameObject('/Font'), NameObject('/Subtype'): NameObject('/Type1'),
                          NameObject('/BaseFont'): NameObject('/Helvetica'), NameObject('/Encoding'): NameObject('/WinAnsiEncoding')})
fonte_ref = w._add_object(fonte)
fields = ArrayObject()
for c in campos:
    page = w.pages[c.get('pagina', 0)]
    annots = page.get('/Annots') or ArrayObject()
    x0, y1 = c['x'], H - c['y']            # topo do campo
    y0 = H - (c['y'] + c['h'])              # base (linha)
    rect = ArrayObject([FloatObject(x0), FloatObject(y0 + 1), FloatObject(x0 + c['w']), FloatObject(y1 + 2)])
    f = DictionaryObject({
        NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Widget'),
        NameObject('/FT'): NameObject('/Tx'), NameObject('/T'): TextStringObject(c['nome']),
        NameObject('/Rect'): rect, NameObject('/F'): NumberObject(4), NameObject('/P'): page.indirect_reference,
        NameObject('/DA'): TextStringObject('/Helv 11 Tf 0.11 0.1 0.09 rg'),
        NameObject('/MK'): DictionaryObject(),
    })
    ref = w._add_object(f)
    fields.append(ref); annots.append(ref)
    page[NameObject('/Annots')] = annots
w._root_object[NameObject('/AcroForm')] = DictionaryObject({
    NameObject('/Fields'): fields, NameObject('/NeedAppearances'): BooleanObject(True),
    NameObject('/DA'): TextStringObject('/Helv 11 Tf 0 g'),
    NameObject('/DR'): DictionaryObject({NameObject('/Font'): DictionaryObject({NameObject('/Helv'): fonte_ref})}),
})
w.add_metadata({'/Title': 'Garantia — LU.RICOS', '/Author': 'LU.RICOS'})
with open(OUT, 'wb') as fh:
    w.write(fh)
print('campos:', [c['nome'] for c in campos])
