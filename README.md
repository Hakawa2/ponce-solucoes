# PONCE Soluções Elétricas

Página estática de orçamento. Abra com `python3 -m http.server 8080` na raiz e acesse http://localhost:8080/. Sem build, backend ou dependências em produção.

- [Identidade visual e aplicações](marca/README.md)
- [Logo transparente](assets/logo.png)
- [Ícone vetorial](assets/icone.svg)

## Publicação

Em Settings → Pages, use Deploy from a branch → main → / (root). Endereço previsto https://hakawa2.github.io/ponce-solucoes/. Ao mudar de domínio, atualize index.html, robots.txt e sitemap.xml. Em subdiretórios, o robots.txt válido para o rastreador pertence à raiz do host. Envie a URL completa do sitemap pelo Search Console após publicar.

## Manutenção

Atualize telefone e mensagens no HTML, incluindo os dados estruturados. Os links abrem conversas no WhatsApp e dependem da confirmação de envio do visitante. A ilustração da casa é conceitual. A animação é feita com SVG e CSS e respeita a preferência de movimento reduzido. Fontes locais com licenças na pasta assets.
