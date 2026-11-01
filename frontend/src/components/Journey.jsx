import React, { useState } from "react";

function Journey({ go }) {
  // Estado para controlar a hidratação (copos e mL)
  const [hydrationGlasses, setHydrationGlasses] = useState(4);
  const maxGlasses = 6;
  
  const currentMl = hydrationGlasses * 250; // Calculando aprox 250ml por copo
  const progressPercent = Math.min(Math.round((hydrationGlasses / maxGlasses) * 100), 100);

  const handleAddHydration = () => {
    if (hydrationGlasses < maxGlasses) {
      setHydrationGlasses(hydrationGlasses + 1);
    }
  };

  const handleRemoveHydration = () => {
    if (hydrationGlasses > 0) {
      setHydrationGlasses(hydrationGlasses - 1);
    }
  };

  return (
    <section id="journey" className="screen active">
      <div className="hero">
        <h1>Minha jornada</h1>
        <p>Seu histórico serve para mostrar padrões e oportunidades de organização — não para atribuir diagnósticos ou causalidade.</p>
      </div>

      <div className="grid grid-3" style={{ marginTop: '16px' }}>
        <div className="card">
          <div className="muted">Planejamento</div>
          <h2>80%</h2>
          <div className="progress">
            <span style={{ width: '80%' }}></span>
          </div>
        </div>
        
        <div className="card">
          <div className="muted">Hidratação hoje</div>
          <h2 id="journeyHydrationValue">{hydrationGlasses}/{maxGlasses}</h2>
          <div className="progress">
            <span id="journeyHydrationProgress" style={{ width: `${progressPercent}%` }}></span>
          </div>
          <div id="journeyHydrationMl" className="hydration-meta">{currentMl.toLocaleString()} mL registrados</div>
          <div className="edit-row" style={{ marginTop: '10px' }}>
            <button className="mini-btn" onClick={handleRemoveHydration}>−</button>
            <button className="mini-btn" onClick={handleAddHydration}>+</button>
            <button className="btn ghost" onClick={() => alert("Hidratação atualizada!")}>Salvar</button>
          </div>
        </div>

        <div className="card">
          <div className="muted">Check-ins salvos</div>
          <h2 id="journeyCheckinCount">1</h2>
          <div className="progress">
            <span id="journeyCheckinProgress" style={{ width: '15%' }}></span>
          </div>
          <div className="hydration-meta">últimos 7 dias</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>Check-ins recentes</h2>
          <button className="btn secondary" onClick={() => go('checkin')}>+ Novo check-in</button>
        </div>
        <div id="checkinHistory" className="history-list">
          {/* Exemplo de card de histórico gerado */}
          <div className="card" style={{ padding: '12px', background: 'rgba(255,255,255,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>😌 Tranquilo</strong>
              <span className="muted">Hoje</span>
            </div>
            <div className="tags" style={{ marginTop: '6px' }}>
              <span className="pill">Fome: 3/5</span>
              <span className="pill">Energia: 2/5</span>
              <span className="pill">Sono: Abaixo do habitual</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '16px' }}>
        <div className="card">
          <h3>📅 Segunda-feira</h3>
          <div className="timeline">
            <div className="time-item"><strong>06:30</strong><div className="muted">Acordar</div></div>
            <div className="time-item"><strong>07:30</strong><div className="muted">Aula</div></div>
            <div className="time-item"><strong>09:10</strong><div>🍌 Janela possível</div></div>
            <div className="time-item"><strong>12:00</strong><div className="muted">Almoço</div></div>
            <div className="time-item"><strong>18:00</strong><div>🥪 Janela possível</div></div>
            <div className="time-item"><strong>19:00</strong><div className="muted">Aula</div></div>
          </div>
        </div>

        <div className="card">
          <h3>🧠 Insight da semana</h3>
          <p>Terças e quintas concentraram os maiores intervalos entre refeições registradas.</p>
          <div className="callout">Isso é uma associação observada nos seus registros. O sistema não estabelece causa nem realiza avaliação clínica.</div>
          <div style={{ marginTop: '14px' }}>
            <button className="btn secondary" onClick={() => alert("Planejamento adaptativo será expandido na versão seguinte")}>Planejar esses dias</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Journey;