# Rush no Mid

Jogo de tiro no navegador, com campeões e habilidades, feito em three.js. Roda no celular e no PC e, por enquanto, só contra bots.

**Modos:** clássico com cristal, mata-mata em equipe, todos contra todos, corrida armada e Battle Royale (beta), sozinho, em dupla ou em esquadrão.

**Mapas:** Selva do Mid, Vila do Deserto, Pico Gelado e a ilha do Battle Royale.

## Jogar

Abra `index.html` no navegador. É um arquivo só, mas precisa de internet para baixar o three.js.

No PC: WASD anda, mouse mira e atira, Q, E e X são as habilidades, R recarrega, F planta, desarma e pega arma, H usa um kit de vida no Battle Royale, Tab mostra o placar.

## Mexer no código

Edite os arquivos em `src/` e rode `sh montar.sh`, que junta tudo em `index.html`. Não edite o `index.html` direto.

| Arquivo | O que tem |
|---|---|
| `0.html` | telas e estilo |
| `1.js` | armas, itens, modos, campeões e mapa clássico |
| `1b.js` | ilha do Battle Royale, com as casas de andar |
| `1c.js` | temas e mapas do deserto e da neve |
| `1a.js`, `1m.js`, `1v.js`, `1s.js` | armas, personagens, vozes, tiros e músicas convertidos (gerados, não editar) |
| `2.js`, `2b.js`, `2c.js` | cenário, bonecos, skins, animação e fotos |
| `3.js` | som, vozes, combate, habilidades e movimento |
| `4.js` | regras das rodadas e bots |
| `4b.js` | regras, itens, zona e bots do Battle Royale |
| `1d.js`, `4d.js` | dragão da ilha: modelo convertido (gerado) e comportamento |
| `4e.js` | balão que leva todo mundo para a ilha |
| `4c.js` | missões, nível dos campeões e treino |
| `5.js` | interface, controles, câmera e laço principal |

## Testar

`npm install`, depois `npx playwright install chromium` e `npm run teste`. Os testes simulam partidas inteiras sem desenhar.

## Ferramentas

`ferramentas/` guarda os scripts que converteram os modelos, as vozes e os sons. Eles usam caminhos fixos em `/tmp/g` e os pacotes originais não estão aqui. Os links para baixar estão em `CREDITOS.md`.

## Versões

- **2.0.1-beta:** Battle Royale contra bots, com armas comuns, raras e lendárias, mochila de kits, dragão e entrada de balão, acessórios de arma na loja, gráfico leve, médio e alto, treino guiado, missões, nível por campeão, mapas novos, sons gravados e música.
- **1.2:** guardada em `versoes/rush-no-mid-1.2.html`.
