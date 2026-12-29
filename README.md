# Rush no Mid

![Capa do Rush no Mid](screenshots/capa.png)

Jogo de tiro no navegador, com campeões e habilidades, feito em three.js. Roda no celular e no PC e, por enquanto, só contra bots.

**Modos:** clássico com cristal, mata-mata em equipe, todos contra todos, corrida armada e Battle Royale, sozinho, em dupla ou em esquadrão.

**Mapas:** Selva do Mid, Selva Grande (a maior, para times de até 10), Vila do Deserto, Pico Gelado e a ilha do Battle Royale.

## Screenshots

| | |
|---|---|
| ![Tiroteio na Selva do Mid](screenshots/1-tiroteio-selva.png) | ![Dragão da ilha](screenshots/2-dragao.png) |
| ![Balão do Battle Royale](screenshots/3-balao.png) | ![Meteoro na Vila do Deserto](screenshots/4-meteoro-deserto.png) |
| ![Paraquedas sobre a ilha](screenshots/5-paraquedas.png) | ![Buraco negro no Pico Gelado](screenshots/6-buraco-negro-neve.png) |
| ![Mira com red dot](screenshots/7-red-dot.png) | ![Menu](screenshots/8-menu.png) |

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
| `1c.js` | temas e mapas do deserto, da neve e da Selva Grande |
| `1a.js`, `1e.js`, `1m.js`, `1v.js`, `1s.js` | armas, armas brancas, personagens, vozes, tiros e músicas convertidos (gerados, não editar) |
| `2.js`, `2b.js`, `2c.js` | cenário, bonecos, skins, animação e fotos |
| `3.js` | som, vozes, combate, habilidades e movimento |
| `4.js` | regras das rodadas e bots |
| `4b.js` | regras, itens, zona e bots do Battle Royale |
| `1d.js`, `4d.js` | dragão da ilha: modelo convertido (gerado) e comportamento |
| `4e.js` | balão que leva todo mundo para a ilha |
| `4c.js` | missões, nível dos campeões e treino |
| `2d.js`, `4f.js` | skins de armas: desenhos e materiais, e a loja com o cash |
| `5.js` | interface, controles, câmera e laço principal |

## Testar

`npm install`, depois `npx playwright install chromium` e `npm run teste`. Os testes simulam partidas inteiras sem desenhar.

## Ferramentas

`ferramentas/` guarda os scripts que converteram os modelos, as vozes e os sons. Eles usam caminhos fixos em `/tmp/g` e os pacotes originais não estão aqui. Os links para baixar estão em `CREDITOS.md`.

Os seis campeões humanoides saem em quatro passos, com `pip install bpy pillow numpy scipy`: `campeoes_texturas.py` tira as texturas dos arquivos originais, `campeoes_extrai.py` gera a malha cheia e a leve, `campeoes_assa.py` leva relevo, sombra e brilho da malha cheia para as texturas e pinta cada material, e `campeoes_monta.py` junta tudo em `src/1m.js`.

O Mecha Supremo não vem de pacote: `ferramentas/mecha/mecha.py` desenha o modelo, `monta.py` grava o arquivo do Blender, `exporta.py` leva os detalhes para as texturas e prepara a malha leve com os ossos e `campeoes_monta.py supremo` gera o `src/1m.js`.

## Versões

- **4.5.0:** cenário refeito nos cinco mapas: casas de pedra com vigas e telhado, colunas e muros com textura de verdade, penhascos esculpidos, grama densa que balança com o vento, árvores com folhas, água com reflexo, céu com nuvens e serra, sol com clarão e sombra dos bonecos. No gráfico leve, uma versão mais simples do mesmo cenário.
- **4.4.0:** visual novo para Brutus, Lyra, Orin, Nihil, Kenzo e Vesper, refeito no Blender: relevo, metal que reflete, couro, pano, pele e cabelo com brilho próprio, malha mais redonda e luz de recorte. No celular o jogo abre no gráfico leve, com um aviso; quem quiser o visual completo escolhe Alto nos Ajustes e abre o jogo de novo.
- **4.3.1:** os campeões seguram as armas de verdade: a mão direita fecha na empunhadura e a esquerda apoia embaixo do cano, em cada arma. As ombreiras do Mecha Supremo ficam no lugar quando ele levanta os braços.
- **4.3.0:** visual realista para o Mecha Supremo: armadura militar com relevo, metal que reflete o ambiente e luzes acesas. No gráfico leve ele usa o material simples.
- **4.2.0:** loja de skins de armas no menu, com cash separado do ouro da partida. São 110 skins em quatro raridades, com prévia em 3D, para todas as armas de fogo e brancas. O cash só se ganha jogando e fica salvo no navegador. Skin muda só o visual.
- **4.1.0:** Mecha Supremo, um campeão secreto e mais forte, liberado com um código em Ajustes. O código não está no repositório: `src/3.js` guarda só o resumo dele. Os bots e o Meu herói não usam o Supremo.
- **4.0.0:** os campeões ficam separados por classe no menu (Tanque, Atirador, Mago, Assassino, Suporte, Mecha e Meu herói). A classe Mecha, dos dois robôs, não sangra, não queima e não vira sapo, e toda cura rende 40% menos nela. Para incluir um campeão, basta pôr a chave dele em `CLASSES`, em `src/1.js`. Armas, acessórios, itens, granadas e raridades do Battle Royale foram nivelados: automáticas e tiros na cabeça mais fracos, couraça de 50, sniper que só derruba com um tiro se acertar a cabeça. `testes/equilibrio-armas.js` mede cada opção contra a AK. Também entraram seis campeões com modelos novos em estilo LoL (orc, elfa, anão, sacerdote, ogro e caçadora), texturas de até 1024 pixels e contorno do time só na silhueta. Os modelos passam por `ferramentas/campeoes_extrai.py` e `campeoes_monta.py`, que usam o Blender pelo pacote `bpy`.
- **3.1.0:** cada campeão tem a sua arma branca, com efeito próprio, e o Meu herói escolhe a dele. Mapa Selva Grande, com casas para sniper, torres e tropinhas no mata-mata em equipe. No menu dá para escolher quantos bots jogam (de 1 x 1 a 10 x 10) e o lado, CT ou T.
- **3.0.0:** o Battle Royale sai do beta, com armas comuns, raras e lendárias, mochila de kits, dragão e entrada de balão. Acessórios de arma na loja, M4 automática e com red dot, e no PC segurar o botão esquerdo levanta o red dot e atira no automático. Corrige o personagem que ficava parado no lugar do pouso.
- **2.0.1-beta:** Battle Royale contra bots, gráfico leve, médio e alto, treino guiado, missões, nível por campeão, mapas novos, sons gravados e música.
- **1.2:** guardada em `versoes/rush-no-mid-1.2.html`.

## Licenças

A licença MIT do arquivo `LICENSE` vale para o código, menos a pasta `ferramentas/mecha/`.

O Mecha Supremo é um personagem original, com **todos os direitos reservados**: modelo, texturas, imagens e os scripts que o desenham. Copiar ou usar o Supremo em outro projeto precisa de autorização. Os detalhes estão em [`LICENSE-SUPREMO.md`](LICENSE-SUPREMO.md).

Os outros modelos, as vozes, os sons e as músicas seguem a licença de cada autor, listada em `CREDITOS.md`. Cinco campeões (Brutus, Lyra, Nihil, Kenzo e Vesper) são CC BY-SA: quem reaproveitar esses modelos precisa dar o crédito e manter a mesma licença.
