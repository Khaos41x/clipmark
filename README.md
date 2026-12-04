# ClipMark

**Keep what matters.** Memória pessoal para vídeos, anotações Markdown e momentos do YouTube.

**[Abrir aplicação](https://clipmark-e70.pages.dev)** · **[PDF do trabalho](outputs/Entrega-Final/ClipMark.pdf)** · **[Baixar entrega acadêmica](https://github.com/Khaos41x/clipmark/raw/refs/heads/main/outputs/Entrega-Final/ClipMark-Entrega.zip)**

Documentação revisada em 04/12/2026: **[Google Docs](https://docs.google.com/document/d/1UEGurMIVl_NuXxg6__3q6r2YiEMtS9RAGHPPB4CGtpc/edit)** · **[Conferência acadêmica](outputs/Entrega-Final/Conferencia.md)**.

## Material para avaliação

| Arquivo | Conteúdo |
|---|---|
| [PDF](outputs/Entrega-Final/ClipMark.pdf) | Apresentação, minimundo, regras, DER, dicionário e modelo físico |
| [DOCX editável](outputs/Entrega-Final/ClipMark.docx) | Mesmo trabalho editável, com integrantes, turma e professor identificados |
| [DER em imagem](outputs/Entrega-Final/DER.png) | Diagrama lógico para consulta rápida |
| [DER nativo brModelo](outputs/Entrega-Final/DER.brM3) | Modelo editável no brModelo |
| [SQL integral](outputs/Entrega-Final/Banco.sql) | Schema PostgreSQL, índices, constraints e políticas RLS |
| [Migration versionada](supabase/migrations/202612020001_initial.sql) | Fonte de verdade do banco de dados |
| [Resultados e limites da versão](outputs/RELATORIO-0.2.0.md) | Validação realizada e limitações conhecidas |

O banco usa Supabase Auth e PostgreSQL. Cinco tabelas de domínio: `perfis`, `colecoes`, `videos`, `historico` e `anotacoes`. As relações e o dicionário estão no PDF. RLS isola os dados de cada usuário. O SQL pode ser executado no SQL Editor de um projeto Supabase novo; não exige divulgar acesso administrativo ao banco de produção. Senhas são gerenciadas pelo Auth, fora das tabelas do domínio.

## Testar a aplicação

1. Abra https://clipmark-e70.pages.dev e entre com Google ou uma conta de email já confirmada.
2. Adicione uma URL de vídeo do YouTube e abra o vídeo na biblioteca.
3. Comece uma anotação: o vídeo pausa e o timestamp fica fixado. Escreva Markdown e pressione **Ctrl+Enter** para salvar e continuar; **Só salvar** mantém a pausa.
4. Clique no timestamp de uma nota para voltar ao momento. Organize em coleções e favoritos; use **Ctrl+K / Cmd+K** para pesquisar. Exporte as anotações em Markdown.
5. Entre na mesma conta em outro navegador para consultar os dados sincronizados. Rascunhos ainda não salvos permanecem locais.

## Instalar a extensão Chrome — rápido

1. **[Baixe o ZIP da extensão](https://github.com/Khaos41x/clipmark/raw/refs/heads/main/outputs/clipmark-extensao-chrome.zip)** e extraia em uma pasta permanente.
2. Abra `chrome://extensions` e ative **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta que contém `manifest.json`.
4. Abra um vídeo em `www.youtube.com/watch`, recarregue a aba e clique no ícone ClipMark.
5. Entre com a mesma conta do hub. O painel identifica o vídeo; comece a escrever para pausar e fixar o momento.

Para atualizar, substitua os arquivos na mesma pasta, recarregue a extensão e as abas do YouTube. O ID é `edfkhdiinlhnbfikhdkidkbkcdalcjbf`. Histórico automático começa desativado; consentimento, desativação, exclusão, tema e conta ficam em **Configurações**. Não foi publicada na Chrome Web Store. [Instruções completas](extension/README.md).

## Executar localmente

Requisitos: Node.js 22 e npm.

```sh
npm ci --legacy-peer-deps
```

Copie `.env.example` para `.env.local` e configure somente a URL e a chave publicável do seu projeto Supabase. Aplique a migration no Supabase. Configure URLs de autenticação e, para Google OAuth, o provedor Google no dashboard. Nunca coloque senha do banco, chave secreta ou `service_role` em variáveis `VITE_`.

```sh
npm run dev
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Extensão: após instalar as dependências da raiz, execute `npm ci --legacy-peer-deps`, `npm run typecheck` e `npm run build` dentro de `extension/`. Saída: `extension/.output/chrome-mv3/`.

## Arquitetura e validação

React, TypeScript, Vite, Tailwind, Supabase, React Router, cmdk e YouTube IFrame API no hub; WXT/Manifest V3 na extensão. Markdown com Marked e DOMPurify. Editor e captura compartilham código em `shared/`. Hospedagem Cloudflare Pages.

Versão 0.2.0: build/typecheck e verificações estáticas TypeScript aprovados; 13 testes unitários; 12 testes Playwright do hub; 13 verificações da extensão com YouTube real e backend controlado; 5 verificações OAuth da extensão com respostas controladas. Os [relatórios](outputs/) distinguem testes controlados de validação em produção. Painel lateral nativo e navegação SPA completa ainda têm verificações manuais pendentes. Sem IA, transcrição ou importação de histórico nesta versão. [Privacidade](https://clipmark-e70.pages.dev/privacidade.html).

Rollback: tag `pre-polish-0.1.1` e deployments anteriores no Cloudflare Pages. Publicação por Direct Upload; push no GitHub não gera deploy automático.
