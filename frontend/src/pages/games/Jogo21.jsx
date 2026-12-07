import { useState } from "react";
import "./Jogo21.css";

function valorCarta(carta) {
  const valor = carta.nome.split(" ")[0];

  if (valor === "Ás") return 11;
  if (["Valete", "Dama", "Rei"].includes(valor)) return 10;
  return Number(valor);
}

function pontuacao(mao) {
  let total = mao.reduce((soma, carta) => soma + valorCarta(carta), 0);
  let ases = mao.filter((carta) => carta.nome.startsWith("Ás")).length;

  while (total > 21 && ases > 0) {
    total -= 10;
    ases -= 1;
  }

  return total;
}

function embaralhar(cartas) {
  const resultado = [...cartas];

  for (let indice = resultado.length - 1; indice > 0; indice -= 1) {
    const aleatorio = Math.floor(Math.random() * (indice + 1));
    [resultado[indice], resultado[aleatorio]] = [
      resultado[aleatorio],
      resultado[indice],
    ];
  }

  return resultado;
}

function criarPartida(baralhoBase) {
  const cartas = embaralhar(
    baralhoBase.filter((carta) => !carta.nome.startsWith("Coringa"))
  );
  const maoJogador = cartas.slice(0, 2);
  const maoDealer = cartas.slice(2, 4);
  const baralho = cartas.slice(4);
  const jogadorTem21 = pontuacao(maoJogador) === 21;
  const dealerTem21 = pontuacao(maoDealer) === 21;

  if (jogadorTem21 || dealerTem21) {
    let resultado = "Você perdeu. O dealer fez 21.";

    if (jogadorTem21 && dealerTem21) resultado = "Empate! Os dois fizeram 21.";
    else if (jogadorTem21) resultado = "Blackjack! Você venceu com 21.";

    return { baralho, maoJogador, maoDealer, status: "finalizada", resultado };
  }

  return { baralho, maoJogador, maoDealer, status: "jogador", resultado: "" };
}

function finalizarPartida(partida, maoJogador = partida.maoJogador) {
  const baralho = [...partida.baralho];
  const maoDealer = [...partida.maoDealer];

  while (pontuacao(maoDealer) < 17 && baralho.length > 0) {
    maoDealer.push(baralho.shift());
  }

  const pontosJogador = pontuacao(maoJogador);
  const pontosDealer = pontuacao(maoDealer);
  let resultado = "Empate!";

  if (pontosJogador > 21) resultado = "Você passou de 21. O dealer venceu.";
  else if (pontosDealer > 21 || pontosJogador > pontosDealer) {
    resultado = "Você venceu!";
  } else if (pontosDealer > pontosJogador) {
    resultado = "O dealer venceu.";
  }

  return {
    ...partida,
    baralho,
    maoJogador,
    maoDealer,
    status: "finalizada",
    resultado,
  };
}

function Jogo21({ baralhoBase, verso, onVoltar }) {
  const [partida, setPartida] = useState(() => criarPartida(baralhoBase));
  const pontosJogador = pontuacao(partida.maoJogador);
  const partidaAtiva = partida.status === "jogador";
  const pontosDealer = partidaAtiva
    ? `${pontuacao(partida.maoDealer.slice(0, 1))} + ?`
    : pontuacao(partida.maoDealer);

  function comprarCarta() {
    setPartida((atual) => {
      if (atual.status !== "jogador") return atual;

      const carta = atual.baralho[0];
      if (!carta) return finalizarPartida(atual);

      const maoJogador = [...atual.maoJogador, carta];
      const proximaPartida = { ...atual, baralho: atual.baralho.slice(1) };

      if (pontuacao(maoJogador) >= 21) {
        return finalizarPartida(proximaPartida, maoJogador);
      }

      return { ...proximaPartida, maoJogador };
    });
  }

  function parar() {
    setPartida((atual) =>
      atual.status === "jogador" ? finalizarPartida(atual) : atual
    );
  }

  return (
    <main className="jogo21">
      <header className="jogo21-header">
        <button className="jogo21-btn jogo21-btn-voltar" onClick={onVoltar}>
          Voltar
        </button>
        <h1>Jogo 21</h1>
        <button
          className="jogo21-btn jogo21-btn-nova"
          onClick={() => setPartida(criarPartida(baralhoBase))}
        >
          Nova partida
        </button>
      </header>

      <section className="jogo21-mesa" aria-label="Mesa do jogo 21">
        <div className="jogo21-mao">
          <div className="jogo21-mao-titulo">
            <h2>Dealer</h2>
            <span>Pontos: {pontosDealer}</span>
          </div>
          <div className="jogo21-cartas">
            {partida.maoDealer.map((carta, indice) => {
              const cartaEscondida = partidaAtiva && indice > 0;

              return (
                <img
                  key={carta.id}
                  src={cartaEscondida ? verso : carta.img}
                  alt={cartaEscondida ? "Carta virada para baixo" : carta.nome}
                  className="jogo21-carta"
                />
              );
            })}
          </div>
        </div>

        <div className="jogo21-mao">
          <div className="jogo21-mao-titulo">
            <h2>Sua mão</h2>
            <span>Pontos: {pontosJogador}</span>
          </div>
          <div className="jogo21-cartas">
            {partida.maoJogador.map((carta) => (
              <img
                key={carta.id}
                src={carta.img}
                alt={carta.nome}
                className="jogo21-carta"
              />
            ))}
          </div>
        </div>

        {partida.resultado && (
          <p className="jogo21-resultado" role="status">
            {partida.resultado}
          </p>
        )}

        <div className="jogo21-acoes">
          <button
            className="jogo21-btn jogo21-btn-comprar"
            onClick={comprarCarta}
            disabled={!partidaAtiva}
          >
            Comprar carta
          </button>
          <button
            className="jogo21-btn jogo21-btn-parar"
            onClick={parar}
            disabled={!partidaAtiva}
          >
            Parar
          </button>
        </div>
        <p className="jogo21-regra">
          Chegue o mais perto possível de 21 sem ultrapassar. O dealer para em 17.
        </p>
      </section>
    </main>
  );
}

export default Jogo21;
