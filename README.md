# Jogo da Velha 2.0

Nove jogos da velha dentro de um só: a casa em que você joga decide em qual quadradão o adversário joga.

```bash
npm install
npm run dev      # desenvolvimento
npm test         # regras e bot
npm run build    # gera dist/
```

## Organização

- `src/game`: regras puras, sem React.
- `src/match`: conduz a partida e o relógio (padrão do xadrez, minutos + incremento). `rival.ts` define a interface de quem joga do outro lado.
- `src/bot`: minimax com poda alfa-beta, em um Web Worker.
- `src/screens` e `src/components`: interface.

## Para adicionar o online

1. Criar um `onlineRival` que implemente `Rival`: `requestMove` espera a jogada da rede e `notifyMove` envia a sua.
2. Criar a tela de sala, com link `?sala=CODIGO`, e o botão no menu.
3. Tratar reconexão (`replay(moves)` refaz a partida) e revanche combinada entre os dois.
