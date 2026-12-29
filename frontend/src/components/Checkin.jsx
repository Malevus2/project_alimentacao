import React, { useState } from "react";

function Checkin({ go }) {
  const [selectedMood, setSelectedMood] = useState("Tranquilo");
  const [hunger, setHunger] = useState("3");
  const [energy, setEnergy] = useState("2");
  const [sleep, setSleep] = useState("Abaixo do habitual");
  const [patternAlert, setPatternAlert] = useState("none");
  const needsSupport = patternAlert !== "none";
  const isUrgent = patternAlert === "urgent";

  const moodsList = [
    { label: "Tranquilo", emoji: "😌" },
    { label: "Tenso", emoji: "😟" },
    { label: "Estressado", emoji: "😫" },
    { label: "Cansado", emoji: "😴" },
    { label: "Preciso me concentrar", emoji: "🧠" },
    { label: "Vontade de doce", emoji: "🍫" },
    { label: "Muita fome", emoji: "🍔" },
    { label: "Pouco apetite", emoji: "😐" }
  ];

  const handleSave = () => {
    // Versão de demonstração: nenhum dado é armazenado.
    // Não registre estas respostas no console: são dados sensíveis.
    alert("Check-in concluído! Esta é uma demonstração: suas respostas não foram salvas.");
  };

  return (
    <section id="checkin" className="screen active">
      <div className="hero">
        <h1>Check-in rápido</h1>
        <p>Leva poucos segundos. O objetivo é entender seu contexto, não fazer diagnóstico.</p>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <h3>Como você está agora?</h3>
        <div className="mood-row" id="checkinMoods">
          {moodsList.map((m) => (
            <button
              key={m.label}
              type="button"
              className={`mood ${selectedMood === m.label ? "selected" : ""}`}
              onClick={() => setSelectedMood(m.label)}
            >
              <span className="emoji">{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>

        <div className="field">
          <label>Fome</label>
          <div className="slider-row">
            <span>Baixa</span>
            <input 
              id="hunger" 
              type="range" 
              min="1" 
              max="5" 
              value={hunger} 
              onChange={(e) => setHunger(e.target.value)} 
            />
            <span>Alta</span>
          </div>
        </div>

        <div className="field">
          <label>Energia</label>
          <div className="slider-row">
            <span>Baixa</span>
            <input 
              id="energy" 
              type="range" 
              min="1" 
              max="5" 
              value={energy} 
              onChange={(e) => setEnergy(e.target.value)} 
            />
            <span>Alta</span>
          </div>
        </div>

        <div className="field">
          <label>Como foi seu sono?</label>
          <select 
            id="sleep" 
            value={sleep} 
            onChange={(e) => setSleep(e.target.value)}
          >
            <option value="Ruim">Ruim</option>
            <option value="Abaixo do habitual">Abaixo do habitual</option>
            <option value="Normal">Normal</option>
            <option value="Bom">Bom</option>
            <option value="Muito bom">Muito bom</option>
          </select>
        </div>

        <div className="field">
          <label>Algo na sua alimentação ou no seu bem-estar está fora do seu padrão?</label>
          <select 
            id="patternAlert" 
            value={patternAlert} 
            onChange={(e) => setPatternAlert(e.target.value)}
          >
            <option value="none">Não, nada fora do meu padrão</option>
            <option value="lowintake">Tenho passado longos períodos ou dias comendo muito pouco</option>
            <option value="losscontrol">Tenho episódios repetidos de comer com sensação de perda de controle</option>
            <option value="compensation">Tenho tentado compensar o que comi com jejum, vômitos ou outras práticas</option>
            <option value="distress">Meu sofrimento emocional está intenso e está atrapalhendo minha rotina</option>
            <option value="urgent">Estou em sofrimento intenso e sinto que posso não estar seguro(a)</option>
          </select>
          <div className="profile-note">Esta pergunta não gera diagnóstico. Ela serve apenas para o aplicativo reconhecer quando uma recomendação alimentar isolada não é suficiente.</div>
        </div>

        <div role="alert">
          {needsSupport && (
            <div className="alert-card">
              <h3>{isUrgent ? "Procure ajuda agora" : "Você não precisa lidar com isso sozinho(a)"}</h3>
              {isUrgent ? (
                <p>
                  Se há risco imediato, ligue para o <a href="tel:192"><strong>SAMU (192)</strong></a> ou
                  vá ao pronto-socorro mais próximo. Se puder, fique perto de alguém em quem confia.
                </p>
              ) : (
                <p>
                  O que você relatou merece mais do que uma dica alimentar. Procure um médico, psicólogo
                  ou nutricionista, ou a Unidade Básica de Saúde (UBS) mais próxima.
                </p>
              )}
              <p>
                Para conversar, o <a href="tel:188"><strong>CVV (188)</strong></a> oferece apoio emocional
                gratuito e sigiloso, 24 horas por dia.
              </p>
            </div>
          )}
        </div>

        {!needsSupport && (
          <div className="edit-row">
            <button id="checkinSaveBtn" className="btn" onClick={handleSave}>
              Registrar check-in
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Checkin;