import React from "react";

function PsyMap({ go }) {
  // Dados dos domínios do mapa para renderizar com .map()
  const mapDomainsData = [
    {
      id: "routine",
      title: "🗓️ Rotina & Horários",
      desc: "Janelas alimentares, pausas e constância nos dias de aula ou trabalho.",
      status: "Analisado"
    },
    {
      id: "behavior",
      title: "🍫 Comportamento Alimentar",
      desc: "Comer emocional, pressa, escolhas por praticidade e contexto social.",
      status: "Estável"
    },
    {
      id: "sleep",
      title: "😴 Sono & Descanso",
      desc: "Qualidade do descanso e impacto direto na regulação de apetite e energia.",
      status: "Atenção"
    },
    {
      id: "stress",
      title: "⚡ Estresse Percebido",
      desc: "Como a carga mental diária reflete na tomada de decisões e saciedade.",
      status: "Monitorando"
    }
  ];

  return (
    <section id="psyMap" className="screen active">
      <div className="hero">
        <h1>Mapa Psiconutricional</h1>
        <p>
          Uma leitura organizada do seu contexto: rotina, comportamento alimentar, sono, estresse percebido, sinais corporais, estimulantes e acesso a alimentos. As dimensões permanecem separadas para evitar transformar associação em diagnóstico.
        </p>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>Como o mapa deve ser lido</h2>
          <span className="badge">não diagnóstico</span>
        </div>
        <div className="explain-flow">
          <div className="explain-step">
            <strong>1. Você informa:</strong> rotina, preferências, sono e experiências alimentares.
          </div>
          <div className="explain-step">
            <strong>2. O sistema organiza:</strong> cada informação em uma dimensão, sem somar tudo em uma “nota mental”.
          </div>
          <div className="explain-step">
            <strong>3. O app adapta:</strong> dicas, linguagem e opções alimentares ao contexto.
          </div>
          <div className="explain-step">
            <strong>4. Segurança primeiro:</strong> quando surge um relato fora do padrão, a orientação profissional pode ter prioridade.
          </div>
        </div>
      </div>

      {/* DOMÍNIOS DO MAPA RENDERIZADOS VIA REACT */}
      <div id="mapDomains" className="map-grid" style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {mapDomainsData.map((domain) => (
          <div key={domain.id} className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>{domain.title}</h3>
            <p className="muted" style={{ fontSize: '0.9rem' }}>{domain.desc}</p>
            <span className="badge" style={{ marginTop: '8px', display: 'inline-block' }}>{domain.status}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ marginTop: '16px' }}>
        <div className="card">
          <h3>🔎 Leitura integrada</h3>
          <div id="mapInsight">
            <p>Os registros apontam boa constância nos dias úteis, com leve aumento de intervalos longos entre refeições em dias de maior fluxo de aulas.</p>
          </div>
        </div>
        <div className="card">
          <h3>🎯 O que o NutriConecta vai priorizar</h3>
          <div id="mapActions">
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              <li>Sugerir opções portáteis para dias corridos.</li>
              <li>Manter foco em refeições práticas e de baixo custo na faculdade.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>📚 Como isso se conecta ao artigo</h2>
        </div>
        <p>
          O artigo trata alimentação e saúde mental como uma relação bidirecional e multifatorial. Qualidade da dieta, comer emocional, sinais de fome e saciedade, estresse, sono e mecanismos biológicos são dimensões relacionadas, mas não intercambiáveis.
        </p>
        <div className="citation-box">
          <strong>Princípio incorporado ao protótipo:</strong> associação observacional, mecanismo biológico plausível e eficácia terapêutica são níveis diferentes de evidência. Por isso, o mapa não converte “triptofano”, “microbiota” ou “comer emocional” em diagnósticos ou promessas de tratamento.
        </div>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>✏️ Quer melhorar o mapa?</h2>
        </div>
        <p className="muted">Atualize o perfil. As perguntas sensíveis são usadas apenas para contextualizar sugestões e segurança.</p>
        <button className="btn" onClick={() => go('profile')}>Revisar meu perfil</button>
      </div>
    </section>
  );
}

export default PsyMap;