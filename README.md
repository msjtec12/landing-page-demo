# Modelos de sites Konnexy

Site estático: índice do portfólio na raiz e um demo por pasta
(`demo-redea-autopecas/`, `demo-vertice-estetica-automotiva/`,
`demo-manso-banho-e-tosa/`, `demo-traco-fino-nail-studio/`,
`demo-esquadro-marcenaria/`, `demo-raizes-do-campo/`, `demo-lume-estetica-avancada/`,
`demo-lente-fotografia/`, `demo-casa-aurora-eventos/`), cada um com seu `index.html` e os
ativos da página em `assets/` (incluindo frames em `assets/frames/` nos modelos com vídeo em scroll). Prévias dedicadas a clientes ficam em pastas `previa-*/` acessíveis apenas por link direto, sem exibição no índice público.

## Subir no GitHub

1. Crie um repositório novo (ex.: `konnexy-modelos`) no GitHub.
2. Descompacte o ZIP e envie **o conteúdo** da pasta (não a pasta em si):
   - Pela web: no repositório vazio, "uploading an existing file" e arraste
     todos os arquivos e pastas. Atenção: são muitos frames; se o upload
     pela web falhar, use o Git.
   - Pelo Git:
     ```bash
     git init
     git add .
     git commit -m "Modelos de sites Konnexy"
     git branch -M main
     git remote add origin https://github.com/SEU-USUARIO/konnexy-modelos.git
     git push -u origin main
     ```

## Publicar na Vercel

1. Na Vercel, **Add New → Project** e importe o repositório do GitHub.
2. **Framework Preset: Other**.
3. **Build Command: deixe vazio** (sem build).
4. **Output Directory: deixe a raiz** (`.` / padrão).
5. **Deploy**. O índice abre na raiz e cada botão "Ver modelo" abre
   o demo na sua pasta (ex.: `/demo-vertice-estetica-automotiva/`).

Para atualizar depois, basta alterar os arquivos e dar `git push`:
a Vercel publica a nova versão automaticamente.

## SEO e controle de indexação

- Somente o catálogo oficial `https://demo.konnexy.com.br/` está destinado à indexação e consta no sitemap.
- Os nove modelos fictícios têm `noindex` e são rastreáveis para que buscadores possam ler a diretiva; cada compartilhamento social informa que o modelo é ilustrativo. Não são páginas de empresas reais nem recebem dados estruturados LocalBusiness ou avaliações fictícias.
- As prévias individuais permanecem fora do índice e do sitemap. `noindex` não é autenticação: um link direto continua acessível. Caso seja preciso restringir acesso, usar proteção própria antes de publicar.
- Atualizar canonical e Open Graph com a URL pública e uma imagem real existente. Não mudar os redirecionamentos de demos antigos. Para Raízes do Campo, manter metadados do HTML exportado e do payload RSC (`index.txt` e inline) sincronizados ao regenerar a exportação.
- Antes de publicar: validar navegação, imagens e formulários em mobile e desktop; conferir `robots.txt`, sitemap, canonical, metadados sociais, HTML sem JS e noindex; testar a URL de produção após autorização. Search Console/PageSpeed e resultado de indexação só podem ser confirmados em produção com acesso e medição.
