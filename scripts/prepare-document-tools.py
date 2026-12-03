"""Reuse the validated serializer and empty professor template, without prior project data."""
from pathlib import Path
import re,shutil
ROOT=Path(__file__).resolve().parents[1]
OLD=ROOT.parent.parent/'2026-11-27'/'miss-o-excalidraw-cloud-1-contexto'
(ROOT/'work').mkdir(exist_ok=True)
shutil.copyfile(OLD/'work/revisao/modelo-professor.docx',ROOT/'work/modelo-professor.docx')
shutil.copyfile(OLD/'work/brModelo.jar',ROOT/'work/brModelo.jar')
s=(OLD/'scripts/BrModeloGenerate.java').read_text(encoding='utf-8')
a=s.index('    return switch(table)');b=s.index('\n  static void table',a)
s=s[:a]+'''    return switch(table) {
      case "auth.users" -> new int[]{45,160,620};
      case "perfis" -> new int[]{45,440,620};
      case "colecoes" -> new int[]{45,790,620};
      case "videos" -> new int[]{830,160,650};
      case "historico" -> new int[]{830,900,650};
      case "anotacoes" -> new int[]{1630,160,630};
      default -> new int[]{45,160,620};
    };
  }
''' +s[b:]
s=s.replace('int width=2280,height=canvasHeight','int width=2320,height=canvasHeight')
s=s.replace('Excalidraw Cloud — DER lógico','ClipMark — DER lógico')
a=s.index('    text("EXCALIDRAW');b=s.index('    diagram.isCarregando=false;',a)
s=s[:a]+'''    text("CLIPMARK  |  DER LÓGICO",45,25,2100,60,30);
    text("PostgreSQL • 5 entidades de domínio • identidade externa Supabase Auth",45,85,2100,45,20);
    text("LEGENDA\\nPK: chave primária; FK: chave estrangeira. NULL: opcional.\\nAs FKs compostas preservam a propriedade dos dados.\\nCardinalidades nas extremidades: quantidade de registros.\\nAuth é externo; não armazena senhas nas tabelas da aplicação.\\nCHECK, UNIQUE, índices, DEFAULT e RLS: SQL e dicionário.",1630,900,630,230,18);
    canvasHeight=1420;
    text("Fonte: catálogo PostgreSQL aplicado e validado localmente. Estrutura e chaves verificadas após reabrir no brModelo oficial.",45,1330,2200,60,18);
''' +s[b:]
# Route links in the free spaces between tables. The native model retains each FK.
a=s.index('    if(target.equals("auth.users"))');b=s.index('    line.Inicie',a)
s=s[:a]+'''    if(target.equals("auth.users")){pa=new Point(cp[0]+300,cp[1]);pb=new Point(pp[0]+300,parent.getTopHeight());}
    else if(table.equals("colecoes") && target.equals("perfis")){pa=new Point(cp[0]+500,cp[1]);pb=new Point(pp[0]+500,parent.getTopHeight());}
    else if(table.equals("historico") && target.equals("videos")){pa=new Point(cp[0]+360,cp[1]);pb=new Point(pp[0]+360,parent.getTopHeight());}
    else if(table.equals("anotacoes") && target.equals("videos")){pa=new Point(cp[0],cp[1]+190);pb=new Point(pp[0]+pp[2],pp[1]+190);}
    else {pa=new Point(cp[0],cp[1]+70);pb=new Point(pp[0]+pp[2],pp[1]+70);}
''' +s[b:]
if not (ROOT/'scripts/BrModeloGenerate.java').exists():
 (ROOT/'scripts/BrModeloGenerate.java').write_text(s,encoding='utf-8')
s=(OLD/'scripts/brmodelo_generate.py').read_text(encoding='utf-8')
s=s.replace("{'perfis','pastas','quadros','arquivos_quadro'}","{'perfis','colecoes','videos','historico','anotacoes'}").replace("['perfis','pastas','quadros','arquivos_quadro']","['perfis','colecoes','videos','historico','anotacoes']")
(ROOT/'scripts/brmodelo_generate.py').write_text(s,encoding='utf-8')
print('Ferramentas reutilizadas; template vazio e JAR oficial copiados.')
