# Meu Cérebro Saudável — site estático

Versão em HTML, CSS e JS puro do site meucerebrosaudavel.com.br. Ela substitui o WordPress, o Elementor e os plugins.

## Estrutura

```
index.html                  Home
sobre-a-clinica/            Sobre a Clínica
nossa-equipe/               Equipe + 3 perfis (edgar-yamaguchi, fernanda-mancini, luciane-lopes)
servicos/                   Serviços + 4 páginas de serviço
conteudo/                   Conteúdo: blog/ (lista + artigos) e perguntas-frequentes/
fale-conosco/               Só redireciona para o bloco de contato da Home (#agendamento), para não quebrar links antigos
404.html                    Página de erro
assets/css/style.css        Todo o visual (cores e fontes ficam no topo, em :root)
assets/js/main.js           Menu mobile, animações (entrada, títulos letra a letra, contadores), formulários
assets/img/                 Imagens otimizadas
sitemap.xml, robots.txt     SEO
```

Os endereços (URLs) são os mesmos do WordPress, então o Google e os links antigos continuam funcionando.

## Ver localmente

```bash
python3 -m http.server 8080
```
Depois, abra http://localhost:8080 no navegador.

## Formulários

Os formulários enviam pelo **FormSubmit** (gratuito, sem cadastro) para `contato@meucerebrosaudavel.com.br`.
No **primeiro envio** depois de publicar, o FormSubmit manda um e-mail de ativação para esse endereço. É só clicar no link uma vez.
Para trocar o e-mail de destino, altere o endereço do FormSubmit em `assets/js/main.js` (janela "Entre em contato", usada em todas as páginas) e no `action` dos `<form>` que ainda existirem nas páginas.

## Publicar

Funciona em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages) ou na hospedagem atual, via FTP. Envie o conteúdo desta pasta para a raiz do domínio.

## Desempenho

- **Fontes** (Marcellus e Sora) ficam em `assets/fonts/`; não dependem mais do Google Fonts.
- **Fotos em vários tamanhos**: as fotos grandes têm versões `-480`, `-800` e `-1280` (retratos: `-400`, `-600`, `-900`) e o HTML usa `srcset`, então o celular baixa a versão leve. Ao trocar uma foto, gere de novo essas versões com o mesmo nome; ao incluir uma foto nova grande, crie as versões e o `srcset`.
- **Servidor**: `.htaccess` (Apache/LiteSpeed, a maioria das hospedagens) ativa compressão, cache e os redirecionamentos 301; `_headers` e `_redirects` fazem o mesmo na Netlify e no Cloudflare Pages. Sem compressão no servidor a nota de desempenho cai bastante.
- **Cache**: CSS e JS levam `?v=` no endereço; ao editar `style.css` ou `main.js`, troque esse número em todas as páginas. Imagens ficam 30 dias em cache.
- O `.htaccess` força **https** e o endereço **sem www**. Só publique depois que o certificado SSL do domínio estiver ativo.

## SEO

Já configurado em todas as páginas:

- **Título e descrição.** Cada página tem os seus, focados no que as pessoas buscam (ex.: "Psicólogo na Av. Paulista", "Terapia de Casal", "Avaliação Neuropsicológica em São Paulo").
- **Link canônico, Open Graph e Twitter Card.** Ao compartilhar no WhatsApp, Instagram ou LinkedIn, aparecem foto, título e descrição.
- **Dados estruturados (JSON-LD, schema.org).** É o que o Google usa para entender o site:
  - Home: clínica local (`Psychologist` / `MedicalClinic`) com endereço, telefone, e-mail, horário, Instagram, serviços e equipe.
  - Perfis: cada profissional (`Person`), com CRP e especialidades.
  - Serviços: cada serviço (`Service`).
  - Blog: os artigos (`BlogPosting`).
  - FAQ: as perguntas (`FAQPage`).
  - Todas as páginas internas: trilha de navegação (`BreadcrumbList`).
- **sitemap.xml** (com data de atualização) e **robots.txt**.
- **Páginas fora do Google.** A 404 e o redirecionamento de fale-conosco não são indexados.
- **Imagens.** Têm texto alternativo e carregamento sob demanda. A foto do topo da home é pré-carregada.

Ao mudar endereço, telefone, horário ou equipe, atualize também o JSON-LD da home
(bloco `<script type="application/ld+json" data-seo="1">` no `<head>`).
O CEP não foi incluído: acrescente `"postalCode": "....."` no `address`.

Depois de publicar (é isso que leva à primeira página nas buscas locais):

1. **Google Search Console**:
   - Adicione o domínio em search.google.com/search-console.
   - Envie `https://meucerebrosaudavel.com.br/sitemap.xml`.
   - Peça a indexação da home.
2. **Perfil da Empresa no Google (Google Business Profile)**. É o mais importante para "psicólogo perto de mim" e "psicólogo Av. Paulista":
   - Use o mesmo nome, endereço e telefone do site.
   - Categoria "Psicólogo".
   - Coloque fotos, os horários e o link do site.
3. **Avaliações no Google.** Peça aos pacientes, respeitando o Código de Ética do CFP: sem depoimentos em troca de vantagens.
4. **Mesmos dados em todo lugar.** Use nome, endereço e telefone idênticos no Instagram, Doctoralia e outros cadastros.
5. **Blog.** Publique artigos com frequência (1 a 2 por mês) sobre dúvidas reais dos pacientes. Cada artigo novo entra no `sitemap.xml`.
6. **Velocidade.** Teste em pagespeed.web.dev depois de publicar.

## Observações

- **Instagram (página Sobre):** as 12 publicações aparecem como imagens fixas, cada uma com link para o post. Para atualizar, troque os arquivos em `assets/img/instagram/` e os links em `sobre-a-clinica/index.html`.
- **"Quem atendemos" (página Sobre):** no WordPress esse bloco tinha um vídeo de fundo hospedado no site de demonstração do tema. Aqui foi usada a imagem de capa desse vídeo. Se quiser um vídeo, coloque o arquivo `.mp4` na pasta e adicione um `<video>` no bloco.
- **Blog:** cada artigo é uma pasta em `conteudo/blog/<nome-do-artigo>/index.html`. Para criar um novo, copie a pasta de um artigo existente, troque título, data, imagem e texto (inclusive os dados no `<script type="application/ld+json">` e as tags `<meta>`), e adicione o card dele em `conteudo/blog/index.html`, em `conteudo/index.html` (artigos recentes) e no `sitemap.xml`.
- **Perguntas frequentes:** cada pergunta é um bloco `<details>` em `conteudo/perguntas-frequentes/index.html`. Ao incluir ou alterar uma pergunta, atualize também o `<script type="application/ld+json">` da mesma página (é o que o Google usa para mostrar as perguntas nos resultados).
