# Meu Cérebro Saudável — site estático

Versão em HTML, CSS e JS puro do site meucerebrosaudavel.com.br. Ela substitui o WordPress, o Elementor e os plugins.

## Estrutura

```
index.html                  Home
sobre-a-clinica/            Sobre a Clínica
nossa-equipe/               Equipe + 3 perfis (edgar-yamaguchi, fernanda-mancini, luciane-lopes)
servicos/                   Serviços + 4 páginas de serviço
fale-conosco/               Contato (formulário + mapa)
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
Para trocar o e-mail de destino, altere o `action` dos `<form>` em `fale-conosco/index.html` e nas páginas de perfil.

## Publicar

Funciona em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages) ou na hospedagem atual, via FTP. Envie o conteúdo desta pasta para a raiz do domínio.

## Observações

- **Instagram (página Sobre):** as 12 publicações aparecem como imagens fixas, cada uma com link para o post. Para atualizar, troque os arquivos em `assets/img/instagram/` e os links em `sobre-a-clinica/index.html`.
- **"Quem atendemos" (página Sobre):** no WordPress esse bloco tinha um vídeo de fundo hospedado no site de demonstração do tema. Aqui foi usada a imagem de capa desse vídeo. Se quiser um vídeo, coloque o arquivo `.mp4` na pasta e adicione um `<video>` no bloco.
