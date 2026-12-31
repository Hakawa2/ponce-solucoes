# PONCE Soluções Elétricas

Página estática de orçamento. Abra com `python3 -m http.server 8080` na raiz e acesse http://localhost:8080/. Sem build, backend ou dependências em produção.

- [Identidade visual e aplicações](marca/README.md)
- [Logo transparente](assets/logo.png)
- [Ícone vetorial](assets/icone.svg)

## Publicação

Em Settings → Pages, use Deploy from a branch → main → / (root). Endereço previsto https://hakawa2.github.io/ponce-solucoes/. Ao mudar de domínio, atualize index.html, robots.txt e sitemap.xml. Em subdiretórios, o robots.txt válido para o rastreador pertence à raiz do host. Envie a URL completa do sitemap pelo Search Console após publicar.

## Manutenção

Atualize telefone e mensagens no HTML, incluindo os dados estruturados. Os links abrem conversas no WhatsApp e dependem da confirmação de envio do visitante. A ilustração da casa é conceitual. A animação é feita com SVG e CSS e respeita a preferência de movimento reduzido. Fontes locais com licenças na pasta assets.

## Casa interativa

Imagens WebP de dia e de noite com traçado em SVG. A maquete ilustrativa em Three.js é carregada apenas no primeiro arraste horizontal ou no botão de rotação. Use as setas para girar e Esc para sair. A vista em imagem continua disponível sem WebGL2.

Para atualizar o modelo, instale temporariamente as ferramentas na raiz do projeto e recompile o módulo distribuído.

```sh
npm install --no-save --package-lock=false three@0.188.0 esbuild@0.28.2
npx esbuild src/house.js --bundle --minify --format=esm --outfile=assets/house.js
```

A página continua pronta para publicação estática. Não versione node_modules. A licença do Three.js está em assets/three-LICENSE.txt.
