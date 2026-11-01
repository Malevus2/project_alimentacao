import React, { useState } from "react";

function Feedback({ go }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Obrigado pelo seu feedback!");
    go("home");
  };

  return (
    <section id="feedback" className="screen active">
      <div className="hero">
        <h1>💬 Avaliar experiência</h1>
        <p>Sua opinião é fundamental para aprimorarmos as recomendações e o fluxo do NutriConecta.</p>
      </div>

      <div className="card" style={{ marginTop: "16px" }}>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Como você avalia a facilidade de uso do protótipo?</label>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value="5">⭐⭐⭐⭐⭐ - Excelente</option>
              <option value="4">⭐⭐⭐⭐ - Boa</option>
              <option value="3">⭐⭐⭐ - Regular</option>
              <option value="2">⭐⭐ - Ruim</option>
              <option value="1">⭐ - Muito ruim</option>
            </select>
          </div>

          <div className="field" style={{ marginTop: "16px" }}>
            <label htmlFor="feedbackComment">
              O que você achou das sugestões e da proposta do app? <span className="muted">(opcional)</span>
            </label>
            <textarea
              id="feedbackComment"
              rows="4"
              placeholder="Conte o que achou das telas, das sugestões de alimentação ou o que poderia melhorar..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ width: "100%", padding: "10px", marginTop: "6px" }}
            />
          </div>

          <div className="edit-row" style={{ marginTop: "16px" }}>
            <button type="submit" className="btn">
              Enviar feedback
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => go("home")}
            >
              Voltar ao início
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Feedback;