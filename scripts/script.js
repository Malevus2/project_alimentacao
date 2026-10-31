/* ==========================================================================
   NutriConecta — app.js
   Seções:
   1. Estado global e persistência
   2. Hidratação e histórico de check-ins
   3. Camada quantitativa (TACO)
   4. Neuro-nutrição
   5. Templates de psiconutrição e banco de alimentos
   6. Navegação e eventos de interface
   7. Check-in
   8. Recomendação de alimentos
   9. Perfil e mapa psiconutricional
   10. Biblioteca, segurança e utilitários de UI
   11. Modo de teste externo e feedback
   12. Inicialização
   ========================================================================== */


/* ==========================================================================
   1. ESTADO GLOBAL E PERSISTÊNCIA
   ========================================================================== */
const state={mood:'Cansado',place:'Faculdade',venue:'Qualquer',need:'Qualquer',period:'Manhã',time:15,budget:15,patternAlert:'none',riskLevel:'green',profile:{},checkins:[],editingCheckinId:null,hydration:{date:'',cups:0,goal:6,unitMl:250,updatedAt:null},tester:{accepted:false,name:'',startedAt:null,feedback:{}}};
const STORAGE_KEY='nutriconecta_external_test_v8_state';
const LEGACY_STORAGE_KEY='';
function todayKey(){return new Date().toISOString().slice(0,10)}
function persistUserData(){
  const payload={checkins:state.checkins,hydration:state.hydration,profile:state.profile,tester:state.tester};
  localStorage.setItem(STORAGE_KEY,JSON.stringify(payload));
}
function loadUserData(){
  try{
    let raw=localStorage.getItem(STORAGE_KEY);
    if(!raw&&LEGACY_STORAGE_KEY){
      const legacy=localStorage.getItem(LEGACY_STORAGE_KEY);
      if(legacy){raw=legacy;localStorage.setItem(STORAGE_KEY,legacy);}
    }
    const saved=JSON.parse(raw||'null');
    if(saved){state.checkins=Array.isArray(saved.checkins)?saved.checkins:[];state.hydration=saved.hydration||state.hydration;state.profile=saved.profile||state.profile;state.tester={...state.tester,...(saved.tester||{})};}
  }catch(e){}
  if(state.hydration.date!==todayKey()){state.hydration={date:todayKey(),cups:0,goal:Number(state.hydration.goal)||6,unitMl:Number(state.hydration.unitMl)||250,updatedAt:null};persistUserData();}
}
function fmtDateTime(iso){if(!iso)return '—';return new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function riskFromAlert(v){return v==='compensation'||v==='urgent'?'red':v==='losscontrol'||v==='distress'?'orange':v==='lowintake'?'yellow':'green'}


/* ==========================================================================
   2. HIDRATAÇÃO E HISTÓRICO DE CHECK-INS
   ========================================================================== */
function renderEditableData(){
  const h=state.hydration;const pct=Math.max(0,Math.min(100,Math.round((h.cups/Math.max(1,h.goal))*100)));const ml=h.cups*h.unitMl;
  ['homeHydrationValue','journeyHydrationValue'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=`${h.cups}/${h.goal}`});
  ['homeHydrationMl','journeyHydrationMl'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=`${ml.toLocaleString('pt-BR')} mL registrados${h.updatedAt?' • editado '+fmtDateTime(h.updatedAt):''}`});
  const hp=document.getElementById('journeyHydrationProgress');if(hp)hp.style.width=pct+'%';
  const hc=document.getElementById('homeCheckinCount');if(hc)hc.textContent=state.checkins.length;
  const jc=document.getElementById('journeyCheckinCount');if(jc)jc.textContent=state.checkins.filter(c=>(Date.now()-new Date(c.timestamp).getTime())<=7*86400000).length;
  const jp=document.getElementById('journeyCheckinProgress');if(jp){const n=state.checkins.filter(c=>(Date.now()-new Date(c.timestamp).getTime())<=7*86400000).length;jp.style.width=Math.min(100,Math.round(n/7*100))+'%'}
  renderCheckinHistory();
}
function changeHydration(delta){state.hydration.cups=Math.max(0,Math.min(30,Number(state.hydration.cups||0)+delta));state.hydration.updatedAt=new Date().toISOString();persistUserData();renderEditableData();renderTestChecklist();toast('Hidratação atualizada');}
function openHydrationEditor(){
  const h=state.hydration;document.getElementById('modalContent').innerHTML=`<h2>Editar hidratação</h2><p class="muted">Você pode corrigir o registro do dia e também alterar sua meta. O valor é autorrelatado.</p><div class="field"><label>Porções/copos registrados hoje</label><input id="hydrEditCups" type="number" min="0" max="30" value="${h.cups}"></div><div class="field"><label>Meta diária de porções/copos</label><input id="hydrEditGoal" type="number" min="1" max="30" value="${h.goal}"></div><div class="field"><label>Volume por porção (mL)</label><input id="hydrEditUnit" type="number" min="50" max="1000" step="50" value="${h.unitMl}"></div><div class="callout"><strong>Importante:</strong> a meta é configurável. O protótipo não calcula automaticamente uma necessidade clínica individual de água.</div><div style="margin-top:14px"><button class="btn" onclick="saveHydrationEditor()">Salvar hidratação</button></div>`;document.getElementById('modal').classList.add('open');
}
function saveHydrationEditor(){
  state.hydration.cups=Math.max(0,Math.min(30,Number(document.getElementById('hydrEditCups').value)||0));
  state.hydration.goal=Math.max(1,Math.min(30,Number(document.getElementById('hydrEditGoal').value)||6));
  state.hydration.unitMl=Math.max(50,Math.min(1000,Number(document.getElementById('hydrEditUnit').value)||250));
  state.hydration.date=todayKey();state.hydration.updatedAt=new Date().toISOString();persistUserData();renderEditableData();renderTestChecklist();closeModal();toast('Hidratação salva');
}
function renderCheckinHistory(){
  const box=document.getElementById('checkinHistory');if(!box)return;
  const rows=[...state.checkins].sort((a,b)=>new Date(b.timestamp)-new Date(a.timestamp)).slice(0,8);
  if(!rows.length){box.innerHTML='<div class="notice">Nenhum check-in salvo ainda. Faça um registro para começar o histórico editável.</div>';return;}
  box.innerHTML=rows.map(c=>`<div class="history-item"><div><strong>${c.mood||'Sem humor informado'}</strong><div class="muted">${fmtDateTime(c.timestamp)} • fome ${c.hunger}/5 • energia ${c.energy}/5 • sono ${String(c.sleep).toLowerCase()}</div>${c.updatedAt?`<div class="hydration-meta">Editado em ${fmtDateTime(c.updatedAt)}</div>`:''}</div><div class="history-actions"><button class="btn ghost" onclick="editCheckin('${c.id}')">Editar</button><button class="btn ghost" onclick="deleteCheckin('${c.id}')">Excluir</button></div></div>`).join('');
}
function editCheckin(id){
  const c=state.checkins.find(x=>x.id===id);if(!c)return;state.editingCheckinId=id;state.mood=c.mood;state.patternAlert=c.patternAlert||'none';
  document.querySelectorAll('#checkinMoods .mood').forEach(b=>b.classList.toggle('selected',b.dataset.mood===c.mood));
  document.getElementById('hunger').value=c.hunger;document.getElementById('energy').value=c.energy;document.getElementById('sleep').value=c.sleep;document.getElementById('patternAlert').value=c.patternAlert||'none';
  document.getElementById('checkinSaveBtn').textContent='Atualizar check-in';document.getElementById('checkinCancelBtn').style.display='inline-flex';document.getElementById('checkinEditBanner').style.display='block';go('checkin');
}
function cancelCheckinEdit(){state.editingCheckinId=null;document.getElementById('checkinSaveBtn').textContent='Registrar check-in';document.getElementById('checkinCancelBtn').style.display='none';document.getElementById('checkinEditBanner').style.display='none';document.getElementById('checkinResult').style.display='none';}
function deleteCheckin(id){if(!confirm('Excluir este check-in do histórico?'))return;state.checkins=state.checkins.filter(x=>x.id!==id);persistUserData();renderEditableData();toast('Check-in excluído');}


/* ==========================================================================
   3. CAMADA QUANTITATIVA (TACO)
   ========================================================================== */

// V6 — banco quantitativo inicial, rastreável à TACO 4ª ed. (valores por 100 g)
const quantFoods={"banana_prata":{"name":"Banana, prata, crua","icon":"🍌","portion":80,"kcal":98,"protein":1.3,"fat":0.1,"carb":26.0,"fiber":2.0,"calcium":8,"magnesium":26,"source":"TACO 4ª ed.","notes":"Valores por 100 g de parte comestível."},"apple_fuji":{"name":"Maçã, Fuji, com casca, crua","icon":"🍎","portion":130,"kcal":56,"protein":0.3,"fat":0.0,"carb":15.2,"fiber":1.3,"calcium":2,"magnesium":2,"source":"TACO 4ª ed.","trace":["fat"],"notes":"Lipídios reportados como traço na TACO."},"orange_pera":{"name":"Laranja, pera, crua","icon":"🍊","portion":130,"kcal":37,"protein":1.0,"fat":0.1,"carb":8.9,"fiber":0.8,"calcium":22,"magnesium":9,"source":"TACO 4ª ed."},"papaya_formosa":{"name":"Mamão, Formosa, cru","icon":"🧡","portion":150,"kcal":45,"protein":0.8,"fat":0.1,"carb":11.6,"fiber":1.8,"calcium":25,"magnesium":17,"source":"TACO 4ª ed."},"avocado_raw":{"name":"Abacate, cru","icon":"🥑","portion":80,"kcal":96,"protein":1.2,"fat":8.4,"carb":6.0,"fiber":6.3,"calcium":8,"magnesium":15,"source":"TACO 4ª ed."},"oats_flakes":{"name":"Aveia, flocos, crua","icon":"🌾","portion":30,"kcal":394,"protein":13.9,"fat":8.5,"carb":66.6,"fiber":9.1,"calcium":48,"magnesium":119,"monoFat":3.2,"polyFat":3.0,"source":"TACO 4ª ed."},"rice_white_cooked":{"name":"Arroz, tipo 1, cozido","icon":"🍚","portion":100,"kcal":128,"protein":2.5,"fat":0.2,"carb":28.1,"fiber":1.6,"calcium":4,"magnesium":2,"source":"TACO 4ª ed."},"rice_brown_cooked":{"name":"Arroz, integral, cozido","icon":"🍚","portion":100,"kcal":124,"protein":2.6,"fat":1.0,"carb":25.8,"fiber":2.7,"calcium":5,"magnesium":59,"source":"TACO 4ª ed."},"beans_carioca_cooked":{"name":"Feijão, carioca, cozido","icon":"🫘","portion":100,"kcal":76,"protein":4.8,"fat":0.5,"carb":13.6,"fiber":8.5,"calcium":27,"magnesium":42,"source":"TACO 4ª ed."},"beans_black_cooked":{"name":"Feijão, preto, cozido","icon":"🫘","portion":100,"kcal":77,"protein":4.5,"fat":0.5,"carb":14.0,"fiber":8.4,"calcium":29,"magnesium":40,"source":"TACO 4ª ed."},"lentils_cooked":{"name":"Lentilha, cozida","icon":"🫘","portion":100,"kcal":93,"protein":6.3,"fat":0.5,"carb":16.3,"fiber":7.9,"calcium":16,"magnesium":22,"source":"TACO 4ª ed."},"sardine_baked":{"name":"Sardinha, assada","icon":"🐟","portion":100,"kcal":164,"protein":32.2,"fat":3.0,"carb":0.0,"fiber":0.0,"calcium":438,"magnesium":51,"iron":1.3,"sodium":74,"potassium":574,"copper":0.14,"zinc":1.8,"b6":null,"niacin":5.83,"source":"TACO 4ª ed.","trace":["b6"],"notes":"Piridoxina (B6) reportada como traço."},"egg_cooked":{"name":"Ovo de galinha, inteiro, cozido/10 min","icon":"🥚","portion":50,"kcal":146,"protein":13.3,"fat":9.5,"carb":0.6,"fiber":0.0,"calcium":49,"magnesium":11,"iron":1.5,"sodium":146,"potassium":139,"copper":0.04,"zinc":1.2,"b6":null,"riboflavin":0.3,"source":"TACO 4ª ed.","trace":["b6"],"notes":"Piridoxina (B6) reportada como traço."},"chicken_breast_grilled":{"name":"Frango, peito, sem pele, grelhado","icon":"🍗","portion":100,"kcal":159,"protein":32.0,"fat":2.5,"carb":0.0,"fiber":0.0,"calcium":5,"magnesium":18,"iron":0.3,"sodium":50,"potassium":387,"copper":0.02,"zinc":0.8,"b6":null,"niacin":24.83,"source":"TACO 4ª ed.","trace":["b6"],"notes":"Piridoxina (B6) reportada como traço."},"yogurt_natural":{"name":"Iogurte, natural","icon":"🥣","portion":170,"kcal":51,"protein":4.1,"fat":3.0,"carb":1.9,"fiber":0.0,"calcium":143,"magnesium":11,"source":"TACO 4ª ed."},"cashew_roasted_salted":{"name":"Castanha-de-caju, torrada, salgada","icon":"🥜","portion":20,"kcal":570,"protein":18.5,"fat":46.3,"carb":29.1,"fiber":3.7,"calcium":33,"magnesium":237,"iron":5.2,"sodium":125,"potassium":671,"copper":1.92,"zinc":4.7,"b6":0.39,"source":"TACO 4ª ed.","notes":"O protótipo prioriza versões sem sal; este registro quantitativo TACO disponível é torrado/salgado, por isso o sódio deve ser interpretado com cautela."},"brazil_nut_raw":{"name":"Castanha-do-Brasil, crua","icon":"🌰","portion":15,"kcal":643,"protein":14.5,"fat":63.5,"carb":15.1,"fiber":7.9,"calcium":146,"magnesium":365,"iron":2.3,"sodium":1,"potassium":651,"copper":1.79,"zinc":4.2,"b6":0.44,"source":"TACO 4ª ed."},"peanut_raw":{"name":"Amendoim, grão, cru","icon":"🥜","portion":15,"kcal":544,"protein":27.2,"fat":43.9,"carb":20.3,"fiber":8.0,"calcium":null,"magnesium":171,"source":"TACO 4ª ed.","trace":["calcium"],"notes":"Cálcio reportado como traço no registro consultado."},"flaxseed":{"name":"Linhaça, semente","icon":"🌱","portion":15,"kcal":495,"protein":14.1,"fat":32.3,"carb":43.3,"fiber":33.5,"calcium":211,"magnesium":347,"source":"TACO 4ª ed."},"mozzarella":{"name":"Queijo, muçarela","icon":"🧀","portion":30,"kcal":330,"protein":22.6,"fat":25.2,"carb":3.0,"fiber":0.0,"calcium":875,"magnesium":24,"source":"TACO 4ª ed.","amino":{"tryptophan":0.38,"phenylalanine":1.27,"tyrosine":1.61},"notes":"Aminoácidos em g/100 g no quadro específico da TACO."},"coffee_infusion":{"name":"Café, infusão 10%","icon":"☕","portion":150,"kcal":9,"protein":0.7,"fat":0.1,"carb":1.5,"fiber":0.0,"calcium":3,"magnesium":10,"source":"TACO 4ª ed.","notes":"A TACO consultada não fornece teor de cafeína neste registro; a cafeína é tratada separadamente como composto bioativo sem mg estimados."}};

// V7.2 — ampliação da cobertura quantitativa TACO.
// Os valores abaixo são por 100 g e foram adicionados somente quando o alimento/preparo
// aparece explicitamente na TACO 4ª edição. "Tr" (traço) permanece marcado e não vira zero.
Object.assign(quantFoods,{
  bread_french:{name:'Pão, trigo, francês',icon:'🥖',portion:50,kcal:300,protein:8.0,fat:3.1,carb:58.6,fiber:2.3,calcium:16,magnesium:25,source:'TACO 4ª ed.',notes:'Valores por 100 g. Porção demonstrativa de 50 g.'},
  bread_integral:{name:'Pão, trigo, forma, integral',icon:'🍞',portion:50,kcal:253,protein:9.4,fat:3.7,carb:49.9,fiber:6.9,calcium:132,magnesium:60,source:'TACO 4ª ed.',notes:'Valores por 100 g.'},
  corn_green_raw:{name:'Milho, verde, cru',icon:'🌽',portion:100,kcal:138,protein:6.6,fat:0.6,carb:28.6,fiber:3.9,calcium:2,magnesium:33,source:'TACO 4ª ed.',notes:'Registro TACO de milho verde cru; usado apenas quando a preparação é explicitamente identificada como esse alimento.'},
  cuscuz_corn_cooked:{name:'Cuscuz, de milho, cozido com sal',icon:'🌽',portion:100,kcal:113,protein:2.2,fat:0.7,carb:25.3,fiber:2.1,calcium:2,magnesium:3,source:'TACO 4ª ed.',notes:'Preparação TACO: cuscuz de milho cozido com sal.'},
  cassava_cooked:{name:'Mandioca, cozida',icon:'🍠',portion:100,kcal:125,protein:0.6,fat:0.3,carb:30.1,fiber:1.6,calcium:19,magnesium:27,source:'TACO 4ª ed.',notes:'Valores por 100 g.'},
  minas_frescal:{name:'Queijo, minas, frescal',icon:'🧀',portion:30,kcal:264,protein:17.4,fat:20.2,carb:3.2,fiber:0,calcium:579,magnesium:7,source:'TACO 4ª ed.',notes:'Fibra não aplicável no registro TACO; exibida como 0 g para cálculo do alimento.'},
  tangerine_poncan:{name:'Tangerina, Poncã, crua',icon:'🍊',portion:120,kcal:38,protein:0.8,fat:0.1,carb:9.6,fiber:0.9,calcium:13,magnesium:8,source:'TACO 4ª ed.'},
  pear_williams:{name:'Pêra, Williams, crua',icon:'🍐',portion:130,kcal:53,protein:0.6,fat:0.1,carb:14.0,fiber:3.0,calcium:8,magnesium:6,source:'TACO 4ª ed.'},
  watermelon_raw:{name:'Melancia, crua',icon:'🍉',portion:150,kcal:33,protein:0.9,fat:0,carb:8.1,fiber:0.1,calcium:8,magnesium:10,source:'TACO 4ª ed.',trace:['fat'],notes:'Lipídios reportados como traço.'},
  melon_raw:{name:'Melão, cru',icon:'🍈',portion:150,kcal:29,protein:0.7,fat:0,carb:7.5,fiber:0.3,calcium:3,magnesium:6,source:'TACO 4ª ed.',trace:['fat'],notes:'Lipídios reportados como traço.'},
  strawberry_raw:{name:'Morango, cru',icon:'🍓',portion:150,kcal:30,protein:0.9,fat:0.3,carb:6.8,fiber:1.7,calcium:11,magnesium:10,source:'TACO 4ª ed.'},
  mango_palmer:{name:'Manga, Palmer, crua',icon:'🥭',portion:130,kcal:72,protein:0.4,fat:0.2,carb:19.4,fiber:1.6,calcium:12,magnesium:9,source:'TACO 4ª ed.'},
  tomato_raw:{name:'Tomate, com semente, cru',icon:'🍅',portion:50,kcal:15,protein:1.1,fat:0.2,carb:3.1,fiber:1.2,calcium:7,magnesium:11,source:'TACO 4ª ed.'}
});

const quantRecipes={"banana_nuts":{"items":[["banana_prata",80],["brazil_nut_raw",15]],"complete":true,"label":"banana + castanha-do-Brasil (combinação demonstrativa)"},"apple_peanut":{"items":[["apple_fuji",130],["peanut_raw",15]],"complete":true,"label":"maçã + amendoim (combinação demonstrativa)"},"yogurt_fruit":{"items":[["yogurt_natural",170],["banana_prata",80]],"complete":true,"label":"iogurte natural + banana (fruta demonstrativa)"},"yogurt_oats":{"items":[["yogurt_natural",170],["oats_flakes",30]],"complete":true,"label":"iogurte natural + aveia"},"oats_yogurt_fruit":{"items":[["yogurt_natural",170],["oats_flakes",30],["banana_prata",80]],"complete":true,"label":"iogurte + aveia + banana"},"coffee_banana_nuts":{"items":[["coffee_infusion",150],["banana_prata",80],["brazil_nut_raw",15]],"complete":true,"label":"café + banana + castanha-do-Brasil"},"rice_beans_chicken":{"items":[["rice_white_cooked",100],["beans_carioca_cooked",100],["chicken_breast_grilled",100]],"complete":false,"label":"base arroz + feijão + frango","note":"Verduras e temperos não estão incluídos no cálculo."},"pf_chicken":{"items":[["rice_white_cooked",100],["beans_carioca_cooked",100],["chicken_breast_grilled",100]],"complete":false,"label":"base arroz + feijão + frango","note":"Salada, óleo e temperos não estão incluídos no cálculo."},"rice_beans_egg":{"items":[["rice_white_cooked",100],["beans_carioca_cooked",100],["egg_cooked",50]],"complete":false,"label":"base arroz + feijão + ovo","note":"Salada e temperos não estão incluídos no cálculo."},"pf_egg":{"items":[["rice_white_cooked",100],["beans_carioca_cooked",100],["egg_cooked",50]],"complete":false,"label":"base arroz + feijão + ovo","note":"Legumes, óleo e temperos não estão incluídos no cálculo."},"brownrice_lentils":{"items":[["rice_brown_cooked",100],["lentils_cooked",100]],"complete":false,"label":"base arroz integral + lentilha","note":"Legumes e temperos não estão incluídos no cálculo."},"home_lentil_rice":{"items":[["rice_white_cooked",100],["lentils_cooked",100]],"complete":false,"label":"base arroz + lentilha","note":"Legumes e temperos não estão incluídos no cálculo."},"sardine_plate":{"items":[["sardine_baked",100],["rice_white_cooked",100],["beans_carioca_cooked",100]],"complete":false,"label":"base sardinha + arroz + feijão","note":"Salada e temperos não estão incluídos no cálculo."},"home_ricebeans_sardine":{"items":[["sardine_baked",100],["rice_white_cooked",100],["beans_carioca_cooked",100]],"complete":false,"label":"base sardinha + arroz + feijão","note":"Couve e temperos não estão incluídos no cálculo."},"rice_beans_fish":{"items":[["sardine_baked",100],["rice_white_cooked",100],["beans_carioca_cooked",100]],"complete":false,"label":"exemplo com sardinha assada + arroz + feijão","note":"O item genérico “peixe” varia muito; a V6 usa sardinha somente como exemplo quantitativo claramente identificado."}};

// V7.2 — vínculos quantitativos adicionais.
// Quando a opção é genérica, o rótulo informa a variante demonstrativa usada.
// complete:false significa que a tela exibe somente os componentes TACO mapeados.
Object.assign(quantRecipes,{
  natural_yogurt_bowl:{items:[['yogurt_natural',170],['oats_flakes',30],['banana_prata',80]],complete:true,label:'iogurte natural + aveia + banana (variante demonstrativa)'},
  canteen_fruit_yogurt:{items:[['yogurt_natural',170],['banana_prata',80]],complete:true,label:'iogurte natural + banana (fruta demonstrativa)'},
  home_yogurt_oats_fruit:{items:[['yogurt_natural',170],['oats_flakes',30],['banana_prata',80]],complete:true,label:'iogurte + aveia + banana (fruta demonstrativa)'},
  papaya_yogurt:{items:[['papaya_formosa',150],['yogurt_natural',170]],complete:true,label:'mamão Formosa + iogurte natural'},
  pear_yogurt:{items:[['pear_williams',130],['yogurt_natural',170]],complete:true,label:'pera Williams + iogurte natural'},
  orange_cheese:{items:[['orange_pera',130],['minas_frescal',30]],complete:true,label:'laranja pera + queijo minas frescal'},
  watermelon_cheese:{items:[['watermelon_raw',150],['minas_frescal',30]],complete:true,label:'melancia + queijo minas frescal'},
  minas_fruit:{items:[['minas_frescal',30],['banana_prata',80]],complete:true,label:'queijo minas + banana (fruta demonstrativa)'},
  oats_yogurt_fruit:{items:[['oats_flakes',30],['yogurt_natural',170],['banana_prata',80]],complete:true,label:'aveia + iogurte + banana (fruta demonstrativa)'},
  fruit_oats_yogurt_cup:{items:[['banana_prata',80],['oats_flakes',30],['yogurt_natural',170]],complete:true,label:'banana + aveia + iogurte natural (pote demonstrativo)'},
  home_oat_apple:{items:[['oats_flakes',30],['apple_fuji',130],['yogurt_natural',170]],complete:true,label:'aveia + maçã Fuji + iogurte natural (variante demonstrativa)'},
  home_fruit_nuts_yogurt:{items:[['banana_prata',80],['brazil_nut_raw',15],['yogurt_natural',170]],complete:true,label:'banana + castanha-do-Brasil + iogurte natural (variante demonstrativa)'},
  home_avocado_oats:{items:[['avocado_raw',80],['oats_flakes',30],['banana_prata',80]],complete:true,label:'abacate + aveia + banana (fruta demonstrativa)'},
  home_banana_pancake:{items:[['banana_prata',80],['egg_cooked',50],['oats_flakes',30]],complete:false,label:'banana + ovo + aveia (base quantitativa da panqueca)',note:'O método de preparo e eventuais ingredientes adicionais não estão incluídos.'},
  home_smoothie:{items:[['banana_prata',80],['yogurt_natural',170],['oats_flakes',30]],complete:false,label:'banana + iogurte + aveia (variante demonstrativa da vitamina)',note:'Água/leite adicional e mudanças de receita não estão incluídos.'},
  home_smoothie_oats:{items:[['banana_prata',80],['oats_flakes',30],['yogurt_natural',170]],complete:false,label:'banana + aveia + iogurte (variante demonstrativa)',note:'Volume líquido e ingredientes extras não estão incluídos.'},
  bread_cheese_fruit:{items:[['bread_french',50],['minas_frescal',30],['banana_prata',80]],complete:true,label:'pão francês + queijo minas + banana (fruta demonstrativa)'},
  cheese_fruit:{items:[['minas_frescal',30],['banana_prata',80]],complete:true,label:'queijo minas + banana (fruta demonstrativa)'},
  corn_ready:{items:[['corn_green_raw',100]],complete:false,label:'milho verde — registro TACO disponível',note:'A recomendação é milho cozido; o registro quantitativo disponível nesta versão é milho verde cru. Por isso o valor não é tratado como composição exata do milho cozido.'},
  corn_cheese:{items:[['corn_green_raw',100],['minas_frescal',30]],complete:false,label:'milho verde + queijo minas',note:'O milho da recomendação é cozido; esta versão possui registro TACO de milho verde cru, portanto o cálculo é apenas referência parcial.'},
  cuscuz_cheese:{items:[['cuscuz_corn_cooked',100],['minas_frescal',30],['tomato_raw',50]],complete:true,label:'cuscuz de milho + queijo minas + tomate'},
  cuscuz_egg:{items:[['cuscuz_corn_cooked',100],['egg_cooked',50]],complete:true,label:'cuscuz de milho + ovo'},
  canteen_couscous:{items:[['cuscuz_corn_cooked',100],['egg_cooked',50]],complete:false,label:'cuscuz + ovo (variante demonstrativa da opção queijo ou ovo)',note:'Se o estudante escolher queijo, a composição deve ser recalculada com queijo minas.'},
  home_couscous_eggs:{items:[['cuscuz_corn_cooked',100],['egg_cooked',100],['tomato_raw',50]],complete:true,label:'cuscuz + 2 ovos + tomate'},
  coffee_couscous_egg:{items:[['coffee_infusion',150],['cuscuz_corn_cooked',100],['egg_cooked',50]],complete:true,label:'café + cuscuz + ovo'},
  sandwich_chicken:{items:[['bread_french',50],['chicken_breast_grilled',80],['tomato_raw',40]],complete:false,label:'pão francês + frango + tomate (base quantitativa)',note:'Alface, molhos e demais ingredientes não estão incluídos.'},
  canteen_sandwich:{items:[['bread_french',50],['chicken_breast_grilled',80],['tomato_raw',40]],complete:false,label:'versão demonstrativa: pão + frango + tomate',note:'A opção da cantina pode usar queijo em vez de frango; molhos e outros ingredientes não estão incluídos.'},
  egg_tomato_bread:{items:[['bread_french',50],['egg_cooked',100],['tomato_raw',50]],complete:true,label:'pão francês + 2 ovos + tomate'},
  home_eggs_fruit:{items:[['bread_french',50],['egg_cooked',100],['banana_prata',80]],complete:true,label:'pão francês + 2 ovos + banana (fruta demonstrativa)'},
  home_avocado_egg_bread:{items:[['bread_french',50],['avocado_raw',80],['egg_cooked',50]],complete:true,label:'pão francês + abacate + ovo'},
  home_scrambled_cassava:{items:[['egg_cooked',100],['cassava_cooked',100],['tomato_raw',50]],complete:false,label:'2 ovos + mandioca cozida + tomate (base quantitativa)',note:'Ovos mexidos podem ter óleo/gordura de preparo; esta versão usa o registro de ovo cozido como aproximação explícita, portanto o cálculo é parcial.'},
  pf_omelet:{items:[['rice_white_cooked',100],['beans_carioca_cooked',100],['egg_cooked',100]],complete:false,label:'arroz + feijão + 2 ovos (base da opção omelete)',note:'Salada, óleo e preparo do omelete não estão incluídos.'},
  home_lentil_egg_salad:{items:[['lentils_cooked',100],['egg_cooked',50],['rice_white_cooked',100]],complete:false,label:'lentilha + ovo + arroz',note:'Salada e temperos não estão incluídos.'},
  home_bean_cassava_salad:{items:[['beans_carioca_cooked',100],['cassava_cooked',100],['egg_cooked',50]],complete:false,label:'feijão + mandioca + ovo',note:'Salada e temperos não estão incluídos.'},
  home_mashed_beans_bread:{items:[['beans_carioca_cooked',100],['bread_french',50],['tomato_raw',50]],complete:false,label:'feijão + pão francês + tomate',note:'Temperos e gordura eventualmente usados na pasta de feijão não estão incluídos.'},
  pf_chicken_stew:{items:[['rice_white_cooked',100],['beans_carioca_cooked',100],['chicken_breast_grilled',100]],complete:false,label:'arroz + feijão + frango (base quantitativa)',note:'O frango da recomendação é ensopado; esta versão usa frango grelhado como componente TACO disponível, então o cálculo é parcial.'},
  home_pumpkin_beans:{items:[['beans_carioca_cooked',100],['rice_white_cooked',100]],complete:false,label:'arroz + feijão (componentes mapeados)',note:'Abóbora, couve e temperos ainda não estão incluídos.'},
  home_pumpkin_chicken:{items:[['chicken_breast_grilled',100],['rice_white_cooked',100]],complete:false,label:'frango + arroz (componentes mapeados)',note:'Abóbora, salada e preparo específico ainda não estão incluídos.'},
  cuscuz_sardine:{items:[['cuscuz_corn_cooked',100],['sardine_baked',80],['tomato_raw',50]],complete:false,label:'cuscuz + sardinha assada + tomate (variante quantitativa)',note:'A sardinha real pode ser enlatada e ter composição/sódio diferentes.'},
  home_sardine_sandwich:{items:[['bread_french',50],['sardine_baked',80],['tomato_raw',50]],complete:false,label:'pão + sardinha assada + tomate (variante quantitativa)',note:'Sardinha enlatada e molhos podem alterar a composição.'},
  coffee_banana_nuts:{items:[['coffee_infusion',150],['banana_prata',80],['brazil_nut_raw',15]],complete:true,label:'café + banana + castanha-do-Brasil'},
  tangerine_nuts:{items:[['tangerine_poncan',120]],complete:false,label:'tangerina Poncã — componente quantitativo mapeado',note:'A oleaginosa sem sal ainda não está mapeada nesta combinação; o valor exibido não representa o lanche completo.'}
});

const quantFields=[
  ['kcal','Energia','kcal',1],['protein','Proteína','g',1],['carb','Carboidratos','g',1],['fat','Lipídios','g',1],['fiber','Fibra','g',1],
  ['calcium','Cálcio','mg',0],['magnesium','Magnésio','mg',0],['iron','Ferro','mg',2],['zinc','Zinco','mg',2],['potassium','Potássio','mg',0],['sodium','Sódio','mg',0],['copper','Cobre','mg',2],['b6','Vitamina B6','mg',2],['niacin','Niacina','mg',2],['riboflavin','Riboflavina','mg',2]
];
function qVal(food,key,grams){
  const v=food[key]; if(v===undefined||v===null)return null; return v*grams/100;
}
function isTrace(food,key){return (food.trace||[]).includes(key)}
function fmtQ(v,d=1){if(v===null||v===undefined||Number.isNaN(v))return '—';return Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})}
function aggregateQuant(items){
  const out={}; let totalG=0;
  quantFields.forEach(([k])=>out[k]=0);
  let available={}; quantFields.forEach(([k])=>available[k]=false);
  const amino={tryptophan:0,phenylalanine:0,tyrosine:0}, aminoAvailable={tryptophan:false,phenylalanine:false,tyrosine:false};
  items.forEach(([id,g])=>{const f=quantFoods[id];if(!f)return;totalG+=g;quantFields.forEach(([k])=>{if(f[k]!==undefined&&f[k]!==null){out[k]+=f[k]*g/100;available[k]=true}});if(f.amino)Object.keys(amino).forEach(k=>{if(f.amino[k]!=null){amino[k]+=f.amino[k]*g/100;aminoAvailable[k]=true}})});
  return {out,available,totalG,amino,aminoAvailable};
}
function nutrientNeuroLinks(calc){
  const a=[];
  if(calc.available.protein&&calc.out.protein>3)a.push('<strong>Proteína/aminoácidos:</strong> fornece substratos para múltiplas vias, incluindo precursores; quantidade de proteína não prediz aumento de neurotransmissores.');
  if(calc.available.magnesium&&calc.out.magnesium>=20)a.push(`<strong>Magnésio (${fmtQ(calc.out.magnesium,0)} mg):</strong> participa da regulação da excitabilidade neuronal e de mecanismos relacionados ao receptor NMDA/glutamato.`);
  if(calc.available.b6&&calc.out.b6>0)a.push(`<strong>Vitamina B6 (${fmtQ(calc.out.b6,2)} mg):</strong> cofator em reações relacionadas à síntese de serotonina, dopamina e GABA.`);
  if(calc.available.iron&&calc.out.iron>0)a.push(`<strong>Ferro (${fmtQ(calc.out.iron,2)} mg):</strong> participa de enzimas e processos metabólicos relevantes às vias de catecolaminas e triptofano; isso não é indicação de suplementação.`);
  if(calc.available.copper&&calc.out.copper>0)a.push(`<strong>Cobre (${fmtQ(calc.out.copper,2)} mg):</strong> cofator da dopamina-β-hidroxilase, envolvida na conversão dopamina → noradrenalina.`);
  if(calc.aminoAvailable.tryptophan)a.push(`<strong>Triptofano medido (${fmtQ(calc.amino.tryptophan,2)} g):</strong> precursor metabólico da serotonina, mas transporte, competição e via da quinurenina impedem inferir efeito no humor.`);
  if(calc.aminoAvailable.tyrosine)a.push(`<strong>Tirosina medida (${fmtQ(calc.amino.tyrosine,2)} g):</strong> precursora da via L-DOPA → dopamina → noradrenalina; síntese é regulada e não cresce linearmente com ingestão.`);
  return a;
}
function quantResultHTML(items,meta={}){
  const calc=aggregateQuant(items);
  const macros=[['kcal','kcal',1],['protein','g proteína',1],['carb','g carboidrato',1],['fat','g lipídios',1],['fiber','g fibra',1]];
  const macroHtml=macros.map(([k,l,d])=>`<div class="quant-box"><strong>${calc.available[k]?fmtQ(calc.out[k],d):'—'}</strong><span>${l}</span></div>`).join('');
  const micros=quantFields.filter(([k])=>!['kcal','protein','carb','fat','fiber'].includes(k)&&calc.available[k]).map(([k,label,u,d])=>`<tr><td>${label}</td><td>${fmtQ(calc.out[k],d)} ${u}</td></tr>`).join('');
  const amino=Object.entries(calc.aminoAvailable).filter(([,ok])=>ok).map(([k])=>`<div><strong>${fmtQ(calc.amino[k],2)} g</strong><span>${k==='tryptophan'?'Triptofano':k==='tyrosine'?'Tirosina':'Fenilalanina'}</span></div>`).join('');
  const links=nutrientNeuroLinks(calc);
  const ingredients=items.map(([id,g])=>`${quantFoods[id]?.icon||''} ${quantFoods[id]?.name||id} — ${g} g`).join('<br>');
  return `<div class="coverage"><span>${meta.complete===false?'<span class="partial-badge">cálculo parcial</span>':'<span class="exact-badge">ingredientes mapeados</span>'}</span><span>${fmtQ(calc.totalG,0)} g mapeados</span></div><p class="source-note"><strong>Composição calculada:</strong><br>${ingredients}</p><div class="quant-summary">${macroHtml}</div>${micros?`<h4>Micronutrientes disponíveis na fonte</h4><table class="micro-table">${micros}</table>`:''}${amino?`<h4>Aminoácidos precursores medidos</h4><div class="amino-grid">${amino}</div>`:''}${links.length?`<div class="neuro-section"><strong>🧠 O que estes números têm a ver com vias neuroquímicas?</strong><ul class="list">${links.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}${meta.note?`<div class="quant-warning"><strong>Cobertura:</strong> ${meta.note}</div>`:''}<p class="source-note">Fonte quantitativa: <strong>TACO 4ª edição revisada e ampliada — NEPA/UNICAMP</strong>. Valores originais por 100 g de parte comestível e escalados para as quantidades acima. Ausência de dado é exibida como “—”; traços não são convertidos em zero. Números de uma preparação real variam conforme marca, receita, cocção e porção.</p><div class="callout"><strong>Limite científico:</strong> composição nutricional descreve o alimento. Não demonstra que a refeição aumentará um neurotransmissor nem que tratará ansiedade, estresse, depressão ou dificuldade de concentração.</div>`;
}
function initQuantExplorer(){
  const sel=document.getElementById('quantFoodSelect'); if(!sel||sel.options.length)return;
  Object.entries(quantFoods).forEach(([id,f])=>sel.add(new Option(`${f.icon} ${f.name}`,id)));
  sel.value='banana_prata'; quantSelectChanged();
}
function quantSelectChanged(){
  const id=document.getElementById('quantFoodSelect')?.value; const f=quantFoods[id]; if(!f)return;
  const inp=document.getElementById('quantGrams'); if(inp)inp.value=f.portion||100; renderQuantExplorer();
}
function renderQuantExplorer(){
  const id=document.getElementById('quantFoodSelect')?.value; const f=quantFoods[id]; const out=document.getElementById('quantOutput'); if(!f||!out)return;
  let g=Math.max(10,Math.min(500,Number(document.getElementById('quantGrams')?.value||f.portion||100)));
  out.innerHTML=`<h3>${f.icon} ${f.name}</h3><div class="notice">Porção demonstrativa/editável: <strong>${g} g</strong>. Registro-fonte: ${f.source}.</div>${quantResultHTML([[id,g]],{complete:true,note:f.notes||''})}`;
}
function recipeQuantHTML(foodId){
  const r=quantRecipes[foodId]; if(!r)return `<div class="quant-warning"><strong>Composição quantitativa completa ainda não mapeada para esta preparação.</strong> A V7.2 mantém a recomendação contextual e neuro-nutricional qualitativa, mas não soma números de ingredientes que não foram explicitamente validados.</div>`;
  return `<div class="card" style="margin-top:12px"><div class="section-title" style="margin-top:0"><h3>📊 Composição quantitativa da combinação</h3><span class="badge">TACO</span></div><p class="muted">${r.label}</p>${quantResultHTML(r.items,{complete:r.complete,note:r.note||''})}</div>`;
}


/* ==========================================================================
   4. NEURO-NUTRIÇÃO
   ========================================================================== */
const neuroNutrients={
  tryptophan:{name:'Triptofano',type:'Precursor',badge:'precursor',path:'Triptofano → 5-HTP → serotonina → melatonina',role:'Aminoácido essencial usado em diferentes vias, incluindo síntese de serotonina e via da quinurenina.',caution:'A presença de triptofano no alimento não prevê aumento imediato de serotonina cerebral nem melhora do humor.',evidence:'🟢 papel bioquímico conhecido • 🟡 efeito psicológico depende do contexto'},
  tyrosine:{name:'Tirosina',type:'Precursor',badge:'precursor',path:'Fenilalanina → tirosina → L-DOPA → dopamina → noradrenalina',role:'Aminoácido precursor de catecolaminas dentro de uma via enzimaticamente regulada.',caution:'Consumir mais tirosina não significa produzir proporcionalmente mais dopamina.',evidence:'🟢 papel bioquímico conhecido • 🟡 resultado funcional não é automático'},
  b6:{name:'Vitamina B6',type:'Cofator',badge:'cofactor',path:'5-HTP → serotonina • L-DOPA → dopamina • glutamato → GABA',role:'Na forma PLP, participa de reações de descarboxilação relacionadas à síntese de neurotransmissores.',caution:'Deficiência e suplementação são questões diferentes; o app não recomenda megadoses.',evidence:'🟢 cofator enzimático conhecido'},
  iron:{name:'Ferro',type:'Cofator',badge:'cofactor',path:'Triptofano/tirosina hidroxilases (entre outras funções)',role:'Participa de enzimas e do metabolismo energético/oxigenação; é relevante a vias neuroquímicas.',caution:'Suplementação de ferro exige indicação apropriada; excesso também pode ser prejudicial.',evidence:'🟢 função bioquímica conhecida'},
  copper:{name:'Cobre',type:'Cofator',badge:'cofactor',path:'Dopamina → noradrenalina (dopamina-β-hidroxilase)',role:'Cofator da enzima que participa da conversão de dopamina em noradrenalina.',caution:'Não se infere benefício psicológico aumentando cobre na dieta além das necessidades.',evidence:'🟢 função enzimática conhecida'},
  vitc:{name:'Vitamina C',type:'Cofator/redutor',badge:'cofactor',path:'Suporte à síntese de catecolaminas e defesa antioxidante',role:'Participa de reações redox e do metabolismo de catecolaminas.',caution:'Não é um “estimulante natural” nem tratamento para fadiga psicológica.',evidence:'🟢 função metabólica conhecida'},
  folate:{name:'Folato (B9)',type:'Suporte metabólico',badge:'cofactor',path:'Metabolismo de um carbono / metilação',role:'Participa de reações de transferência de unidades de carbono importantes ao sistema nervoso.',caution:'Associação entre deficiência e sintomas não significa que suplementar pessoas sem deficiência trate transtornos.',evidence:'🟢 função metabólica • 🟡 relação clínica contextual'},
  b12:{name:'Vitamina B12',type:'Suporte metabólico',badge:'cofactor',path:'Metionina / metilação / função neural',role:'Participa de reações de metilação e manutenção neurológica.',caution:'Benefício de suplementação depende de necessidade/deficiência e avaliação adequada.',evidence:'🟢 função metabólica • 🟡 benefício clínico depende do contexto'},
  magnesium:{name:'Magnésio',type:'Modulador',badge:'cofactor',path:'Modulação de excitabilidade • receptor NMDA/glutamato',role:'Participa de numerosas reações e da regulação da excitabilidade neuronal.',caution:'Não deve ser traduzido como “magnésio aumenta GABA e reduz ansiedade”.',evidence:'🟢 papel fisiológico • 🟡 alegações psicológicas exigem evidência específica'},
  choline:{name:'Colina',type:'Precursor',badge:'precursor',path:'Colina + acetil-CoA → acetilcolina',role:'Substrato necessário à síntese de acetilcolina e componente de fosfolipídios.',caution:'Presença de colina não permite prometer melhora de memória ou concentração.',evidence:'🟢 papel como precursor • 🟡 efeito cognitivo não é inferido'},
  omega3:{name:'Ômega-3 (EPA/DHA)',type:'Modulador estrutural',badge:'bioactive',path:'Membranas neuronais • sinalização • vias inflamatórias',role:'Ácidos graxos participam da estrutura de membranas e processos de sinalização.',caution:'Não é precursor direto de neurotransmissores e não transforma peixe em antidepressivo.',evidence:'🟢 papel biológico • 🟡 efeitos clínicos dependem de população/intervenção'},
  caffeine:{name:'Cafeína',type:'Composto bioativo',badge:'bioactive',path:'Cafeína ┤ receptores de adenosina A1/A2A → maior alerta / menor sonolência',role:'Em doses usuais, atua principalmente como antagonista de receptores de adenosina e modula indiretamente circuitos dopaminérgicos e outros.',caution:'Pode prejudicar o sono e, em pessoas sensíveis ou doses maiores, aumentar agitação, tremor ou palpitações. Não “cria energia” nem corrige privação de sono.',evidence:'🟢 mecanismo farmacológico bem estabelecido • ⚠️ efeito depende de dose, horário e sensibilidade'},
  fiber:{name:'Fibras alimentares',type:'Substrato metabólico',badge:'bioactive',path:'Fibras → fermentação microbiana → metabólitos → eixo intestino–cérebro (hipótese/mediadores)',role:'Fibras influenciam função intestinal e substratos disponíveis à microbiota.',caution:'Alterar microbiota não permite prever melhora psicológica individual.',evidence:'🟢 função gastrointestinal • 🟡 mediação psicológica ainda contextual'},
  protein:{name:'Proteínas/aminoácidos',type:'Macronutriente',badge:'precursor',path:'Proteínas → aminoácidos → múltiplas vias metabólicas',role:'Fornecem aminoácidos essenciais e não essenciais usados pelo organismo, inclusive em precursores neuroquímicos.',caution:'Mais proteína não significa automaticamente mais neurotransmissores.',evidence:'🟢 papel nutricional conhecido'},
  carbohydrate:{name:'Carboidratos',type:'Macronutriente',badge:'precursor',path:'Carboidratos → glicose → metabolismo energético cerebral',role:'São fonte importante de energia; composição e contexto da refeição influenciam resposta metabólica.',caution:'O app não usa “açúcar = serotonina” nem promete melhora emocional aguda.',evidence:'🟢 papel energético conhecido'},
  unsatfat:{name:'Gorduras insaturadas',type:'Macronutriente',badge:'bioactive',path:'Lipídios → membranas celulares / sinalização',role:'Participam de membranas e sinalização; peixes e oleaginosas fornecem perfis diferentes de ácidos graxos.',caution:'Não equivalem a um efeito psicológico direto.',evidence:'🟢 papel estrutural/metabólico'}
};

const neuroPathways=[
 {icon:'🙂',title:'Serotonina & melatonina',path:'Triptofano → 5-HTP → serotonina → melatonina',keys:['tryptophan','b6','iron','folate','b12'],note:'A via existe, mas disponibilidade de triptofano, transporte, metabolismo e via da quinurenina impedem uma leitura simples “alimento → serotonina → humor”.'},
 {icon:'🎯',title:'Dopamina & noradrenalina',path:'Fenilalanina → tirosina → L-DOPA → dopamina → noradrenalina',keys:['tyrosine','iron','b6','copper','vitc'],note:'Precursores e cofatores são necessários, porém síntese e liberação são reguladas; não se presume ganho de motivação ou foco.'},
 {icon:'🧘',title:'GABA & glutamato',path:'Glutamato → GABA (B6) • Mg²⁺ modula NMDA',keys:['b6','magnesium'],note:'O equilíbrio excitatório/inibitório é complexo. O app não classifica alimentos como “calmantes GABAérgicos”.'},
 {icon:'🧠',title:'Acetilcolina',path:'Colina + acetil-CoA → acetilcolina',keys:['choline'],note:'Colina é precursora, mas ingestão alimentar não permite afirmar melhora de memória ou atenção em uma pessoa específica.'},
 {icon:'☕',title:'Adenosina & cafeína',path:'Cafeína ┤ A1/A2A → menor sinal de adenosina → maior alerta',keys:['caffeine'],note:'A cafeína é um bioativo, não um nutriente. O horário, a dose, o sono e a sensibilidade do aluno mudam a utilidade e os riscos.'},
 {icon:'🐟',title:'Membranas & sinalização',path:'Ômega-3 / gorduras insaturadas → membranas neuronais e vias de sinalização',keys:['omega3','unsatfat'],note:'É uma relação estrutural e moduladora, não um precursor direto de neurotransmissores.'}
];

function foodNeuroProfile(f){
  const t=f.title.toLowerCase();
  let keys=[], macros={carb:'baixo/moderado',protein:'baixo',fat:'baixo',fiber:'baixo/moderado'};
  const add=(...ks)=>ks.forEach(k=>{if(!keys.includes(k))keys.push(k)});
  const any=(arr)=>arr.some(k=>t.includes(k));
  if(any(['banana','maçã','pera','uva','mamão','abacaxi','melancia','melão','goiaba','laranja','tangerina','fruta','salada de frutas','açaí'])){add('carbohydrate','fiber','b6','magnesium');macros.carb='moderado';macros.fiber='moderado';}
  if(any(['laranja','tangerina','goiaba','mamão','abacaxi','tomate','folhas','salada','legumes','couve','vegetais'])) add('vitc','folate','fiber');
  if(any(['aveia','integral','arroz','pão','cuscuz','milho','tapioca','mandioca','aipim','batata','macarrão','massa'])){add('carbohydrate');macros.carb='moderado/alto';}
  if(any(['aveia','integral'])){add('magnesium','b6','fiber');macros.fiber='moderado';}
  if(any(['feijão','lentilha','grão-de-bico','homus','feijão-fradinho'])){add('protein','fiber','folate','magnesium','iron','tryptophan','tyrosine');macros.protein='moderado';macros.fiber='moderado/alto';macros.carb='moderado';}
  if(any(['castanha','amendoim','nozes','amêndoa','pasta de amendoim'])){add('protein','unsatfat','magnesium','copper','tryptophan','tyrosine');macros.protein='moderado';macros.fat='moderado/alto';macros.fiber='moderado';}
  if(any(['iogurte','leite','queijo'])){add('protein','tryptophan','tyrosine','b12');macros.protein='moderado';macros.fat='baixo/moderado';macros.carb='baixo/moderado';}
  if(any(['ovo','omelete'])){add('protein','tryptophan','tyrosine','choline','b12','b6','iron');macros.protein='alto';macros.fat='moderado';}
  if(any(['frango','carne','bife'])){add('protein','tryptophan','tyrosine','b12','b6','iron','zinc');macros.protein='alto';macros.fat='baixo/moderado';}
  if(any(['sardinha','atum','peixe','moqueca'])){add('protein','tryptophan','tyrosine','b12','omega3','unsatfat');macros.protein='alto';macros.fat='moderado';}
  if(any(['tofu','soja'])){add('protein','tryptophan','tyrosine','iron','magnesium');macros.protein='moderado/alto';}
  if(any(['abacate'])){add('unsatfat','fiber','magnesium','folate');macros.fat='moderado/alto';macros.fiber='moderado';}
  if(any(['café','coffee','chá preto'])) add('caffeine');
  if(any(['cacau'])) add('magnesium','unsatfat');
  // remove accidental unknown key
  keys=keys.filter(k=>neuroNutrients[k]);
  if(!keys.length)add('carbohydrate');
  const micros=keys.filter(k=>['b6','iron','copper','vitc','folate','b12','magnesium','choline','omega3'].includes(k));
  const precursors=keys.filter(k=>['tryptophan','tyrosine','choline'].includes(k));
  const bioactives=keys.filter(k=>['caffeine','omega3','fiber','unsatfat'].includes(k));
  return {keys,macros,micros,precursors,bioactives};
}
function neuroHTML(f){
  const p=foodNeuroProfile(f);
  const nutrientCards=p.keys.slice(0,8).map(k=>{const n=neuroNutrients[k];return `<div class="neuro-section"><span class="neuro-badge ${n.badge||''}">${n.type}: ${n.name}</span><div class="pathway">${n.path}</div><p><strong>Papel:</strong> ${n.role}</p><p class="notice"><strong>Limite:</strong> ${n.caution}</p><div class="neuro-source">${n.evidence}</div></div>`}).join('');
  const caff=p.keys.includes('caffeine')&&(state.period==='Noite'||state.period==='Madrugada')?`<div class="alert-card"><h3>☕ Cafeína + ${state.period.toLowerCase()}</h3><p>Como você selecionou ${state.period.toLowerCase()}, o NutriConecta reduz a prioridade de opções cafeinadas. Maior alerta agora pode competir com a qualidade do sono posterior, especialmente se você já relata sensibilidade ou consumo frequente.</p></div>`:'';
  return `${recipeQuantHTML(f.id)}<div class="notice" style="margin-top:12px"><strong>Mapa neuro-nutricional:</strong> os cartões abaixo explicam papéis de precursor, cofator, substrato ou modulador. Quando a preparação possui composição TACO mapeada, os números aparecem acima; os demais componentes continuam qualitativos.</div>${caff}${nutrientCards}<div class="callout" style="margin-top:12px"><strong>Regra de interpretação:</strong> “é precursor/cofator de uma via” não significa “este alimento aumentará este neurotransmissor” nem “tratará um sintoma”.</div>`;
}
function renderNeuroExplorer(){sessionStorage.setItem('nutriconecta_viewed_neuro','1');renderTestChecklist();
  const pbox=document.getElementById('neuroPathways'); if(!pbox)return;
  pbox.innerHTML=neuroPathways.map(p=>`<div class="neuro-card"><h3>${p.icon} ${p.title}</h3><div class="pathway">${p.path}</div><div class="micro-list">${p.keys.map(k=>`<span class="neuro-badge ${neuroNutrients[k].badge||''}">${neuroNutrients[k].name}</span>`).join('')}</div><p class="notice">${p.note}</p></div>`).join('');
  initQuantExplorer();
  const q=(document.getElementById('neuroSearch')?.value||'').toLowerCase().trim();
  let list=foods.filter(f=>!q||f.title.toLowerCase().includes(q)).slice(0,q?30:18);
  const mapped=Object.keys(quantRecipes).length;
  document.getElementById('neuroFoodList').innerHTML=`<div class="notice">Banco de recomendações: <strong>${foods.length} alimentos/preparações</strong>. Camada quantitativa inicial: <strong>${Object.keys(quantFoods).length} alimentos-base TACO</strong> e <strong>${mapped} preparações mapeadas</strong>. A cobertura cresce somente quando a composição é verificável.</div>`+list.map(f=>{const p=foodNeuroProfile(f);const top=p.keys.slice(0,4).map(k=>neuroNutrients[k].name).join(' • ');const qbadge=quantRecipes[f.id]?'<span class="exact-badge">quantitativo</span>':'<span class="partial-badge">qualitativo</span>';return `<div class="food-neuro-row"><div class="ico">${f.icon}</div><div><strong>${f.title}</strong><div class="notice">${top||'Perfil nutricional geral'} • ${qbadge}</div></div><button class="btn secondary" onclick="showNeuroFood('${f.id}')">Ver mapa</button></div>`}).join('');
}
function showNeuroFood(id){
  const f=foods.find(x=>x.id===id); if(!f)return;
  document.getElementById('modalContent').innerHTML=`<h2>${f.icon} ${f.title}</h2>${neuroHTML(f)}`;
  document.getElementById('modal').classList.add('open');
}


/* ==========================================================================
   5. TEMPLATES DE PSICONUTRIÇÃO E BANCO DE ALIMENTOS
   ========================================================================== */
const psychTemplates={
 pattern:{label:'Qualidade do padrão alimentar • associação, não tratamento',connection:'O artigo descreve associações entre maior qualidade da dieta e indicadores psicológicos mais favoráveis em parte da literatura. A recomendação aqui é feita no nível do padrão alimentar, não como “alimento para ansiedade”.',limit:'Não é possível concluir que esta opção isolada previna ou trate depressão, ansiedade ou estresse.',refs:'Quirk et al. (2013); Molendijk et al. (2018)'},
 regularity:{label:'Rotina e regularidade • evidência contextual',connection:'O artigo mostra que rotina, estudo, sono, estresse e condições de vida participam do contexto em que escolhas alimentares acontecem. O benefício esperado desta opção é principalmente aumentar a viabilidade de uma alimentação mais organizada.',limit:'Organizar uma refeição ou lanche pode apoiar a rotina, mas não equivale a um tratamento psicológico.',refs:'Liboredo et al. (2021); Martins et al. (2021a)'},
 microbiota:{label:'Eixo intestino–cérebro • mecanismo plausível',connection:'O artigo discute microbiota, metabolismo e vias imunes/neuronais como mecanismos possíveis de comunicação intestino–cérebro. Padrões alimentares com variedade de vegetais, grãos e leguminosas são mais coerentes com essa perspectiva do que procurar um alimento isolado.',limit:'Mudanças na microbiota não permitem prever melhora psicológica individual; a evidência clínica de mediação ainda é limitada.',refs:'Berding et al. (2021); Madison & Kiecolt-Glaser (2019)'},
 omega:{label:'Gorduras insaturadas/ômega-3 • mecanismo em investigação',connection:'O artigo discute ácidos graxos ômega-3 entre os mecanismos investigados em saúde mental. Peixes e castanhas também aparecem em diretrizes de alimentação saudável, mas isso não transforma esses alimentos em tratamento.',limit:'A presença de ômega-3 ou gordura insaturada não autoriza prometer redução de ansiedade ou depressão.',refs:'Marx et al. (2021); Bremner et al. (2020)'},
 mindful:{label:'Comer emocional e atenção aos sinais • eixo comportamental',connection:'Quando há estresse ou vontade específica por doces, o app usa o alimento como oportunidade de observar fome, saciedade, emoção e contexto, sem proibir alimentos. Isso se conecta aos eixos de comer emocional, intuitivo e atenção plena discutidos no artigo.',limit:'Um check-in alimentar não diagnostica compulsão nem substitui avaliação profissional quando existe perda de controle ou sofrimento importante.',refs:'Penaforte et al. (2019); Warren et al. (2017); Linardon et al. (2021)'},
 simple:{label:'Praticidade e acesso • eixo contextual',connection:'A escolha foi priorizada porque cabe no ambiente, no tempo e no orçamento. O artigo ressalta que condições sociais e rotina precisam ser consideradas ao interpretar alimentação e bem-estar.',limit:'Praticidade melhora a chance de execução; não representa efeito psicológico direto do alimento.',refs:'Liboredo et al. (2021); seção 3.9 do artigo'}
};

function mk(id,icon,title,time,cost,places,venues,portable,axis,needTags,official,subs,offer,tips){
  const pt=psychTemplates[axis]||psychTemplates.simple;
  return {id,icon,title,time,cost,places,venues,portable,axis,needTags,official,subs,score:82,
    reasons:[],psych:{...pt,offer},tips};
}

const foods=[
 // MERCADO / CONVENIÊNCIA / CANTINA — prontos para consumo
 mk('banana_nuts','🍌','Banana + castanhas ou amendoim sem sal',2,9,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Conveniência','Cantina'],true,'pattern',['Econômico','Pouca fome','Estresse','Noite longa'],'MS: frutas e oleaginosas sem sal/açúcar são exemplos de alimentos in natura/minimamente processados. OMS: frutas e castanhas integram um padrão alimentar saudável.',['maçã + amendoim sem sal','pera + castanhas','uva + sementes'],'Fruta + oleaginosas oferecem uma combinação simples, portátil e baseada em alimentos pouco processados.',['Prefira oleaginosas sem sal ou açúcar quando disponíveis.','Se houver alergia a castanhas/amendoim, o item deve ser bloqueado pelo perfil.','Use água como bebida principal.']),
 mk('apple_peanut','🍎','Maçã + amendoim torrado sem sal',2,8,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina'],true,'pattern',['Econômico','Pouca fome','Estresse'],'MS/OMS: fruta e oleaginosa fazem parte dos grupos priorizados em alimentação saudável.',['banana + amendoim','pera + castanhas'],'Opção de baixo preparo, fácil de carregar e composta por alimentos simples.',['Observe se a porção atende sua fome; não é necessário “aguentar” fome por regra.','Evite versões com excesso de sal/açúcar quando houver alternativa.']),
 mk('yogurt_fruit','🥣','Iogurte natural + fruta',2,12,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Conveniência','Cantina','Cafeteria'],true,'microbiota',['Pouca fome','Noite longa','Pós-treino','Estresse'],'MS inclui iogurte sem adição de açúcar entre minimamente processados; OMS recomenda variedade e alimentos nutritivos, com menor teor de açúcar livre.',['iogurte sem lactose + fruta','leite + fruta'],'Iogurte natural e fruta podem integrar uma pequena refeição prática; a conexão psicológica é com o padrão alimentar e mecanismos em estudo, não com um efeito imediato.',['Confira se o iogurte é natural/sem excesso de açúcar quando possível.','Mantenha refrigeração adequada.']),
 mk('yogurt_oats','🥣','Iogurte natural + aveia',2,12,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Conveniência','Cantina','Cafeteria'],true,'microbiota',['Pouca fome','Noite longa','Pós-treino'],'MS inclui iogurte natural e cereais minimamente processados; OMS inclui grãos integrais em dieta saudável.',['fruta + iogurte','leite + aveia'],'Combinação prática de lácteo natural e cereal; pode ser comprada pronta ou montada sem cozinha.',['Prefira aveia simples em vez de cereal açucarado quando houver opção.','Use porção compatível com sua fome.']),
 mk('milk_banana','🥛','Leite UHT + banana',1,9,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina'],true,'regularity',['Pouca fome','Pós-treino','Econômico'],'MS inclui leite e frutas entre alimentos in natura/minimamente processados.',['leite sem lactose + fruta','iogurte natural + fruta'],'Pequena refeição de consumo imediato, útil quando há pouco tempo e estrutura zero.',['Se houver intolerância/alergia, use alternativa segura cadastrada.','Não é necessário adoçar o leite para esta combinação.']),
 mk('fruit_salad','🍓','Salada de frutas sem calda/açúcar adicionado',2,10,['Rua','Faculdade','Trabalho'],['Mercado','Cantina','Cafeteria','Lanchonete'],true,'pattern',['Doce','Pouca fome','Estresse'],'OMS recomenda frutas e hortaliças diariamente; MS prioriza frutas in natura e variedade.',['fruta inteira','fruta + iogurte natural'],'Alternativa naturalmente doce e de consumo imediato, útil quando a vontade por doce aparece junto com fome ou necessidade de lanche.',['Não use esta opção como “proibição” de sobremesa; a ideia é ampliar escolhas.','Prefira sem xaropes/caldas quando possível.']),
 mk('fresh_fruit','🍊','Fruta fresca disponível',1,6,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina','Cafeteria'],true,'mindful',['Doce','Pouca fome','Econômico','Estresse'],'MS e OMS recomendam variedade de frutas; a OMS sugere fruta fresca como opção de lanche.',['banana','maçã','laranja','pera','uva','mamão em pote'],'Uma fruta é uma opção simples para fome leve ou como parte de uma combinação maior.',['Se a fome for alta ou o próximo intervalo for longo, combine com outra fonte de alimento.','Varie conforme estação e disponibilidade.']),
 mk('corn_ready','🌽','Milho cozido/espiga',3,8,['Rua','Faculdade'],['Lanchonete','Cantina','Mercado'],true,'pattern',['Econômico','Noite longa'],'MS inclui milho e outros cereais entre alimentos in natura/minimamente processados; a OMS inclui grãos integrais/cereais em padrão saudável.',['cuscuz simples','pão simples + queijo'],'Opção tradicional, simples e facilmente encontrada em alguns contextos.',['Prefira versões com pouco sal/manteiga quando possível.','Pode precisar de complemento se a fome estiver alta.']),
 mk('driedfruit_nuts','🥜','Fruta seca + castanhas sem sal',1,14,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência'],true,'pattern',['Noite longa','Pouca fome'],'MS inclui frutas secas e oleaginosas sem sal/açúcar entre minimamente processados.',['fruta fresca + castanhas','banana + amendoim'],'Muito portátil e útil quando não há refrigeração.',['Por ser concentrada, ajuste a quantidade à sua fome.','Evite versões açucaradas ou muito salgadas quando possível.']),
 mk('cheese_fruit','🧀','Queijo + fruta fresca',2,14,['Rua','Faculdade','Trabalho'],['Mercado','Cantina','Cafeteria'],true,'regularity',['Noite longa','Pouca fome','Pós-treino'],'MS: frutas são prioritárias; queijos são processados e devem ser usados com moderação, preferencialmente como parte de refeições baseadas em alimentos in natura/minimamente processados.',['iogurte + fruta','leite + fruta'],'Combinação pronta para consumo, útil quando a estrutura é limitada.',['Prefira porção moderada de queijo.','Mantenha refrigeração adequada.']),

 // PADARIA / LANCHONETE / CAFETERIA — preparados pelo estabelecimento
 mk('bread_cheese_fruit','🥖','Pão simples + queijo + fruta',5,15,['Rua','Faculdade','Trabalho'],['Padaria','Cafeteria','Cantina'],true,'regularity',['Sustentação','Noite longa','Econômico'],'MS: pão tradicional é alimento processado que pode compor refeições; frutas e alimentos minimamente processados devem ser a base.',['pão + ricota + fruta','pão + ovo preparado no local + fruta'],'Alternativa factível de padaria, com fruta para aumentar variedade do padrão alimentar.',['Prefira recheios simples em vez de embutidos quando houver opção.','Use água ou bebida sem açúcar como acompanhamento.']),
 mk('tapioca_cheese','🫓','Tapioca com queijo e tomate',8,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina','Cafeteria'],false,'regularity',['Sustentação','Noite longa'],'MS inclui farinha/tapioca entre alimentos minimamente processados e recomenda preparações culinárias baseadas nesses alimentos.',['tapioca com frango e tomate','cuscuz com queijo'],'Preparação feita na hora, adequada quando o estabelecimento oferece cozinha.',['Tomate/verduras aumentam variedade da preparação.','Queijo é processado; use como parte da refeição, não como base exclusiva.']),
 mk('tapioca_chicken','🫓','Tapioca com frango e tomate',10,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Noite longa','Pós-treino'],'MS prioriza preparações culinárias e carnes frescas; tapioca/farinha pode integrar preparação simples.',['tapioca com queijo e tomate','sanduíche de frango com vegetais'],'Refeição prática preparada no local, combinando base de carboidrato e alimento proteico.',['Prefira frango preparado na hora em vez de embutidos.','Inclua vegetal quando disponível.']),
 mk('cuscuz_cheese','🌽','Cuscuz com queijo e tomate',8,14,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Econômico','Noite longa'],'MS inclui milho/cuscuz e preparações culinárias tradicionais; o Guia valoriza cultura alimentar local.',['cuscuz com ovo preparado no local','cuscuz com frango'],'Preparação regional e culturalmente familiar, útil para tornar a recomendação mais realista.',['Prefira acompanhamentos simples.','Use fruta como complemento se houver disponibilidade e fome.']),
 mk('cuscuz_egg','🌽','Cuscuz com ovo preparado no estabelecimento',10,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pós-treino','Noite longa'],'MS inclui milho e ovos entre alimentos in natura/minimamente processados e valoriza preparações culinárias.',['cuscuz com queijo','pão + ovo + fruta'],'Opção preparada na hora; diferente de pedir ao estudante que cozinhe na rua.',['Prefira preparo com pouco óleo quando possível.','Acrescente fruta ou tomate se houver.']),
 mk('sandwich_chicken','🥪','Sanduíche de frango com tomate/alface',5,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina','Cafeteria'],true,'regularity',['Sustentação','Noite longa','Pós-treino'],'MS recomenda refeições/preparações baseadas em alimentos in natura/minimamente processados; fora de casa, priorizar refeições feitas na hora.',['sanduíche de queijo e tomate','sanduíche de pasta de grão-de-bico'],'Prático quando comprado pronto ou montado na hora, com melhor aderência ao contexto do que uma receita doméstica.',['Prefira frango/carne fresca a embutidos.','Cheque conservação se o sanduíche estiver refrigerado.']),
 mk('sandwich_hummus','🥪','Sanduíche de pasta de grão-de-bico + vegetais',5,17,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina','Cafeteria'],true,'microbiota',['Sustentação','Noite longa'],'OMS recomenda leguminosas; MS inclui grão-de-bico entre minimamente processados.',['sanduíche de frango + vegetais','pão + queijo + tomate'],'Alternativa vegetal baseada em leguminosa e vegetais quando disponível.',['Prefira preparação com ingredientes simples.','Boa opção para quem evita carne, se compatível com o perfil.']),
 mk('omelet_local','🍳','Omelete com tomate/verduras preparado no local',12,20,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cafeteria','Restaurante'],false,'pattern',['Sustentação','Pós-treino'],'MS inclui ovos e hortaliças entre alimentos in natura/minimamente processados; a preparação é feita pelo estabelecimento, não pelo usuário na rua.',['cuscuz com ovo','tapioca com frango'],'Opção possível apenas quando existe cozinha no estabelecimento.',['O app não deve sugerir esta opção em mercado/conveniência sem preparo.','Acompanhe com alimento fonte de carboidrato/fruta conforme fome e contexto.']),
 mk('natural_yogurt_bowl','🥣','Iogurte natural com fruta e aveia',5,18,['Rua','Faculdade','Trabalho'],['Cafeteria','Padaria','Cantina'],false,'microbiota',['Pouca fome','Doce','Pós-treino'],'MS inclui iogurte natural, frutas e cereais simples; OMS recomenda frutas e grãos integrais.',['fruta + iogurte','leite + fruta'],'Boa opção de cafeteria quando preparada sem excesso de xaropes/açúcares.',['Peça sem caldas açucaradas quando isso for simples.','Não trate como “alimento para humor”; a conexão é com o padrão.']),

 // RESTAURANTE / SELF-SERVICE — refeições feitas na hora
 mk('rice_beans_chicken','🍛','Arroz + feijão + verduras + frango',15,24,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Noite longa','Pós-treino'],'MS reforça arroz com feijão e alimentos frescos; fora de casa, recomenda locais com refeições feitas na hora. OMS recomenda leguminosas, verduras e variedade.',['arroz + feijão + ovo + salada','arroz + feijão + peixe + legumes'],'Refeição completa e culturalmente familiar, com alta factibilidade em restaurantes por quilo ou PF.',['Monte conforme sua fome, sem necessidade de uma composição rígida.','Prefira vegetais e preparações menos fritas quando disponíveis.']),
 mk('rice_beans_egg','🍛','Arroz + feijão + salada + ovo',15,20,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Econômico','Noite longa'],'MS: arroz, feijão, ovos e hortaliças são exemplos centrais do padrão alimentar recomendado.',['arroz + feijão + frango + verduras','arroz + lentilha + legumes'],'Alternativa de refeição feita na hora e geralmente acessível.',['Útil quando o orçamento é mais restrito.','Evite substituir toda a refeição por ultraprocessados por falta de tempo quando houver esta opção.']),
 mk('rice_beans_fish','🐟','Arroz + feijão + legumes + peixe',18,28,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'omega',['Sustentação','Noite longa'],'MS inclui pescados entre alimentos in natura/minimamente processados; OMS prefere gorduras insaturadas presentes em peixes em relação a gorduras saturadas/trans.',['frango + arroz + feijão + legumes','lentilha + arroz + verduras'],'Refeição feita na hora com pescado e base tradicional.',['Prefira peixe assado/cozido quando houver escolha.','A conexão com saúde mental é indireta e não terapêutica.']),
 mk('brownrice_lentils','🥗','Arroz integral + lentilha + legumes',15,24,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'microbiota',['Sustentação','Noite longa'],'OMS recomenda leguminosas e grãos integrais; MS inclui lentilha, arroz e legumes entre alimentos minimamente processados.',['arroz + feijão + legumes','quinoa/grão + leguminosas + verduras'],'Padrão rico em variedade vegetal e alimentos pouco processados.',['Não há necessidade de escolher integral se isso tornar a refeição inviável; arroz comum + feijão também é adequado.','Priorize disponibilidade real.']),
 mk('beans_veg_meal','🥗','Feijão/lentilha + arroz + grande variedade de legumes',15,22,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'microbiota',['Sustentação','Noite longa'],'MS e OMS priorizam leguminosas, hortaliças e cereais dentro de um padrão variado.',['arroz + feijão + salada + ovo','grão-de-bico + arroz + legumes'],'Refeição predominantemente vegetal, útil para estudantes vegetarianos quando disponível.',['Verifique se há fonte proteica adequada no conjunto.','Variedade ao longo da semana é mais importante que “um prato perfeito”.']),
 mk('soup_legumes','🍲','Sopa caseira de legumes + feijão/lentilha',12,18,['Rua','Faculdade','Trabalho'],['Restaurante','Lanchonete'],false,'pattern',['Pouca fome','Noite longa','Econômico'],'MS recomenda preparações culinárias com base em alimentos in natura/minimamente processados; feijões e legumes são exemplos centrais.',['caldo de feijão caseiro + acompanhamento simples','sopa de legumes + frango'],'Pode ser confortável quando o apetite está baixo, desde que seja uma preparação feita na hora e não sopa instantânea.',['Pergunte se é caseira/preparada no local quando possível.','Sopas instantâneas ultraprocessadas não entram na mesma categoria.']),
 mk('selfservice_variety','🍽️','Self-service com arroz/feijão + 2 vegetais + proteína simples',15,28,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Noite longa'],'MS cita restaurantes de comida a quilo como boa opção fora de casa e valoriza refeições feitas na hora. OMS prioriza variedade de vegetais, leguminosas e grãos.',['PF caseiro','prato do dia com arroz/feijão/vegetais'],'Estratégia de escolha, não receita fixa: usa o que o restaurante realmente oferece.',['Escolha de acordo com fome, preferências e orçamento.','Evite transformar o prato em regra rígida ou moralização.']),

 // CANTINA / FACULDADE / TRABALHO
 mk('canteen_fruit_yogurt','🎒','Fruta + iogurte natural da cantina',2,12,['Faculdade','Trabalho'],['Cantina'],true,'regularity',['Pouca fome','Estresse','Noite longa'],'MS/OMS: frutas e iogurte natural podem compor pequena refeição prática; menor açúcar livre é preferível.',['fruta + leite','fruta + castanhas'],'Escolha realista para intervalo curto no campus.',['Confira se há refrigeração adequada.','Se a fome for alta, combine com uma opção mais robusta.']),
 mk('canteen_sandwich','🎒','Sanduíche simples de frango/queijo + tomate',4,16,['Faculdade','Trabalho'],['Cantina'],true,'regularity',['Sustentação','Noite longa'],'MS: quando fora de casa, dar preferência a preparações feitas na hora; processados devem entrar em pequenas quantidades dentro de refeições baseadas em alimentos simples.',['tapioca/cuscuz preparados na cantina','fruta + iogurte natural'],'Opção plausível de cantina, evitando depender de salgadinho, biscoito ou refrigerante como “lanche padrão”.',['Prefira recheio simples e fresco a embutidos quando houver escolha.','Água como bebida principal.']),
 mk('canteen_couscous','🌽','Cuscuz preparado na cantina + queijo ou ovo',8,15,['Faculdade','Trabalho'],['Cantina'],false,'regularity',['Sustentação','Econômico','Noite longa'],'MS valoriza preparações culinárias e alimentos culturais regionais, incluindo milho e ovos.',['tapioca + queijo','pão + queijo + fruta'],'Alternativa regional e factível se a cantina prepara na hora.',['Escolha o complemento conforme preferência e fome.','Não é uma “prescrição”; é uma opção contextual.']),

 // CASA — maior liberdade de preparo
 mk('home_eggs_fruit','🍳','Ovos + pão simples/integral + fruta',10,10,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Pós-treino','Econômico'],'MS inclui ovos, cereais e frutas entre alimentos in natura/minimamente processados; OMS recomenda variedade.',['cuscuz + ovos + fruta','iogurte + aveia + fruta'],'Em casa, o app pode usar preparações que dependem de fogão, ao contrário do modo Rua.',['Use pouco óleo/sal no preparo.','Varie frutas e bases ao longo da semana.']),
 mk('home_yogurt_oats_fruit','🥣','Iogurte natural + aveia + fruta',3,10,['Casa'],['Qualquer'],false,'microbiota',['Pouca fome','Doce','Pós-treino'],'MS inclui iogurte natural, frutas e cereais simples; OMS recomenda frutas e grãos integrais.',['leite + aveia + fruta','fruta + castanhas'],'Preparação simples e rápida para casa.',['Evite adicionar açúcar automaticamente; prove antes.','Ajuste a quantidade à fome.']),
 mk('home_ricebeans','🍛','Arroz + feijão + legumes + ovo/frango',20,14,['Casa'],['Qualquer'],false,'pattern',['Sustentação','Econômico','Noite longa'],'MS reforça arroz com feijão e preparações culinárias; OMS prioriza leguminosas e vegetais.',['arroz + lentilha + legumes','cuscuz + feijão + ovo'],'Refeição de base tradicional e econômica quando há tempo para preparo/reaproveitamento.',['Planejar porções para mais de um dia pode reduzir barreira de tempo.','Use vegetais disponíveis, não precisa ser uma lista fixa.']),
 mk('home_couscous_eggs','🌽','Cuscuz + ovos + tomate',12,9,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Econômico','Pós-treino'],'MS inclui milho, ovos e tomate entre alimentos in natura/minimamente processados.',['tapioca + ovo + tomate','pão + ovo + fruta'],'Preparação regional rápida e de baixo custo.',['Varie acompanhamentos.','Use pouca gordura e sal no preparo.']),
 mk('home_smoothie','🥤','Vitamina caseira de fruta + leite/iogurte + aveia',5,10,['Casa'],['Qualquer'],false,'regularity',['Pouca fome','Pós-treino'],'MS inclui frutas, leite/iogurte natural e cereais simples; bebidas açucaradas devem ser evitadas.',['iogurte + fruta em pedaços','leite + banana'],'Só aparece no modo Casa, porque depende de preparo/equipamento.',['Evite açúcar adicionado quando não for necessário.','Prefira fruta inteira em outros momentos para manter variedade de formas de consumo.']),
 mk('home_hummus','🫘','Pasta de grão-de-bico + pão/torrada simples + tomate',12,12,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Econômico'],'OMS recomenda leguminosas; MS inclui grão-de-bico entre alimentos minimamente processados.',['feijão amassado temperado + pão','queijo + tomate + pão'],'Alternativa vegetal com leguminosa, coerente com variedade alimentar.',['Use ingredientes simples e pouco sal.','Ajuste à sua preferência; não há necessidade de “forçar” um alimento por benefício psicológico.'])
];

function addFood(id,icon,title,time,cost,places,venues,portable,axis,needTags,subs,offer,tips){
  foods.push(mk(id,icon,title,time,cost,places,venues,portable,axis,needTags,
    'Base demonstrativa alinhada ao Guia Alimentar brasileiro e aos princípios da OMS; a classificação final deve ser validada alimento a alimento no banco TBCA/IBGE.',subs,offer,tips));
}

[
['tangerine_nuts','🍊','Tangerina + castanha-de-caju sem sal',2,10,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina'],true,'pattern',['Econômico','Pouca fome','Estresse'],['laranja + castanhas','banana + amendoim'],'Fruta cítrica + oleaginosa: opção portátil com carboidratos, fibras e gorduras insaturadas.'],
['pear_yogurt','🍐','Pera + iogurte natural',2,13,['Rua','Faculdade','Trabalho'],['Mercado','Cantina','Cafeteria'],true,'regularity',['Pouca fome','Noite longa'],['maçã + iogurte','banana + iogurte'],'Combinação prática de fruta e lácteo natural.'],
['grapes_nuts','🍇','Uvas + castanhas sem sal',2,14,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência'],true,'pattern',['Pouca fome','Noite longa'],['morango + castanhas','banana + amendoim'],'Fruta + oleaginosa em formato portátil.'],
['papaya_yogurt','🥭','Mamão em pote + iogurte natural',2,13,['Rua','Faculdade','Trabalho'],['Mercado','Cafeteria','Cantina'],true,'microbiota',['Pouca fome','Doce'],['mamão + aveia','fruta + iogurte'],'Fruta + fermentado lácteo, com foco em padrão alimentar e fibras.'],
['pineapple_yogurt','🍍','Abacaxi em pote + iogurte natural',2,14,['Rua','Faculdade','Trabalho'],['Mercado','Cafeteria'],true,'microbiota',['Pouca fome','Doce'],['salada de frutas + iogurte','mamão + iogurte'],'Opção pronta com fruta e fonte proteica.'],
['watermelon_cheese','🍉','Melancia em pote + queijo minas',2,14,['Rua','Faculdade','Trabalho'],['Mercado','Cafeteria'],true,'regularity',['Pouca fome'],['melão + queijo','fruta + iogurte'],'Fruta aquosa + pequena porção de queijo, útil em intervalo curto.'],
['soy_fruit','🥛','Bebida de soja sem açúcar + fruta',2,13,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência'],true,'regularity',['Pouca fome','Pós-treino'],['iogurte vegetal + fruta','leite + fruta'],'Alternativa vegetal pronta para consumo quando disponível.'],
['hummus_carrots','🥕','Homus pronto + cenoura em palitos',3,16,['Rua','Faculdade','Trabalho'],['Mercado','Cafeteria'],true,'microbiota',['Pouca fome','Vegetal'],['homus + pão simples','salada de grão-de-bico'],'Leguminosa + vegetal, com fibras e proteína vegetal.'],
['chickpea_salad','🫘','Salada pronta de grão-de-bico + vegetais',3,18,['Rua','Faculdade','Trabalho'],['Mercado','Restaurante','Cantina'],true,'microbiota',['Sustentação','Vegetal','Noite longa'],['salada de lentilha','feijão-fradinho + vegetais'],'Preparação fria baseada em leguminosa e vegetais.'],
['tuna_bread','🐟','Atum em sachê + pão simples/integral',3,19,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência'],true,'omega',['Sustentação','Pós-treino'],['sardinha + pão','frango + pão'],'Proteína pronta para consumo; observar teor de sódio do produto.'],
['sardine_bread','🐟','Sardinha enlatada + pão + tomate',5,18,['Rua','Faculdade','Trabalho'],['Mercado'],true,'omega',['Sustentação','Pós-treino'],['atum + pão','sanduíche de frango'],'Peixe rico em proteína e ácidos graxos, com cautela para sódio da conserva.'],
['minas_fruit','🧀','Queijo minas + goiaba ou fruta fresca',2,15,['Rua','Faculdade','Trabalho'],['Mercado','Cantina','Cafeteria'],true,'regularity',['Pouca fome','Doce'],['queijo + banana','iogurte + fruta'],'Pequena refeição prática com proteína e fruta.'],
['peanut_banana','🥜','Banana + pasta de amendoim sem açúcar',2,11,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Cantina','Qualquer'],true,'pattern',['Sustentação','Pós-treino','Doce'],['banana + amendoim','maçã + pasta de amendoim'],'Fruta + oleaginosa com energia mais sustentada.'],
['oats_yogurt_fruit','🥣','Aveia + iogurte natural + fruta',3,14,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Cafeteria','Cantina','Qualquer'],true,'microbiota',['Sustentação','Pouca fome','Doce'],['iogurte + fruta','overnight oats'],'Cereal integral, fruta e fonte proteica.'],
['coconutwater_nuts','🥥','Água de coco + castanhas sem sal',2,13,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina'],true,'pattern',['Pouca fome','Pós-treino'],['água + fruta + castanhas','leite + banana'],'Bebida sem cafeína + oleaginosas; não é necessária para hidratação cotidiana, mas pode ser opção disponível.'],
['coffee_banana_nuts','☕','Café filtrado + banana + castanhas',4,12,['Rua','Faculdade','Trabalho'],['Padaria','Cafeteria','Cantina'],true,'regularity',['Pouca fome','Estudo','Econômico'],['café com leite + fruta','descafeinado + fruta'],'Combina alimento com cafeína; o horário e a sensibilidade individual passam a pesar na recomendação.'],
['coffee_milk_bread','☕','Café com leite + pão com queijo',5,15,['Rua','Faculdade','Trabalho'],['Padaria','Cafeteria','Cantina'],false,'regularity',['Sustentação','Estudo'],['descafeinado + pão com queijo','leite + pão com queijo'],'Opção comum de padaria; cafeína é tratada como composto bioativo, não como nutriente.'],
['decaf_yogurt','☕','Café descafeinado + iogurte + fruta',4,16,['Rua','Faculdade','Trabalho'],['Cafeteria','Padaria'],true,'regularity',['Pouca fome','Noite longa'],['chá sem cafeína + iogurte','leite + fruta'],'Alternativa quando se deseja ritual de café com menor carga de cafeína.'],
['blacktea_fruit','🍵','Chá preto + fruta + castanhas',4,14,['Rua','Faculdade','Trabalho'],['Cafeteria','Padaria'],true,'regularity',['Pouca fome','Estudo'],['chá descafeinado + fruta','café + fruta'],'Chá preto contém cafeína; horário e sensibilidade são relevantes.'],
['cocoa_yogurt','🍫','Cacau em pó sem açúcar + iogurte natural + banana',4,15,['Casa','Faculdade'],['Qualquer','Cafeteria'],false,'mindful',['Doce','Pouca fome'],['iogurte + fruta','banana + aveia'],'Usa cacau como ingrediente, sem vender a preparação como “antidepressiva”.'],

['bread_egg_fruit','🥪','Pão com ovo preparado na hora + fruta',7,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Econômico','Pós-treino'],['cuscuz + ovo','tapioca + ovo'],'Opção factível em padaria/lanchonete quando preparada no estabelecimento.'],
['bread_minas_tomato','🥪','Pão + queijo minas + tomate',5,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Noite longa'],['pão + ovo + tomate','tapioca + queijo'],'Preparação simples e comum fora de casa.'],
['bread_chicken','🥪','Pão + frango desfiado + tomate/folhas',6,17,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pós-treino'],['sanduíche de atum','tapioca + frango'],'Proteína + cereal + vegetais em uma opção preparada no local.'],
['bread_tuna','🥪','Sanduíche de atum + tomate/folhas',5,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'omega',['Sustentação','Pós-treino'],['frango + pão','sardinha + pão'],'Peixe + cereal; teor de sódio depende do recheio e da preparação.'],
['tapioca_egg_tomato','🫓','Tapioca + ovo + tomate',8,16,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Econômico'],['cuscuz + ovo','pão + ovo'],'Preparação feita na hora, sem exigir cozinha do estudante.'],
['tapioca_banana_cinnamon','🫓','Tapioca + banana + canela',7,14,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'mindful',['Doce','Pouca fome'],['banana + iogurte','cuscuz + banana'],'Alternativa naturalmente doce, sem ser apresentada como tratamento emocional.'],
['tapioca_chicken','🫓','Tapioca + frango + tomate',8,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pós-treino'],['pão + frango','cuscuz + frango'],'Preparação rápida com fonte proteica.'],
['couscous_egg','🌽','Cuscuz + ovo preparado na hora',8,14,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Econômico'],['cuscuz + queijo','tapioca + ovo'],'Opção regional factível e simples.'],
['couscous_chicken','🌽','Cuscuz + frango desfiado',8,17,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pós-treino'],['cuscuz + ovo','pão + frango'],'Cereal de milho + proteína.'],
['couscous_cheese_tomato','🌽','Cuscuz + queijo + tomate',8,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Econômico'],['cuscuz + ovo','tapioca + queijo'],'Opção regional com complemento proteico e vegetal.'],
['omelet_vegetables','🍳','Omelete com tomate/folhas + pão',10,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Restaurante'],false,'regularity',['Sustentação','Pós-treino'],['pão + ovo','cuscuz + ovo'],'Ovo preparado no local + vegetais + cereal.'],
['acai_banana_nuts','🫐','Açaí sem xarope + banana + castanhas',5,19,['Rua','Faculdade'],['Lanchonete','Cafeteria','Cantina'],true,'mindful',['Doce','Pós-treino'],['fruta + iogurte','banana + castanhas'],'A composição depende muito do produto e dos adicionais; o app sinaliza excesso de açúcares quando aplicável.'],
['beans_broth_bread','🥣','Caldo de feijão caseiro + pão simples',8,14,['Rua','Faculdade','Trabalho'],['Lanchonete','Restaurante','Cantina'],false,'pattern',['Pouca fome','Noite longa','Econômico'],['sopa de legumes + feijão','PF pequeno'],'Preparação quente com leguminosa, útil quando o apetite está menor.'],
['chicken_veg_soup','🍲','Sopa de legumes + frango preparada no local',10,18,['Rua','Faculdade','Trabalho'],['Restaurante','Lanchonete'],false,'pattern',['Pouca fome','Noite longa'],['sopa de legumes + lentilha','caldo de feijão'],'Refeição quente baseada em vegetais e proteína.'],

['pf_chicken','🍛','Arroz + feijão + frango + salada',15,24,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Noite longa','Pós-treino'],['arroz + feijão + peixe','arroz + feijão + ovo'],'Refeição tradicional com cereal, leguminosa, proteína e vegetais.'],
['pf_fish','🐟','Arroz + feijão + peixe + salada',15,28,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'omega',['Sustentação','Noite longa'],['frango + arroz/feijão','sardinha + arroz/feijão'],'Peixe dentro de refeição completa.'],
['pf_egg','🍳','Arroz + feijão + ovo + legumes',15,20,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Econômico'],['arroz + lentilha + ovo','cuscuz + feijão + ovo'],'Alternativa econômica com leguminosa e ovo.'],
['pf_beef','🥩','Arroz + feijão + carne + dois vegetais',15,27,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Noite longa'],['frango + arroz/feijão','ovo + arroz/feijão'],'Refeição completa; o app não precisa priorizar carne vermelha diariamente.'],
['rice_lentil_egg','🍛','Arroz + lentilha + ovo + salada',15,22,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Vegetal','Econômico'],['arroz + feijão + ovo','grão-de-bico + arroz + legumes'],'Cereal + leguminosa + ovo + vegetais.'],
['veg_plate_chickpea','🥗','Arroz + grão-de-bico + legumes + folhas',15,23,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'microbiota',['Sustentação','Vegetal'],['arroz + lentilha + legumes','feijão + arroz + vegetais'],'Refeição vegetal com leguminosa.'],
['sardine_plate','🐟','Sardinha + arroz + feijão + salada',15,25,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'omega',['Sustentação','Noite longa'],['peixe grelhado + arroz/feijão','frango + arroz/feijão'],'Peixe, leguminosa, cereal e vegetais.'],
['wholepasta_chicken','🍝','Macarrão + molho de tomate + frango + legumes',15,25,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Pós-treino'],['massa + atum + tomate','arroz + feijão + frango'],'Massa simples combinada a proteína e vegetais.'],
['pasta_tuna','🍝','Macarrão + atum + tomate + legumes',15,26,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'omega',['Sustentação','Pós-treino'],['massa + frango','arroz + peixe'],'Peixe + cereal + vegetais.'],
['moqueca_fish','🐟','Moqueca de peixe + arroz + salada',20,32,['Rua'],['Restaurante'],false,'omega',['Sustentação'],['peixe grelhado + arroz','ensopado de peixe + legumes'],'Preparação regional; composição e teor de gordura/sódio variam.'],
['selfservice_veg','🥗','Self-service: arroz + feijão + 3 vegetais + ovo',15,24,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Econômico','Vegetal'],['arroz + lentilha + vegetais','prato vegetariano do dia'],'Estratégia flexível usando a oferta real do buffet.'],

['home_oatmeal','🥣','Mingau de aveia + banana + canela',8,7,['Casa'],['Qualquer'],false,'microbiota',['Pouca fome','Doce','Econômico'],['iogurte + aveia + banana','overnight oats'],'Aveia + fruta em preparação caseira simples.'],
['home_overnight','🥣','Overnight oats: aveia + iogurte + fruta',5,10,['Casa'],['Qualquer'],false,'microbiota',['Pouca fome','Noite longa'],['mingau de aveia','iogurte + aveia + fruta'],'Pode ser preparado com antecedência para manhãs corridas.'],
['home_sweetpotato_egg','🍠','Batata-doce + ovos + tomate',15,10,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Pós-treino','Econômico'],['mandioca + ovo','cuscuz + ovo'],'Tubérculo + ovo + vegetal.'],
['home_cassava_egg','🍠','Mandioca/aipim + ovos + salada',18,11,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Econômico'],['batata-doce + ovo','cuscuz + ovo'],'Raiz/tubérculo + proteína + vegetais.'],
['home_cassava_chicken','🍗','Mandioca/aipim + frango + legumes',20,15,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Pós-treino'],['batata-doce + frango','arroz + feijão + frango'],'Refeição caseira com fonte de carboidrato, proteína e vegetais.'],
['home_ricebeans_sardine','🐟','Arroz + feijão + sardinha + couve',20,15,['Casa'],['Qualquer'],false,'omega',['Sustentação','Econômico'],['arroz + feijão + ovo','arroz + feijão + peixe'],'Refeição brasileira com peixe e vegetal folhoso.'],
['home_lentil_rice','🫘','Arroz + lentilha + legumes',20,10,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal','Econômico'],['arroz + feijão + legumes','grão-de-bico + arroz'],'Cereal + leguminosa + vegetais.'],
['home_chickpea_veg','🫘','Grão-de-bico + arroz + legumes',20,12,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal'],['lentilha + arroz','feijão + arroz + legumes'],'Refeição vegetal rica em fibras e proteína de leguminosa.'],
['home_bean_soup_egg','🥣','Sopa de feijão + legumes + ovo',20,10,['Casa'],['Qualquer'],false,'pattern',['Pouca fome','Econômico','Noite longa'],['caldo de feijão + pão','sopa de lentilha'],'Preparação caseira com leguminosa e ovo.'],
['home_banana_pancake','🥞','Panqueca de banana + ovo + aveia',10,8,['Casa'],['Qualquer'],false,'regularity',['Doce','Pós-treino','Econômico'],['aveia + banana + iogurte','pão + ovo + fruta'],'Preparação simples sem depender de açúcar adicionado.'],
['home_avocado_oats','🥑','Abacate + aveia + fruta',4,9,['Casa'],['Qualquer'],false,'pattern',['Pouca fome','Doce'],['iogurte + fruta + aveia','banana + castanhas'],'Fruta rica em gordura insaturada combinada a cereal e outra fruta.'],
['home_hummus_sandwich','🥪','Pão + homus + tomate + folhas',8,10,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal','Econômico'],['pasta de feijão + pão','sanduíche de ovo'],'Leguminosa em formato de sanduíche caseiro.'],
['home_tofu_veg','🥗','Tofu + arroz + legumes',18,16,['Casa'],['Qualquer'],false,'pattern',['Sustentação','Vegetal'],['grão-de-bico + arroz','lentilha + arroz'],'Alternativa proteica vegetal quando faz parte das preferências do estudante.'],
['home_sardine_sandwich','🥪','Sanduíche caseiro de sardinha + tomate',8,10,['Casa'],['Qualquer'],false,'omega',['Sustentação','Econômico'],['atum + pão','ovo + pão + tomate'],'Peixe de baixo custo em preparação simples.'],
['home_pasta_sardine','🍝','Macarrão + sardinha + tomate + legumes',20,13,['Casa'],['Qualquer'],false,'omega',['Sustentação','Econômico'],['massa + atum','arroz + feijão + sardinha'],'Cereal + peixe + vegetais em refeição caseira.'],
['home_yogurt_cocoa_banana','🍫','Iogurte natural + banana + cacau + aveia',4,10,['Casa'],['Qualquer'],false,'mindful',['Doce','Pouca fome'],['banana + iogurte','aveia + fruta'],'Opção doce baseada em fruta, lácteo e cereal, com cacau como bioativo alimentar.'],
['home_green_salad_egg','🥬','Salada de folhas + feijão-fradinho + ovo + mandioca',20,13,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal'],['grão-de-bico + salada + ovo','arroz + feijão + salada'],'Folhas, leguminosa, ovo e raiz/tubérculo.']
].forEach(x=>addFood(...x,[
  'A composição exata deve vir da TBCA/IBGE na versão conectada ao banco.',
  'A relação neuroquímica é educativa e não equivale a efeito terapêutico.'
]));

[
['orange_cheese','🍊','Laranja + queijo minas',2,13,['Rua','Faculdade','Trabalho'],['Mercado','Cantina','Cafeteria'],true,'regularity',['Pouca fome','Econômico'],['tangerina + queijo','fruta + iogurte'],'Fruta cítrica + pequena porção de queijo.'],
['guava_nuts','🍈','Goiaba + castanhas sem sal',2,11,['Rua','Faculdade','Trabalho'],['Mercado','Cantina'],true,'pattern',['Pouca fome','Econômico'],['banana + amendoim','maçã + castanhas'],'Fruta + oleaginosa, portátil e simples.'],
['yogurt_chia_fruit','🥣','Iogurte natural + chia + fruta',3,15,['Rua','Faculdade','Trabalho','Casa'],['Mercado','Cafeteria','Cantina','Qualquer'],true,'microbiota',['Pouca fome','Noite longa'],['iogurte + aveia + fruta','fruta + castanhas'],'Lácteo fermentado, fruta e semente.'],
['milk_peanuts','🥛','Leite UHT + amendoim sem sal',2,10,['Rua','Faculdade','Trabalho'],['Mercado','Conveniência','Cantina'],true,'regularity',['Pouca fome','Econômico'],['leite + banana','iogurte + castanhas'],'Combinação sem preparo, com proteína e oleaginosa.'],
['corn_cheese','🌽','Milho cozido + queijo minas',5,13,['Rua','Faculdade'],['Lanchonete','Cantina','Mercado'],true,'regularity',['Sustentação','Econômico'],['cuscuz + queijo','milho + ovo'],'Cereal + fonte proteica em opção simples.'],
['fruit_oats_yogurt_cup','🥣','Pote de fruta + aveia + iogurte natural',3,16,['Rua','Faculdade','Trabalho'],['Cafeteria','Mercado','Cantina'],true,'microbiota',['Pouca fome','Doce'],['salada de frutas + iogurte','iogurte + aveia'],'Opção montada pronta, com fruta, cereal e fermentado.'],
['ricotta_tomato_bread','🥪','Pão + ricota + tomate',5,15,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pouca fome'],['queijo minas + pão + tomate','ovo + pão + tomate'],'Sanduíche simples preparado no local.'],
['egg_tomato_bread','🥪','Pão + ovos mexidos + tomate',7,16,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação','Pós-treino'],['cuscuz + ovos','tapioca + ovo'],'Preparação de padaria com ovo e vegetal.'],
['tapioca_tuna','🫓','Tapioca + atum + tomate',8,19,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'omega',['Sustentação','Pós-treino'],['tapioca + frango','pão + atum'],'Peixe + base de mandioca em preparação feita na hora.'],
['tapioca_ricotta','🫓','Tapioca + ricota + folhas',8,17,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'regularity',['Sustentação'],['tapioca + queijo','pão + ricota'],'Alternativa sem carne, preparada no local.'],
['couscous_sardine','🌽','Cuscuz + sardinha + tomate',9,17,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'omega',['Sustentação','Econômico'],['cuscuz + ovo','pão + sardinha'],'Opção regional com peixe.'],
['couscous_tuna','🌽','Cuscuz + atum + tomate',9,18,['Rua','Faculdade','Trabalho'],['Padaria','Lanchonete','Cantina'],false,'omega',['Sustentação'],['cuscuz + frango','pão + atum'],'Cereal de milho + peixe.'],
['coffee_couscous_egg','☕','Café + cuscuz + ovo',10,16,['Rua','Faculdade','Trabalho'],['Padaria','Cantina','Lanchonete'],false,'regularity',['Sustentação','Estudo'],['descafeinado + cuscuz + ovo','cuscuz + ovo + água'],'Refeição comum com cafeína; horário e sono devem ser considerados.'],
['coffee_tapioca_cheese','☕','Café + tapioca + queijo',10,17,['Rua','Faculdade','Trabalho'],['Padaria','Cantina','Cafeteria'],false,'regularity',['Sustentação','Estudo'],['descafeinado + tapioca','tapioca + queijo + água'],'Opção de cafeteria/padaria com cafeína contextualizada.'],
['pf_omelet','🍳','Arroz + feijão + omelete + salada',15,22,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Econômico'],['arroz + feijão + ovo','arroz + lentilha + omelete'],'Refeição completa com cereal, leguminosa e ovo.'],
['pf_chicken_stew','🍲','Frango ensopado + arroz + feijão + legumes',18,25,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'pattern',['Sustentação','Noite longa'],['frango grelhado + arroz/feijão','peixe ensopado + arroz'],'Preparação feita na hora com base tradicional.'],
['pf_fish_stew','🐟','Peixe ensopado + arroz + legumes',18,28,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'omega',['Sustentação'],['peixe grelhado + arroz','moqueca + arroz'],'Peixe em preparação quente com cereal e vegetais.'],
['bean_salad_plate','🥗','Salada de feijão-fradinho + arroz + ovo + folhas',15,22,['Rua','Faculdade','Trabalho'],['Restaurante'],false,'microbiota',['Sustentação','Econômico'],['grão-de-bico + arroz + folhas','arroz + feijão + ovo'],'Leguminosa, cereal, ovo e folhas.'],
['lentil_soup_rice','🥣','Sopa de lentilha + pequena porção de arroz',15,18,['Rua','Faculdade','Trabalho'],['Restaurante','Lanchonete'],false,'microbiota',['Pouca fome','Noite longa','Vegetal'],['sopa de feijão','sopa de legumes + frango'],'Preparação quente baseada em leguminosa.'],
['pumpkin_chicken_soup','🎃','Creme/sopa de abóbora + frango',15,19,['Rua','Faculdade','Trabalho'],['Restaurante','Lanchonete'],false,'pattern',['Pouca fome','Noite longa'],['sopa de legumes + frango','abóbora + lentilha'],'Preparação quente com vegetal e proteína.'],
['home_oat_apple','🥣','Aveia + maçã + canela + iogurte/leite',8,9,['Casa'],['Qualquer'],false,'microbiota',['Pouca fome','Doce','Econômico'],['aveia + banana','overnight oats'],'Cereal integral + fruta + lácteo.'],
['home_avocado_egg_bread','🥑','Pão + abacate + ovo',10,11,['Casa'],['Qualquer'],false,'pattern',['Sustentação','Pós-treino'],['pão + ovo + tomate','abacate + aveia + fruta'],'Gordura insaturada + proteína + cereal.'],
['home_pumpkin_beans','🎃','Abóbora + feijão + arroz + couve',20,10,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal','Econômico'],['arroz + lentilha + legumes','feijão + mandioca + couve'],'Refeição vegetal tradicional com leguminosa e folhas.'],
['home_pumpkin_chicken','🎃','Abóbora + frango + arroz + salada',20,14,['Casa'],['Qualquer'],false,'pattern',['Sustentação'],['frango + mandioca + legumes','arroz + feijão + frango'],'Vegetal + proteína + cereal.'],
['home_scrambled_cassava','🍳','Ovos mexidos + mandioca/aipim + tomate',15,10,['Casa'],['Qualquer'],false,'regularity',['Sustentação','Econômico'],['batata-doce + ovo','cuscuz + ovo'],'Raiz/tubérculo + ovo + vegetal.'],
['home_smoothie_oats','🥤','Vitamina caseira de banana + aveia + leite/iogurte',5,9,['Casa'],['Qualquer'],false,'regularity',['Pouca fome','Pós-treino'],['iogurte + banana + aveia','fruta + leite'],'Preparação doméstica com fruta, cereal e fonte proteica.'],
['home_bean_cassava_salad','🫘','Feijão + mandioca + salada + ovo',20,11,['Casa'],['Qualquer'],false,'pattern',['Sustentação','Econômico'],['arroz + feijão + ovo','lentilha + mandioca + legumes'],'Leguminosa + raiz + vegetal + ovo.'],
['home_lentil_egg_salad','🫘','Lentilha + ovo + salada + arroz',20,12,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Econômico'],['feijão + ovo + arroz','grão-de-bico + ovo + salada'],'Leguminosa + ovo + cereal + vegetais.'],
['home_chickpea_egg','🫘','Grão-de-bico + ovo + tomate + folhas',15,12,['Casa'],['Qualquer'],false,'microbiota',['Sustentação','Vegetal'],['lentilha + ovo','homus + pão + tomate'],'Leguminosa + ovo + vegetais.'],
['home_mashed_beans_bread','🥪','Pasta de feijão temperada + pão + tomate',10,7,['Casa'],['Qualquer'],false,'microbiota',['Econômico','Pouca fome'],['homus + pão','ovo + pão + tomate'],'Forma simples de usar leguminosa em lanche caseiro.'],
['home_fruit_nuts_yogurt','🥣','Fruta + castanhas + iogurte natural',3,11,['Casa'],['Qualquer'],false,'pattern',['Pouca fome','Doce'],['iogurte + aveia + fruta','banana + amendoim'],'Fruta + oleaginosa + lácteo.']
].forEach(x=>addFood(...x,[
  'Perfil qualitativo: valores exatos de nutrientes devem ser importados da TBCA/IBGE.',
  'Via neuroquímica não equivale a promessa de efeito psicológico.'
]));


/* ==========================================================================
   6. NAVEGAÇÃO E EVENTOS DE INTERFACE
   ========================================================================== */
function go(id,btn){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.nav-btn,.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.target===id));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.mood').forEach(b=>b.addEventListener('click',()=>{b.parentElement.querySelectorAll('.mood').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.mood=b.dataset.mood;}));
document.querySelectorAll('.option-grid').forEach(g=>g.querySelectorAll('.option').forEach(b=>b.addEventListener('click',()=>{g.querySelectorAll('.option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');const group=g.dataset.group;state[group]=['time','budget'].includes(group)?Number(b.dataset.value):b.dataset.value;})));


/* ==========================================================================
   7. CHECK-IN
   ========================================================================== */
function saveCheckin(){
  const hunger=Number(document.getElementById('hunger').value),energy=Number(document.getElementById('energy').value),sleep=document.getElementById('sleep').value;
  state.patternAlert=document.getElementById('patternAlert').value;
  state.riskLevel=riskFromAlert(state.patternAlert);
  const now=new Date().toISOString();const wasEditing=!!state.editingCheckinId;
  if(wasEditing){
    const i=state.checkins.findIndex(x=>x.id===state.editingCheckinId);
    if(i>=0)state.checkins[i]={...state.checkins[i],mood:state.mood,hunger,energy,sleep,patternAlert:state.patternAlert,riskLevel:state.riskLevel,updatedAt:now};
  }else{
    state.checkins.push({id:'ci_'+Date.now(),timestamp:now,updatedAt:null,mood:state.mood,hunger,energy,sleep,patternAlert:state.patternAlert,riskLevel:state.riskLevel});
  }
  persistUserData();renderEditableData();renderTestChecklist();
  const box=document.getElementById('checkinResult');box.style.display='block';
  const alerts={
    lowintake:{title:'Vale conversar com um nutricionista ou médico',text:'Passar longos períodos ou dias com ingestão muito reduzida merece avaliação individual, principalmente quando se repete ou traz sintomas físicos.'},
    losscontrol:{title:'Considere apoio de nutricionista e psicólogo',text:'Episódios repetidos com sensação de perda de controle merecem avaliação do contexto, frequência e impacto. O app evita tratar isso como falta de disciplina.'},
    compensation:{title:'Recomendamos avaliação profissional antes de dicas alimentares',text:'Práticas compensatórias após comer merecem cuidado especializado. Nesta situação, o protótipo suspende recomendações automáticas de alimentos e prioriza apoio profissional.'},
    distress:{title:'Seu bem-estar merece cuidado além de uma dica alimentar',text:'Se o sofrimento está interferindo em estudos, sono, alimentação ou atividades diárias, apoio de psicólogo, médico ou serviço de saúde pode ser mais apropriado que uma dica alimentar isolada.'},
    urgent:{title:'Procure apoio humano e atendimento imediato',text:'Se houver risco à sua segurança, procure uma pessoa de confiança e um serviço de urgência/emergência da sua região. O NutriConecta não é ferramenta de crise.'}
  };
  let extra='<div class="safe-card"><strong>Nenhum alerta adicional identificado neste registro.</strong><br><span class="muted">As sugestões continuarão educativas e adaptadas ao contexto.</span></div>';
  if(state.patternAlert!=='none'){const a=alerts[state.patternAlert];extra=`<div class="alert-card"><h3>🤝 ${a.title}</h3><p>${a.text}</p><strong>O aplicativo não transforma esse relato em diagnóstico.</strong></div>`;}
  const action=(state.riskLevel==='red')?'<button class="btn" onclick="openSafety()">Ver orientação de apoio</button>':'<button class="btn" onclick="go(\'eat\');findFoods()">Ver sugestão para agora</button>';
  box.innerHTML=`<h3>${wasEditing?'Check-in atualizado ✓':'Check-in registrado ✓'}</h3><p>Você relatou <strong>${state.mood}</strong>, fome <strong>${hunger}/5</strong>, energia <strong>${energy}/5</strong> e sono <strong>${sleep.toLowerCase()}</strong>.</p><div class="callout">Esses dados ajudam a contextualizar sugestões. Eles não representam diagnóstico.</div>${extra}<div style="margin-top:14px">${action}</div>`;
  state.editingCheckinId=null;document.getElementById('checkinSaveBtn').textContent='Registrar check-in';document.getElementById('checkinCancelBtn').style.display='none';document.getElementById('checkinEditBanner').style.display='none';
  renderPsyMap();toast(wasEditing?'Check-in atualizado':'Check-in registrado');
}


/* ==========================================================================
   8. RECOMENDAÇÃO DE ALIMENTOS
   ========================================================================== */
function venueCompatible(f){
  if(state.place==='Casa') return f.places.includes('Casa');
  if(!f.places.includes(state.place)) return false;
  return state.venue==='Qualquer' || f.venues.includes(state.venue);
}
function compatibilityScore(f){
  const p=Object.keys(state.profile||{}).length?state.profile:getProfile();
  let score=f.score;
  if(f.places.includes(state.place))score+=4;
  if(state.venue!=='Qualquer'&&f.venues.includes(state.venue))score+=5;
  if(state.need!=='Qualquer'&&f.needTags.includes(state.need))score+=6;
  if(state.need==='Econômico'&&f.cost<=10)score+=4;
  if(state.need==='Pouca fome'&&f.time<=3)score+=2;
  if(state.need==='Estresse'&&['mindful','regularity','pattern'].includes(f.axis))score+=2;
  if(state.need==='Doce'&&['mindful','pattern','microbiota'].includes(f.axis))score+=2;
  if(p.longGaps==='Quase todos os dias'&&f.portable)score+=2;
  if(p.foodInsecurity==='Às vezes'&&f.cost<=10)score+=2;
  if(p.foodInsecurity==='Frequentemente'&&f.cost<=10)score+=4;
  if(p.structure==='Sem estrutura de preparo'&&state.place!=='Casa'&&f.time>10)score-=2;
  if(state.time<=5&&f.time<=5)score+=3;
  const np=foodNeuroProfile(f);
  if(np.keys.includes('caffeine')&&(state.period==='Noite'||state.period==='Madrugada'))score-=12;
  if(np.keys.includes('caffeine')&&(p.caffeine==='5 ou mais'))score-=7;
  if(np.keys.includes('caffeine')&&(p.caffeine==='3–4 porções'))score-=3;
  return Math.max(58,Math.min(98,score));
}
function buildReasons(f){
  const r=[];
  r.push(`É factível em ${state.place.toLowerCase()}${state.venue!=='Qualquer'?' usando '+state.venue.toLowerCase():''}.`);
  r.push(`Cabe em até ${state.time} minutos, no orçamento selecionado e foi contextualizada para o período ${state.period.toLowerCase()}.`);
  if(state.need!=='Qualquer'&&f.needTags.includes(state.need))r.push(`Foi marcada como compatível com o objetivo contextual “${state.need}”.`);
  if(f.portable)r.push('É portátil e não depende de preparo pelo estudante.');
  if(state.place==='Rua')r.push('No modo Rua, o app exclui receitas domésticas e prioriza compra pronta ou preparo pelo estabelecimento.');
  r.push('A base oficial favorece alimentos in natura/minimamente processados e refeições feitas na hora, quando possível.');
  return r;
}
function findFoods(){
  const box=document.getElementById('foodResults');
  if(state.riskLevel==='red'){
    box.innerHTML=`<div class="blocked-reco"><h3>🤝 Neste momento, o apoio profissional vem antes da recomendação alimentar</h3><p>Seu último registro contém um sinal que o protótipo trata como fora do escopo de uma dica automatizada. Em vez de ranquear alimentos, o NutriConecta orienta procurar suporte qualificado.</p><button class="btn" onclick="openSafety()">Ver orientação de apoio</button></div>`;return;
  }
  let results=foods.filter(f=>venueCompatible(f)&&f.time<=state.time&&f.cost<=state.budget);
  if(state.need!=='Qualquer'){
    const tagged=results.filter(f=>f.needTags.includes(state.need));
    if(tagged.length>=3)results=tagged;
  }
  results=results.map(f=>({...f,adjusted:compatibilityScore(f)})).sort((a,b)=>b.adjusted-a.adjusted);
  if(!results.length){box.innerHTML='<div class="card"><h3>Nenhuma opção factível com todos os filtros</h3><p class="muted">Tente selecionar “Qualquer” tipo de local ou ampliar tempo/orçamento. O app prefere dizer que não encontrou do que sugerir algo impossível para o seu contexto.</p></div>';return;}
  const yellow=state.riskLevel!=='green'?'<div class="soft-warning"><strong>Seu check-in merece atenção adicional.</strong> As opções abaixo continuam educativas, mas o app também recomenda conversar com um profissional qualificado se esse padrão estiver se repetindo ou trazendo prejuízo.</div>':'';
  const stressNote=state.need==='Estresse'?'<div class="soft-warning"><strong>Estresse:</strong> o NutriConecta não procura um “alimento antiestresse”. Ele prioriza uma escolha executável, alimentação adequada e menor dependência de ultraprocessados; o Ministério da Saúde também recomenda reduzir cafeína no cuidado de adultos com ansiedade.</div>':'';
  const sweetNote=state.need==='Doce'?'<div class="soft-warning"><strong>Vontade de doce:</strong> o objetivo não é proibir doces. O app oferece opções estruturadas e convida a perceber fome, contexto e emoção, porque o artigo descreve associações entre ansiedade/comer emocional e desejo por doces sem estabelecer causalidade individual.</div>':'';
  box.innerHTML=yellow+stressNote+sweetNote+`<div class="section-title"><h2>${results.length} opções factíveis</h2><span class="muted">${state.place}${state.venue!=='Qualquer'?' • '+state.venue:''} • ${state.period} • ${state.time} min • até R$${state.budget}</span></div><div class="filter-summary"><span class="source-badge">MS</span><span class="source-badge who">OMS</span><span class="source-badge article">Psiconutrição</span></div>`+results.slice(0,12).map((f,i)=>`<div class="card" style="margin-bottom:12px"><div class="reco"><div class="food-icon">${f.icon}</div><div><div class="muted">${i===0?'⭐ Mais compatível':'Alternativa'}</div><h3>${f.title}</h3><div class="tags"><span class="pill">⏱ ${f.time} min</span><span class="pill">💰 ~R$${f.cost}</span>${f.portable?'<span class="pill">🎒 Portátil</span>':''}</div><div class="source-badges"><span class="source-badge">MS</span><span class="source-badge who">OMS</span></div><div class="notice">Psiconutrição: ${f.psych.label}</div></div><div class="reco-action"><div class="score">${f.adjusted}% compatível</div><button class="btn secondary" onclick="showReco('${f.id}')">Ver detalhes</button></div></div></div>`).join('')+`<div class="context-note">Custos são apenas faixas ilustrativas do protótipo e variam por cidade/estabelecimento. No produto real, o ideal é usar categorias de custo ou preços locais atualizados.</div>`;
}
function showReco(id){sessionStorage.setItem('nutriconecta_viewed_reco','1');renderTestChecklist();
  const f=foods.find(x=>x.id===id)||foods[0];
  document.getElementById('recoIcon').textContent=f.icon;
  document.getElementById('recoTitle').textContent=f.title;
  document.getElementById('recoScore').textContent=compatibilityScore(f)+'% compatível';
  document.getElementById('recoTags').innerHTML=`<span class="pill">⏱ ${f.time} min</span><span class="pill">💰 ~R$${f.cost}</span>${f.portable?'<span class="pill">🎒 Portátil</span>':''}<span class="pill">📍 ${state.place}</span>`;
  document.getElementById('recoReasons').innerHTML=buildReasons(f).map(r=>'<li>'+r+'</li>').join('');
  document.getElementById('recoSubs').innerHTML=f.subs.map(s=>'<span class="pill">↔ '+s+'</span>').join('');
  document.getElementById('profileInfluence').innerHTML=profileInfluenceHTML(f);
  document.getElementById('officialBasis').innerHTML=`<div class="source-badges"><span class="source-badge">Ministério da Saúde</span><span class="source-badge who">OMS</span></div><p><strong>Como a base oficial entra aqui:</strong> ${f.official}</p><p class="notice">As diretrizes oficiais sustentam a qualidade do padrão alimentar e a escolha de alimentos/locais. Elas não dizem que este alimento trata um sintoma psicológico.</p>`;
  document.getElementById('psychBenefit').innerHTML=`<div class="evidence-level">🔬 ${f.psych.label}</div><p><strong>O que esta opção oferece:</strong> ${f.psych.offer}</p><p><strong>Possível conexão com o bem-estar:</strong> ${f.psych.connection}</p><p><strong>Limite da evidência:</strong> ${f.psych.limit}</p><div class="citation-box"><strong>Referências do artigo relacionadas a esta lógica:</strong> ${f.psych.refs||'Base temática do artigo'}</div>`;
  document.getElementById('neuroBenefit').innerHTML=neuroHTML(f);
  document.getElementById('recoTips').innerHTML=f.tips.map(t=>`<div class="tip">💡 ${t}</div>`).join('');
  go('reco');
}


/* ==========================================================================
   9. PERFIL E MAPA PSICONUTRICIONAL
   ========================================================================== */
function getProfile(){
  const val=id=>document.getElementById(id)?.value||'';
  return {
    shift:val('pShift'),commute:val('pCommute'),structure:val('pStructure'),foodAccess:val('pFoodAccess'),budget:val('pBudget'),
    longGaps:val('pLongGaps'),sweet:val('pSweetCraving'),emotional:val('pEmotionalEating'),sleep:val('pSleep'),caffeine:val('pCaffeine'),activity:val('pActivity'),
    foodInsecurity:val('pFoodInsecurity'),stress:val('pStressImpact'),hungerAwareness:val('pHungerAwareness'),satietyAwareness:val('pSatietyAwareness'),distracted:val('pDistracted'),
    guilt:val('pGuilt'),lossControl:val('pLossControl'),compensation:val('pCompensation')
  };
}
function statusFor(kind,p){
  if(kind==='routine') return p.longGaps==='Quase todos os dias'?['Prioridade de organização','priority',82]:p.longGaps==='Alguns dias na semana'?['Merece observar','observe',58]:['Contexto estável','stable',28];
  if(kind==='sleep') return p.sleep==='Menos de 5 h'?['Merece atenção','priority',82]:p.sleep==='5–7 h'?['Merece observar','observe',58]:['Contexto estável','stable',30];
  if(kind==='emotion') return (p.emotional==='Frequentemente'||p.guilt==='Frequentemente')?['Merece atenção','priority',82]:p.emotional==='Às vezes'?['Contextual','observe',55]:['Pouco frequente','stable',30];
  if(kind==='signals') return (p.hungerAwareness==='Tenho bastante dificuldade'||p.satietyAwareness==='Tenho bastante dificuldade')?['Explorar sinais','observe',68]:['Percepção razoável','stable',38];
  if(kind==='stress') return p.stress==='Muitos dias'?['Merece atenção','priority',82]:p.stress==='Alguns dias'?['Merece observar','observe',58]:['Pouco impacto','stable',28];
  if(kind==='caffeine') return p.caffeine==='5 ou mais'?['Consumo elevado relatado','priority',86]:p.caffeine==='3–4 porções'?['Vale observar','observe',62]:['Uso baixo/moderado','stable',35];
  if(kind==='access') return p.foodInsecurity==='Frequentemente'?['Barreira importante','priority',88]:p.foodInsecurity==='Às vezes'?['Barreira ocasional','observe',62]:['Acesso relatado estável','stable',30];
  if(kind==='relation') return (p.lossControl==='Frequentemente'||p.compensation==='Às vezes'||p.compensation==='Frequentemente')?['Priorizar avaliação profissional','priority',95]:p.lossControl==='Às vezes'?['Vale avaliação','observe',72]:['Sem sinal destacado','stable',30];
  return ['Contextual','info',50];
}
function mapCard(icon,title,status,cls,bar,reported,action,science){return `<div class="map-domain"><div class="domain-head"><h3>${icon} ${title}</h3><span class="status ${cls}">${status}</span></div><div class="domain-bar"><span style="width:${bar}%"></span></div><p><strong>Você informou:</strong> ${reported}</p><p><strong>O app fará:</strong> ${action}</p><p class="notice"><strong>Base conceitual:</strong> ${science}</p></div>`;}
function renderPsyMap(){
  const p=getProfile();state.profile=p;
  const r=statusFor('routine',p),s=statusFor('sleep',p),e=statusFor('emotion',p),sig=statusFor('signals',p),st=statusFor('stress',p),c=statusFor('caffeine',p),a=statusFor('access',p),rel=statusFor('relation',p);
  const dom=document.getElementById('mapDomains');if(!dom)return;
  dom.innerHTML=[
    mapCard('🍽️','Regularidade alimentar',...r,`Intervalos longos: ${p.longGaps||'não informado'}.`,'Identificar janelas realistas e priorizar opções portáteis nos dias críticos.','O artigo destaca rotina e condições de vida como parte da organização alimentar.'),
    mapCard('😴','Sono & energia',...s,`Sono médio: ${p.sleep||'não informado'}.`,'Evitar prometer “alimento para energia mental” e adaptar praticidade, cafeína e planejamento.','Sono pode modificar associações entre estado emocional e comportamento alimentar; não é diagnóstico psicológico.'),
    mapCard('💭','Comer emocional',...e,`Comer em resposta a emoções: ${p.emotional||'não informado'}; vontade de doce no estresse: ${p.sweet||'não informado'}.`,'Oferecer observação sem julgamento e conteúdos sobre regulação emocional; encaminhar se houver prejuízo importante.','O artigo descreve associações entre estresse, ansiedade e comer emocional, inclusive em universitários brasileiros.'),
    mapCard('🫶','Fome & saciedade',...sig,`Percepção de fome: ${p.hungerAwareness||'não informado'}; saciedade: ${p.satietyAwareness||'não informado'}.`,'Usar pausas de percepção e linguagem de alimentação intuitiva sem transformar isso em escala clínica.','Comer intuitivo envolve sinais internos e relação menos rígida com a comida; constructos não equivalem a diagnóstico.'),
    mapCard('🧠','Estresse percebido',...st,`Impacto do estresse: ${p.stress||'não informado'}.`,'Ajustar dicas à rotina e recomendar apoio profissional quando houver sofrimento persistente ou prejuízo funcional.','A relação dieta–estresse é bidirecional; alimentação não deve ser apresentada como tratamento universal.'),
    mapCard('☕','Cafeína & estimulantes',...c,`Consumo informado: ${p.caffeine||'não informado'}.`,'Considerar horário e quantidade nas dicas, sem atribuir sintomas automaticamente à cafeína.','Sensibilidade individual e contexto importam; mecanismos não autorizam inferência clínica individual.'),
    mapCard('🛒','Acesso & contexto',...a,`Dificuldade de acesso: ${p.foodInsecurity||'não informado'}; estrutura: ${p.structure||'não informado'}.`,'Priorizar custo, disponibilidade e equipamentos reais antes de “otimizar” nutrientes.','Fatores socioeconômicos e estilo de vida podem se relacionar tanto à dieta quanto à saúde mental.'),
    mapCard('🤝','Relação com a comida & segurança',...rel,`Perda de controle: ${p.lossControl||'não informado'}; compensação: ${p.compensation||'não informado'}.`,'Suspender ou reduzir automação quando necessário e orientar procura de profissional qualificado.','Rastreamento e autorrelato não substituem confirmação clínica; instrumentos medem constructos específicos.')
  ].join('');

  let flags=[];
  if(p.longGaps==='Quase todos os dias')flags.push('regularidade alimentar');
  if(p.sleep==='Menos de 5 h')flags.push('sono');
  if(p.stress==='Muitos dias')flags.push('estresse percebido');
  if(p.emotional==='Frequentemente')flags.push('comer emocional');
  if(p.foodInsecurity==='Frequentemente')flags.push('acesso a alimentos');
  if(p.lossControl==='Frequentemente'||p.compensation==='Às vezes'||p.compensation==='Frequentemente')flags.push('relação com a comida');
  document.getElementById('mapInsight').innerHTML=flags.length?`<p>As dimensões que mais merecem atenção neste perfil são <strong>${flags.join(', ')}</strong>. Isso significa apenas que o app deve adaptar melhor as orientações — não que exista um transtorno.</p>`:`<p>O perfil demonstrativo não concentra sinais em uma única dimensão. O app continuará priorizando organização, variedade e praticidade.</p>`;
  let actions=[];
  if(p.longGaps!=='Raramente')actions.push('Planejar janelas alimentares em dias longos.');
  if(p.sleep==='Menos de 5 h'||p.sleep==='5–7 h')actions.push('Cruzar sono, energia e uso de cafeína sem fazer inferência causal.');
  if(p.emotional!=='Raramente')actions.push('Oferecer check-ins de fome, vontade específica e emoção, sem julgamento.');
  if(p.foodInsecurity!=='Não')actions.push('Priorizar alternativas econômicas e acessíveis.');
  if(p.lossControl==='Frequentemente'||p.compensation==='Às vezes'||p.compensation==='Frequentemente')actions.push('Priorizar recomendação de avaliação profissional e reduzir automação alimentar.');
  document.getElementById('mapActions').innerHTML='<ul class="list">'+(actions.length?actions:['Manter personalização contextual e educação baseada em evidências.']).map(x=>`<li>${x}</li>`).join('')+'</ul>';
  if(document.getElementById('homeMapRoutine'))document.getElementById('homeMapRoutine').textContent=r[0];
  if(document.getElementById('homeMapSleep'))document.getElementById('homeMapSleep').textContent=s[0];
  if(document.getElementById('homeMapEmotion'))document.getElementById('homeMapEmotion').textContent=e[0];
  if(document.getElementById('homeMapAccess'))document.getElementById('homeMapAccess').textContent=a[0];
  if(p.lossControl==='Frequentemente'||p.compensation==='Às vezes'||p.compensation==='Frequentemente')state.riskLevel='red';
}
function saveProfile(){
  const pn=document.getElementById('pName');if(pn&&pn.value.trim()){state.tester.name=pn.value.trim();}
  renderPsyMap();
  const p=state.profile;
  const high=(p.compensation==='Às vezes'||p.compensation==='Frequentemente'||p.lossControl==='Frequentemente');
  const moderate=(p.lossControl==='Às vezes'||p.guilt==='Frequentemente'||p.foodInsecurity==='Frequentemente'||p.stress==='Muitos dias');
  if(high){state.riskLevel='red';toast('Perfil salvo — orientação profissional priorizada');openSafety();}
  else if(moderate){if(state.riskLevel==='green')state.riskLevel='orange';toast('Perfil salvo — há um ponto que merece apoio adicional');go('psyMap');}
  else {toast('Perfil salvo e mapa atualizado');go('psyMap');}
  findFoods();persistUserData();renderTesterUI();
}
function profileInfluenceHTML(f){
  const p=Object.keys(state.profile||{}).length?state.profile:getProfile();
  let points=[];
  if(p.longGaps==='Alguns dias na semana'||p.longGaps==='Quase todos os dias')points.push('Você relatou intervalos longos entre refeições; por isso a praticidade e o tempo pesaram mais.');
  if(p.structure==='Sem estrutura de preparo')points.push('Seu acesso a equipamentos limita preparações que dependem de cozinha ou refrigeração.');
  if(p.foodInsecurity==='Às vezes'||p.foodInsecurity==='Frequentemente')points.push('O custo recebe peso maior porque você relatou barreiras de acesso alimentar.');
  if(p.emotional==='Às vezes'||p.emotional==='Frequentemente')points.push('Como emoções aparecem no seu perfil, a tela inclui uma orientação de observação de fome e vontade específica sem atribuir efeito terapêutico ao alimento.');
  if(p.sleep==='Menos de 5 h'||p.sleep==='5–7 h')points.push('Sono reduzido foi considerado como contexto; o app não presume que um alimento corrigirá cansaço ou concentração.');
  if(!points.length)points.push('A escolha foi guiada principalmente por tempo, orçamento, preferências e disponibilidade.');
  return `<ul class="list">${points.map(x=>`<li>${x}</li>`).join('')}</ul><div class="notice"><strong>O que não fazemos:</strong> inferir diagnóstico psicológico a partir das escolhas ou do perfil alimentar.</div>`;
}


/* ==========================================================================
   10. BIBLIOTECA, SEGURANÇA E UTILITÁRIOS DE UI
   ========================================================================== */
function feedback(v){toast('Feedback rápido registrado: '+v);}
const articles={
 oficial:{title:'Como o banco alimentar foi construído',body:'O banco da V4 usa o Guia Alimentar para a População Brasileira e as recomendações da OMS para definir a base alimentar: variedade, alimentos in natura ou minimamente processados, frutas e hortaliças, leguminosas, castanhas/sementes e grãos, além da preferência por refeições feitas na hora fora de casa. A psiconutrição entra depois, como camada explicativa e comportamental.',refs:'Ministério da Saúde — Guia Alimentar para a População Brasileira; OMS — Healthy diet; TBCA/USP-FoRC — composição alimentar (integração quantitativa prevista)'},
 sono:{title:'Sono e comportamento alimentar',body:'O artigo mostra que sono, estresse e comportamento alimentar podem se relacionar e que a duração do sono modificou algumas associações em estudos observacionais. Isso não permite concluir que uma alteração de sono cause um comportamento alimentar específico em cada pessoa.',refs:'Konttinen et al. (2019); Liboredo et al. (2021)'},
 cafeina:{title:'Cafeína, adenosina e alerta',body:'A cafeína é um composto bioativo, não um macro ou micronutriente. Em doses usuais, seu principal mecanismo é antagonizar receptores de adenosina, especialmente A1 e A2A, reduzindo parte do sinal relacionado à sonolência e aumentando o estado de alerta. Isso modula indiretamente circuitos dopaminérgicos e outros. O horário, a dose, a tolerância e a sensibilidade individual importam: maior alerta não substitui sono e pode ser inadequado próximo ao horário de dormir.',refs:'Conteúdo complementar ao artigo: revisões sobre cafeína e adenosina; mecanismo A1/A2A. Não é um eixo principal da revisão anexada.'},
 emocional:{title:'Alimentação emocional',body:'Comer em resposta a emoções não deve ser tratado como falha moral nem como diagnóstico automático. O artigo relaciona comer emocional a estresse, ansiedade e diferentes estratégias de regulação emocional; em universitários brasileiros, há achados sobre desejo por doces, afetividade negativa e comportamento alimentar. O aplicativo deve ajudar a reconhecer contexto sem afirmar causalidade.',refs:'Penaforte et al. (2019); Martins et al. (2021a); Stariolo et al. (2024)'},
 provas:{title:'Alimentação em semana de provas',body:'A revisão destaca que rotina, trabalho/estudo, sono, estresse e condições de vida participam do contexto alimentar. A função “semana de provas” usa essa perspectiva para organizar oportunidades de alimentação, sem alegar melhora cognitiva, pois o artigo ressalta que a evidência sintetizada sobre cognição é menos direta.',refs:'Liboredo et al. (2021); seção 3.9 do artigo'}
};
function openArticle(id){go('library');const a=articles[id];const area=document.getElementById('articleArea');area.style.display='block';area.innerHTML=`<h2>${a.title}</h2><p>${a.body}</p><div class="source"><strong>Referências relacionadas:</strong> ${a.refs||'Ver base científica'}<br><strong>No produto final:</strong> cada cartão deve indicar DOI, delineamento e limitações.</div>`;area.scrollIntoView({behavior:'smooth',block:'start'});}
function openSafety(){document.getElementById('modalContent').innerHTML=`<h2>Quando o NutriConecta recomenda ajuda profissional</h2><p>O aplicativo continua oferecendo educação alimentar em situações cotidianas, mas muda de comportamento quando o relato sugere que uma dica de alimento pode ser insuficiente.</p><ul class="list"><li><strong>Nutricionista:</strong> ingestão persistentemente reduzida, dificuldade de acesso/organização, necessidades alimentares específicas, dúvidas sobre adequação nutricional ou relação alimentar que exija avaliação individual.</li><li><strong>Psicólogo:</strong> sofrimento emocional recorrente, comer emocional com prejuízo relevante, culpa intensa, perda de controle recorrente ou dificuldades de regulação emocional.</li><li><strong>Médico/serviço de saúde:</strong> sintomas físicos importantes, piora rápida do estado geral ou necessidade de avaliação clínica.</li><li><strong>Urgência:</strong> quando a pessoa relata que pode não estar segura, o aplicativo orienta procurar apoio humano e serviço de urgência imediatamente.</li></ul><div class="callout"><strong>Regra central:</strong> rastreamento e autorrelato não são diagnóstico. O encaminhamento existe para aumentar a segurança, não para rotular o estudante.</div>`;document.getElementById('modal').classList.add('open');}
function closeModal(){document.getElementById('modal').classList.remove('open')}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function resetDemo(){if(confirm('Apagar todos os dados deste teste armazenados neste navegador? Esta ação não pode ser desfeita.')){localStorage.removeItem(STORAGE_KEY);location.reload();}}


/* ==========================================================================
   11. MODO DE TESTE EXTERNO E FEEDBACK
   ========================================================================== */
function startExternalTest(){
  const age=document.getElementById('testerAge18');
  const understand=document.getElementById('testerUnderstand');
  if(!age.checked||!understand.checked){toast('Confirme os dois itens para iniciar o teste.');return;}
  state.tester.accepted=true;
  state.tester.name=(document.getElementById('testerName').value||'').trim();
  state.tester.startedAt=state.tester.startedAt||new Date().toISOString();
  if(state.tester.name){const n=document.getElementById('pName');if(n&&!n.value)n.value=state.tester.name;}
  persistUserData();
  document.getElementById('testerWelcome').classList.remove('open');
  renderTesterUI();
  toast('Teste iniciado. Bem-vindo ao NutriConecta!');
}
function renderTesterUI(){
  const name=(state.tester&&state.tester.name)||'';
  const g=document.getElementById('testerGreeting'); if(g)g.textContent=name?`Olá, ${name} 👋`:'Olá 👋';
  const n=document.getElementById('pName'); if(n&&name&&!n.value)n.value=name;
  const fb=state.tester&&state.tester.feedback||{};
  const ids={fbEase:'ease',fbUseful:'useful',fbScience:'science',fbTrust:'trust',fbLiked:'liked',fbConfusing:'confusing',fbMissing:'missing',fbUnrealistic:'unrealistic'};
  Object.entries(ids).forEach(([id,k])=>{const el=document.getElementById(id);if(el&&fb[k]!=null)el.value=fb[k];});
  const w=document.getElementById('fbWouldUse'); if(w)w.checked=!!fb.wouldUse;
  renderTestChecklist();
}
function testSteps(){
  const profileTouched=Object.keys(state.profile||{}).length>0;
  const hydrationTouched=(state.hydration&&state.hydration.updatedAt)||((state.hydration&&state.hydration.cups)||0)>0;
  const viewedReco=sessionStorage.getItem('nutriconecta_viewed_reco')==='1';
  const viewedNeuro=sessionStorage.getItem('nutriconecta_viewed_neuro')==='1';
  return [
    ['Ajustar o perfil',profileTouched],
    ['Registrar ou editar um check-in',(state.checkins||[]).length>0],
    ['Editar a hidratação',!!hydrationTouched],
    ['Buscar uma opção de comida/lanche',viewedReco],
    ['Explorar Neuro-nutrição',viewedNeuro],
    ['Avaliar o protótipo',!!(state.tester&&state.tester.feedback&&state.tester.feedback.savedAt)]
  ];
}
function renderTestChecklist(){
  const html=testSteps().map(([label,done],i)=>`<div class="test-step ${done?'done':''}"><div class="mark">${done?'✓':i+1}</div><div>${label}</div></div>`).join('');
  ['testChecklist','feedbackChecklist'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=html;});
}
function saveTesterFeedback(){
  const pn=document.getElementById('pName');if(pn&&pn.value.trim())state.tester.name=pn.value.trim();
  const f={ease:document.getElementById('fbEase').value,useful:document.getElementById('fbUseful').value,science:document.getElementById('fbScience').value,trust:document.getElementById('fbTrust').value,liked:document.getElementById('fbLiked').value.trim(),confusing:document.getElementById('fbConfusing').value.trim(),missing:document.getElementById('fbMissing').value.trim(),unrealistic:document.getElementById('fbUnrealistic').value.trim(),wouldUse:document.getElementById('fbWouldUse').checked,savedAt:new Date().toISOString()};
  state.tester.feedback=f;persistUserData();renderTestChecklist();toast('Avaliação salva neste navegador.');
}
function testerFeedbackText(){
  const f=(state.tester&&state.tester.feedback)||{};
  const name=(state.tester&&state.tester.name)||'Não informado';
  return `NUTRICONECTA — FEEDBACK DO APLICATIVO WEB\nVersão: HTML 1.0\n\nParticipante/apelido: ${name}\nInício do teste: ${state.tester.startedAt||'não registrado'}\nFeedback salvo: ${f.savedAt||'não salvo'}\nCheck-ins criados: ${(state.checkins||[]).length}\nHidratação atual: ${(state.hydration&&state.hydration.cups)||0}/${(state.hydration&&state.hydration.goal)||6} porções\n\nNOTAS (1 a 5)\nFacilidade: ${f.ease||'-'}\nUtilidade: ${f.useful||'-'}\nClareza científica: ${f.science||'-'}\nConfiança: ${f.trust||'-'}\nUsaria novamente: ${f.wouldUse?'Sim':'Não/Não informado'}\n\nO QUE MAIS GOSTOU\n${f.liked||'-'}\n\nO QUE FICOU CONFUSO\n${f.confusing||'-'}\n\nO QUE SENTIU FALTA\n${f.missing||'-'}\n\nRECOMENDAÇÕES INVIÁVEIS / FORA DA ROTINA\n${f.unrealistic||'-'}\n\nObservação: este arquivo não inclui respostas detalhadas de bem-estar ou conteúdo dos check-ins.`;
}
function downloadTesterFeedback(){
  if(!(state.tester&&state.tester.feedback&&state.tester.feedback.savedAt))saveTesterFeedback();
  const blob=new Blob([testerFeedbackText()],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='feedback_nutriconecta.txt';document.body.appendChild(a);a.click();URL.revokeObjectURL(a.href);a.remove();
}
async function copyTesterFeedback(){
  if(!(state.tester&&state.tester.feedback&&state.tester.feedback.savedAt))saveTesterFeedback();
  try{await navigator.clipboard.writeText(testerFeedbackText());toast('Feedback copiado.');}catch(e){toast('Não foi possível copiar automaticamente; use Baixar feedback.');}
}
function openTestGuide(){
  document.getElementById('modalContent').innerHTML=`<h2>Como usar o NutriConecta</h2><p>Configure seu perfil e use o aplicativo de acordo com sua rotina. Os dados desta versão ficam apenas no navegador.</p><ol class="list"><li>Ajuste seu <strong>Perfil</strong>.</li><li>Faça um <strong>check-in</strong> e depois tente editá-lo.</li><li>Registre e edite a <strong>hidratação</strong>.</li><li>Abra <strong>O que comer?</strong> e teste cenários como rua, faculdade, pouco tempo e orçamento limitado.</li><li>Abra uma recomendação e veja composição e explicações.</li><li>Explore <strong>Neuro-nutrição</strong>.</li><li>Use <strong>Feedback</strong> para registrar sua experiência.</li></ol><div class="callout"><strong>Dica:</strong> ajuste local, tempo, orçamento e estado atual para receber opções mais compatíveis com sua rotina.</div>`;
  document.getElementById('modal').classList.add('open');
}
function initExternalTest(){
  if(!state.tester) state.tester={accepted:true,name:'',startedAt:null,feedback:{}};
  state.tester.accepted=true;
  state.tester.startedAt=state.tester.startedAt||new Date().toISOString();
  renderTesterUI();
}


/* ==========================================================================
   12. INICIALIZAÇÃO
   ========================================================================== */
loadUserData();
initExternalTest();
renderPsyMap();
findFoods();
renderNeuroExplorer();
renderEditableData();

window.addEventListener('DOMContentLoaded',()=>{setTimeout(()=>{try{initQuantExplorer();renderQuantExplorer();}catch(e){}},0)});
