import React, { useState } from "react";
import "./App.css";

// Importação das telas
import Home from "./components/Home";
import Checkin from "./components/Checkin";
import Eat from "./components/Eat";
import Journey from "./components/Journey";
import PsyMap from "./components/PsyMap";
import Neuro from "./components/Neuro";
import Library from "./components/Library";
import Profile from "./components/Profile";
import Feedback from "./components/Feedback";
import Reco from "./components/reco";

function App() {
  const [activeScreen, setActiveScreen] = useState("home");
  const [selectedFood, setSelectedFood] = useState(null); // Estado do alimento selecionado

  const navigation = [
    { id: "home", label: "🏠 Início" },
    { id: "eat", label: "🍽️ O que comer?" },
    { id: "checkin", label: "➕ Check-in" },
    { id: "journey", label: "📊 Minha jornada" },
    { id: "psyMap", label: "🧭 Mapa psiconutricional" },
    { id: "neuro", label: "🧬 Neuro-nutrição" },
    { id: "library", label: "🧠 Psiconutrição" },
    { id: "profile", label: "👤 Perfil" },
    { id: "feedback", label: "💬 Feedback" },
    { id: "reco", label: "🔍 Detalhes da Opção" },
  ];

  // Navegação entre telas
  const go = (screen) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Função acionada ao selecionar um alimento
  const handleSelectFood = (food) => {
    setSelectedFood(food);
    go("reco");
  };

  // Renderização das telas
  const renderScreen = () => {
    const props = { go };

    switch (activeScreen) {
      case "home":
        return <Home {...props} />;
      case "reco":
        return <Reco {...props} food={selectedFood} />;
      case "eat":
        return <Eat {...props} onSelectFood={handleSelectFood} />;
      case "checkin":
        return <Checkin {...props} />;
      case "journey":
        return <Journey {...props} />;
      case "psyMap":
        return <PsyMap {...props} />;
      case "neuro":
        return <Neuro {...props} />;
      case "library":
        return <Library {...props} />;
      case "profile":
        return <Profile {...props} />;
      case "feedback":
        return <Feedback {...props} />;
      default:
        return <Home {...props} />;
    }
  };

  // Guia de utilização
  const openTestGuide = () => {
    alert(
      "Bem-vindo ao NutriConecta!\n\n" +
      "1. Complete seu perfil.\n" +
      "2. Faça um check-in.\n" +
      "3. Consulte sugestões alimentares.\n" +
      "4. Explore sua jornada.\n" +
      "5. Conheça a biblioteca de psiconutrição.\n\n" +
      "Este aplicativo é educativo e não substitui acompanhamento profissional."
    );
  };

  // Apagar dados armazenados
  const resetDemo = () => {
    const confirmReset = window.confirm(
      "Tem certeza de que deseja apagar todos os dados salvos do NutriConecta?"
    );

    if (confirmReset) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    }
  };

  // Itens exibidos na navegação inferior
  const bottomNavigation = navigation.filter((item) =>
    ["home", "eat", "checkin", "journey", "neuro", "profile"].includes(
      item.id
    )
  );

  return (
    <div className="app-shell">

      {/* CABEÇALHO */}
      <header className="topbar">

        <div className="brand">
          <div className="logo">🌿</div>

          <div>
            NutriConecta
            <span className="badge">Aplicativo Web</span>
          </div>
        </div>

        <div className="top-actions">

          <button
            type="button"
            className="btn secondary"
            onClick={openTestGuide}
          >
            Como usar
          </button>

          <button
            type="button"
            className="btn ghost"
            onClick={resetDemo}
          >
            Apagar meus dados
          </button>

        </div>

      </header>

      {/* ESTRUTURA PRINCIPAL */}
      <div className="layout">

        {/* MENU LATERAL */}
        <aside className="sidebar">

          {navigation.map((item) => (

            <button
              type="button"
              key={item.id}
              className={`nav-btn ${
                activeScreen === item.id ? "active" : ""
              }`}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>

          ))}

          <div className="nav-sep" />

          <small>
            <strong>Protótipo funcional.</strong>

            <br />

            Seus registros ficam neste navegador.

            As sugestões são educativas e não substituem
            acompanhamento profissional.
          </small>

        </aside>

        {/* CONTEÚDO PRINCIPAL (Atualização para o commit) */}
        <main className="main">
          {renderScreen()}
        </main>

      </div>

      {/* MENU INFERIOR */}
      <nav className="bottom-nav">

        {bottomNavigation.map((item) => (

          <button
            type="button"
            key={item.id}
            className={activeScreen === item.id ? "active" : ""}
            onClick={() => go(item.id)}
          >
            <span>{item.label.split(" ")[0]}</span>

            {item.label.substring(item.label.indexOf(" ") + 1)}

          </button>

        ))}

      </nav>

    </div>
  );
}

export default App;