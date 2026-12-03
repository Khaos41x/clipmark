# Progresso

02/12/2026: workspace iniciado; modelo do professor solicitado; scripts documentais reutilizáveis encontrados no Excalidraw Cloud. Nenhum conteúdo pessoal ou credencial copiado.

- Migration inicial executada em PGlite: 13 verificações de RLS, FKs, busca e exclusão passaram; catálogo em docs/modelo/catalogo-local.json. Supabase remoto ainda não aplicado.
- Organização gratuita Supabase ClipMark criada: dgsmhqgcewwfepxqxrir. Formulário do projeto clipmark preparado; usuário recebeu controle para definir senha do banco e confirmar criação. Não ler, copiar ou registrar senha.
- Modelo acadêmico confirmado pelo usuário: mesmo Google Docs do Excalidraw Cloud. Template vazio e scripts reutilizados. Capa provisória autorizada.
- DER nativo gerado e reaberto pelo brModelo oficial: 6 tabelas (5 domínio + auth.users), 33 colunas, 8 FKs. DOCX inicial gerado. Renderer padrão falhou por ausência de LibreOffice; exportação Word em andamento; PDF/QA ainda não concluídos.
- Hub React implementado: autenticação email/senha; biblioteca; coleções; player API; timestamps; notas CRUD; favoritos; histórico; Markdown; cmdk; temas; layouts responsivos.
- Build/typecheck passaram. Vitest: 4 testes passaram. Playwright: 4 fluxos com backend/player controlados passaram após corrigir seletor do teste. Revisão visual desktop/móvel feita; corrigido conteúdo da sidebar móvel. Produção não validada.
- Próximos: terminar revisão documental; concluir Supabase; configurar .env.local sem segredos privados; GitHub privado; Cloudflare Pages; validar contas reais e outro navegador. Extensão e IA somente após marcos obrigatórios.

## Atualização após publicação

- Supabase dedicado: kmjbzlzhxlnkcdopopcu, organização ClipMark. Migration aplicada com sucesso pelo SQL Editor. Cinco tabelas com RLS e oito FKs verificadas em produção.
- Assinatura de nomes/tipos/nulabilidade local e remota idêntica: 11cc610e243dcd8854491d2cf5fb8005 (32 colunas de domínio). O DER inclui também auth.users.id: 33 colunas representadas.
- GitHub privado criado e primeiro commit enviado: https://github.com/Khaos41x/clipmark (cf10803).
- Cloudflare Pages criado por Direct Upload: https://clipmark-e70.pages.dev. Build usa .env.local ignorado, somente URL e chave publicável. Site URL e 3 redirects autorizados configurados no Supabase.
- API real: 10 verificações passaram. Chromium em produção sem mocks: 8 verificações passaram, incluindo reprodução real do YouTube, timestamp crescente, Ctrl+Enter, recuperação em outro contexto de navegador, busca e isolamento de outra conta.
- Contas QA provisionadas com hashes bcrypt exclusivamente em auth.users e auth.identities, domínios .invalid. Dados de vídeos/notas/coleções de testes removidos. Credenciais temporárias em work/ ignorado; não imprimir nem versionar. Remover identidades de QA ao fim da validação.
- Cadastro público: confirmação de email está ativa; SMTP padrão Supabase envia somente a membros da organização. Solicitada decisão do usuário sobre entrada imediata email/senha sem confirmação vs SMTP posterior. Não alterar essa opção antes da resposta.
- Documentação concluída em outputs/clipmark-documentacao-academica.docx e .pdf: 8 páginas; todas inspecionadas via PNG. DER A3 paisagem para legibilidade, dicionário com 5 colunas exatas, SQL integral. Campos da capa provisórios autorizados. Native brModelo round-trip aprovado.
- LibreOffice oficial instalado via winget para render_docx.py. Word COM ficou bloqueado e foi encerrado somente o processo criado por esta tarefa (13232). Não repetir esse caminho; renderizar via LibreOffice.
