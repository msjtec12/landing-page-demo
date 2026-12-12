# Konnexy Motion Engine: piloto Rédea Autopeças

Escopo: somente a abertura da página `/`. Sem dependências, código externo ou mudança de textos, SEO, rotas, formulário ou vídeos de processo. O restante do site continua igual. Referência de ritmo e revelação: [Upward Academy](https://lp.upwardacademy.com.br/promo). A implementação usa a foto e o desenho técnico já existentes na Rédea.

## Diagnóstico antes do piloto

Base: `440e7f7`. Site estático, HTML/CSS/JS próprios por segmento, CSS/JS compartilhados no portfólio, sem build ou framework.

| Prioridade | Arquivo | Achado e decisão |
| --- | --- | --- |
| 1 | `index.html`, abertura | Foto estática, mesma imagem de 261.698 bytes em todas as resoluções. Selecionar a imagem pelo tamanho e pela densidade do dispositivo. |
| 1 | `portfolio/work-process.css`, `work-process.js` | `#processo` já tem scrub, busca de quadros, progresso, botão manual, zoom e pin de 325svh. Outro pin longo criaria espera até o catálogo. Usar pin curto só em telas largas e altas. |
| 2 | `site.css` | Rolagem suave nativa nas âncoras com movimento permitido. Não interceptar roda, toque ou teclado e não instalar outro motor de rolagem. |
| 2 | `portfolio/work-process.js`, `portfolio/process-media/` | Carregamento antecipado do MP4 dentro de 600 px. Pode competir com a imagem inicial; não foi isolado neste ensaio. Vídeos existentes: quatro em 1280×720, um em 960×540, GOP máximo de quatro quadros, abaixo de 3 MB. Não recodificar no piloto. |
| 3 | `portfolio/showcase.css` | Recorte das molduras localizado, sem bloquear o sticky de um ancestral. No Chromium, não houve overflow horizontal em 360, 390, 768, 1024, 1440 ou 1920 px na versão-base. |

## Arquitetura e configuração

- `portfolio/motion-engine.js`: o registro de cenas define keyframes por papel; o controlador conecta a cena aos elementos `data-motion-part`, controla o tempo pela rolagem e agrupa a escrita em um `requestAnimationFrame`. Sem loop contínuo quando o usuário não rola. `IntersectionObserver` restringe o trabalho; `ResizeObserver` recalcula o percurso. Em `pagehide`, remove os listeners da cena, cancela as animações e desconecta os observadores; em `pageshow`, reconecta.
- `portfolio/motion-engine.css`: apresentação e fallback. Pin de 210–320 px a partir de 960×700, sem pin em tablet/celular. No desktop, o desenho aparece com máscara e opacidade; em telas menores, só com opacidade. Foto original, desenho vetorial, moldura de profundidade, progresso e microinteração do CTA.
- `index.html`: liga exclusivamente `data-motion-scene="auto-intro"` ao módulo, fornece tamanhos responsivos `640w / 960w / 1536w` e mantém os CTAs e a semântica. Sem JavaScript, API necessária ou com movimento reduzido, entrega a foto e o conteúdo estático.
- `portfolio/covers/auto-640.webp` e `auto-960.webp`: versões menores geradas do PNG original, sem ampliar nenhum arquivo. O WebP de 1536 px continua disponível para densidades maiores.
- `vercel.json`: bloqueia o deploy automático somente na branch deste piloto. Não altera configuração da branch principal.

A timeline não depende de um relógio: **0–20%** foto e conteúdo, **20–45%** aproximação com profundidade no desktop, **45–75%** revelação do desenho, **75–100%** assentamento da moldura e transição para o processo. Reverte quando se rola para cima. Para reaproveitar, registre uma nova cena pelo nome, mapeie seus papéis no HTML e acerte as imagens e o percurso por seção. Não replique os valores do freio para os demais segmentos sem uma narrativa própria.

Não adotei Lenis, GSAP ou ScrollTrigger porque o piloto não precisa de rolagem artificial nem dependências. A vitrine horizontal faz mais sentido no catálogo, com gesto nativo e botões, após aprovação. Uma vista explodida só será útil onde houver camadas reais ou material técnico validado. Não se adicionou um segundo vídeo nem um reveal que esconda o título ou o botão.

## Evidências e performance

Teste de laboratório, Chromium via HTTP local, viewport 390×844, DPR 2, cache frio em três navegações por versão, CPU 4× mais lenta, latência 150 ms e download limitado a 200.000 bytes/s. LCP via PerformanceObserver; os três valores e a mediana estão abaixo. A duração da interação amostrada (toque no CTA) não representa o INP de campo.

| Métrica | Antes | Piloto |
| --- | ---: | ---: |
| LCP, três execuções | 3272 / 3272 / 3292 ms | 1764 / 1716 / 1756 ms |
| LCP mediano | 3272 ms | 1756 ms |
| CLS sem interação recente | 0 | 0 |
| Maior duração de interação observada por execução | 24 / 32 / 32 ms | 32 / 32 / 32 ms |
| Arquivo de capa selecionado a DPR 2 | 261.698 bytes | 104.044 bytes |
| FPS médio em 120 quadros (desktop 1440 px, headless, sem throttling) | 52,6 | 48,7 |
| Intervalo p95 da mesma amostra | 16,7 ms | 16,7 ms |

Automação: Chromium em 360, 390, 768, 1024, 1440 e 1920 px. Conferidos o estado da foto, a revelação parcial e total, a reversão, o pin conforme a viewport, ausência de overflow e de exceções JavaScript. Rotação simulada em 390↔844, mudança de preferência de movimento em tempo real, fallback sem JS, CTA ativado por teclado, consulta preenchida com dados fictícios e sem WhatsApp ativo. Três ciclos de ocultar/reabrir a página: 0 animações restantes após desmontagem, 6 na remontagem, sem acumular. No WebKit headless, também passaram 390 e 1440 px, incluindo reversão, CTA e os fallbacks. Isso verifica o ciclo de vida, não substitui uma análise prolongada de heap.

Limites: INP p75 e LCP/CLS em produção ainda não são conhecidos; não houve publicação nem medições de campo. O teste em emulador não substitui iPhone com Safari ou Android físico. A média deste ensaio desktop ficou abaixo de 60 FPS, apesar de o p95 do intervalo ficar em 16,7 ms. Validar os picos de atraso em dispositivos representativos antes de estender o efeito. A replicação e melhorias no episódio de processo e no catálogo aguardam revisão do piloto.

## Como revisar

Baixe a branch como ZIP, extraia, abra `index.html` no navegador e role pela abertura nos dois sentidos. Se quiser comparar em rede, use o mesmo servidor estático com requisições de intervalo para os vídeos nas duas versões. O formulário de exemplo não envia dados.

## Aplicação após a aprovação do piloto

O motor agora atende as cinco aberturas; o índice do portfólio, os vídeos de processo, as rotas, os textos e os formulários não mudaram.

| Cena | Revelação | Capa inicial 960w, antes → depois |
| --- | --- | ---: |
| Rédea Autopeças | Foto → desenho do freio, preservando o piloto | 104 → 104 kB |
| Vértice Estética Automotiva | Reflexo na carroceria → polimento em ação | 223 → 92 kB |
| Manso Banho & Tosa | Retrato do pet → momento de escovação, com dissolução suave | 158 → 67 kB |
| Traço Fino Nail Studio | Acabamento natural → esmalte vinho com brilho | 246 → 103 kB |
| Esquadro Marcenaria | Cozinha instalada → desenho técnico sobre a bancada | 158 → 59 kB |

Cada abertura usa a mesma configuração de papéis do piloto. Os quatro quadros adicionais vêm das mídias originais do projeto, conservam o enquadramento e pesam cerca de 29–49 kB cada. A imagem da segunda cena só é requisitada a partir de 20% da abertura, depois que a capa inicial termina de carregar. Se ela falhar, a capa continua visível. Não se trata de um antes/depois do mesmo item ou animal, e sim de cenas ilustrativas da atividade. As capas de 1536 px continuam disponíveis para densidades altas.

Arquivos desta etapa: `index.html` (padronização do papel de revelação), os quatro `index.html` dos segmentos (ativação do motor), `portfolio/motion-engine.js` (perfis e carregamento), `portfolio/motion-engine.css` (enquadramento e estado de espera), 12 WebPs em `portfolio/covers/`, este guia e `vercel.json` (sem deploy automático nesta branch).

Amostra do rollout no mesmo perfil móvel do piloto (390×844, DPR 2, 150 ms de latência, 200 kB/s, CPU 4×), duas cargas frias por versão e página, após renderizar a capa:

| Demo | LCP medido antes | LCP medido depois |
| --- | ---: | ---: |
| Estética automotiva | 744 / 688 ms | 712 / 684 ms |
| Pet shop | 676 / 696 ms | 640 / 1360 ms |
| Nail designer | 712 / 700 ms | 688 / 688 ms |
| Móveis planejados | 684 / 700 ms | 1200 / 1332 ms |

CLS zero nas cargas observadas. Todas as amostras ficaram abaixo de 2,5 s, mas houve aumento no pet shop em uma execução e em móveis planejados nas duas. Capas menores não garantem LCP menor; revalidar candidatos de LCP e variação em aparelhos reais antes de publicar. INP de campo e 60 FPS não foram comprovados nesta etapa.

Validação do rollout: cinco demos em cada largura de 360, 390, 768, 1024, 1440 e 1920 px no Chromium; cinco demos em 390 e 1440 px no WebKit. Ida e volta, orientação, imagem carregada, nenhum overflow, navegação de CTA por teclado, formulário com dados fictícios, movimento reduzido e sem JS. Uma falha simulada da imagem mantém a capa inicial; nos três ciclos de descarte e remontagem a contagem de animações voltou de 0 para 6, sem acumular. Não substitui testes em Safari iOS ou Chrome Android físicos.
