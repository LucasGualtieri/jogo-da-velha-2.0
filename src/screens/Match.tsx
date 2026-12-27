import { useEffect, useState } from 'react';
import { BigBoard } from '../components/BigBoard';
import { ClockFace } from '../components/ClockFace';
import { Dialog } from '../components/Dialog';
import { HowToPlay } from '../components/HowToPlay';
import { PlayerPanel } from '../components/PlayerPanel';
import { ResultDialog } from '../components/ResultDialog';
import type { MatchConfig, Seat } from '../match/rival';
import { markOf, seatOf, useMatch } from '../match/useMatch';

interface Props {
  config: MatchConfig;
  onRematch: () => void;
  onMenu: () => void;
}

/** Tempo para ver a linha vencedora antes do resultado. */
const RESULT_DELAY_MS = 1100;

export function Match({ config, onRematch, onMenu }: Props) {
  const { state, clock, timedOut, isLocalTurn, failed, retry, play } = useMatch(config);
  const [open, setOpen] = useState<'help' | 'exit' | 'result' | null>(null);
  const { outcome } = state;

  useEffect(() => {
    if (!outcome) return;
    const timer = setTimeout(() => setOpen('result'), RESULT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [outcome]);

  const hint = !isLocalTurn
    ? 'Pensando…'
    : state.nextBoard === null
      ? 'Escolha livre'
      : 'Jogue no destaque';
  const winnerName = outcome && outcome !== 'draw' ? config.players[seatOf(config, outcome)].name : null;
  const timedOutName = timedOut && config.players[seatOf(config, timedOut)].name;
  const currentName = config.players[seatOf(config, state.turn)].name;
  const status = outcome ? `${winnerName ? `${winnerName} venceu` : 'Deu velha'}${timedOutName ? `. O tempo de ${timedOutName} acabou` : ''}` : `Vez de ${currentName}. ${hint}`;

  const panel = (seat: Seat) => (
    <PlayerPanel
      className={`seat-${seat}`}
      name={config.players[seat].name}
      mark={markOf(config, seat)}
      active={!outcome && state.turn === markOf(config, seat)}
      hint={hint}
      clock={clock && <ClockFace clock={clock} mark={markOf(config, seat)} turn={state.turn} name={config.players[seat].name} />}
    />
  );

  const close = () => setOpen(null);
  return (
    <main className="match">
      <header>
        <button type="button" className="link" onClick={() => (state.moves.length && !outcome ? setOpen('exit') : onMenu())}>
          Sair
        </button>
        {outcome ? (
          <button type="button" className="link" onClick={onRematch}>Jogar de novo</button>
        ) : (
          <button type="button" className="link" onClick={() => setOpen('help')}>Como jogar</button>
        )}
      </header>
      {panel(1)}
      <BigBoard state={state} enabled={isLocalTurn} onPlay={play} />
      {panel(0)}
      <p className="sr-only" role="status">{status}</p>

      {open === 'help' && <HowToPlay onClose={close} />}
      {open === 'exit' && (
        <Dialog label="Sair da partida" onClose={close}>
          <h2>Sair da partida?</h2>
          <p>O jogo atual será perdido.{clock?.since ? ' O relógio continua correndo.' : ''}</p>
          <button type="button" className="button" onClick={close}>Continuar jogando</button>
          <button type="button" className="link" onClick={onMenu}>Sair</button>
        </Dialog>
      )}
      {open === 'result' && outcome && (
        <ResultDialog outcome={outcome} winnerName={winnerName} timedOutName={timedOutName} onRematch={onRematch} onMenu={onMenu} onClose={close} />
      )}
      {failed && (
        <Dialog label="Erro do adversário" onClose={retry}>
          <h2>O bot não respondeu</h2>
          <p>Confira sua conexão e tente de novo.</p>
          <button type="button" className="button" onClick={retry}>Tentar de novo</button>
          <button type="button" className="link" onClick={onMenu}>Menu</button>
        </Dialog>
      )}
    </main>
  );
}
