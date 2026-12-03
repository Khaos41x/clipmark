"""Adaptation of the validated Excalidraw Cloud DOCX process for ClipMark."""
import json,re,shutil
from pathlib import Path
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION_START
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pygments import lex
from pygments.lexers import SqlLexer
from pygments.token import Token
ROOT=Path(__file__).resolve().parents[1]
cat=json.loads((ROOT/'docs/modelo/catalogo-local.json').read_text(encoding='utf-8'))
doc=Document(ROOT/'work/modelo-professor.docx')
for child in list(doc.element.body):
 if child.tag!=qn('w:sectPr'):doc.element.body.remove(child)
def setup(s,land=False):
 s.page_width=Cm(42 if land else 21);s.page_height=Cm(29.7)
 s.left_margin=s.right_margin=Cm(2.0 if land else 2.54);s.top_margin=s.bottom_margin=Cm(2.0 if land else 2.54)
 s.footer_distance=Cm(1.1);s.footer.is_linked_to_previous=False
 for old in list(s.header.paragraphs):old.text=''
 for old in list(s.footer.paragraphs):old.text=''
 p=s.footer.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.RIGHT
 f=OxmlElement('w:fldSimple');f.set(qn('w:instr'),'PAGE');p._p.append(f)
setup(doc.sections[0]);doc.sections[0].different_first_page_header_footer=True
style=doc.styles['Normal'];style.font.name='Arial';style.font.size=Pt(11)
style.paragraph_format.space_after=Pt(8);style.paragraph_format.line_spacing=1.0
for name in ['Title','Heading 1','Heading 2']:
 st=doc.styles[name];st.font.name='Arial';st.font.size=Pt(14 if name=='Heading 1' else 12);st.font.bold=True;st.font.color.rgb=RGBColor(0,0,0)
 st.paragraph_format.keep_with_next=True;st.paragraph_format.space_before=Pt(0);st.paragraph_format.space_after=Pt(10)
def p(t='',size=None,bold=False,center=False,after=8):
 x=doc.add_paragraph();x.paragraph_format.space_after=Pt(after)
 if center:x.alignment=WD_ALIGN_PARAGRAPH.CENTER
 r=x.add_run(t);r.bold=bold
 if size:r.font.size=Pt(size)
 return x
def blank(pt):
 x=p('',after=0);x.paragraph_format.line_spacing=Pt(pt);x.add_run(' ').font.size=Pt(1)
def heading(t):doc.add_heading(t,1)
p('[INSTITUIÇÃO DE ENSINO — A PREENCHER]',12,center=True,after=0);blank(160)
x=p('DOCUMENTAÇÃO SIMPLIFICADA\nBANCO DE DADOS',28,True,True,10);x.style='Title'
for r in x.runs:r.font.size=Pt(28)
p('SISTEMA CLIPMARK',16,center=True,after=0);blank(130)
p('Nome dos integrantes: [A PREENCHER]',12,after=12)
p('Turma: [A PREENCHER]',12,after=12)
p('Professor e disciplina: [A PREENCHER, SE EXIGIDO]',11,after=12)
blank(80);p('Dezembro 2026',11,center=True,after=0)
doc.add_page_break();heading('Apresentação')
for text in [
'O ClipMark é uma memória pessoal para conteúdos audiovisuais. O usuário salva vídeos do YouTube, assiste ao conteúdo e registra anotações vinculadas a instantes específicos. Posteriormente, recupera suas ideias pela biblioteca, pelo histórico, por coleções ou por pesquisa textual, sem depender de inteligência artificial.',
'O minimundo possui cinco entidades relacionadas: PERFIS, COLECOES, VIDEOS, HISTORICO e ANOTACOES. O perfil representa o proprietário dos dados e corresponde a uma identidade externa mantida pelo Supabase Auth. Cada perfil possui zero ou várias coleções e vídeos. Cada coleção e vídeo pertence a exatamente um perfil.',
'Um vídeo pode pertencer a nenhuma ou a uma coleção do mesmo proprietário. Cada coleção pode conter zero ou vários vídeos. Um vídeo possui zero ou várias anotações; cada anotação pertence a um único vídeo e a seu proprietário, armazenando o instante em segundos e o texto registrado pelo usuário.',
'O histórico mantém no máximo um registro por vídeo e proprietário, com a última posição e a data da reprodução. Um vídeo pode ainda não possuir histórico. O modelo não representa sessões completas de reprodução nem armazena transcrições ou o arquivo audiovisual.'
]:p(text)
doc.add_heading('Regras de negócio',2)
rules=[
'O cadastro cria um perfil associado à identidade do Supabase Auth. Senhas não são armazenadas em tabelas próprias.',
'Cada usuário acessa exclusivamente seus próprios dados. RLS controla leitura e escrita; FKs compostas impedem associar notas, histórico ou vídeos a registros de outro proprietário.',
'O identificador YouTube possui 11 caracteres válidos e é único por proprietário. O título é obrigatório. A duração é opcional até ser informada pelo player.',
'Nomes de coleção são obrigatórios e únicos por proprietário, sem distinguir maiúsculas e espaços externos.',
'Cada anotação possui texto obrigatório de até 20.000 caracteres e timestamp inteiro não negativo. O timestamp vem do player ou de edição explícita do usuário.',
'Excluir uma coleção preserva os vídeos, removendo seu vínculo com ela. Excluir um vídeo remove suas anotações e seu histórico. Excluir a identidade remove os dados do perfil.',
'Vídeos e anotações podem ser favoritos. A pesquisa utiliza índices textuais sobre títulos, autores, descrições e notas; coleções podem ser localizadas por nome.',
'O histórico do hub registra progresso. Na extensão, o histórico automático já está implementado, inicia desativado e exige consentimento explícito. É restrito ao YouTube e permite desativação e exclusão.',
'Vídeos com incorporação bloqueada podem ser abertos no YouTube. O sistema não inventa transcrições, fontes ou timestamps.'
]
for i,text in enumerate(rules,1):p(f'{i}. {text}',10.5,after=6)
s=doc.add_section(WD_SECTION_START.NEW_PAGE);setup(s,True)
heading('Diagrama Entidade Relacionamento de Nível Lógico')
doc.add_picture(str(ROOT/'outputs/der-logico.png'),width=Cm(38))
p('Diagrama gerado, salvo e reaberto pelo brModelo oficial. Página A3 em paisagem para preservar a legibilidade. Cinco entidades de domínio e auth.users como identidade externa. Detalhes das restrições no dicionário e no SQL integral.',9)
s=doc.add_section(WD_SECTION_START.NEW_PAGE);setup(s)
heading('Dicionário de Dados')
p('Tipos, nulabilidade e chaves derivados do catálogo da migration executada em PostgreSQL local (PGlite). PK significa chave primária; FK, chave estrangeira. O schema auth é gerenciado pelo Supabase e não é recriado pelo SQL da aplicação.',10)
notes={'id':'Identificador único UUID.','nome':'Nome obrigatório, de 1 a 100 caracteres após aparar espaços.','proprietario_id':'Perfil dono do registro. Integra FKs compostas onde aplicável.','criado_em':'Data de criação, padrão now().','youtube_id':'ID YouTube válido de 11 caracteres; único por proprietário.','titulo':'Título obrigatório, de 1 a 300 caracteres.','autor':'Autor disponível; padrão vazio; até 300 caracteres.','descricao':'Descrição disponível ou cadastrada; até 10.000 caracteres.','colecao_id':'Coleção opcional do mesmo proprietário. Excluir coleção limpa somente este vínculo.','favorito':'Marca pessoal de favorito; padrão false.','duracao_segundos':'Duração não negativa; nula até informada pelo player.','busca':'Vetor gerado em português e indexado por GIN para pesquisa.','video_id':'Vídeo do mesmo proprietário, validado por FK composta.','posicao_segundos':'Última posição inteira não negativa; padrão zero.','assistido_em':'Data da última reprodução registrada.','segundo':'Timestamp inteiro não negativo associado à anotação.','conteudo':'Texto obrigatório, de 1 a 20.000 caracteres.','atualizado_em':'Data atualizada automaticamente a cada alteração da anotação.'}
def dictionary(t):
 x=p(t['name'].upper(),11,True,after=4);x.paragraph_format.keep_with_next=True;x.paragraph_format.space_before=Pt(10)
 tab=doc.add_table(rows=1,cols=5);tab.autofit=False
 widths=[3.3,2.6,1.2,4.0,4.82]
 for column,width in zip(tab.columns,widths):column.width=Cm(width)
 for c,h in zip(tab.rows[0].cells,['Coluna','Tipo','Nulo','Links para','Comentários']):c.text=h
 for c in t['columns']:
  pk=any(k['type']=='p' and c['name'] in k['columns'] for k in t['constraints'])
  fks=[k for k in t['constraints'] if k['type']=='f' and c['name'] in k['columns']]
  links=[]
  for k in fks:
   j=k['columns'].index(c['name']);links.append(('auth.' if k['referencedSchema']=='auth' else '')+k['referencedTable']+'.'+k['referencedColumns'][j])
  typ=c['type'].replace('timestamp with time zone','timestamptz')
  comment=notes[c['name']]
  if t['name']=='perfis' and c['name']=='id':comment='Mesmo ID da identidade Supabase Auth. Nunca contém senha.'
  if t['name']=='colecoes' and c['name']=='nome':comment+=' Único por proprietário sem diferenciar maiúsculas.'
  row=tab.add_row()
  for cell,val in zip(row.cells,[c['name']+(' (PK)' if pk else '')+(' (FK)' if fks else ''),typ,'Sim' if c['nullable'] else 'Não','\n'.join(dict.fromkeys(links)) or '—',comment]):cell.text=val
 for ri,row in enumerate(tab.rows):
  row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
  for cell,w in zip(row.cells,widths):
   cell.width=Cm(w)
   for pp in cell.paragraphs:
    pp.paragraph_format.space_after=Pt(3);pp.paragraph_format.space_before=Pt(3)
    pp.paragraph_format.keep_with_next=ri<len(tab.rows)-1;pp.paragraph_format.keep_together=True
    for r in pp.runs:r.font.name='Arial';r.font.size=Pt(9.5);r.bold=ri==0;r.font.color.rgb=RGBColor(0,0,0)
   borders=OxmlElement('w:tcBorders')
   for edge in ['top','left','bottom','right']:
    e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'5');e.set(qn('w:color'),'D9D9D9');borders.append(e)
   cell._tc.get_or_add_tcPr().append(borders)
   if ri==0:
    sh=OxmlElement('w:shd');sh.set(qn('w:fill'),'E4E4E4');cell._tc.get_or_add_tcPr().append(sh)
 tab.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
by={t['name']:t for t in cat['tables']}
dictionary(by['perfis']);dictionary(by['colecoes'])
doc.add_page_break();dictionary(by['videos'])
doc.add_page_break();dictionary(by['historico']);dictionary(by['anotacoes'])
heading('Modelo Físico');doc.paragraphs[-1].paragraph_format.page_break_before=True
p('SQL integral executável em um projeto Supabase PostgreSQL novo. Inclui tabelas, restrições, índices, triggers, pesquisa e RLS. O schema auth e os papéis anon e authenticated são fornecidos pelo Supabase. A execução de validação local simula apenas essa infraestrutura externa.',10)
sql=(ROOT/'supabase/migrations/202612020001_initial.sql').read_text(encoding='utf-8')
shutil.copyfile(ROOT/'supabase/migrations/202612020001_initial.sql',ROOT/'outputs/modelo-fisico-completo.sql')
def lines_safe(line,limit=85):
 toks=re.findall(r"'(?:''|[^'])*'|\S+|[ \t]+",line);out=[];cur=''
 for tok in toks:
  if len(cur)+len(tok)>limit and tok.strip() and cur.strip():out.append(cur.rstrip());cur='  '+tok
  else:cur+=tok
 if cur.strip():out.append(cur.rstrip())
 return out or ['']
for block in re.split(r'\n\s*\n',sql):
 for line in [y for x in block.splitlines() for y in lines_safe(x)]:
  pp=doc.add_paragraph();pp.paragraph_format.space_after=Pt(0);pp.paragraph_format.line_spacing=1.0
  pp.paragraph_format.keep_together=True
  for token,value in lex(line,SqlLexer()):
   if not value.rstrip('\n'):continue
   rr=pp.add_run(value.rstrip('\n'));rr.font.name='Consolas';rr.font.size=Pt(8.5)
   if token in Token.Keyword:rr.font.color.rgb=RGBColor.from_string('7A1616');rr.bold=True
   elif token in Token.Literal.String:rr.font.color.rgb=RGBColor.from_string('165A25')
 p('',after=5)
for root in [doc.styles.element,doc.element]:
 for b in list(root.iter(qn('w:pBdr'))):b.getparent().remove(b)
doc.core_properties.title='Documentação Simplificada Banco de Dados ClipMark'
doc.core_properties.author='[Integrantes a preencher]'
doc.core_properties.last_modified_by='ClipMark'
doc.save(ROOT/'outputs/clipmark-documentacao-academica.docx')
print('DOCX gerado com capa provisória e SQL integral.')
