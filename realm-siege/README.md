# Realm Siege — Chronicles of the Five Realms

Jogo web solo original de estratégia em tempo real inspirado em batalhas de arena com cartas. Protótipo jogável, não uma reprodução integral de Clash Royale.

## Executar no GitHub Codespaces

Requer Node.js 22.12+ e acesso ao registro npm. Extraia este ZIP em seu repositório (não dentro do container Webtop). Abra um terminal na pasta `realm-siege`:

```bash
node -v
npm install
npm test
npm run dev -- --port 5173
```

Na aba Ports, encaminhe 5173, mantenha Private e clique em Open in Browser. Use o navegador local para melhor desempenho WebGL. Para produção estática: `npm run build` gera `dist/`; `npm run preview -- --port 4173` permite visualizar o build.

## Como jogar

Campanha: 100 níveis em cinco biomas, 20 níveis por bioma. Escolha um deck de 8 cartas desbloqueadas. Na batalha, selecione uma carta (ou 1–4) e clique na sua metade; magias podem atingir qualquer lado. Elixir regenera até 10. Destrua a torre central ou vença por torres e vida restante. Esc pausa. Vitórias desbloqueiam níveis e cartas; ouro e estrelas são registros de progresso, sem loja. Dados ficam em localStorage. Para reiniciar o progresso, remova a chave `realm-siege-v1` no armazenamento local do navegador.

## Implementação

- `src/data.js`: 128 cartas (16 arquétipos, 8 facções), 100 configurações de dificuldade.
- `src/engine.js`: elixir, rotação, IA por regras, dano, cura, movimento, separação entre tropas, pontes, vitória e prorrogação.
- `src/scene.js`: Three.js, câmera perspectiva, iluminação, sombras, modelos geométricos e textura procedural do terreno 2048×2048.
- `src/main.js`: campanha, coleção, deck, HUD e persistência.
- `test/engine.test.js`: testes sem dependências externas, incluindo execução inicial de todos os níveis.

## Limitações

Modelos e cenários estilizados procedurais, não fotorrealistas; cinco famílias de arenas com decoração variável, não 100 mapas feitos à mão. Física simplificada de movimento e separação, não motor de corpos rígidos. Sem PvP, servidor autoritativo, loja, clãs, áudio ou animações de personagens elaboradas. Balanceamento completo e renderização no navegador ainda não foram validados. Os seis testes de lógica passaram no Node 22; instalação das dependências e build não foram verificados neste ambiente devido à indisponibilidade do cache npm. O navegador deve suportar WebGL 2.

## Visual update 2.0 — Illustrated edition

- Camera frontal elevated, looking from the player end towards the opponent, automatic perspective fit for different screen sizes.
- 128 local WebP card illustrations: 16 original illustrated archetypes with eight faction color treatments (not 128 independently illustrated characters). Individual art is approximately 306×306 pixels; terrain texture is 2048×2048 procedural, not photographic.
- Articulated procedural Three.js models for 13 non-spell archetypes, including horse, dragon, golem, ranged weapons and siege structures; three spell archetypes use area effects. Factions alter armor colors and selected ornaments. No external GLB models or skeletal motion capture.
- Detailed procedural stone arena, crenellations, banners, bridges, paths, trees, water highlights and particle impacts. Static geometry instancing reduces draw calls. Physics and campaign rules unchanged.
- Run with Node 22.12+, `npm install`, `npm test`, `npm run dev -- --port 5173`. In Codespaces forward 5173 and open in browser. Keep the old folder as a backup. Existing progress uses the same localStorage key; browser origin must remain the same to retain it.
- Verification: engine and asset tests plus JS syntax checks. WebGL render and production build not verified here because npm registry DNS was unavailable. Use a browser with WebGL and hardware acceleration. The game is still solo, procedural stylized 3D, not AAA photorealistic.

## 3.0 — Immersion Edition

- Canvas de batalha em toda a janela, HUD sobreposto e painel de cartas lateral em desktop amplo. Câmera física mais próxima, com ajuste de FOV para preservar a arena.
- Céu atmosférico por bioma, terreno externo, montanhas, névoa, nuvens em sprites, pássaros articulados e sombras suaves simuladas, partículas luminosas.
- Web Audio original sintetizado: ambiente, acordes, pássaros, invocação, ataque, morte e magia; timbre por arquétipo e altura por facção. Botão Som permite silenciar.
- Efeitos de combate por evento: projéteis, anéis, fragmentos, meteoros, raios e cura; animações articuladas de ataque. Dano continua instantâneo no motor, efeitos representam visualmente o ataque.
- Eventos aleatórios: primeiro aviso por volta de 18s, aviso de 3s, meteoros (240 PV), relâmpago (170 PV), vento (deslocamento lateral de até 1,6 unidade) e lama (48% da velocidade terrestre por 7s). Afetam tropas de ambos os lados, não torres; eventos repetem após 19–32s do encerramento anterior. A IA não evita deliberadamente os perigos.
- Testes: `npm test` (11 testes aprovados); sintaxe JS conferida. O build e a execução WebGL não foram verificados neste ambiente por falha DNS no npm.
- Limitações: geometria procedural estilizada, não fotorealismo; sons sintetizados, não gravações de atores; nuvens e sombras de pássaros aproximadas, não volumetria real. O navegador do computador cliente renderiza WebGL. Para desempenho, sombras 2048 e pixel ratio limitado a 1,75.

## 4.0 — QHD Landscape Edition

- 27 arquivos WebP de materiais PBR procedurais (9 famílias, 3 canais: cor, normal e rugosidade), todos 2560×1440. Texturas compartilhadas e carregadas pelo navegador; não são fotografias ou imagens de cartas refeitas. Metais e armaduras usam reflexão de ambiente PMREM, exposição ACES e iluminação direcional específica de cada bioma.
- Geometria compartilhada com caixas arredondadas, esferas 40×28, cilindros 40 segmentos, rochas subdivididas com superfície irregular, detalhes de rebites, placas e mãos nos humanoides. Modelos continuam procedurais; não são GLB escaneados ou animados por captura de movimento.
- Paisagem exterior instanciada: 440 rochas, 2400 elementos de vegetação, árvores com galhos e copas (densidade varia por bioma), flores nos biomas verdes. Nuvens e névoa em sprites, 420 partículas de poeira, 65 traços de vento, 45–140 folhas e 32 elementos de fumaça. Efeitos aproximados, não simulação de fluidos.
- Sombras até 4096×4096, resolução de renderização limitada a QHD, reflexos de ambiente, normais animadas da água. Adicione `?quality=low` ao URL antes de iniciar uma partida para sombras 2048 e pixel ratio até 1. Não é garantia de FPS. O navegador cliente executa o WebGL.
- Campanha, regras, cartas, áudio e progresso da versão 3 preservados. Testes de lógica e dimensões dos mapas passam; não foi possível executar o build/WebGL por ausência de dependências no cache npm. Os multiplicadores de realismo solicitados não têm métrica objetiva.

# Version 5.0 — O Juramento da Aurora

A campanha clássica de 100 níveis e 128 cartas foi preservada. O novo modo História tem 16 capítulos, cada um com quatro batalhas e um chefe (80 batalhas adicionais). Cael busca sua irmã Lyria e confronta a origem da coroa que alimenta a guerra. Escolhas permanentes por capítulo influenciam bônus cumulativos de elixir ou dano, diálogos, decoração das arenas seguintes e dois epílogos possíveis. As rotas compartilham a mesma sequência principal de capítulos.

- Início, História, Arenas, Loja, Coleção e manual. Mini-mapas SVG animados com água, nuvens e pássaros. Capítulos e partidas bloqueados por progressão.
- Cinemáticas em tempo real com reprodução automática, pausa, navegação por falas, recapitulando eventos anteriores; arena WebGL de fundo, com mapa SVG de reserva. Retratos reutilizam as ilustrações existentes; não são sprites gacha independentes nem vídeos MP4.
- Chefes estacionários substituem as três torres inimigas, possuem barra de vida, invocam tropas relacionadas à facção e entram em fase mais rápida abaixo de metade da vida. Vencer exige derrotar o chefe.
- Loja usa somente ouro virtual, com compra antecipada de cartas e três habilidades passivas permanentes: vigor, bastião e fúria. Ambas as campanhas desbloqueiam cartas.
- Modelos procedurais detalhados com novas placas, ornamentos, anatomia e apêndices, preservando rigs articulados e materiais QHD. Meta de 1.800 triângulos por modelo de tropa (cartas de magia não têm personagem físico). O comando `npm run check:models` verifica as 104 cartas com modelos após instalar as dependências. O teste de geometria não foi executado no ambiente de autoria devido a DNS.
- Sol lateral, halo luminoso, poeira iluminada, partículas aditivas, flashes locais e efeitos por arquétipo. Não se trata de iluminação volumétrica fisicamente simulada ou modelagem fotorrealista.
- Trilha sintetizada por Web Audio em tempo real: tema narrativo e cinco temas de arena, com melodias, acordes, baixo e percussão. Não contém gravações orquestrais.

## Execução

```bash
npm install
npm test
npm run check:models
npm run dev -- --host 0.0.0.0 --port 5173
```

Abra a porta 5173 na aba Ports do Codespaces. Use `?quality=low` caso necessário. A mesma origem web preserva o progresso no localStorage. Use `npm run build` para produção. Os 19 testes Node e a sintaxe JS foram verificados; build, WebGL, áudio e desempenho não foram testados visualmente porque o npm não estava acessível (EAI_AGAIN). Faça o teste de modelos e o smoke test no navegador antes de publicar.

## Versão 6.0 — Pocket Legends
- Arsenal → Inspecionar 3D: dossiê em três partes, rotação com mouse, zoom e demonstração de ataque em arena em tempo real (12 s).
- Modelos de batalha retrô de geometria reduzida, com formas originais; as geometrias da paisagem permanecem separadas. O comando `npm run check:models` imprime e valida a contagem (limite de 12 mil triângulos por modelo), requer Three.js instalado.
- XP: 100 por vitória, 25 por derrota ou empate, para cada carta distinta do deck. Nível máximo 30. Equipamentos e treinamento têm cinco graus, com custo de 100 × próximo grau em ouro. Bônus aplicados apenas às cartas aliadas. Melhorias numéricas, não peças de inventário com modelos exclusivos.
- Personalização de rosto e cabelo em humanoides; magias, dragões, golens e construções não têm editor facial. Rosto em três proporções e cinco cores de cabelo, visual estilizado, não fotográfico; capacetes podem ocultar cabelo. A forma facial é aplicada à batalha, e o cabelo visível de gigantes pode mudar. A prévia de estúdio usa uma esfera de maior resolução para o rosto.
- 15 GIFs de cenário (5 biomas × 3 estados) e 384 sprites PNG originais (128 cartas × 3 poses). As cinemáticas mantêm o cenário 3D com uma camada GIF e sprites dinâmicos. Não são imagens extraídas de Pokémon.
- Progresso anterior preservado no mesmo localStorage. Sem vídeo pré-gravado: a demonstração usa o motor de batalha.
- Testes de lógica e sintaxe podem ser executados sem Three.js; validação do build e WebGL exige `npm install`.

## Versão 7.0 — Tactical Refinement
- Menu Áudio: música, efeitos e voz (síntese do navegador, pt-BR). Configurações persistentes. Ganho mestre de 0,32 para 1,3, com compressor.
- Território de cada corredor avança após destruir a torre adversária correspondente. Ao clicar fora da área, a interface tenta a posição válida mais próxima no mesmo eixo Z. Magias não têm restrição de território.
- Barra de elixir com dez segmentos. Zona proibida em vermelho.
- Detecção de tropas em 2,2 unidades ou alcance da carta, se maior; torres continuam objetivos estratégicos. Colisão circular aproximada e desvio local.
- Bola de fogo animada a partir da torre central; dano ainda instantâneo.
- Estúdio mais próximo, variações faciais e de roupas em humanoides; três modelos distintos de feitiços. Prévia de ataque reduz detalhes do cenário.
- XP preservado, nível máximo 30; bônus por nível reduzido de 2,5% para 1,2%, bônus de equipamentos e treinamento também reduzidos.
- Execute `npm install`, `npm test`, `npm run dev -- --host 0.0.0.0 --port 5173`.
- Validação: testes Node e sintaxe; renderização, áudio real, FPS e build não verificados neste ambiente. Modelos procedurais estilizados, não fotorrealistas.
