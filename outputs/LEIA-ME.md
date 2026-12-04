# ClipMark

Entrega 0.2.0: consulte RELATORIO-0.2.0.md para captura com pausa, Markdown, redesign da extensão, resultados e limites desta rodada. Para atualizar a extensão, extraia o novo ZIP na mesma pasta e recarregue ClipMark em chrome://extensions; recarregue também o YouTube. Documentação acadêmica preservada.

Aplicação: https://clipmark-e70.pages.dev

Código público: https://github.com/Khaos41x/clipmark

## Arquivos acadêmicos

- `clipmark-documentacao-academica.docx`: editável, capa com campos provisórios autorizados.
- `clipmark-documentacao-academica.pdf`: 8 páginas com texto selecionável e DER A3 em paisagem.
- `der-logico.brM3`: arquivo nativo, gerado e reaberto pelo brModelo oficial.
- `modelo-fisico-completo.sql`: migration integral para projeto Supabase novo.
- `clipmark-logo.svg`: símbolo vetorial geométrico.

## Uso

Entre na conta, adicione uma URL YouTube e abra o vídeo na biblioteca. Registre uma ideia com Ctrl+Enter; o instante atual vem do player. Clique no timestamp para voltar ao momento. Use coleções e favoritos para organizar, e Ctrl+K ou Cmd+K para pesquisar. A exportação Markdown mantém links para vídeo e instante.

Os dados ficam na conta Supabase, protegidos por RLS. Outra sessão da mesma conta recupera vídeos, notas e progresso. Vídeos com incorporação bloqueada têm link de abertura no YouTube.

Entrada pública: escolha “Continuar com Google”, sem depender de SMTP. A confirmação de email permanece ativa para email/senha; o envio público de confirmação por esse método continua dependendo de SMTP próprio. Google OAuth está em produção e solicita somente identificação, email e perfil. Política: https://clipmark-e70.pages.dev/privacidade.html.

## Extensão Chrome

Extraia `clipmark-extensao-chrome.zip`, abra `chrome://extensions`, ative modo do desenvolvedor e escolha “Carregar sem compactação”. Selecione a pasta com `manifest.json`. Abra um vídeo na página watch do YouTube e clique no ícone ClipMark. Entre na extensão com a mesma conta do hub; as sessões são independentes.

O histórico automático fica desativado até consentimento explícito em “Privacidade e histórico”. É limitado ao YouTube e pode ser desativado e excluído. Nenhuma publicação na Chrome Web Store foi realizada. Instruções completas acompanham o pacote.

## Evidências

Os arquivos `testes-*.json` registram testes locais, de API, do site publicado e da extensão, distinguindo cada ambiente. `verificacao-documental.json` registra a revisão das oito páginas e a coincidência estrutural entre banco e documentação.

Limites: sem IA, transcrição ou importação de histórico nesta versão; sem paginação para bibliotecas muito grandes; deploy do Pages manual por Direct Upload; suporte da extensão restrito ao YouTube desktop em página watch. A abertura do painel lateral nativo não foi automatizada; seu conteúdo foi validado como página real da extensão em Chromium persistente.
