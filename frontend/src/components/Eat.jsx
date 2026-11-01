import React, { useState } from "react";
import { foodsData } from "../Data/food";

function Eat({ go, onSelectFood }) {
  const [place, setPlace] = useState("Faculdade");
  const [venue, setVenue] = useState("Qualquer");
  const [need, setNeed] = useState("Qualquer");
  const [time, setTime] = useState("15");
  const [budget, setBudget] = useState("15");

  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleFindFoods = () => {
    const filtered = foodsData.filter((item) => {
      const matchPlace = item.places ? item.places.includes(place) : true;
      const matchNeed = item.need ? (item.need.includes(need) || need === "Qualquer") : true;
      const matchBudget = item.budget ? parseInt(item.budget) <= parseInt(budget) : true;
      return matchPlace && matchNeed && matchBudget;
    });

    setResults(filtered.length > 0 ? filtered : foodsData);
    setHasSearched(true);
  };

  const handleSelect = (food) => {
    if (onSelectFood) {
      onSelectFood(food);
    } else {
      go("reco");
    }
  };

  return (
    <section id="eat" className="screen active">
      <div className="hero">
        <h1>O que posso comer agora?</h1>
        <p>
          Primeiro verificamos <strong>o que é factível onde você está</strong>. 
          Depois cruzamos tempo, orçamento, rotina e objetivo contextual com a base oficial.
        </p>
      </div>

      <div className="card" style={{ marginTop: "16px" }}>
        <h3>📍 Onde você está?</h3>
        <div className="option-grid">
          {["Faculdade", "Rua", "Trabalho", "Casa"].map((item) => (
            <button
              key={item}
              type="button"
              className={`option ${place === item ? "selected" : ""}`}
              onClick={() => setPlace(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <h3 style={{ marginTop: "20px" }}>🏪 Que tipo de lugar está disponível?</h3>
        <div className="option-grid">
          {["Qualquer", "Cantina", "Mercado", "Padaria", "Lanchonete", "Restaurante", "Cafeteria"].map((item) => (
            <button
              key={item}
              type="button"
              className={`option ${venue === item ? "selected" : ""}`}
              onClick={() => setVenue(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <h3 style={{ marginTop: "20px" }}>🎯 O que você precisa agora?</h3>
        <div className="option-grid">
          {[
            { id: "Qualquer", label: "Só quero uma boa opção" },
            { id: "Sustentação", label: "Mais sustentação" },
            { id: "Estresse", label: "Estou estressado(a)" },
            { id: "Doce", label: "Vontade de doce" },
            { id: "Pouca fome", label: "Pouca fome" },
            { id: "Econômico", label: "Preciso economizar" }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`option ${need === item.id ? "selected" : ""}`}
              onClick={() => setNeed(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <h3 style={{ marginTop: "20px" }}>⏱ Quanto tempo você tem?</h3>
        <div className="option-grid">
          {["5", "15", "30", "60"].map((item) => (
            <button
              key={item}
              type="button"
              className={`option ${time === item ? "selected" : ""}`}
              onClick={() => setTime(item)}
            >
              {item === "60" ? "Mais tempo" : `${item} min`}
            </button>
          ))}
        </div>

        <h3 style={{ marginTop: "20px" }}>💰 Quanto quer gastar?</h3>
        <div className="option-grid">
          {[
            { val: "10", label: "Até R$10" },
            { val: "15", label: "Até R$15" },
            { val: "20", label: "Até R$20" },
            { val: "30", label: "Até R$30" },
            { val: "99", label: "Flexível" }
          ].map((item) => (
            <button
              key={item.val}
              type="button"
              className={`option ${budget === item.val ? "selected" : ""}`}
              onClick={() => setBudget(item.val)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: "18px" }}>
          <button type="button" className="btn" onClick={handleFindFoods}>
            Encontrar opções factíveis
          </button>
        </div>
      </div>

      {hasSearched && (
        <div id="foodResults" style={{ marginTop: "16px" }}>
          <h2>Opções encontradas</h2>
          <div className="grid grid-2" style={{ marginTop: "12px" }}>
            {results.map((food) => (
              <div key={food.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ fontSize: "1.8rem" }}>{food.icon}</span>
                    <div>
                      <h3 style={{ margin: 0 }}>{food.title}</h3>
                      <span className="badge" style={{ marginTop: "4px" }}>{food.score}</span>
                    </div>
                  </div>
                  <div className="tags" style={{ marginTop: "12px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <span className="pill">⏱ {food.prepTime}</span>
                    <span className="pill">💰 {food.cost}</span>
                    <span className="pill">🎒 {food.type}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn secondary"
                  style={{ marginTop: "12px", width: "100%" }}
                  onClick={() => handleSelect(food)}
                >
                  Ver detalhes
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default Eat;