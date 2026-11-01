import React from "react";

function Home({ go }) {
  return (
    <section id="home" className="screen active">
      <div className="hero">
        <h1 id="testerGreeting">Olá 👋</h1>
        <p>O NutriConecta conecta alimentação, rotina, comportamento e educação em psiconutrição para apoiar escolhas alimentares factíveis no cotidiano.</p>
      </div>

      <div className="card test-card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ margin: '0 0 10px' }}>
          <h2>🚀 Comece por aqui</h2>
          <button className="btn ghost" onClick={() => alert("Abra o guia de utilização pelo menu superior ou verifique a documentação.")}>Como usar</button>
        </div>
        <p className="notice">Complete o perfil, faça um check-in e peça uma recomendação. Você pode editar os registros posteriormente.</p>
        <div id="testChecklist" className="test-checklist"></div>
        <div className="edit-row">
          <button className="btn secondary" onClick={() => go('profile')}>Ajustar perfil</button>
          <button className="btn secondary" onClick={() => go('checkin')}>2. Fazer check-in</button>
          <button className="btn" onClick={() => go('feedback')}>Avaliar experiência</button>
        </div>
      </div>

      <div className="section-title">
        <h2>Como você está agora?</h2>
        <button className="btn secondary" onClick={() => go('checkin')}>Fazer check-in</button>
      </div>
      <div className="card">
        <div className="mood-row" id="homeMoods">
          <button className="mood" data-mood="Tranquilo"><span className="emoji">😌</span>Tranquilo</button>
          <button className="mood" data-mood="Tenso"><span className="emoji">😟</span>Tenso</button>
          <button className="mood" data-mood="Estressado"><span className="emoji">😫</span>Estressado</button>
          <button className="mood" data-mood="Cansado"><span className="emoji">😴</span>Cansado</button>
          <button className="mood" data-mood="Concentrar"><span className="emoji">🧠</span>Concentrar</button>
          <button className="mood" data-mood="Vontade de doce"><span className="emoji">🍫</span>Doce</button>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '16px' }}>
        <div className="card">
          <h3>🎓 Próximo compromisso</h3>
          <p className="muted">Aula • 19:00–21:30</p>
          <div className="callout">Você tem uma janela livre agora. Quer organizar algo simples antes da aula?</div>
          <div style={{ marginTop: '14px' }}>
            <button className="btn" onClick={() => go('eat')}>Ver opções</button>
          </div>
        </div>
        <div className="card">
          <h3>🍽️ Sugestão para agora</h3>
          <p><strong>Sanduíche de ovo + fruta</strong></p>
          <div className="tags">
            <span className="pill">⏱ 7 min</span>
            <span className="pill">💰 Econômico</span>
            <span className="pill">🎒 Portátil</span>
          </div>
          <button className="btn secondary" onClick={() => alert("Detalhes da sugestão de sanduíche.")}>Ver detalhes</button>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginTop: '16px' }}>
        <div className="card">
          <div className="kpi">
            <div>
              <div className="muted">Hidratação hoje</div>
              <strong id="homeHydrationValue">4/6</strong>
              <div id="homeHydrationMl" className="hydration-meta">1.000 mL registrados</div>
            </div>
            <div>💧</div>
          </div>
          <div className="edit-row">
            <button className="mini-btn" onClick={() => {}} aria-label="Diminuir hidratação">−</button>
            <button className="mini-btn" onClick={() => {}} aria-label="Aumentar hidratação">+</button>
            <button className="btn ghost" onClick={() => {}}>Editar</button>
          </div>
        </div>
        <div className="card kpi">
          <div>
            <div className="muted">Check-ins</div>
            <strong id="homeCheckinCount">0</strong>
            <div className="hydration-meta">registros salvos</div>
          </div>
          <div>✅</div>
        </div>
        <div className="card kpi">
          <div>
            <div className="muted">Sugestões usadas</div>
            <strong>8</strong>
          </div>
          <div>🌱</div>
        </div>
      </div>

      <div className="section-title">
        <h2>Seu mapa psiconutricional</h2>
        <button className="btn secondary" onClick={() => go('psyMap')}>Abrir mapa</button>
      </div>
      <div className="card">
        <div className="profile-summary">
          <div className="mini-stat"><span className="muted">Rotina alimentar</span><strong id="homeMapRoutine">Observar</strong></div>
          <div className="mini-stat"><span className="muted">Sono & energia</span><strong id="homeMapSleep">Observar</strong></div>
          <div className="mini-stat"><span className="muted">Comer emocional</span><strong id="homeMapEmotion">Contextual</strong></div>
          <div className="mini-stat"><span className="muted">Acesso & praticidade</span><strong id="homeMapAccess">Estável</strong></div>
        </div>
        <p className="notice" style={{ marginBottom: 0 }}>O mapa organiza informações autorrelatadas em dimensões separadas. Ele não gera diagnóstico, nota de saúde mental ou classificação clínica.</p>
      </div>

      <div className="section-title"><h2>Para você</h2></div>
      <div className="grid grid-2">
        <div className="card library-card">
          <div className="library-icon">😴</div>
          <div>
            <h3>Sono e comportamento alimentar</h3>
            <p className="muted">Como noites curtas podem se relacionar às escolhas alimentares do dia seguinte.</p>
            <button className="btn ghost" onClick={() => alert("Abrindo artigo sobre sono...")}>Ler em 3 min</button>
          </div>
        </div>
        <div className="card library-card">
          <div className="library-icon">☕</div>
          <div>
            <h3>Cafeína e sensação de ansiedade</h3>
            <p className="muted">O efeito varia entre pessoas, dose e horário de consumo.</p>
            <button className="btn ghost" onClick={() => alert("Abrindo artigo sobre cafeína...")}>Ler em 4 min</button>
          </div>
        </div>
      </div>

      <div className="section-title"><h2>Dicas para o seu contexto</h2></div>
      <div className="tip-grid">
        <div className="tip"><strong>💧 Hidratação primeiro</strong><br /><span className="muted">Antes de interpretar cansaço como fome, confira há quanto tempo você não bebe água.</span></div>
        <div className="tip"><strong>🧠 Observe, não julgue</strong><br /><span className="muted">Vontade de doce em dias de estresse pode acontecer. O app ajuda a observar o padrão, sem classificar a escolha como “certa” ou “errada”.</span></div>
        <div className="tip"><strong>⏱ Antecipe dias longos</strong><br /><span className="muted">Se houver mais de 4–5 horas entre compromissos, vale planejar uma opção portátil.</span></div>
        <div className="tip"><strong>🌿 Padrão vale mais que alimento isolado</strong><br /><span className="muted">O NutriConecta prioriza qualidade e regularidade do conjunto alimentar, não “alimentos milagrosos”.</span></div>
      </div>
    </section>
  );
}

export default Home;