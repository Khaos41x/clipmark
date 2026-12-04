# ClipMark

Keep what matters. Memória pessoal de vídeos e anotações por timestamp.

Versão 0.2.0: o início da escrita pausa o vídeo e fixa o timestamp. Ctrl+Enter salva e continua com retomada condicional; “Só salvar” mantém a pausa. Rascunhos locais são separados por conta e vídeo e preservados após falhas. Editor Markdown compartilhado, com barra de formatação, preview e sanitização, sem alteração do schema. A extensão acompanha o contexto por eventos e mantém o composer acessível abaixo da lista rolável.

Hub publicado: https://clipmark-e70.pages.dev

Repositório privado: https://github.com/Khaos41x/clipmark

## Desenvolvimento

Requer Node.js 22 e npm. Execute `npm ci --legacy-peer-deps`, copie `.env.example` para `.env.local`, informe a URL e a chave **publicável** do projeto Supabase exclusivo, e execute `npm run dev`.

No projeto Supabase novo, aplique `supabase/migrations/202612020001_initial.sql`. A migration requer a infraestrutura padrão de Auth do Supabase. Email/senha é o método inicial; confirmação de email deve permanecer ativa em produção. Cadastre a URL publicada em Auth → URL Configuration.

Não coloque `service_role`, senha do banco ou chaves privadas em variáveis `VITE_`. O navegador recebe somente a chave publicável; RLS e FKs compostas protegem os dados.

## Utilização

1. Escolha “Continuar com Google” para entrar sem depender de SMTP, ou use uma conta por email já confirmada. A confirmação de email permanece ativa.
2. Em “Adicionar vídeo”, cole uma URL YouTube. Se os metadados não estiverem disponíveis, informe o título.
3. Abra o vídeo na biblioteca. Escreva no painel lateral e pressione Ctrl+Enter para registrar o momento atual.
4. Clique no timestamp de uma nota para recuperar o momento. Exporte as notas em Markdown com links para as fontes.
5. Organize em coleções, marque favoritos e use Ctrl+K/Cmd+K para pesquisar vídeos, notas, coleções e comandos.
6. Entre na mesma conta em outro navegador para recuperar os dados sincronizados.

O histórico do hub registra a última posição por vídeo. “Limpar histórico” remove esses registros; os vídeos e as notas permanecem. Vídeos com incorporação bloqueada podem ser abertos no YouTube.

## Validação

- `npm run typecheck`
- `npm run build`
- `npm test`
- `node scripts/check-database.mjs`: PostgreSQL local via PGlite com Auth simulado, RLS e integridade entre dois usuários.
- `npm run test:e2e`: Chromium com API e player controlados exclusivamente no teste. Não comprova Supabase ou YouTube em produção.

Os relatórios em `outputs/` distinguem testes locais de validação de produção. Não há conteúdo de demonstração embutido no aplicativo.

Google OAuth usa PKCE no hub e na extensão. O cliente web está no projeto Google Cloud exclusivo `clipmark-auth-202612`, em produção, com callback `https://kmjbzlzhxlnkcdopopcu.supabase.co/auth/v1/callback`. ID e segredo ficam na configuração do provedor Google do Supabase; o segredo nunca é enviado ao frontend. A extensão usa o callback exato `https://edfkhdiinlhnbfikhdkidkbkcdalcjbf.chromiumapp.org/oauth`, autorizado no Supabase. A chave pública do manifesto mantém esse ID estável. Preserve-a ao recompilar.

Testes direcionados: `npx playwright test tests/oauth.spec.ts` e `node scripts/check-extension-oauth.mjs` verificam PKCE, sessão, cancelamento e rejeição de callbacks incorretos com respostas controladas. O relatório de produção distingue os acessos reais ao Google. Política pública: https://clipmark-e70.pages.dev/privacidade.html.

## Documentação acadêmica

O catálogo é extraído da migration aplicada. O DER usa classes, serializador, carregador e renderer do brModelo oficial 3.3.2. O dicionário é gerado do mesmo catálogo. O SQL integral acompanha o DOCX e o PDF. A capa contém campos provisórios explicitamente identificados.

O template e o processo documental do Excalidraw Cloud foram reutilizados sem copiar credenciais, dados pessoais ou conteúdo acadêmico específico. `scripts/prepare-document-tools.py` registra essa adaptação.

## Publicação

`npm run build` produz `dist/`, pronto para Cloudflare Pages. `_redirects` permite as rotas do React Router. Configure as duas variáveis publicáveis no build de produção. O projeto GitHub deve ser privado. Autenticação pessoal nos dashboards é necessária para criação dos recursos autorizados.

## Estado e limites

Consulte `PROGRESS.md` para o estado factual dos marcos. A extensão Chrome está em `extension/` e seu pacote para instalação local em `outputs/clipmark-extensao-chrome.zip`; veja `extension/README.md`. Não há transcrição, embeddings ou IA nesta versão. Intelligence BYOK e importação do histórico foram adiados para preservar a entrega principal. Metadados YouTube dependem da disponibilidade de oEmbed. A biblioteca é carregada por usuário na sessão; paginação será necessária para bibliotecas muito grandes.

A publicação inicial foi realizada por Cloudflare Pages Direct Upload; novos commits no GitHub não fazem deploy automático. Para atualizar, execute o build com as variáveis publicáveis e envie `dist/` ao projeto Pages exclusivo.
