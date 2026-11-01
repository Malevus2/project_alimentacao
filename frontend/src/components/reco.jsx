import React from "react";
import { foodsData } from "../Data/food";
import { foodDetailsData } from "../Data/FoodDetails";

function Reco({ food, go }) {
  const currentFood = food || foodsData[0];
  const details = foodDetailsData[currentFood.id] || foodDetailsData.sandwich;

  return (
    <section id="reco" className="screen active">
      <button className="btn ghost" onClick={() => go("eat")}>
        ← Voltar
      </button>

      <div className="card" style={{ marginTop: "14px" }}>
        <div className="reco" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div id="recoIcon" className="food-icon" style={{ fontSize: "3rem" }}>
            {currentFood.icon}
          </div>
          <div style={{ flex: 1 }}>
            <h2 id="recoTitle" style={{ margin: 0 }}>
              {currentFood.title}
            </h2>
            <div id="recoTags" className="tags" style={{ marginTop: "6px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <span className="pill">⏱️ {currentFood.prepTime}</span>
              <span className="pill">💰 {currentFood.cost}</span>
              <span className="pill">🏷️ {currentFood.type}</span>
            </div>
          </div>
          <div className="score" id="recoScore" style={{ fontWeight: "bold" }}>
            {currentFood.score}
          </div>
        </div>

        <div className="section-title" style={{ marginTop: "20px" }}>
          <h2>Por que apareceu para você?</h2>
        </div>
        <ul id="recoReasons" className="list" style={{ paddingLeft: "20px" }}>
          {details.reasons.map((reason, index) => (
            <li key={index}>{reason}</li>
          ))}
        </ul>

        <div className="callout" style={{ marginTop: "14px" }}>
          <strong>Importante:</strong> compatibilidade representa aderência ao contexto informado, não uma avaliação clínica nem um “índice de saúde”.
        </div>

        <div className="section-title">
          <h2>Substituições possíveis</h2>
        </div>
        <div id="recoSubs" className="tags" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {details.subs.map((sub, index) => (
            <span key={index} className="pill">
              {sub}
            </span>
          ))}
        </div>

        <div className="section-title">
          <h2>Como o seu perfil influenciou esta opção?</h2>
        </div>
        <div id="profileInfluence" className="evidence-card">
          <p className="muted">{details.profileInfluence}</p>
        </div>

        <div className="section-title">
          <h2>Base alimentar oficial</h2>
        </div>
        <div id="officialBasis" className="evidence-card">
          <p className="muted">{details.officialBasis}</p>
        </div>

        <div className="section-title">
          <h2>Como esta opção pode se relacionar ao bem-estar?</h2>
        </div>
        <div id="psychBenefit" className="evidence-card">
          <p className="muted">{details.psychBenefit}</p>
        </div>

        <div className="section-title">
          <h2>🧬 Mapa neuro-nutricional desta opção</h2>
          <span className="badge">educativo</span>
        </div>
        <div id="neuroBenefit" className="evidence-card">
          <p className="muted">{details.neuroBenefit}</p>
        </div>

        <div className="section-title">
          <h2>Dicas para aproveitar melhor esta escolha</h2>
        </div>
        <div id="recoTips" className="tip-grid">
          {details.tips.map((tip, index) => (
            <p key={index} className="muted" style={{ margin: "4px 0" }}>
              • {tip}
            </p>
          ))}
        </div>

        <div className="callout" style={{ marginTop: "16px" }}>
          <strong>Princípio científico do NutriConecta:</strong> alimento, nutriente e mecanismo biológico não equivalem automaticamente a efeito psicológico. O aplicativo mostra conexões plausíveis e evidências disponíveis, sem prometer tratamento de ansiedade, estresse ou depressão.
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "14px" }}>
          <button className="btn" onClick={() => alert(`Você marcou '${currentFood.title}' como Gostei!`)}>
            👍 Gostei
          </button>
          <button className="btn ghost" onClick={() => alert(`Você marcou '${currentFood.title}' como Não gostei.`)}>
            👎 Não gostei
          </button>
          <button className="btn secondary" onClick={() => go("library")}>
            Ver biblioteca
          </button>
        </div>
      </div>
    </section>
  );
}

export default Reco;