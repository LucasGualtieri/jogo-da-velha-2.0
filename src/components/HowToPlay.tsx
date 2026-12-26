import { Dialog } from './Dialog';

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <Dialog label="Como jogar" onClose={onClose}>
      <h2>Como jogar</h2>
      <ul className="how">
        <li>São nove jogos da velha dentro de um grande. Vença um pequeno e o quadradão é seu.</li>
        <li>A casa em que você joga decide o quadradão do adversário. Jogou no canto superior direito? É para lá que ele vai.</li>
        <li>O quadradão da vez fica aceso. Se o destino já estiver fechado, a escolha é livre.</li>
        <li>Ganha quem fizer três quadradões em linha. Quadradão empatado não conta para ninguém.</li>
      </ul>
      <button type="button" className="button" onClick={onClose}>Entendi</button>
    </Dialog>
  );
}
