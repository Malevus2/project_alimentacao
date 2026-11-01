# project_alimentação
# 🌿 NutriConecta

Protótipo web acadêmico que conecta **alimentação, rotina, comportamento e educação em psiconutrição** para apoiar escolhas alimentares factíveis no cotidiano de estudantes.

> ⚠️ **Aviso:** o NutriConecta é um protótipo educativo. Ele **não realiza diagnóstico, prescrição ou tratamento** e não substitui o acompanhamento de nutricionista, psicólogo ou médico.

---

## 📋 Sobre o projeto

O NutriConecta sugere opções de alimentos considerando o contexto real da pessoa: onde ela está, que tipo de estabelecimento está disponível, quanto tempo e dinheiro tem e qual é a necessidade do momento. As recomendações seguem a base alimentar do **Guia Alimentar para a População Brasileira** (Ministério da Saúde) e as recomendações de **alimentação saudável da OMS**. A camada de psiconutrição aparece separada, como contexto educativo e com os limites da evidência explicitados.

Princípio central: **associação observacional, mecanismo biológico plausível e eficácia terapêutica são níveis diferentes de evidência.** Por isso, o aplicativo não promete que um alimento isolado trate ansiedade, estresse ou depressão.

## ✨ Funcionalidades

- **🍽️ O que comer?** — filtra opções por local (faculdade, rua, trabalho, casa), tipo de estabelecimento, necessidade, tempo, período do dia e orçamento.
- **➕ Check-in** — registro rápido de humor, fome, energia e sono, com histórico editável e exclusão de registros.
- **💧 Hidratação** — contador diário com meta e volume por porção configuráveis.
- **📊 Minha jornada** — histórico de check-ins e progresso semanal.
- **🧭 Mapa psiconutricional** — organiza informações autorrelatadas em dimensões separadas (rotina, sono, comer emocional, fome e saciedade, estresse, cafeína, acesso a alimentos e relação com a comida), sem gerar nota ou diagnóstico.
- **🧬 Neuro-nutrição** — explora vias neuroquímicas (precursores, cofatores e compostos bioativos) e composição quantitativa por 100 g, com porção ajustável.
- **🧠 Biblioteca de psiconutrição** — conteúdos educativos com referências.
- **🤝 Protocolo de segurança** — quando o relato sugere que uma dica alimentar é insuficiente (por exemplo, práticas compensatórias ou sofrimento intenso), o app suspende as recomendações automáticas e orienta buscar apoio profissional.
- **💬 Feedback** — formulário de avaliação do protótipo, com exportação em `.txt`.

## 🗂️ Estrutura do projeto

```
nutriconecta/
├── index.html        # Estrutura das telas
├── css/
│   └── style.css     # Estilos
├── scripts/
│   └── script.js        # Lógica, banco de alimentos e camada quantitativa
└── README.md
```


## 🔒 Privacidade

- Os dados digitados (perfil, check-ins, hidratação e feedback) ficam **somente no navegador**, via `localStorage`.
- Nada é enviado automaticamente para servidores.
- O botão **"Apagar meus dados"** remove tudo o que foi salvo.
- O feedback só sai do navegador se o participante exportar ou copiar o texto manualmente.
- Para uso fora de um contexto de teste, dados sobre bem-estar e comportamento alimentar exigem proteção reforçada, finalidade clara, consentimento aplicável e possibilidade de exclusão.

## 📚 Fontes de dados

| Fonte | Uso no projeto |
|---|---|
| **TACO** (4ª ed., NEPA/UNICAMP) | Composição quantitativa por 100 g de parte comestível |
| **Guia Alimentar para a População Brasileira** (Ministério da Saúde) | Base do padrão alimentar e da lógica de factibilidade |
| **OMS — Healthy diet** | Princípios de dieta saudável e variedade |
| **IBGE — POF** | Camada planejada para ampliar nutrientes e preparações |
| **Artigo de psiconutrição** | Limites interpretativos, comportamento alimentar e mecanismos |

Alimentos sem composição verificável na TACO aparecem como **qualitativos**; preparações com ingredientes parcialmente mapeados são marcadas como **cálculo parcial**.

## 🛠️ Tecnologias

- HTML5
- CSS3
- JavaScript (ES6+), sem frameworks ou bibliotecas

## 🧭 Limitações conhecidas

- Os custos exibidos são faixas ilustrativas e variam por cidade e estabelecimento.
- O banco de recomendações é demonstrativo; a classificação final deve ser validada alimento a alimento (TBCA/IBGE).
- As perguntas do perfil não constituem escala psicométrica nem substituem instrumentos validados.
- Os valores quantitativos descrevem o alimento e não demonstram efeito psicológico.

## 🗺️ Próximos passos

- Ampliar a cobertura quantitativa com TBCA/IBGE.
- Planejamento adaptativo de refeições para os dias de maior intervalo.
- Validação das recomendações com profissionais de nutrição e psicologia.

## 🤝 Contribuindo

Sugestões e correções são bem-vindas. Abra uma *issue* descrevendo a ideia ou envie um *pull request*.

## 📄 Licença

Defina a licença do projeto (por exemplo, MIT) e adicione o arquivo `LICENSE` na raiz do repositório.

## ✍️ Autoria

Desenvolvido por ** inserir nome dos integrantes** — projeto acadêmico.
