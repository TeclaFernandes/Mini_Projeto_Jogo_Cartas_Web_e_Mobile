import { useState } from "react";
import Home from "./pages/homes/Home";
import Jogo21 from "./pages/games/Jogo21";
import Mesa from "./components/Mesa";
import { BARALHO_BASE, VERSO_CARTA } from "./data/Cartas";
import "./App.css";

function App() {
  const [tela, setTela] = useState("home");
  const [modo, setModo] = useState(null); // "truco", "poker" ou "21"

  function iniciarTruco() {
    setModo("truco");
    setTela("jogo");
  }

  function iniciarPoker() {
    setModo("poker");
    setTela("jogo");
  }

  function iniciarJogo21() {
    setModo("21");
    setTela("jogo");
  }

  function voltarHome() {
    setTela("home");
    setModo(null);
  }

  // TELA HOME
  if (tela === "home") {
    return (
      <Home
        onPlayTruco={iniciarTruco}
        onPlayPoker={iniciarPoker}
        onPlay21={iniciarJogo21}
      />
    );
  }

  if (modo === "21") {
    return <Jogo21 baralhoBase={BARALHO_BASE} verso={VERSO_CARTA} onVoltar={voltarHome} />;
  }

  // TELA JOGO (agora controlada pela Mesa + BOT)
  return (
    <Mesa
      modo={modo}
      onVoltar={voltarHome}
      baralhoBase={BARALHO_BASE}
      verso={VERSO_CARTA}
    />
  );
}

export default App;
