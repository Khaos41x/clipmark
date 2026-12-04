# ClipMark 0.2.0

Publicado em https://clipmark-e70.pages.dev. Extensão: clipmark-extensao-chrome.zip.

Captura pausa o vídeo e fixa o instante ao iniciar a escrita. Salvar e continuar retoma somente uma pausa feita pelo ClipMark, no mesmo contexto, sem intervenção posterior. Só salvar preserva a pausa. Rascunhos locais separados por conta e vídeo sobrevivem a falhas, navegação e reabertura. Repetir uma gravação usa o mesmo identificador para evitar duplicação.

Markdown compartilhado entre hub e extensão: seleção, atalhos, histórico nativo de edição, preview, títulos, listas, checklists, citações, links e código. HTML arbitrário é exibido como texto; saída sanitizada com DOMPurify; links restritos a protocolos seguros. A coluna textual existente permanece intacta.

Extensão reorganizada com contexto compacto, lista rolável, composer inferior, edição, exclusão, favoritos, expansão e configurações secundárias. Detecção por eventos; sem polling de contexto. Histórico mantém consentimento explícito. Hub com densidade, responsividade, scrollbars e leitura refinadas.

Validação executada: build e typecheck dos dois projetos; lint baseado nas verificações estáticas do TypeScript; 13 testes unitários; 12 Playwright do hub; 13 verificações da extensão com YouTube real e backend controlado; 5 verificações OAuth da extensão com respostas controladas. Temas e larguras 320/360/480 da extensão e 360/480/900/1440 do hub. Capturas visuais inspecionadas. Produção respondeu corretamente em Chromium após deploy.

Limites: painel lateral nativo ainda requer conferência manual; conteúdo foi testado como página real da extensão. Troca de abas e vídeos foi testada com YouTube real. A proteção durante transição SPA foi testada com evento controlado; não havia links de vídeos disponíveis para completar uma navegação SPA real. Não foi repetido login pessoal Google nem sincronização real entre dois navegadores nesta rodada; os novos testes de backend usam respostas controladas. Rascunhos são locais e não sincronizados; rascunhos recuperados não recebem autorização automática para retomar reprodução. O bundle do hub mantém aviso de tamanho do Vite.

Atualização: extraia o ZIP na mesma pasta instalada; em chrome://extensions, recarregue ClipMark e depois as abas do YouTube. ID: edfkhdiinlhnbfikhdkidkbkcdalcjbf. Não remova o manifesto com sua chave pública. Rollback: tag pre-polish-0.1.1 e deployments anteriores no Cloudflare Pages.

Schema, RLS, SQL, DER, PDF, DOCX e capa provisória não foram modificados. Nenhum temporário protegido foi excluído. Intelligence e importação permanecem fora do escopo.
