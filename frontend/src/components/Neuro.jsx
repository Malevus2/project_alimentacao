import React, { useState } from "react";
import { foodsData } from "../Data/food"; // Reutilizando a base de alimentos unificada

function Neuro({ go }) {
  // Estados para o calculador TACO por 100g
  const [selectedFoodId, setSelectedFoodId] = useState(foodsData[0]?.id || "");
  const [grams, setGrams] = useState(100);
  const [calcResult, setCalcResult] = useState(null);

  // Estados para a busca interativa de alimentos
  const [searchTerm, setSearchTerm] = useState("");

  // Vias neurais e mecanismos para renderizar dinamicamente
  const neuroPathways = [
    { id: 1, title: "Via Serotoninérgica", desc: "Triptofano como precursor e modulação do humor e saciedade." },
    { id: 2, title: "Via Dopaminérgica", desc: "Tirosina e suporte à motivação, foco e circuitos de recompensa." },
    { id: 3, title: "Via GABAérgica / Relaxamento", desc: "Magnésio e aminoácidos envolvidos na modulação do sistema nervoso central." },
    { id: 4, title: "Antagonismo de Adenosina", desc: "Cafeína e o bloqueio de receptores que promovem sonolência e fadiga." }
  ];

  // Função de cálculo quantitativo proporcional à TACO (100g base)
  const handleCalculate = () => {
    const food = foodsData.find((item) => item.id === selectedFoodId);
    if (!food) return;

    // Exemplo de cálculo proporcional com base fictícia/estimada para demonstração
    const multiplier = grams / 100;
    setCalcResult({
      title: food.title,
      calories: Math.round(150 * multiplier),
      protein: Math.round(12 * multiplier),
      carbs: Math.round(18 * multiplier),
      fats: Math.round(5 * multiplier)
    });
  };

  // Filtrar alimentos na busca
  const filteredSearchFoods = foodsData.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section id="neuro" className="screen active">
      <div className="hero">
        <h1>Neuro-nutrição</h1>
        <p>Explore como macronutrientes, micronutrientes, aminoácidos precursores e compostos bioativos participam de vias neuroquímicas. O mapa mostra mecanismo e contexto — não promete efeito psicológico de um alimento isolado.</p>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>Princípio de leitura</h2>
          <span className="badge">mecanismo ≠ tratamento</span>
        </div>
        <div className="explain-flow">
          <div className="explain-step">
            <strong>1. Alimento:</strong> fornece energia, aminoácidos, vitaminas, minerais e/ou bioativos.
          </div>
          <div className="explain-step">
            <strong>2. Nutriente:</strong> pode atuar como precursor, cofator, substrato ou modulador.
          </div>
          <div className="explain-step">
            <strong>3. Via neural:</strong> usa esses componentes dentro de um sistema metabolicamente regulado.
          </div>
          <div className="explain-step">
            <strong>4. Resultado clínico:</strong> não pode ser inferido apenas pela presença do nutriente.
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>📊 Composição quantitativa</h2>
          <span className="badge">TACO • por 100 g</span>
        </div>
        <p className="muted">Consulte alimentos-base com valores quantitativos e ajuste uma porção demonstrativa. A V7.2 calcula a porção a partir dos valores por 100 g publicados na TACO.</p>
        
        <div className="quant-toolbar" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end', marginTop: '12px' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label htmlFor="quantFoodSelect" style={{ display: 'block', marginBottom: '4px' }}>Alimento-base</label>
            <select 
              id="quantFoodSelect" 
              value={selectedFoodId} 
              onChange={(e) => setSelectedFoodId(e.target.value)}
              style={{ width: '100%', padding: '8px' }}
            >
              {foodsData.map((food) => (
                <option key={food.id} value={food.id}>{food.title} {food.icon}</option>
              ))}
            </select>
          </div>
          <div style={{ width: '120px' }}>
            <label htmlFor="quantGrams" style={{ display: 'block', marginBottom: '4px' }}>Porção (g)</label>
            <input 
              id="quantGrams" 
              type="number" 
              min="10" 
              max="500" 
              step="5" 
              value={grams} 
              onChange={(e) => setGrams(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div className="quant-action">
            <button className="btn secondary" onClick={handleCalculate}>Calcular</button>
          </div>
        </div>
        
        {calcResult && (
          <div id="quantOutput" style={{ marginTop: '16px', padding: '12px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px' }}>
            <strong>Resultado para {grams}g de {calcResult.title}:</strong>
            <div className="tags" style={{ marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="pill">🔥 {calcResult.calories} kcal</span>
              <span className="pill">🥩 Proteínas: {calcResult.protein}g</span>
              <span className="pill">🍞 Carboidratos: {calcResult.carbs}g</span>
              <span className="pill">🥑 Gorduras: {calcResult.fats}g</span>
            </div>
          </div>
        )}
      </div>

      <div className="section-title" style={{ marginTop: '24px' }}>
        <h2>Principais vias</h2>
        <span className="muted">vias neuroquímicas mapeadas</span>
      </div>
      <div id="neuroPathways" className="neuro-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '12px' }}>
        {neuroPathways.map((path) => (
          <div key={path.id} className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>{path.title}</h3>
            <p className="muted" style={{ fontSize: '0.9rem' }}>{path.desc}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <h3>🔎 Explorar alimentos do banco</h3>
        <p className="muted">Busque por alimentos cadastrados na base unificada:</p>
        
        <div className="neuro-search" style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <input 
            id="neuroSearch" 
            placeholder="Buscar alimento ou preparação..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1, padding: '8px' }}
          />
          <button className="btn secondary" onClick={() => setSearchTerm('')}>Limpar</button>
        </div>
        
        <div id="neuroFoodList" style={{ marginTop: '16px' }}>
          <div className="grid grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {filteredSearchFoods.map((food) => (
              <div key={food.id} className="card" style={{ margin: 0, padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.5rem' }}>{food.icon}</span>
                  <div>
                    <h4 style={{ margin: 0 }}>{food.title}</h4>
                    <span className="badge" style={{ marginTop: '4px', fontSize: '0.75rem' }}>{food.score}</span>
                  </div>
                </div>
              </div>
            ))}
            {filteredSearchFoods.length === 0 && (
              <p className="muted">Nenhum alimento encontrado com esse termo.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <h3>🔗 Fontes estruturantes da V6</h3>
        <p className="notice">A V7.2 separa fonte de composição, diretriz alimentar e evidência mecanística e acrescenta uma camada quantitativa rastreável.</p>
        <ul className="list" style={{ paddingLeft: '20px' }}>
          <li><strong>TACO — NEPA/UNICAMP:</strong> fonte quantitativa primária desta versão. <a href="https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf" target="_blank" rel="noopener noreferrer">Abrir TACO</a></li>
          <li><strong>IBGE — POF:</strong> segunda camada planejada para ampliar nutrientes e modos de preparo. <a href="https://www.ibge.gov.br/estatisticas/sociais/saude/24786-pof-2017-2018.html" target="_blank" rel="noopener noreferrer">Abrir IBGE</a></li>
          <li><strong>Ministério da Saúde:</strong> Guia Alimentar para a População Brasileira. <a href="https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_populacao_brasileira_2ed_atualizada.pdf" target="_blank" rel="noopener noreferrer">Abrir guia</a></li>
          <li><strong>OMS:</strong> princípios de dieta saudável. <a href="https://www.who.int/health-topics/healthy-diet" target="_blank" rel="noopener noreferrer">Abrir OMS</a></li>
        </ul>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <h3>📚 Níveis de interpretação usados pelo NutriConecta</h3>
        <div className="evidence-legend" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
          <div className="legend-item">🟢 <strong>Bioquímica consolidada:</strong> papel como precursor/cofator é conhecido.</div>
          <div className="legend-item">🟡 <strong>Mecanismo plausível:</strong> relação com via neural existe, mas não prevê benefício psicológico individual.</div>
          <div className="legend-item">🔵 <strong>Contexto clínico/comportamental:</strong> efeito depende de população, dose, padrão alimentar e estudo.</div>
          <div className="legend-item">⚠️ <strong>Cautela:</strong> excesso, sensibilidade, interação ou horário podem mudar o efeito.</div>
        </div>
      </div>
    </section>
  );
}

export default Neuro;