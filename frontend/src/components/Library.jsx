import React, { useState } from "react";

function Library({ go }) {
  // Estado para controlar qual artigo está aberto (null se nenhum estiver aberto)
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Lista com o conteúdo dos artigos
  const articles = {
    base: {
      title: "Base alimentar oficial",
      category: "MS + OMS • como o banco foi construído",
      content: "As opções alimentares foram estruturadas com base nas diretrizes do Guia Alimentar para a População Brasileira e nas recomendações da Organização Mundial da Saúde (OMS). O foco é priorizar alimentos in natura ou minimamente processados, garantindo variedade, acessibilidade e praticidade para o cotidiano acadêmico."
    },
    sleep: {
      title: "Sono e comportamento alimentar",
      category: "3 min • hábitos e escolhas alimentares",
      content: "A privação de sono afeta diretamente os hormônios reguladores do apetite (grelina e leptina), aumentando a busca por alimentos densamente energéticos e ricos em açúcar. Manter uma rotina de descanso adequada é um dos pilares para a estabilidade nas escolhas alimentares."
    },
    caffeine: {
      title: "Cafeína e sensação de ansiedade",
      category: "4 min • sensibilidade, dose e horário",
      content: "O café e energéticos atuam bloqueando os receptores de adenosina, promovendo estado de alerta. No entanto, o consumo excessivo ou tardio pode elevar a percepção de ansiedade e prejudicar a qualidade do sono. A individualidade biológica e a sensibilidade de cada pessoa devem orientar o consumo."
    },
    emotional: {
      title: "Alimentação emocional",
      category: "5 min • emoções e comportamento alimentar",
      content: "Comer em resposta a estados emocionais (como estresse, tédio ou exaustão) é um mecanismo comum de regulação rápida. O NutriConecta propõe observar esses momentos como sinais de contexto, separando a fome fisiológica do alívio emocional sem julgamentos ou culpa."
    },
    exams: {
      title: "Semana de provas",
      category: "4 min • organização, hidratação e praticidade",
      content: "Períodos de alta demanda cognitiva exigem planejamento para evitar longos períodos de jejum. Priorizar lanches portáteis fáceis de carregar na bolsa e manter a hidratação constante ajuda a preservar o foco e a energia durante as avaliações."
    }
  };

  return (
    <section id="library" className="screen active">
      <div className="hero">
        <h1>Mente & Alimentação</h1>
        <p>Conteúdo educativo para traduzir evidências sobre alimentação, comportamento, rotina acadêmica e bem-estar.</p>
      </div>

      {/* Se houver um artigo aberto, mostramos ele em destaque com botão de fechar */}
      {selectedArticle ? (
        <div className="card" style={{ marginTop: '16px', background: 'rgba(255,255,255,0.04)' }}>
          <button 
            className="btn ghost" 
            style={{ marginBottom: '12px' }} 
            onClick={() => setSelectedArticle(null)}
          >
            ← Voltar para a lista de artigos
          </button>
          
          <span className="badge" style={{ marginBottom: '8px', display: 'inline-block' }}>Leitura educativa</span>
          <h2 style={{ marginTop: '4px' }}>{selectedArticle.title}</h2>
          <p className="muted" style={{ fontSize: '0.9rem' }}>{selectedArticle.category}</p>
          
          <div style={{ marginTop: '16px', lineHeight: '1.6' }}>
            <p>{selectedArticle.content}</p>
          </div>
        </div>
      ) : (
        /* Caso contrário, mostramos a grade de cards normal */
        <div className="grid grid-2" style={{ marginTop: '16px' }}>
          <div className="card library-card">
            <div className="library-icon">🌿</div>
            <div>
              <h3>Base alimentar oficial</h3>
              <p className="muted">MS + OMS • como o banco foi construído</p>
              <button className="btn ghost" onClick={() => setSelectedArticle(articles.base)}>Ler</button>
            </div>
          </div>

          <div className="card library-card">
            <div className="library-icon">😴</div>
            <div>
              <h3>Sono e comportamento alimentar</h3>
              <p className="muted">3 min • hábitos e escolhas alimentares</p>
              <button className="btn ghost" onClick={() => setSelectedArticle(articles.sleep)}>Ler</button>
            </div>
          </div>

          <div className="card library-card">
            <div className="library-icon">☕</div>
            <div>
              <h3>Cafeína e sensação de ansiedade</h3>
              <p className="muted">4 min • sensibilidade, dose e horário</p>
              <button className="btn ghost" onClick={() => setSelectedArticle(articles.caffeine)}>Ler</button>
            </div>
          </div>

          <div className="card library-card">
            <div className="library-icon">🍫</div>
            <div>
              <h3>Alimentação emocional</h3>
              <p className="muted">5 min • emoções e comportamento alimentar</p>
              <button className="btn ghost" onClick={() => setSelectedArticle(articles.emotional)}>Ler</button>
            </div>
          </div>

          <div className="card library-card">
            <div className="library-icon">📚</div>
            <div>
              <h3>Semana de provas</h3>
              <p className="muted">4 min • organização, hidratação e praticidade</p>
              <button className="btn ghost" onClick={() => setSelectedArticle(articles.exams)}>Ler</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Library;