# Extensão ClipMark

Versão 0.2.0 — capture e escreva. Ao começar uma nota, o vídeo pausa e o instante fica fixado. Ctrl+Enter salva e continua apenas se o ClipMark fez a pausa e o contexto permanece válido. “Só salvar” preserva a pausa. O rascunho sobrevive a falhas, trocas de vídeo e reabertura, neste navegador e separado por conta. Rascunhos recuperados não retomam automaticamente a reprodução.

O painel acompanha a aba e a navegação do YouTube por eventos. O editor fica na parte inferior e a lista possui rolagem própria. Markdown aceita títulos, listas, checklists, citações, links e código, com preview seguro. Conta, tema e privacidade ficam no ícone de configurações.

Para atualizar: extraia o novo ZIP na mesma pasta da extensão instalada e clique no botão de recarregar do ClipMark em chrome://extensions. Recarregue também as abas abertas do YouTube. O ID e a sessão são preservados quando a instalação usa a chave pública deste manifesto.

WXT + Manifest V3. Usa o mesmo Supabase do hub com autenticação independente. Não é publicada na Chrome Web Store.

## Instalação local

1. Extraia `clipmark-extensao-chrome.zip` em uma pasta permanente.
2. Abra `chrome://extensions`, ative o modo do desenvolvedor e escolha “Carregar sem compactação”.
3. Selecione a pasta que contém `manifest.json`.
4. Abra um vídeo em `https://www.youtube.com/watch?v=...` e clique no ícone ClipMark para abrir o painel lateral.
5. Escolha “Continuar com Google” com a mesma conta do hub, ou entre com email/senha de uma conta confirmada. As sessões do hub e da extensão são independentes. Escreva uma nota e pressione Ctrl+Enter. O instante é consultado diretamente no elemento de vídeo do YouTube.
6. Clique no timestamp de uma nota para navegar ao momento. As anotações aparecem também no hub.

Se a aba do YouTube já estava aberta ao instalar, recarregue-a para ativar o content script. A extensão suporta vídeos na página `watch`; Shorts e YouTube em outros domínios não são capturados nesta versão.

## Privacidade

O histórico automático começa desativado. O usuário pode ativá-lo em “Privacidade e histórico”. Quando ativo, salva o vídeo e a posição a cada 15 segundos de reprodução, exclusivamente no YouTube. A extensão não consulta outros sites, não importa o histórico geral do Chrome e não pede a permissão `history`.

É possível interromper novos registros desativando a opção. “Excluir histórico da conta” pede confirmação e remove os registros de histórico também utilizados pelo hub, preservando vídeos e notas.

Permissões: `storage` para sessão e preferência; `sidePanel` para o painel; `identity` para a janela segura do Google OAuth com PKCE; acesso ao domínio exclusivo do Supabase para sincronização; content script somente em `https://www.youtube.com/*`. Não usa `tabs`, `history`, `scripting` ou acesso a todos os sites.

Tokens de sessão ficam no armazenamento local da extensão; a senha não é persistida pela aplicação. Nenhuma chave privada de Supabase é distribuída. O content script não recebe tokens ou senhas por mensagens.

Versão 0.1.1: ID fixo `edfkhdiinlhnbfikhdkidkbkcdalcjbf`. Ao atualizar uma instalação anterior sem ID fixo, carregue este pacote e entre novamente. Não remova a chave pública do manifesto: ela estabiliza o callback OAuth entre diretórios e computadores. O segredo Google existe somente na configuração do Supabase. Política: https://clipmark-e70.pages.dev/privacidade.html.

## Build

Instale as dependências na raiz e em `extension` com `npm ci --legacy-peer-deps`. Na pasta `extension`, execute `npm run typecheck`, `npm run lint` e `npm run build`. A saída fica em `.output/chrome-mv3`. Editor, renderização e controle de captura compartilham módulos TypeScript em `shared/`, sem workspaces. Marked e DOMPurify são as duas dependências novas, para parsing e sanitização.
