# Vitrines demonstrativas · Konnexy

Coleção de vitrines responsivas em português seguindo a mesma estrutura editorial (capas ilustrativas em WebP, superfície de papel, consulta objetiva e mensagem pronta para WhatsApp em modo demonstração). Todas as marcas e operações são fictícias. As capas em `portfolio/covers/` foram geradas para a demonstração e não retratam instalações, produtos ou trabalhos de clientes reais. Não há catálogo com estoque, pagamento, banco de dados ou backend.

## Páginas disponíveis

- **Portfólio Konnexy (`./portfolio/index.html`):** índice com os cinco exemplos. As URLs originais das vitrines permanecem disponíveis. Os links comerciais levam à Konnexy; as consultas das demos continuam sem envio.

- **Autopeças (`./index.html`):** Rédea Autopeças — consulta de peças por veículo, ano e motor.
- **Estética Automotiva (`./estetica-automotiva/index.html`):** Vértice Estética Automotiva — abertura cinematográfica em Canvas 2D com sequência de quadros na rolagem, tratamentos em linhas e agendamento de avaliação.
- **Banho e Tosa / Petshop (`./petshop/index.html`):** Manso Banho & Tosa — abertura cinematográfica em Canvas 2D com sequência de quadros na rolagem, cuidados por pelagem e agendamento individual.
- **Nail Designer (`./nail-designer/index.html`):** Traço Fino Nail Studio — abertura cinematográfica em Canvas 2D com sequência de quadros na rolagem, técnicas em linhas e reserva de horário.
- **Móveis Planejados (`./moveis-planejados/index.html`):** Esquadro Marcenaria — abertura cinematográfica em Canvas 2D com sequência de quadros na rolagem, ambientes em linhas e simulador de orçamento.
- **Ótica (`./oticas/index.html`):** Prisma Ótica — armações, solares, lentes e simulação de visita.
- **Odontologia (`./dentistas/index.html`):** Clareira Odontologia — opções de avaliação e simulação de horário.
- **Fisioterapia (`./fisioterapia/index.html`):** Elo Fisioterapia — áreas de atendimento e simulação de avaliação.
- **Cafeteria (`./cafeteria/index.html`):** Torra Clara Cafeteria — abertura cinematográfica em Canvas 2D, cardápio em linhas e simulação de visita/reserva de grãos.

## Rodar localmente

Com Python:

```sh
python3 -m http.server 8000
```

Ou com Node.js:

```sh
node -e "const http=require('http'),fs=require('fs'),path=require('path'),m={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};http.createServer((q,s)=>{let u=q.url.split('?')[0];let p=path.join('.',u.endsWith('/')?u+'index.html':u);if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'Content-Type':m[path.extname(p)]||'application/octet-stream'});s.end(d)}})}).listen(8000,'127.0.0.1')"
```

Acesse `http://127.0.0.1:8000`. O projeto funciona em hospedagem estática e não precisa de dependências para rodar.

## Adaptar para uma loja

Em qualquer uma das vitrines, troque nome, texto e ilustração por materiais autorizados. Configure `BALCAO_WHATSAPP` em `site.js` com o número comercial confirmado, incluindo código do país e DDD, apenas dígitos. O site passa a mostrar o botão do WhatsApp depois da revisão. Remova `noindex` de `index.html` só quando a operação real e a indexação forem aprovadas.

## Direção de arte

Pranchas técnicas originais em SVG, fundo de papel, tipografia sem fontes externas e uma ação principal. A abordagem segue critérios de hierarquia editorial, materiais específicos, foco claro e acessibilidade.

## Bastidores animados

Cada vitrine tem uma sequência SVG original em três etapas ligada à rolagem. O portfólio e as capas ficam estáticos. Em movimento reduzido ou sem JavaScript, a arte e a lista de etapas continuam disponíveis sem animação.
