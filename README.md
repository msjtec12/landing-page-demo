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
