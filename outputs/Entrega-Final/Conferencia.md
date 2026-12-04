# ClipMark — conferência acadêmica final

Revisão: 04/12/2026. Professor: Guilherme Henrique. Turma: 1º A.

## Critérios conferidos individualmente

| Critério | Resultado e evidência |
|---|---|
| Capa fiel ao modelo oficial | Estrutura do DOCX do professor reutilizada; uma página, instituição, título, nomes, turma e data definitivos. |
| Dados acadêmicos | Três nomes fornecidos, sem campos provisórios; professor corrigido para Guilherme Henrique, identificado na apresentação. |
| Apresentação e situação real | Problema de recuperação de momentos, finalidade do banco, hub e extensão descritos. |
| Funcionalidades reais | Pausa, timestamp inicial, Markdown, sincronização, histórico com consentimento; IA/transcrição/importação explicitamente ausentes. |
| Minimundo e entidades | Cinco entidades reais inter-relacionadas; obrigatoriedades, propriedade, exclusão e cardinalidades descritas. |
| DER no brModelo | Serializador, carregador e renderizador do JAR oficial utilizados. DER.brM3 também aberto na interface oficial nesta revisão. |
| Integridade do arquivo nativo | Reabertura automática compara nomes, tipos, nulabilidade, PKs, UNIQUEs e oito FKs com o catálogo da migration aplicada localmente. |
| Cardinalidades | Zero ou vários filhos; coleção opcional; histórico zero ou um por vídeo/proprietário; nota com vídeo obrigatório. auth.users admite zero ou um perfil estruturalmente; trigger cria um no cadastro normal. |
| PKs e FKs | Inclui referências compostas com proprietário; UNIQUE composto não marcado como unicidade individual de cada coluna. |
| Legibilidade do DER | Exportação pelo brModelo em escala 3, linhas ortogonais, sem atravessar caixas; uma página A4 paisagem. PNG em alta resolução e nativo disponíveis para ampliar. |
| Dicionário completo | 32 colunas: perfis 3, colecoes 4, videos 11, historico 5, anotacoes 9. auth.users separado como dependência externa. |
| Tipos e nulabilidade | As 32 linhas comparadas automaticamente com o catálogo SQL. timestamptz é alias PostgreSQL de timestamp with time zone. |
| Restrições e valores | Defaults, PK/FK, UNIQUEs compostos, índices relevantes, exclusões, triggers e RLS explicados. busca é tsvector gerado, não DEFAULT; conteudo continua text. |
| Tabelas fiéis ao modelo | Cinco colunas exigidas, cabeçalhos cinza, bordas pretas, texto editável; cada tabela inteira na mesma página. |
| SQL integral | 31 instruções da migration: tabelas, índices, funções, triggers, permissões, políticas e pesquisa. |
| Syntax highlighting | Palavras-chave, tipos, strings e comentários com cores para impressão; fonte monoespaçada de 10 pontos. |
| SQL selecionável/editável | Texto nativo no DOCX e PDF; páginas de código não rasterizadas. |
| Equivalência do SQL | 1.217 tokens relevantes idênticos entre DOCX e migration, ignorando espaços e comentários. Banco.sql é cópia byte a byte da migration. |
| Conteúdo sem invenções | Sem credenciais, dados privados do banco, nomes fictícios ou resultados de testes novos não executados. |
| Sem campos provisórios | Conferência textual e visual realizada; exemplos do modelo substituídos. |
| Paginação | Dez páginas; capa única, apresentação única, DER único paisagem, quatro páginas de dicionário e três de SQL. Sem páginas vazias ou títulos isolados. |
| Inspeção visual do PDF | Todas as páginas renderizadas individualmente e inspecionadas; corrigidos identificadores partidos e quebras inadequadas. |
| DOCX editável | Tabelas nativas, parágrafos e SQL editáveis; imagem do DER em linha. |
| Google Docs | Cópia importada e convertida para formato nativo; PDF exportado pelo Google Docs com dez páginas, todas renderizadas e inspecionadas. DER na página 3 paisagem e tabelas inteiras. |
| Links | Aplicação e repositório incluídos como hyperlinks no DOCX/PDF. |
| Pacote completo | DOCX, PDF, brM3, PNG, SQL e este relatório, sem caches, logs, dependências ou segredos. |

## Fontes e limites

- Estrutura editorial: modelo oficial DOCX e PDFs fornecidos, além do enunciado do professor.
- Fonte técnica: supabase/migrations/202612020001_initial.sql e catálogo local derivado de sua execução. O banco de produção não foi alterado nem recebeu novos testes nesta revisão.
- Evidências existentes de produção: outputs/testes-producao-api.json e outputs/testes-producao-browser.json, de 03/12/2026. Sustentam as verificações anteriores de CRUD, pesquisa, isolamento, FKs e recuperação entre sessões; não são uma nova auditoria remota de 04/12.
- O link indicado como documento compartilhado é o enunciado do professor, somente leitura. Foi preservado. A revisão usa um NOVO link, que deve substituir o link de trabalho no formulário, se este já tiver sido enviado.
- Professor com acesso de comentarista no endereço indicado pelo enunciado. Notificação de compartilhamento desativada. E-mails dos integrantes não foram fornecidos, portanto não foram adicionados como editores.
- Há pequenas diferenças de composição entre LibreOffice e Google Docs, mas a quantidade de páginas, conteúdo, orientação e integridade das tabelas foram conferidos em ambos.
- Arquivos e versões anteriores preservados. Aplicação e schema de produção não modificados.

## Links de entrega

- Google Docs: https://docs.google.com/document/d/1UEGurMIVl_NuXxg6__3q6r2YiEMtS9RAGHPPB4CGtpc/edit
- Aplicação: https://clipmark-e70.pages.dev
- Repositório público: https://github.com/Khaos41x/clipmark
- Arquivos finais: https://github.com/Khaos41x/clipmark/tree/main/outputs/Entrega-Final

SHA-256 de Banco.sql: cd5498fe2d9b10a7284e8d96e3ba8ac98eb0044899bc3c2617dbbaab51dc88fa
