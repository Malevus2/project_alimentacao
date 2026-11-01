import React from "react";

function Profile({ go }) {
  return (
    <section id="profile" className="screen active">
      <div className="hero">
        <h1>Meu perfil</h1>
        <p>Quanto melhor o contexto, mais úteis podem ser as sugestões. Nenhuma resposta é usada para diagnosticar você.</p>
      </div>
      <div className="grid grid-2" style={{ marginTop: '16px' }}>
        
        <div className="card">
          <h3>👤 Contexto acadêmico</h3>
          <div className="field">
            <label>Nome ou apelido <span className="muted">(opcional)</span></label>
            <input id="pName" placeholder="Como prefere ser chamado(a)?" />
          </div>
          <div className="field">
            <label>Curso <span className="muted">(opcional)</span></label>
            <input id="pCourse" placeholder="Ex.: Engenharia, Psicologia..." />
          </div>
          <div className="field">
            <label>Turno predominante</label>
            <select id="pShift" defaultValue="Selecione">
              <option value="Selecione" disabled>Selecione</option>
              <option value="Manhã">Manhã</option>
              <option value="Tarde">Tarde</option>
              <option value="Noite">Noite</option>
              <option value="Integral">Integral</option>
            </select>
          </div>
          <div className="field">
            <label>Tempo médio de deslocamento</label>
            <select id="pCommute" defaultValue="Selecione">
              <option value="Selecione" disabled>Selecione</option>
              <option value="Até 15 min">Até 15 min</option>
              <option value="15–45 min">15–45 min</option>
              <option value="45–90 min">45–90 min</option>
              <option value="Mais de 90 min">Mais de 90 min</option>
            </select>
          </div>
        </div>

        <div className="card">
          <h3>🏠 Estrutura e acesso a alimentos</h3>
          <div className="field">
            <label>Na maior parte do dia tenho acesso a</label>
            <select id="pStructure" defaultValue="Micro-ondas">
              <option value="Geladeira + micro-ondas">Geladeira + micro-ondas</option>
              <option value="Micro-ondas">Micro-ondas</option>
              <option value="Geladeira">Geladeira</option>
              <option value="Sem estrutura de preparo">Sem estrutura de preparo</option>
            </select>
          </div>
          <div className="field">
            <label>Costumo</label>
            <select id="pFoodAccess" defaultValue="Alternar entre levar e comprar">
              <option value="Levar comida de casa">Levar comida de casa</option>
              <option value="Alternar entre levar e comprar">Alternar entre levar e comprar</option>
              <option value="Comprar na faculdade/trabalho">Comprar na faculdade/trabalho</option>
            </select>
          </div>
          <div className="field">
            <label>Faixa de orçamento diário para lanches</label>
            <select id="pBudget" defaultValue="R$10–20">
              <option value="Até R$10">Até R$10</option>
              <option value="R$10–20">R$10–20</option>
              <option value="R$20–30">R$20–30</option>
              <option value="Flexível">Flexível</option>
            </select>
          </div>
        </div>

        <div className="card">
          <h3>🍽️ Padrão alimentar percebido</h3>
          <div className="field">
            <label>Com que frequência fica muitas horas sem comer?</label>
            <select id="pLongGaps" defaultValue="Raramente">
              <option value="Raramente">Raramente</option>
              <option value="Alguns dias na semana">Alguns dias na semana</option>
              <option value="Quase todos os dias">Quase todos os dias</option>
            </select>
          </div>
          <div className="field">
            <label>Vontade intensa de doce em momentos de estresse</label>
            <select id="pSweetCraving" defaultValue="Raramente">
              <option value="Raramente">Raramente</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
            </select>
          </div>
          <div className="field">
            <label>Comer em resposta a emoções</label>
            <select id="pEmotionalEating" defaultValue="Raramente">
              <option value="Raramente">Raramente</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
            </select>
          </div>
          <p className="profile-note">Essas respostas servem para personalizar educação e observação de padrões. Comer emocional não é, por si só, um diagnóstico.</p>
        </div>

        <div className="card">
          <h3>😴 Sono, energia e estimulantes</h3>
          <div className="field">
            <label>Sono médio</label>
            <select id="pSleep" defaultValue="7–9 h">
              <option value="Menos de 5 h">Menos de 5 h</option>
              <option value="5–7 h">5–7 h</option>
              <option value="7–9 h">7–9 h</option>
              <option value="Mais de 9 h">Mais de 9 h</option>
            </select>
          </div>
          <div className="field">
            <label>Café/energéticos por dia</label>
            <select id="pCaffeine" defaultValue="1–2 porções">
              <option value="Não consumo">Não consumo</option>
              <option value="1–2 porções">1–2 porções</option>
              <option value="3–4 porções">3–4 porções</option>
              <option value="5 ou mais">5 ou mais</option>
            </select>
          </div>
          <div className="field">
            <label>Atividade física</label>
            <select id="pActivity" defaultValue="1–3x/semana">
              <option value="Não pratico">Não pratico</option>
              <option value="1–3x/semana">1–3x/semana</option>
              <option value="4–6x/semana">4–6x/semana</option>
              <option value="Diariamente">Diariamente</option>
            </select>
          </div>
        </div>

        <div className="card">
          <h3>🥗 Preferências e segurança alimentar</h3>
          <div className="tags">
            <span className="pill">banana</span>
            <span className="pill">ovo</span>
            <span className="pill">aveia</span>
            <span className="pill">iogurte</span>
          </div>
          <p className="muted">Prefere evitar: peixe</p>
          <p className="muted">Alergias/intolerâncias: nenhuma cadastrada</p>
          <div className="field">
            <label>Há dificuldade frequente para ter alimento suficiente?</label>
            <select id="pFoodInsecurity" defaultValue="Não">
              <option value="Não">Não</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
          <button className="btn secondary" onClick={() => alert("Perfil alimentar atualizado na demonstração")}>Editar preferências</button>
        </div>

        <div className="card">
          <h3>🧠 Bem-estar percebido</h3>
          <div className="field">
            <label>Nas últimas semanas, estresse tem atrapalhado sua rotina?</label>
            <select id="pStressImpact" defaultValue="Quase nunca">
              <option value="Quase nunca">Quase nunca</option>
              <option value="Alguns dias">Alguns dias</option>
              <option value="Muitos dias">Muitos dias</option>
            </select>
          </div>
          <div className="field">
            <label>Você gostaria de receber mais dicas sobre</label>
            <div className="check-stack">
              <label className="check-item"><input type="checkbox" defaultChecked /> Sono e alimentação</label>
              <label className="check-item"><input type="checkbox" defaultChecked /> Estresse e comer emocional</label>
              <label className="check-item"><input type="checkbox" /> Alimentação intuitiva</label>
              <label className="check-item"><input type="checkbox" /> Atenção plena ao comer</label>
            </div>
          </div>
          <p className="profile-note">Questões de saúde mental são tratadas como contexto autorrelatado, não como diagnóstico.</p>
        </div>

        <div className="card">
          <h3>🫶 Fome, saciedade e atenção ao comer</h3>
          <div className="field">
            <label>Percebo com facilidade quando a fome começa</label>
            <select id="pHungerAwareness" defaultValue="Na maior parte das vezes">
              <option value="Na maior parte das vezes">Na maior parte das vezes</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Tenho bastante dificuldade">Tenho bastante dificuldade</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
          <div className="field">
            <label>Percebo quando estou confortavelmente satisfeito(a)</label>
            <select id="pSatietyAwareness" defaultValue="Na maior parte das vezes">
              <option value="Na maior parte das vezes">Na maior parte das vezes</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Tenho bastante dificuldade">Tenho bastante dificuldade</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
          <div className="field">
            <label>Costumo comer muito distraído(a) por telas ou estudo</label>
            <select id="pDistracted" defaultValue="Às vezes">
              <option value="Raramente">Raramente</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
            </select>
          </div>
          <p className="profile-note">Estas perguntas são inspiradas nos temas de alimentação intuitiva e atenção plena discutidos no artigo, mas não constituem uma escala psicométrica nem substituem instrumentos validados.</p>
        </div>

        <div className="card">
          <h3>💭 Relação com a comida — opcional</h3>
          <div className="sensitive">
            <strong>Perguntas sensíveis</strong>
            <span className="muted">Você pode escolher “prefiro não responder”. O objetivo é reconhecer quando dicas automáticas podem ser insuficientes.</span>
          </div>
          <div className="field">
            <label>Sinto culpa ou sofrimento intenso depois de comer</label>
            <select id="pGuilt" defaultValue="Raramente">
              <option value="Raramente">Raramente</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
          <div className="field">
            <label>Tenho episódios em que sinto perda de controle ao comer</label>
            <select id="pLossControl" defaultValue="Não">
              <option value="Não">Não</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
          <div className="field">
            <label>Uso jejum, vômitos ou outras práticas para compensar o que comi</label>
            <select id="pCompensation" defaultValue="Não">
              <option value="Não">Não</option>
              <option value="Às vezes">Às vezes</option>
              <option value="Frequentemente">Frequentemente</option>
              <option value="Prefiro não responder">Prefiro não responder</option>
            </select>
          </div>
        </div>

        <div className="card">
          <h3>🎯 Objetivos</h3>
          <ul className="list">
            <li>Organizar refeições</li>
            <li>Encontrar opções econômicas</li>
            <li>Melhorar alimentação em semanas de prova</li>
            <li>Perceber melhor fome, saciedade e gatilhos emocionais</li>
          </ul>
          <button className="btn secondary" onClick={() => alert("Perfil salvo com sucesso!")}>Salvar perfil e atualizar mapa</button>
        </div>

        <div className="card">
          <h3>🤝 Apoio profissional</h3>
          <p className="notice">Se seus registros mostrarem sofrimento intenso, perda de controle frequente ao comer, restrição importante, práticas compensatórias ou prejuízo relevante à rotina, o NutriConecta interrompe a lógica de “dica alimentar” e orienta procurar um profissional qualificado.</p>
          <button className="btn ghost" onClick={() => alert("Exibindo informações de encaminhamento profissional...")}>Ver como funciona o encaminhamento</button>
        </div>

        <div className="card">
          <h3>🔒 Privacidade</h3>
          <p className="notice">Dados sobre bem-estar, comportamento alimentar e saúde exigem proteção reforçada. No produto final, perguntas sensíveis devem ser opcionais quando possível e acompanhadas de finalidade clara, consentimento aplicável e possibilidade de exclusão.</p>
        </div>

      </div>
    </section>
  );
}

export default Profile;