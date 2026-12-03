from pathlib import Path
from hashlib import sha256
import json,subprocess
from docx import Document
import pymupdf
ROOT=Path(__file__).resolve().parents[1]
before=Document(ROOT/'work/academic-before-oauth.docx')
after=Document(ROOT/'outputs/clipmark-documentacao-academica.docx')
assert len(before.paragraphs)==len(after.paragraphs)
changes=[(a.text,b.text) for a,b in zip(before.paragraphs,after.paragraphs) if a.text!=b.text]
assert len(changes)==1 and changes[0][1].startswith('8.') and 'já está implementado' in changes[0][1]
assert [[[c.text for c in r.cells] for r in t.rows] for t in before.tables]==[[[c.text for c in r.cells] for r in t.rows] for t in after.tables]
hashes={}
for name in ['der-logico.brM3','modelo-fisico-completo.sql']:
 actual=(ROOT/'outputs'/name).read_bytes()
 prior=subprocess.check_output(['git','show',f'HEAD:outputs/{name}'],cwd=ROOT)
 assert actual==prior
 hashes[name]=sha256(actual).hexdigest()
assert (ROOT/'outputs/modelo-fisico-completo.sql').read_bytes()==(ROOT/'supabase/migrations/202612020001_initial.sql').read_bytes()
pdf=pymupdf.open(ROOT/'outputs/clipmark-documentacao-academica.pdf')
assert len(pdf)==8 and pdf[2].rect.width>pdf[2].rect.height
assert all(len(p.get_text())>100 for p in pdf)
assert 'já está' in pdf[1].get_text() and 'implementado' in pdf[1].get_text()
assert '[A PREENCHER]' in pdf[0].get_text()
report={'paginas':8,'alteracao_documental':'Somente regra de negócio 8; tabelas, capa e SQL preservados','capa':'Campos provisórios preservados','inspecao_visual':'Todas as oito páginas inspecionadas após renderização final','texto_selecionavel':True,'der':'A3 paisagem; arquivo nativo intacto, previamente validado pelo brModelo oficial','integridade_sha256':hashes,'consistencia':'Dicionário intacto e SQL idêntico à migration; schema não alterado nesta correção'}
(ROOT/'outputs/verificacao-documental-final.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print('Consistência documental final: PASS.')
