{
'use strict';
const EXAM_DATE = '2027-01-17';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtD = s => { const d = parseD(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DOWL = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const todayISO = () => iso(new Date());
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- dados ---------- */
let D = null, Q = {}, EX = {}, AREAS = [];
const SUBS = {
  0: ["CF/88, arts. 194 a 200 (seguridade social e saúde)", "Lei 8.080: princípios e diretrizes do SUS", "Lei 8.080: competências das esferas de governo", "Lei 8.080: financiamento e gestão", "Lei 8.142: conselhos, conferências e fundos de saúde", "Plano Nacional de Saúde 2024–2027", "Evolução histórica, diretrizes, propostas e financiamento do SUS", "Indicadores de saúde", "Estudos epidemiológicos", "Testes diagnósticos", "Medidas de saúde coletiva", "Declaração de óbito"],
  1: ["Reanimação cardiopulmonar", "Arritmias cardíacas", "Emergências e urgências hipertensivas; encefalopatia hipertensiva", "Insuficiência cardíaca congestiva", "Suporte hemodinâmico e drogas vasoativas", "Choque cardiogênico", "Infarto agudo do miocárdio", "Alterações valvares", "Pericardite", "Síndrome aórtica aguda: dissecção de aorta"],
  2: ["Uso racional de antibióticos: bactericida × bacteriostático", "Meningites e encefalites", "Endocardite", "AIDS", "Dengue, zika e chikungunya", "Tuberculose", "Febre amarela", "Febre tifoide", "Febre maculosa", "Leptospirose", "Hanseníase", "Malária", "Difteria", "Tétano", "Raiva", "Poliomielite", "Sarampo", "Rubéola", "Varicela", "Coqueluche", "Doença de Chagas", "Influenza", "Herpes", "Pediculose"],
  3: ["Encefalopatia hepática", "Síndrome hepatorrenal", "Hemorragias digestivas alta e baixa", "Pancreatite", "Abdome agudo", "Insuficiência hepática", "Doenças das vias biliares", "Hepatites virais", "Diarreias", "Obstrução intestinal", "Colite pseudomembranosa", "Peritonite bacteriana espontânea (PBE)", "Doença ulcerosa péptica e H. pylori", "Doença de Crohn × RCU"],
  4: ["Doença pulmonar obstrutiva crônica", "Asma", "Doença pulmonar intersticial", "Insuficiência respiratória e ventilação mecânica", "Trombose venosa profunda", "Tromboembolismo pulmonar", "Pneumonias comunitárias, atípicas e hospitalares", "SARA"],
  5: ["Traumatismo cranioencefálico", "Hipertensão intracraniana", "Estado de mal epiléptico", "AVE isquêmico", "AVE hemorrágico", "Morte encefálica e coma", "Hemorragia subaracnoide", "Cefaleias", "Síndrome de Wernicke", "Síndrome de Guillain-Barré", "Miastenia gravis e outras desordens da placa motora", "Delirium"],
  6: ["Politrauma: ABCDE do trauma", "Trauma abdominal", "Trauma torácico", "Síndrome compartimental abdominal", "Síndrome compartimental muscular", "Queimaduras", "Afogamento", "Lombalgia", "Fratura exposta e fratura patológica", "Patologias da coluna", "Patologias do joelho", "Síndrome do túnel do carpo", "Lesões musculares"],
  7: ["Distúrbios da coagulação", "Terapia transfusional", "Anemia ferropriva", "Anemia falciforme", "Anemia megaloblástica", "Anemia sideroblástica", "Talassemias", "Anemia de doença crônica"],
  8: ["Diabetes mellitus: cetoacidose × estado hiperosmolar", "Insuficiência adrenal e síndrome de Cushing", "Crise tireotóxica", "Coma mixedematoso", "Nutrição enteral e parenteral"],
  9: ["Síndrome HELLP, eclâmpsia e pré-eclâmpsia", "Hemorragias do primeiro trimestre", "Hemorragias do terceiro trimestre", "Indicações de cesárea e uso de fórceps", "Crescimento fetal e CIUR"],
  10: ["Distúrbios ácido-básicos", "Alterações do sódio", "Alterações do potássio", "Alterações do cálcio"],
  11: ["Insuficiência renal aguda e crônica", "Indicações de diálise", "Rabdomiólise", "Síndrome nefrótica e síndrome nefrítica", "NTA × IR pré-renal × nefrite intersticial aguda", "Infecção urinária"],
  12: ["IVAS e bronquiolite", "Doença de Kawasaki", "Calendário vacinal", "Hidratação pediátrica"],
  13: ["Intoxicação por benzodiazepínicos", "Intoxicação por cianeto", "Intoxicação por atropina (anticolinérgicos)", "Metemoglobinemia", "Intoxicação por carbamatos", "Intoxicação por organofosforados", "Intoxicação por antidepressivos tricíclicos", "Intoxicação por opioides", "Intoxicação por betabloqueadores", "Intoxicação por cocaína", "Intoxicação por acetaminofeno (paracetamol)", "Acidentes com animais peçonhentos"],
  14: ["Choque séptico"],
  15: ["Calendário vacinal", "Profilaxia de tétano e raiva", "Notificação compulsória", "PEP e acidente biológico"],
  16: ["Febre reumática", "Síndrome do anticorpo antifosfolípide (SAF)", "Hipertermia maligna", "Lúpus eritematoso sistêmico", "Gota", "Artrite séptica"],
  17: ["Síndrome de lise tumoral", "Síndrome de veia cava superior", "Hipercalcemia", "Análise do líquido ascítico e do derrame pleural"],
  18: ["Vaginose, herpes e candidíase"],
  19: ["Eritrodermia", "Psoríase", "Púrpura fulminante", "Urticárias"]
};
/* Plano de estudos: [data, título, tarefas]; tarefa = [texto, ação] ; ação: b=área, n=qtd | p=prova | sus | rev | fraco | mix */
const PLAN = [
 ["2026-12-09", "Diagnóstico: Prova 2024", [["Prova 2024 completa, 2h cronometradas", {"p": "2024"}], ["Corrigir e anotar os temas que errou"]]],
 ["2026-12-10", "SUS", [["CF/88, arts. 194 a 200 (seguridade social e saúde)"], ["Lei 8.080: princípios e diretrizes do SUS"], ["Lei 8.080: competências das esferas de governo"], ["Lei 8.080: financiamento e gestão"], ["Lei 8.142: conselhos, conferências e fundos de saúde"], ["Plano Nacional de Saúde 2024–2027"]]],
 ["2026-12-11", "SUS + Cardiologia", [["Evolução histórica, diretrizes, propostas e financiamento do SUS"], ["Reanimação cardiopulmonar"], ["Arritmias cardíacas"], ["Emergências e urgências hipertensivas; encefalopatia hipertensiva"], ["Insuficiência cardíaca congestiva"]]],
 ["2026-12-12", "Simulado: Prova 2023", [["Prova 2023 completa, 2h cronometradas", {"p": "2023"}], ["Corrigir e anotar os temas que errou"]]],
 ["2026-12-13", "Cardiologia", [["Suporte hemodinâmico e drogas vasoativas"], ["Choque cardiogênico"], ["Infarto agudo do miocárdio"], ["Alterações valvares"], ["Pericardite"], ["Síndrome aórtica aguda: dissecção de aorta"]]],
 ["2026-12-14", "Infectologia", [["Uso racional de antibióticos: bactericida × bacteriostático"], ["Meningites e encefalites"], ["Endocardite"], ["AIDS"], ["Dengue, zika e chikungunya"], ["Tuberculose"]]],
 ["2026-12-15", "Infectologia", [["Febre amarela"], ["Febre tifoide"], ["Febre maculosa"], ["Leptospirose"], ["Hanseníase"]]],
 ["2026-12-16", "Infectologia", [["Malária"], ["Difteria"], ["Tétano"], ["Raiva"], ["Poliomielite"], ["Sarampo"]]],
 ["2026-12-17", "Infectologia", [["Rubéola"], ["Varicela"], ["Coqueluche"], ["Doença de Chagas"], ["Influenza"], ["Herpes"]]],
 ["2026-12-18", "Infectologia + Choque e sepse + Epidemiologia", [["Pediculose"], ["Choque séptico"], ["Indicadores de saúde"], ["Estudos epidemiológicos"], ["Testes diagnósticos"]]],
 ["2026-12-19", "Simulado: Prova 2022", [["Prova 2022 completa, 2h cronometradas", {"p": "2022"}], ["Corrigir e anotar os temas que errou"]]],
 ["2026-12-20", "Epidemiologia + Gastroenterologia", [["Medidas de saúde coletiva"], ["Declaração de óbito"], ["Encefalopatia hepática"], ["Síndrome hepatorrenal"], ["Hemorragias digestivas alta e baixa"], ["Pancreatite"]]],
 ["2026-12-21", "Gastroenterologia", [["Abdome agudo"], ["Insuficiência hepática"], ["Doenças das vias biliares"], ["Hepatites virais"], ["Diarreias"], ["Obstrução intestinal"]]],
 ["2026-12-22", "Gastroenterologia + Pneumologia", [["Colite pseudomembranosa"], ["Peritonite bacteriana espontânea (PBE)"], ["Doença ulcerosa péptica e H. pylori"], ["Doença de Crohn × RCU"], ["Doença pulmonar obstrutiva crônica"]]],
 ["2026-12-23", "Pneumologia", [["Asma"], ["Doença pulmonar intersticial"], ["Insuficiência respiratória e ventilação mecânica"], ["Trombose venosa profunda"], ["Tromboembolismo pulmonar"], ["Pneumonias comunitárias, atípicas e hospitalares"]]],
 ["2026-12-24", "Leve: Pneumologia + Neurologia", [["SARA"], ["Traumatismo cranioencefálico"], ["Hipertensão intracraniana"]]],
 ["2026-12-25", "Folga (Natal)", []],
 ["2026-12-26", "Simulado: Prova 2021", [["Prova 2021 completa, 2h cronometradas", {"p": "2021"}], ["Corrigir e anotar os temas que errou"]]],
 ["2026-12-27", "Neurologia", [["Estado de mal epiléptico"], ["AVE isquêmico"], ["AVE hemorrágico"], ["Morte encefálica e coma"], ["Hemorragia subaracnoide"]]],
 ["2026-12-28", "Neurologia + Trauma", [["Cefaleias"], ["Síndrome de Wernicke"], ["Síndrome de Guillain-Barré"], ["Miastenia gravis e outras desordens da placa motora"], ["Delirium"], ["Politrauma: ABCDE do trauma"]]],
 ["2026-12-29", "Trauma", [["Trauma abdominal"], ["Trauma torácico"], ["Síndrome compartimental abdominal"], ["Síndrome compartimental muscular"], ["Queimaduras"], ["Afogamento"]]],
 ["2026-12-30", "Ortopedia", [["Lombalgia"], ["Fratura exposta e fratura patológica"], ["Patologias da coluna"], ["Patologias do joelho"], ["Síndrome do túnel do carpo"], ["Lesões musculares"]]],
 ["2026-12-31", "Leve: Endocrinologia", [["Diabetes mellitus: cetoacidose × estado hiperosmolar"], ["Insuficiência adrenal e síndrome de Cushing"]]],
 ["2027-01-01", "Folga (Ano-Novo)", []],
 ["2027-01-02", "Simulado: Prova 2020", [["Prova 2020 completa, 2h cronometradas", {"p": "2020"}], ["Corrigir e anotar os temas que errou"]]],
 ["2027-01-03", "Endocrinologia + Eletrólitos e ácido-base", [["Crise tireotóxica"], ["Coma mixedematoso"], ["Nutrição enteral e parenteral"], ["Distúrbios ácido-básicos"], ["Alterações do sódio"], ["Alterações do potássio"]]],
 ["2027-01-04", "Eletrólitos e ácido-base + Nefrologia", [["Alterações do cálcio"], ["Insuficiência renal aguda e crônica"], ["Indicações de diálise"], ["Rabdomiólise"], ["Síndrome nefrótica e síndrome nefrítica"], ["NTA × IR pré-renal × nefrite intersticial aguda"]]],
 ["2027-01-05", "Nefrologia + Hematologia", [["Infecção urinária"], ["Distúrbios da coagulação"], ["Terapia transfusional"], ["Anemia ferropriva"], ["Anemia falciforme"]]],
 ["2027-01-06", "Hematologia + Ginecologia e Obstetrícia", [["Anemia megaloblástica"], ["Anemia sideroblástica"], ["Talassemias"], ["Anemia de doença crônica"], ["Síndrome HELLP, eclâmpsia e pré-eclâmpsia"], ["Hemorragias do primeiro trimestre"]]],
 ["2027-01-07", "Ginecologia e Obstetrícia + Toxicologia", [["Hemorragias do terceiro trimestre"], ["Vaginose, herpes e candidíase"], ["Indicações de cesárea e uso de fórceps"], ["Crescimento fetal e CIUR"], ["Intoxicação por benzodiazepínicos"], ["Intoxicação por cianeto"]]],
 ["2027-01-08", "Toxicologia", [["Intoxicação por atropina (anticolinérgicos)"], ["Metemoglobinemia"], ["Intoxicação por carbamatos"], ["Intoxicação por organofosforados"], ["Intoxicação por antidepressivos tricíclicos"]]],
 ["2027-01-09", "Simulado: Prova 2019", [["Prova 2019 completa, 2h cronometradas", {"p": "2019"}], ["Corrigir e anotar os temas que errou"]]],
 ["2027-01-10", "Toxicologia + Pediatria", [["Intoxicação por opioides"], ["Intoxicação por betabloqueadores"], ["Intoxicação por cocaína"], ["Intoxicação por acetaminofeno (paracetamol)"], ["Acidentes com animais peçonhentos"], ["IVAS e bronquiolite"]]],
 ["2027-01-11", "Pediatria + Oncologia", [["Doença de Kawasaki"], ["Calendário vacinal"], ["Hidratação pediátrica"], ["Síndrome de lise tumoral"], ["Síndrome de veia cava superior"], ["Hipercalcemia"]]],
 ["2027-01-12", "Simulado: Prova 2018", [["Prova 2018 completa, 2h cronometradas", {"p": "2018"}], ["Corrigir e anotar os temas que errou"]]],
 ["2027-01-13", "Oncologia + Reumatologia", [["Análise do líquido ascítico e do derrame pleural"], ["Febre reumática"], ["Síndrome do anticorpo antifosfolípide (SAF)"], ["Hipertermia maligna"], ["Lúpus eritematoso sistêmico"]]],
 ["2027-01-14", "Simulado: Prova 2025", [["Prova 2025 completa, 2h cronometradas", {"p": "2025"}], ["Corrigir e anotar os temas que errou"]]],
 ["2027-01-15", "Reumatologia + Dermatologia", [["Gota"], ["Artrite séptica"], ["Eritrodermia"], ["Psoríase"], ["Púrpura fulminante"], ["Urticárias"]]],
 ["2027-01-16", "Véspera", []],
 ["2027-01-17", "PROVA", [["Confirmar no edital o horário de abertura e fechamento dos portões"]]]
];
const PLANMAP = Object.fromEntries(PLAN.map(p => [p[0], p]));
const faseOf = (date, title) => title === 'PROVA' ? 'prova' : /^Folga/.test(title) ? 'folga' : /^Leve/.test(title) ? 'leve' : 'intensa';

/* ---------- armazenamento ---------- */
const S = { resp: {}, notas: {}, sims: {}, pl: {}, dia: {}, cfg: {}, mk: {}, temas: {}, tempo: {}, qlog: {}, rel: {}, rev: {}, cards: {}, prev: {} };
const COLS = Object.keys(S);
let db = null, base = null, mode = 'local', readOnly = false;
function loadLocal() { try { const s = JSON.parse(localStorage.getItem('suseme-v1') || 'null'); if (s) for (const k of COLS) Object.assign(S[k], s[k] || {}); } catch (e) {} }
function saveLocal() { try { localStorage.setItem('suseme-v1', JSON.stringify(S)); } catch (e) {} }
const chains = {};
function put(col, id, data) {
  S[col][id] = data; if (typeof syncMark === 'function') syncMark(col, id, false);
  if (mode !== 'db') { saveLocal(); return; }
  const key = col + '/' + id;
  chains[key] = (chains[key] || Promise.resolve()).then(() => base.collection(col).doc(id).set(data)).catch(e => {
    if (e && e.code === 'invalid_argument') { readOnly = true; toast('Sem permissão para salvar'); }
    else if (e && e.code === 'quota_exceeded') toast('Armazenamento cheio');
    else toast('Não foi possível salvar. Tente de novo.');
  });
  saveLocal();
}
function del(col, id) {
  delete S[col][id]; if (typeof syncMark === 'function') syncMark(col, id, true);
  saveLocal();
  if (mode === 'db') base.collection(col).doc(id).delete().catch(() => toast('Não foi possível apagar.'));
}
async function initStore() {
  loadLocal();
  let dbx = null, user = null;
  try { dbx = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) {}
  if (!dbx) return;
  try { user = await window.claude.use('user'); } catch (e) {}
  const uid = user && user.id ? await user.id() : null;
  if (!uid) return;
  db = dbx; base = db.doc('data/users/' + uid + '/p/main'); mode = 'db';
  const local = JSON.parse(JSON.stringify(S));
  let first = {};
  for (const col of COLS) {
    base.collection(col).onSnapshot(snap => {
      const fresh = {};
      snap.docs.forEach(d => { fresh[d.id] = d.data(); });
      if (!first[col]) {
        first[col] = 1;
        // migra o que estiver só neste navegador
        for (const [id, v] of Object.entries(local[col] || {})) if (!fresh[id]) { fresh[id] = v; base.collection(col).doc(id).set(v).catch(() => {}); }
      }
      S[col] = Object.assign({}, fresh);
      saveLocal();
      softRender();
    }, () => toast('Sincronização interrompida. Recarregue a página.'));
  }
}
let srT = null;
function softRender() { clearTimeout(srT); srT = setTimeout(() => { const a = document.activeElement; if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'checkbox'))) return; if (SIM.active && view === 'simulado') return; render(); }, 250); }

/* ---------- estatísticas ---------- */
function answerQ(id, a) {
  const q = Q[id]; if (!q || q.a === 'X') return;
  const r = S.resp[id] || { n: 0, c: 0 };
  const kk = (S.mk[id] || {}).key; const ok = a === (kk && kk.a ? kk.a : q.a);
  put('resp', id, { a, ok, n: (r.n || 0) + 1, c: (r.c || 0) + (ok ? 1 : 0), t: new Date().toISOString(), d: todayISO(), f: !!r.f, mot: ok ? null : (r.mot || null) });
  revUpdate(id, ok); bumpDia(ok);
}
function areaStats() {
  const st = AREAS.map((n, i) => ({ i, n, tot: 0, ans: 0, ok: 0 }));
  for (const q of D.q) { if (q.a === 'X') continue; const s = st[q.ar]; s.tot++; const r = R(q.id); if (r) { s.ans++; if (r.ok) s.ok++; } }
  return st;
}
function weakest() {
  return areaStats().filter(s => s.ans >= 5).sort((a, b) => (a.ok / a.ans) - (b.ok / b.ans)).concat(areaStats().filter(s => s.ans < 5 && s.tot >= 10).sort((a, b) => b.tot - a.tot));
}
function totals() { let ans = 0, ok = 0; for (const r of Object.values(S.resp)) { if (!r || !r.n) continue; ans++; if (r.ok) ok++; } return { ans, ok }; }
const R = id => { const r = S.resp[id]; return r && r.n ? r : null; };

/* ---------- roteamento ---------- */
const VIEWS = ['painel', 'plano', 'conteudos', 'revisar', 'banco', 'simulado', 'provas', 'relogio', 'desempenho', 'relatorio', 'anotacoes', 'vespera'];
let view = 'painel';
function route() { const h = location.hash.replace('#', ''); view = VIEWS.includes(h) ? h : 'painel'; render(); window.scrollTo(0, 0); }
function go(v) { if (location.hash === '#' + v) route(); else location.hash = v; }
function render() {
  if (!D) return;
  const left = Math.round((parseD(EXAM_DATE) - parseD(todayISO())) / 864e5);
  $('#cd').innerHTML = left > 0 ? `<span class="pchip">Prova SUSEME · <b class="num">${left}d</b></span> <span class="small">17/01, estimada</span>` : left === 0 ? '<span class="pchip">Hoje é a prova</span>' : 'Prova realizada';
  document.body.dataset.view = view;
  document.body.classList.toggle('provamode', !!(SIM.active && SIM.active.real && view === 'simulado'));
  if (view === 'painel' || view === 'desempenho') prevSnap();
  $('#stat').textContent = (typeof syncLabel === 'function' && syncLabel()) || (mode === 'db' ? 'Salvo na nuvem' : 'Salvo neste navegador');
  renderSide();
  const fn = { painel: vPainel, plano: vPlano, banco: vBanco, simulado: vSimulado, provas: vProvas, relogio: vRelogio, desempenho: vDesempenho, relatorio: vRelatorio, anotacoes: vNotas, revisar: vRevisar, vespera: vVespera, conteudos: vConteudos }[view];
  $('#view').innerHTML = fn();
  if (view === 'desempenho') drawCharts();
  ckTick();
}

/* ---------- componentes de questão ---------- */
function examLabel(id) { const e = EX[id]; return e ? 'Prova ' + e.y + (e.id.endsWith('-cti') ? ' CTI' : e.id.endsWith('-emg') ? ' Emergência' : '') : id; }
function qCard(q, opts = {}) {
  const r = R(q.id); const rf = S.resp[q.id];
  const shown = opts.reveal || (r && opts.study);
  const chosen = opts.chosen != null ? opts.chosen : (r ? r.a : null);
  const anul = q.a === 'X';
  const note = S.notas['q_' + q.id]; const mk = mkOf(q.id);
  const optsHtml = q.o.map((o, i) => {
    const L = 'ABCD'[i];
    let cls = '';
    if (shown && !anul) { if (L === q.a) cls = 'right'; else if (L === chosen) cls = 'wrong'; }
    else if (chosen === L) cls = 'sel';
    const dis = (shown || opts.lock) ? ' disabled' : '';
    return `<li class="optrow"><button type="button" class="opt ${cls}${(mk.x || '').includes(L) ? ' risc' : ''}" data-act="${opts.sim ? 'simans' : 'ans'}" data-q="${q.id}" data-l="${L}"${dis}><span class="bub">${L}</span><span>${esc(o)}</span></button>${dis ? '' : `<button type="button" class="xbtn" data-act="strike" data-q="${q.id}" data-l="${L}" aria-label="Riscar alternativa ${L}">✕</button>`}</li>`;
  }).join('');
  let res = '';
  if (shown) {
    const st = anul ? '<span class="chip warn">Questão anulada</span>' : chosen ? (chosen === q.a ? '<span class="chip ok">Você acertou</span>' : `<span class="chip bad">Você marcou ${esc(chosen)}. Gabarito: ${q.a}</span>`) : `<span class="chip">Gabarito: ${q.a}</span>`;
    const src = q.c ? `<span class="tag">${q.cb ? 'Comentário escrito para esta plataforma (gabarito oficial da banca)' : 'Comentário do material da prova'}</span>` : '';
    const wrong = !anul && chosen && chosen !== q.a && !opts.sim && r;
    const mot = wrong ? `<div class="row small" style="gap:6px"><span class="muted">Por que errei?</span>${MOT.map(([k, l]) => `<button class="chip" style="border:1px solid var(--rule);cursor:pointer" data-act="mot" data-q="${q.id}" data-m="${k}" aria-pressed="${r.mot === k}">${l}</button>`).join('')}</div>` : '';
    res = `<div class="com">${st}${src}${q.c ? `<p>${esc(q.c)}</p>` : '<p class="muted">Sem comentário disponível.</p>'}</div>${mot}`;
  }
  const flag = rf && rf.f;
  const tools = opts.sim ? '' : `<div class="qa">
    ${shown && !opts.reveal ? `<button class="btn ghost" data-act="redo" data-q="${q.id}">Refazer</button>` : ''}
    ${!shown ? `<button class="btn ghost" data-act="reveal" data-q="${q.id}">Ver gabarito</button>` : ''}
    <button class="btn ghost" data-act="flag" data-q="${q.id}" aria-pressed="${flag ? 'true' : 'false'}">${flag ? '★ Marcada para revisar' : '☆ Marcar para revisar'}</button>
    <button class="btn ghost" data-act="note" data-q="${q.id}">${note ? 'Editar anotação' : 'Anotar'}</button>
  </div>
  <div class="note-box" id="nb-${q.id}" ${note && note.text ? '' : 'hidden'}>${note && note.text ? `<div class="qx"><span class="tag">Sua anotação</span>${esc(note.text)}</div>` : ''}</div>`;
  return `<article class="q" id="q-${q.id}">
    <div class="qh"><b>${esc(examLabel(q.e))} · questão ${q.n}</b><span class="chip pen">${esc(AREAS[q.ar])}</span>${anul ? '<span class="chip warn">Anulada</span>' : ''}${r && !opts.sim ? (r.ok ? '<span class="chip ok">Acertou</span>' : '<span class="chip bad">Errou</span>') : ''}</div>
    ${q.x ? `<div class="qx" data-hlq="${q.id}" data-hlf="x">${hlRender(q.x, mk.hx)}</div>` : ''}
    ${q.im ? `<img class="qimg" src="${esc(q.im)}" alt="Traçado de eletrocardiograma da questão">` : ''}
    <div class="qs" data-hlq="${q.id}" data-hlf="s">${hlRender(q.s, mk.hs)}</div>
    <ul class="opts">${optsHtml}</ul>
    ${res}${tools}
  </article>`;
}
function noteEditor(kind, ref, area, label) {
  const id = kind === 'q' ? 'q_' + ref : kind === 't' ? 't_' + ref : ref;
  const n = S.notas[id] || {};
  return `<div class="note-box" data-note="${esc(id)}" data-kind="${kind}" data-ref="${esc(ref)}" data-area="${area}">
    <label class="f">${esc(label)}<textarea id="ta-${esc(id)}" placeholder="Escreva o que precisa lembrar: conduta, dose, pegadinha da banca…">${esc(n.text || '')}</textarea></label>
    <div class="row"><button class="btn pri" data-act="savenote">Salvar anotação</button>${n.text ? '<button class="btn ghost danger" data-act="delnote">Apagar</button>' : ''}</div></div>`;
}

/* ---------- PAINEL ---------- */
function vPainel() {
  const t = todayISO(); const p = PLANMAP[t] || PLAN.find(x => x[0] >= t) || PLAN[PLAN.length - 1];
  const tot = totals(); const st = areaStats();
  const sims = Object.values(S.sims).filter(s => s.fin).sort((a, b) => a.fin < b.fin ? 1 : -1);
  const open = Object.values(S.sims).find(s => !s.fin);
  const wk = weakest().slice(0, 3);
  const done = PLAN.reduce((a, x) => a + (x[2].length && x[2].every((_, i) => (S.pl[x[0]] || {}).done?.[i]) ? 1 : 0), 0);
  return `${bkBanner()}
  <section class="grid2">
    <div class="panel">
      <div class="row" style="justify-content:space-between"><div><span class="muted small">${p[0] === t ? 'Plano de hoje' : 'Próximo dia do plano'} · ${DOWL[parseD(p[0]).getDay()]}, ${fmtD(p[0])}</span><h1>${esc(p[1])}</h1></div><span class="chip ${{leve:'pen',intensa:'bad',prova:'bad',folga:''}[faseOf(p[0], p[1])]}">${{leve:'Fase leve',intensa:'Fase intensa',folga:'Folga',prova:'Dia da prova'}[faseOf(p[0], p[1])]}</span></div>
      ${weekBox()}
      <div class="row"><a class="btn" href="#plano">Ver o cronograma completo</a><a class="btn" href="#relogio">Abrir o relógio</a></div>
    </div>
    <div class="list">${streakCard()}${prevCard()}${overdue().length ? `<div class="panel flat row" style="justify-content:space-between"><span><b>${overdue().length}</b> tarefa(s) do plano ficaram para trás.</span><button class="btn pri" data-act="replan">Replanejar</button></div>` : ''}${(revDue().length + cardsDue().length) ? `<div class="panel flat row" style="justify-content:space-between"><span><b>${revDue().length}</b> questão(ões) e <b>${cardsDue().length}</b> flashcard(s) para revisar hoje.</span><a class="btn pri" href="#revisar">Revisar</a></div>` : ''}
    <div class="panel flat">
      <h2>Seu progresso</h2>
      <div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="kpi"><b class="num">${tot.ans}</b><span>de ${D.q.length} questões feitas</span></div>
        <div class="kpi"><b class="num">${tot.ans ? pct(tot.ok, tot.ans) + '%' : '–'}</b><span>de acerto</span></div>
        <div class="kpi"><b class="num">${sims.length}</b><span>simulados concluídos</span></div>
        <div class="kpi"><b class="num">${done}/${PLAN.filter(x => x[2].length).length}</b><span>dias do plano cumpridos</span></div>
      </div>
      ${open ? `<div class="row"><button class="btn pri" data-act="resume">Continuar simulado em andamento</button></div>` : ''}
      ${sims[0] ? `<p class="small" style="margin:0">Último simulado: <b>${esc(sims[0].title)}</b> · <span class="num">${sims[0].score}/${sims[0].qids.length - (sims[0].anul || 0)}</span></p>` : ''}
      <h3>Onde focar</h3>
      ${tot.ans < 20 ? '<p class="muted small" style="margin:0">Faça pelo menos 20 questões para ver seus pontos fracos. Até lá, as áreas que mais caem são:</p>' : ''}
      <div class="list" style="gap:8px">${wk.map(s => `<div class="row" style="justify-content:space-between"><span>${esc(s.n)}</span><span class="row" style="gap:8px"><span class="muted small num">${s.ans ? pct(s.ok, s.ans) + '% em ' + s.ans : s.tot + ' questões no banco'}</span><button class="btn" data-act="train" data-a="${s.i}">Treinar</button></span></div>`).join('')}</div>
    </div></div>
  </section>
  <section class="panel">
    <h2>Quanto cada área cai nas provas</h2>
    <p class="muted small" style="margin:0">Questões no banco por área, de 2003 a 2025. A barra azul mostra quanto você já respondeu.</p>
    <div class="list" style="gap:8px">${st.slice().sort((a, b) => b.tot - a.tot).map(s => `<div class="hbar"><span>${esc(s.n)}</span><div class="track"><i style="width:${pct(s.ans, s.tot)}%"></i></div><span class="num small r">${s.ans}/${s.tot}</span></div>`).join('')}</div>
  </section>`;
}
function weekBox() {
  const t = todayISO(), w = wkStart(t); let mm = 0, gg = 0;
  const rows = [...Array(7)].map((_, i) => { const d = addD(w, i); const p = PLANMAP[d]; const m = minOf(d), g = metaOf(d); mm += m; gg += g; const st = S.pl[d] || {}; const n = p ? p[2].length : 0, k = p ? p[2].filter((_, j) => st.done && st.done[j]).length : 0;
    return `<button class="act ${n && k === n ? 'on' : ''}" style="--c:var(--ok)" data-act="pday2" data-d="${d}"><span class="box"></span><span class="t" style="${d === t ? 'font-weight:800' : ''}">${DOWL[parseD(d).getDay()].slice(0, 3)} ${fmtD(d)} · ${p ? esc(p[1]) : '—'}</span><em>${fmtM(m)}/${fmtM(g)}</em></button>`; }).join('');
  return `<div class="wkbar"><div class="row"><span>Semana <b>${fmtM(mm)}</b></span><span>Meta <b>${fmtM(gg)}</b></span></div><div class="bar"><i style="width:${gg ? Math.min(100, mm / gg * 100) : 0}%"></i></div></div><div>${rows}</div>`;
}
function dayChecklist(date, pre = 'pa') {
  const items = dayItems(date); if (!PLANMAP[date] && !items.length) return '';
  if (!items.length) return '<p class="muted">Dia de descanso. Nada para marcar.</p>';
  return `<ul class="checks">${items.map(it => {
    if (it.moved) return `<li style="opacity:.55"><span>↷</span><span class="done">${esc(it.t)}</span><span class="small muted">movida p/ ${fmtD(it.moved)}</span></li>`;
    const d = isDone(date, it.k);
    if (it.own && ownEditing === date + '|' + it.k) return `<li><span></span><form class="row ownedit" data-d="${date}" data-k="${it.k}" style="gap:6px;flex-wrap:nowrap"><input type="text" value="${esc(it.t)}" aria-label="Editar tarefa" style="flex:1;min-width:0"><button class="btn s pri" type="submit">Salvar</button><button class="btn s ghost" type="button" data-act="owncancel">Cancelar</button></form><span></span></li>`;
    const ownb = it.own ? `<span class="row" style="gap:2px;flex-wrap:nowrap"><button class="btn s ghost" data-act="ownedit" data-d="${date}" data-i="${it.k}" aria-label="Editar tarefa">✎</button><button class="btn s ghost" data-act="owndel" data-d="${date}" data-i="${it.k}" aria-label="Apagar tarefa">×</button></span>` : '';
    return `<li><input type="checkbox" id="${pre}-${date}-${it.k}" data-act="ck" data-d="${date}" data-i="${it.k}" ${d ? 'checked' : ''}><label for="${pre}-${date}-${it.k}" class="${d ? 'done' : ''}">${esc(it.t)}${it.from ? ` <span class="chip warn">de ${fmtD(it.from)}</span>` : ''}</label>${it.a ? `<button class="btn" data-act="task" data-d="${date}" data-i="${it.k}">Abrir</button>` : ownb || '<span></span>'}</li>`;
  }).join('')}</ul>`;
}

/* ---------- PLANEJADOR ---------- */
let planSel = null, planMonth = null;
function vPlano() {
  const t = todayISO();
  planSel = selDay || (PLANMAP[t] ? t : PLAN[0][0]);
  if (!planMonth) planMonth = planSel.slice(0, 7);
  const [y, m] = planMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1), last = new Date(y, m, 0).getDate();
  let cells = ['dom','seg','ter','qua','qui','sex','sáb'].map(d => `<div class="dow">${d}</div>`).join('');
  for (let i = 0; i < first.getDay(); i++) cells += '<div class="day out" aria-hidden="true"></div>';
  for (let d = 1; d <= last; d++) {
    const ds = `${y}-${pad(m)}-${pad(d)}`; const p = PLANMAP[ds];
    if (!p) { cells += `<div class="day out"><span class="dn muted">${d}</span></div>`; continue; }
    const st = S.pl[ds] || {}; const n = p[2].length; const k = p[2].filter((_, i) => st.done && st.done[i]).length;
    cells += `<button type="button" class="day ${faseOf(ds, p[1])} ${ds === planSel ? 'sel' : ''} ${ds === t ? 'hoje' : ''}" data-act="pday" data-d="${ds}" aria-label="${d} de ${MES[m - 1]}: ${esc(p[1])}, ${k} de ${n} tarefas"><span class="dn">${d}</span><span class="dl">${esc(p[1])}</span>${n ? `<span class="bar"><i style="width:${pct(k, n)}%"></i></span>` : ''}</button>`;
  }
  const p = PLANMAP[planSel]; const st = S.pl[planSel] || {};
  return `
  ${overdue().length ? `<div class="panel flat row" style="justify-content:space-between"><span><b>${overdue().length}</b> tarefa(s) de dias anteriores não foram feitas. O replanejamento espalha essas tarefas pelos próximos dias (no máximo 2 extras por dia), sem mexer nas folgas.</span><button class="btn pri" data-act="replan">Replanejar</button></div>` : ''}
  <section><h1>Cronograma até 17/01</h1><p class="muted" style="margin:6px 0 0;max-width:70ch">Cada check é um conteúdo do checklist do edital, na ordem de estudo. Começa em 09/12 com uma prova diagnóstica, tem uma prova antiga completa todo sábado, dias leves nas vésperas de Natal e Ano-Novo e folga nos feriados. Para treinar questões de cada tema, use a aba Questões. A data da prova é estimada: confira quando o edital de 2027 sair.</p></section>
  ${icsCard()}
  <section class="grid2">
    <div class="panel">
      <div class="row" style="justify-content:space-between"><h2>${MES[m - 1][0].toUpperCase() + MES[m - 1].slice(1)} ${y}</h2>
      <div class="seg" role="group" aria-label="Mês">${['2026-12', '2027-01'].map(mm => `<button data-act="pmonth" data-m="${mm}" aria-pressed="${mm === planMonth}">${mm === '2026-12' ? 'Dezembro' : 'Janeiro'}</button>`).join('')}</div></div>
      <div class="cal">${cells}</div>
      <div class="row small muted"><span class="chip" style="background:var(--leve)">Fase leve</span><span class="chip" style="background:var(--intensa)">Fase intensa</span><span class="chip" style="background:var(--alarm);color:#fff">Prova</span></div>
    </div>
    <div class="panel">
      <span class="muted small">${DOWL[parseD(planSel).getDay()]}, ${fmtD(planSel)} · ${{leve:'fase leve',intensa:'fase intensa',folga:'folga',prova:'dia da prova'}[faseOf(planSel, p[1])]}</span>
      <h2>${esc(p[1])}</h2>
      ${dayChecklist(planSel, 'pl')}${ownBox(planSel)}
      <div class="row" style="align-items:flex-end"><label class="f">Meta do dia (min)<input type="number" min="0" step="15" id="pm-${planSel}" value="${metaOf(planSel)}" style="width:110px"></label><button class="btn" data-act="pmeta" data-d="${planSel}">Salvar meta</button><span class="muted small">Estudado: ${fmtM(minOf(planSel))}</span></div>
      <label class="f">Anotações do dia<textarea id="pn-${planSel}" data-pnote="${planSel}" placeholder="O que ficou pendente, dúvidas para revisar…">${esc(st.nota || '')}</textarea></label>
      <div class="row"><button class="btn" data-act="pnotesave" data-d="${planSel}">Salvar anotação do dia</button></div>
    </div>
  </section>
  ${vTemas()}`;
}
function vTemas() {
  const st = areaStats();
  const order = st.slice().sort((a, b) => b.tot - a.tot);
  return `<section class="panel">
    <div><h2>Temas já vistos</h2><p class="muted small" style="margin:4px 0 0">Marque cada subtema quando terminar a teoria. A barra mostra os subtemas vistos; os números, as questões respondidas e o acerto da área.</p></div>
    <div class="list" style="gap:8px">${order.map(s => {
      const subs = SUBS[s.i] || []; const t = S.temas[String(s.i)] || {}; const seen = subs.filter((_, j) => t.sub && t.sub[j]).length;
      return `<details class="tema" ${planOpen[s.i] ? 'open' : ''} data-tema="${s.i}"><summary><span>${esc(s.n)}</span><span class="bar"><i style="width:${pct(seen, subs.length)}%"></i></span><span class="num small muted" style="text-align:right">${seen}/${subs.length}</span></summary>
        <div class="list" style="gap:10px">
          <ul class="checks">${subs.map((x, j) => `<li><input type="checkbox" id="ts-${s.i}-${j}" data-act="tsub" data-a="${s.i}" data-j="${j}" ${t.sub && t.sub[j] ? 'checked' : ''}><label for="ts-${s.i}-${j}" class="${t.sub && t.sub[j] ? 'done' : ''}">${esc(x)}</label><span></span></li>`).join('')}</ul>
          <div class="row small"><span class="muted num">Questões: ${s.ans}/${s.tot} · acerto ${s.ans ? pct(s.ok, s.ans) + '%' : '–'}</span><button class="btn" data-act="train" data-a="${s.i}">Treinar questões</button></div>
          ${noteEditor('t', String(s.i), s.i, 'Anotação do tema')}
        </div></details>`;
    }).join('')}</div></section>`;
}
const planOpen = {};

/* ---------- BANCO ---------- */
const F = { area: '', ex: '', st: 'todas', q: '', page: 0, top: '' };
function filtered() {
  const term = F.q.trim().toLowerCase();
  return D.q.filter(q => {
    if (F.area !== '' && q.ar !== Number(F.area)) return false;
    if (F.ex && q.e !== F.ex) return false;
    if (F.top !== '' && !topicIndex()[Number(F.top)].ids.includes(q.id)) return false;
    const r = R(q.id);
    if (F.st === 'nao' && r) return false;
    if (F.st === 'erradas' && !(r && !r.ok)) return false;
    if (F.st === 'certas' && !(r && r.ok)) return false;
    if (F.st === 'marcadas' && !(S.resp[q.id] && S.resp[q.id].f)) return false;
    if (F.st === 'anotadas' && !S.notas['q_' + q.id]) return false;
    if (term && !(q.s + ' ' + q.o.join(' ') + ' ' + (q.x || '')).toLowerCase().includes(term)) return false;
    return true;
  });
}
/* vBanco: ver BANCO DE QUESTÕES no formato do banco-questoes */

/* ---------- SIMULADO ---------- */
const SIM = { active: null, cur: 0, tick: null, confirm: false, review: null, cfg: { mode: 'oficial', ex: '2025', areas: [], n: 30, src: 'todas', min: 90, real: true } };
function newSim(title, qids, min, kind) {
  const id = 's' + Date.now().toString(36);
  const s = { id, title, kind, qids, ans: {}, flag: {}, tq: {}, real: !!SIM.cfg.real && min > 0, start: new Date().toISOString(), min, left: min * 60, fin: null };
  SIM.qT = Date.now(); SIM.active = s; SIM.cur = 0; SIM.confirm = false; SIM.review = null;
  put('sims', id, s); startTick(); go('simulado');
}
function startTick() {
  clearInterval(SIM.tick);
  SIM.tick = setInterval(() => {
    const s = SIM.active; if (!s || s.fin) { clearInterval(SIM.tick); return; }
    if (s.min && (s.left === 1800 || s.left === 600)) { toast(s.left === 1800 ? 'Faltam 30 minutos' : 'Faltam 10 minutos. Confira o cartão-resposta.'); const tb = $('.simbar'); if (tb) tb.style.borderColor = 'var(--alarm)'; }
    if (s.min) { s.left = Math.max(0, s.left - 1); const el = $('#timer'); if (el) { el.textContent = fmtT(s.left); el.classList.toggle('low', s.left < 600); } if (s.left === 0) finishSim(); }
    if (s.left % 30 === 0) put('sims', s.id, s);
  }, 1000);
}
const fmtT = sec => `${Math.floor(sec / 3600)}:${pad(Math.floor(sec % 3600 / 60))}:${pad(sec % 60)}`;
function simLeave() { const s = SIM.active; if (!s) return; const id = s.qids[SIM.cur]; s.tq = s.tq || {}; s.tq[id] = (s.tq[id] || 0) + (Date.now() - (SIM.qT || Date.now())) / 1000; SIM.qT = Date.now(); }
function finishSim() {
  simLeave();
  const s = SIM.active; if (!s) return;
  clearInterval(SIM.tick);
  let score = 0, anul = 0; const byA = {}; let sus = 0, esp = 0;
  for (const id of s.qids) {
    const q = Q[id]; if (q.a === 'X') { anul++; continue; }
    const a = s.ans[id]; const ok = a === q.a;
    if (!byA[q.ar]) byA[q.ar] = [0, 0]; byA[q.ar][1]++;
    if (ok) { score++; byA[q.ar][0]++; if (q.ar === 0) sus++; else esp++; }
    if (a) answerQ(id, a);
  }
  Object.assign(s, { fin: new Date().toISOString(), score, anul, byA, sus, esp, used: s.min ? s.min * 60 - s.left : null });
  put('sims', s.id, s);
  SIM.review = s.id; SIM.active = null; SIM.confirm = false;
  render(); window.scrollTo(0, 0);
}
function buildSim() {
  const c = SIM.cfg; const pool = D.q.filter(q => q.a !== 'X');
  const pick = (arr, n) => {
    const nao = shuffle(arr.filter(q => !R(q.id))), err = shuffle(arr.filter(q => R(q.id) && !R(q.id).ok)), ok = shuffle(arr.filter(q => R(q.id) && R(q.id).ok));
    return nao.concat(err, ok).slice(0, n);
  };
  if (c.mode === 'prova') { const qs = D.q.filter(q => q.e === c.ex).sort((a, b) => a.n - b.n); return newSim(examLabel(c.ex) + ' completa', qs.map(q => q.id), 120, 'prova'); }
  if (c.mode === 'oficial') {
    const sus = pick(pool.filter(q => q.ar === 0), 10);
    const esp = pick(pool.filter(q => q.ar !== 0 && q.ar !== 12 && q.ar !== 18 && q.ar !== 19), 30);
    return newSim('Formato 2027 (10 SUS + 30 específicas)', sus.concat(shuffle(esp)).map(q => q.id), 120, 'oficial');
  }
  let arr = pool.filter(q => !c.areas.length || c.areas.includes(q.ar));
  if (c.src === 'nao') arr = arr.filter(q => !R(q.id));
  if (c.src === 'erradas') arr = arr.filter(q => R(q.id) && !R(q.id).ok);
  if (c.src === 'marcadas') arr = arr.filter(q => S.resp[q.id] && S.resp[q.id].f);
  arr = c.src === 'todas' ? pick(arr, c.n) : shuffle(arr).slice(0, c.n);
  if (!arr.length) { toast('Nenhuma questão com esses critérios'); return; }
  newSim(`Personalizado · ${arr.length} questões`, arr.map(q => q.id), Number(c.min) || 0, 'pers');
}
function vSimulado() {
  if (SIM.active) return vSimRun();
  if (SIM.review && S.sims[SIM.review]) return vSimResult(S.sims[SIM.review]);
  const c = SIM.cfg;
  const hist = Object.values(S.sims).filter(s => s.fin).sort((a, b) => a.fin < b.fin ? 1 : -1);
  const open = Object.values(S.sims).find(s => !s.fin);
  return `
  <section><h1>Simulado</h1><p class="muted" style="margin:6px 0 0;max-width:70ch">Treine no ritmo da prova: questão por questão, com cronômetro e cartão-resposta. O gabarito só aparece no fim. Como no papel, você pode riscar alternativas (botão direito) e destacar trechos do enunciado.</p></section>
  ${open ? `<div class="panel flat row" style="justify-content:space-between"><span>Você tem um simulado em andamento: <b>${esc(open.title)}</b></span><span class="row"><button class="btn pri" data-act="resume">Continuar</button><button class="btn ghost danger" data-act="discard" data-s="${open.id}">Descartar</button></span></div>` : ''}
  <section class="panel">
    <div class="seg" role="group" aria-label="Tipo de simulado">${[['oficial','Formato 2027'],['prova','Prova na íntegra'],['pers','Personalizado']].map(([v, l]) => `<button data-act="smode" data-m="${v}" aria-pressed="${c.mode === v}">${l}</button>`).join('')}</div>
    ${c.mode === 'oficial' ? `<p style="margin:0">40 questões como no edital de 2026: <b>10 de Políticas Públicas do SUS</b> e <b>30 de conteúdo específico</b> sorteadas do banco, priorizando as que você ainda não fez. Tempo de 2h. Aprovação: 20 pontos e nota acima de zero em cada parte.</p>` : ''}
    ${c.mode === 'prova' ? `<label class="f">Escolha a prova<select id="s-ex" data-s="ex">${D.exams.map(e => `<option value="${e.id}" ${e.id === c.ex ? 'selected' : ''}>${esc(examLabel(e.id))} · ${esc(e.mod)}</option>`).join('')}</select></label><p class="muted small" style="margin:0">As 40 questões na ordem original, em 2h.</p>` : ''}
    ${c.mode === 'pers' ? `<div class="areas" role="group" aria-label="Áreas">${AREAS.map((a, i) => `<button data-act="sarea" data-a="${i}" aria-pressed="${c.areas.includes(i)}">${esc(a)}</button>`).join('')}</div>
      <div class="row" style="align-items:flex-end"><label class="f">Questões<input type="number" id="s-n" data-s="n" min="5" max="100" value="${c.n}"></label>
      <label class="f">Origem<select id="s-src" data-s="src">${[['todas','Todas (prioriza inéditas)'],['nao','Só não respondidas'],['erradas','Só as que errei'],['marcadas','Só as marcadas']].map(([v, l]) => `<option value="${v}" ${v === c.src ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="f">Tempo (min, 0 = sem tempo)<input type="number" id="s-min" data-s="min" min="0" max="300" value="${c.min}"></label></div>
      <p class="muted small" style="margin:0">Sem área marcada, sorteia de todas.</p>` : ''}
    <label class="row small" style="gap:8px"><input type="checkbox" id="s-real" data-s="real" ${c.real ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--pen)"> <span><b>Modo prova realista</b>: tela limpa, sem barra lateral, avisos aos 30 e aos 10 minutos finais e tempo gasto por questão no resultado.</span></label>
    <div class="row"><button class="btn pri" data-act="startsim">Começar simulado</button></div>
  </section>
  <section class="panel"><h2>Histórico</h2>${hist.length ? `<div class="scroll"><table><thead><tr><th>Data</th><th>Simulado</th><th class="r">Nota</th><th class="r">Acerto</th><th class="r">Tempo</th><th></th></tr></thead><tbody>${hist.map(s => { const v = s.qids.length - (s.anul || 0); return `<tr><td class="num">${fmtD(s.fin.slice(0, 10))}</td><td>${esc(s.title)}</td><td class="r num">${s.score}/${v}</td><td class="r num">${pct(s.score, v)}%</td><td class="r num">${s.used != null ? Math.round(s.used / 60) + ' min' : '–'}</td><td><button class="btn ghost" data-act="sview" data-s="${s.id}">Rever</button></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Nenhum simulado feito ainda. Comece pelo Formato 2027 ou pela Prova 2024.</div>'}</section>`;
}
function vSimRun() {
  const s = SIM.active; const id = s.qids[SIM.cur]; const q = Q[id];
  const nAns = Object.keys(s.ans).length;
  return `
  <div class="simbar"><span class="timer num ${s.min && s.left < 600 ? 'low' : ''}" id="timer">${s.min ? fmtT(s.left) : 'Sem tempo'}</span><span class="small muted num">${nAns}/${s.qids.length} respondidas</span><span style="margin-left:auto" class="row">
    ${SIM.confirm ? `<span class="small">Entregar com ${s.qids.length - nAns} em branco?</span><button class="btn pri" data-act="finish">Sim, entregar</button><button class="btn" data-act="noconfirm">Voltar</button>` : `<button class="btn" data-act="pause">Pausar e sair</button><button class="btn pri" data-act="askfinish">Entregar</button>`}</span></div>
  <section class="grid2">
    <div class="list">
      ${qCard(q, { sim: true, chosen: s.ans[id] || null })}
      <div class="row" style="justify-content:space-between"><button class="btn" data-act="snav" data-d="-1" ${SIM.cur === 0 ? 'disabled' : ''}>Anterior</button>
      <button class="btn" data-act="sflag" aria-pressed="${!!s.flag[id]}">${s.flag[id] ? '★ Com dúvida' : '☆ Marcar dúvida'}</button>
      <button class="btn ${SIM.cur === s.qids.length - 1 ? '' : 'pri'}" data-act="snav" data-d="1" ${SIM.cur === s.qids.length - 1 ? 'disabled' : ''}>Próxima</button></div>
    </div>
    <div class="panel"><h3>Cartão-resposta</h3><div class="qgrid">${s.qids.map((x, i) => `<button data-act="sgo" data-i="${i}" class="${s.ans[x] ? 'ans' : ''} ${i === SIM.cur ? 'cur' : ''} ${s.flag[x] ? 'flag' : ''}" aria-label="Questão ${i + 1}">${i + 1}</button>`).join('')}</div>
    <p class="small muted" style="margin:0">Azul: respondida. Sublinhado laranja: dúvida.</p></div>
  </section>`;
}
function vSimResult(s) {
  const v = s.qids.length - (s.anul || 0);
  const is40 = s.kind === 'oficial' || (s.kind === 'prova' && EX[Q[s.qids[0]].e]?.sus);
  const passed = s.score >= 20 && (!is40 || (s.sus > 0 && s.esp > 0));
  const rows = Object.entries(s.byA || {}).sort((a, b) => b[1][1] - a[1][1]);
  const wrong = s.qids.filter(id => Q[id].a !== 'X' && s.ans[id] !== Q[id].a);
  return `
  <section class="row" style="justify-content:space-between"><div><span class="muted small">${esc(s.title)} · ${fmtD(s.fin.slice(0, 10))}</span><h1><span class="num">${s.score}</span> de <span class="num">${v}</span> · ${pct(s.score, v)}%</h1></div><button class="btn" data-act="sback">Voltar aos simulados</button></section>
  <section class="grid2">
    <div class="panel">
      ${s.qids.length >= 40 ? `<p style="margin:0">${passed ? '<span class="chip ok">Atingiria o mínimo de aprovação</span>' : '<span class="chip bad">Abaixo do mínimo de aprovação</span>'} <span class="muted small">Mínimo: 20 pontos${is40 ? ' e nota acima de zero em SUS e no específico' : ''}.</span></p>` : ''}
      ${is40 ? `<p class="small" style="margin:0">SUS: <b class="num">${s.sus}</b> · Específico: <b class="num">${s.esp}</b></p>` : ''}
      <p class="small muted" style="margin:0">${s.used != null ? 'Tempo usado: ' + Math.round(s.used / 60) + ' min · ' : ''}${s.anul ? s.anul + ' anulada(s) não contam · ' : ''}${wrong.length} erro(s) ou em branco</p>
      <div class="list" style="gap:8px">${rows.map(([a, [k, n]]) => `<div class="hbar"><span>${esc(AREAS[a])}</span><div class="track"><i class="${pct(k, n) < 50 ? 'lo' : pct(k, n) < 70 ? 'mid' : ''}" style="width:${pct(k, n)}%"></i></div><span class="num small r">${k}/${n}</span></div>`).join('')}</div>
    </div>
    <div class="panel"><h3>Cartão-resposta corrigido</h3><div class="qgrid">${s.qids.map((x, i) => `<button data-act="sjump" data-q="${x}" class="${Q[x].a === 'X' ? '' : s.ans[x] === Q[x].a ? 'r' : 'w'}" aria-label="Questão ${i + 1}">${i + 1}</button>`).join('')}</div><p class="small muted" style="margin:0">Toque num número para ir à questão.</p></div>
  </section>
  ${s.tq && Object.keys(s.tq).length ? (() => { const arr = s.qids.map((id, i) => ({ id, i, t: s.tq[id] || 0 })); const avg = arr.reduce((a, x) => a + x.t, 0) / arr.length; const slow = arr.slice().sort((a, b) => b.t - a.t).slice(0, 6); return `<section class="panel"><h2>Tempo por questão</h2><p class="muted small" style="margin:0">Média de ${Math.round(avg)} s por questão (a prova dá 180 s). As que mais tomaram tempo:</p><div class="list" style="gap:6px">${slow.map(x => `<div class="hbar"><span>Questão ${x.i + 1} · ${esc(AREAS[Q[x.id].ar])}</span><div class="track"><i class="${x.t > 180 ? 'lo' : x.t > 120 ? 'mid' : ''}" style="width:${Math.min(100, x.t / Math.max(180, slow[0].t) * 100)}%"></i></div><span class="num small r">${Math.floor(x.t / 60)}min${pad(Math.round(x.t % 60))}s</span></div>`).join('')}</div></section>`; })() : ''}
  <section class="list"><h2>Correção comentada</h2>${s.qids.map(id => qCard(Q[id], { reveal: true, chosen: s.ans[id] || null, lock: true })).join('')}</section>`;
}

/* ---------- PROVAS ---------- */
let provaOpen = null, provaGab = false;
function vProvas() {
  if (provaOpen) {
    const e = EX[provaOpen]; const qs = D.q.filter(q => q.e === provaOpen).sort((a, b) => a.n - b.n);
    return `<section class="row" style="justify-content:space-between"><div><span class="muted small">${esc(e.mod)}</span><h1>${esc(examLabel(e.id))}</h1></div><span class="row"><button class="btn" data-act="pgab">${provaGab ? 'Esconder gabarito' : 'Mostrar gabarito e comentários'}</button><a class="btn" href="${esc(e.pdf)}" target="_blank" rel="noopener">PDF original</a><button class="btn" data-act="pclose">Voltar</button></span></section>
    <section class="list">${qs.map(q => qCard(q, provaGab ? { reveal: true, lock: true, chosen: R(q.id)?.a || null } : { lock: true, chosen: null })).join('')}</section>`;
  }
  const done = {}; for (const s of Object.values(S.sims)) if (s.fin && s.kind === 'prova') { const ex = Q[s.qids[0]].e; if (!done[ex] || s.score > done[ex].score) done[ex] = s; }
  return `<section><h1>Provas na íntegra</h1><p class="muted" style="margin:6px 0 0;max-width:72ch">27 cadernos da SUSEME para Medicina. De 2003 a 2015 são cadernos separados de CTI e de Emergência, com comentários do material original. De 2017 a 2025 são cadernos da Atenção Hospitalar com gabarito oficial e comentários escritos para esta plataforma. Faltam 2016 e 2026.</p><p class="small" style="margin:8px 0 0">Edital, inscrição e local de prova: <a href="https://concurso.prefeitura.rio/" target="_blank" rel="noopener">Portal de Concursos da Prefeitura</a> (concurso.prefeitura.rio) · convocações: <a href="https://saude.prefeitura.rio/gestao-de-pessoas" target="_blank" rel="noopener">SMS – Gestão de Pessoas</a> (saude.prefeitura.rio/gestao-de-pessoas)</p></section>
  <section class="list">${D.exams.map(e => {
    const ans = D.q.filter(q => q.e === e.id && R(q.id)).length; const best = done[e.id];
    return `<div class="exam"><span class="yr num">${e.y}</span><div><b>${esc(e.mod)}</b><div class="row small muted" style="gap:8px;margin-top:4px"><span>40 questões</span>${e.sus ? '<span class="chip pen">10 de SUS</span>' : ''}<span>${e.com === 'claude' ? 'Comentários da plataforma' : 'Comentários do material'}</span><span class="num">${ans}/40 respondidas</span>${best ? `<span class="chip ${best.score >= 20 ? 'ok' : 'bad'} num">Simulado: ${best.score}/${best.qids.length - (best.anul || 0)}</span>` : ''}</div></div>
    <div class="row"><button class="btn" data-act="popen" data-e="${e.id}">Ler</button><button class="btn pri" data-act="psim" data-e="${e.id}">Fazer como simulado</button><a class="btn ghost" href="${esc(e.pdf)}" target="_blank" rel="noopener">PDF</a></div></div>`;
  }).join('')}</section>`;
}

/* ---------- DESEMPENHO ---------- */
function vDesempenho() {
  const tot = totals(); const st = areaStats();
  const sims = Object.values(S.sims).filter(s => s.fin).sort((a, b) => a.fin < b.fin ? -1 : 1);
  const days = {};   const answered = st.filter(s => s.ans > 0).sort((a, b) => (a.ok / a.ans) - (b.ok / b.ans));
  const exRows = D.exams.map(e => { const qs = D.q.filter(q => q.e === e.id && q.a !== 'X'); const r = qs.filter(q => R(q.id)); return { e, n: qs.length, a: r.length, ok: r.filter(q => R(q.id).ok).length }; }).filter(x => x.a);
  const susS = st[0];
  return `
  <section><h1>Desempenho</h1><p class="muted" style="margin:6px 0 0">Conta a última resposta de cada questão. Refazer uma questão substitui o resultado anterior.</p></section>
  <section class="kpis">
    <div class="kpi"><b class="num">${tot.ans}</b><span>questões respondidas</span></div>
    <div class="kpi"><b class="num">${tot.ans ? pct(tot.ok, tot.ans) + '%' : '–'}</b><span>acerto geral</span></div>
    <div class="kpi"><b class="num">${susS.ans ? pct(susS.ok, susS.ans) + '%' : '–'}</b><span>acerto em SUS</span></div>
    <div class="kpi"><b class="num">${sims.length ? sims[sims.length - 1].score + '/' + (sims[sims.length - 1].qids.length - (sims[sims.length - 1].anul || 0)) : '–'}</b><span>último simulado</span></div>
  </section>
  ${tot.ans === 0 ? '<div class="empty">Ainda não há respostas. Comece pelo banco de questões ou por um simulado; os gráficos aparecem aqui conforme você estuda.</div>' : ''}
  <section class="grid2">
    <div class="panel"><h2>Acerto por área</h2><p class="muted small" style="margin:0">Da pior para a melhor. Linha vertical: 50%, o mínimo de aprovação.</p>
      <div class="list" style="gap:8px">${answered.length ? answered.map(s => { const p = pct(s.ok, s.ans); return `<div class="hbar"><span>${esc(s.n)}</span><div class="track"><i class="${p < 50 ? 'lo' : p < 70 ? 'mid' : ''}" style="width:${p}%"></i><span class="mark" style="left:50%"></span></div><span class="num small r">${p}% · ${s.ans}</span></div>`; }).join('') : '<p class="muted">Sem dados.</p>'}</div></div>
    <div class="panel"><h2>Notas nos simulados</h2><p class="muted small" style="margin:0">Percentual de acerto em cada simulado. Linha tracejada: 50%.</p><div class="fig" id="figSim"><svg></svg></div>
      <h2>Questões por dia</h2><div class="fig" id="figDay" style="height:180px"><svg></svg></div></div>
  </section>
  <section class="grid2">${prevCard()}<div class="panel"><h2>Previsão ao longo do tempo</h2><div class="fig" id="figPrev" style="height:170px"><svg></svg></div></div></section>
  ${motCard()}${topCard()}
  ${syncCard()}${dataCard()}${appCard()}
  ${heatmap()}${qlogCard()}
  <section class="grid2">
    <div class="panel"><h2>Por prova</h2>${exRows.length ? `<div class="scroll"><table><thead><tr><th>Prova</th><th class="r">Feitas</th><th class="r">Acerto</th></tr></thead><tbody>${exRows.map(x => `<tr><td>${esc(examLabel(x.e.id))}</td><td class="r num">${x.a}/${x.n}</td><td class="r num">${pct(x.ok, x.a)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Sem dados.</p>'}</div>
    <div class="panel"><h2>Pontos fracos</h2><p class="muted small" style="margin:0">Áreas com pelo menos 5 respostas e menor acerto.</p>${weakest().slice(0, 5).map(s => `<div class="row" style="justify-content:space-between"><span>${esc(s.n)}</span><span class="row" style="gap:8px"><span class="num small muted">${s.ans ? pct(s.ok, s.ans) + '% em ' + s.ans : 'pouco treinada'}</span><button class="btn" data-act="train" data-a="${s.i}">Treinar</button></span></div>`).join('')}
    <div class="row"><button class="btn" data-act="gowrong">Rever todas as erradas</button></div></div>
  </section>`;
}
function drawCharts() {
  const sims = Object.values(S.sims).filter(s => s.fin).sort((a, b) => a.fin < b.fin ? -1 : 1);
  const days = {}; for (const r of Object.values(S.resp)) { if (!r || !r.n) continue; const d = r.d || (r.t || '').slice(0, 10); if (!d) continue; days[d] = (days[d] || 0) + 1; }
  const css = getComputedStyle(document.documentElement);
  const C = k => css.getPropertyValue(k).trim();
  const draw = (box, pts, opt) => {
    const svg = box.querySelector('svg'); const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    if (!pts.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="${C('--muted')}" font-size="14">Sem dados ainda</text>`; return; }
    const L = 34, R = 10, T = 14, B = 26, iw = W - L - R, ih = H - T - B; const max = opt.max || Math.max(...pts.map(p => p.v), 1);
    const bw = Math.min(42, iw / pts.length * .7);
    let g = '';
    [0, .5, 1].forEach(f => { const y = T + ih - f * ih; g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="${C('--rule')}" ${f === .5 && opt.half ? 'stroke-dasharray="4 4" stroke="' + C('--alarm') + '"' : ''}/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="13" fill="${C('--muted')}">${Math.round(max * f)}${opt.suf || ''}</text>`; });
    pts.forEach((p, i) => { const x = L + (i + .5) * iw / pts.length; const h = ih * p.v / max; g += `<rect x="${x - bw / 2}" y="${T + ih - h}" width="${bw}" height="${Math.max(h, 1)}" rx="3" fill="${opt.col ? opt.col(p) : C('--pen')}"/>`; if (W > 420 || pts.length < 8) g += `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="13" fill="${C('--muted')}">${esc(p.l)}</text>`; });
    svg.innerHTML = g;
  };
  const fs = $('#figSim'), fd = $('#figDay');
  const ps = sims.slice(-12).map((s, i) => ({ v: pct(s.score, s.qids.length - (s.anul || 0)), l: fmtD(s.fin.slice(0, 10)) }));
  const dk = Object.keys(days).sort().slice(-14).map(d => ({ v: days[d], l: fmtD(d) }));
  const fp = $('#figPrev'); const pp = Object.keys(S.prev).sort().slice(-14).map(d => ({ v: S.prev[d].v, l: fmtD(d) }));
  const run = () => { if (fp) draw(fp, pp, { max: 40, half: true, col: p => p.v >= 20 ? C('--ok') : C('--alarm') }); if (fs) draw(fs, ps, { max: 100, suf: '%', half: true, col: p => p.v >= 50 ? C('--pen') : C('--alarm') }); if (fd) draw(fd, dk, {}); };
  run();
  if (window.ResizeObserver) { const ro = new ResizeObserver(run); fs && ro.observe(fs); fp && ro.observe(fp); }
}

/* ---------- ANOTAÇÕES ---------- */
const NF = { kind: '', area: '', q: '' };
function vNotas() {
  const all = Object.entries(S.notas).filter(([, n]) => n && n.text).map(([id, n]) => ({ id, ...n })).sort((a, b) => (a.upd || '') < (b.upd || '') ? 1 : -1);
  const term = NF.q.toLowerCase();
  const list = all.filter(n => (!NF.kind || n.kind === NF.kind) && (NF.area === '' || String(n.area) === String(NF.area)) && (!term || n.text.toLowerCase().includes(term)));
  return `<section><h1>Anotações</h1><p class="muted" style="margin:6px 0 0">Tudo o que você anotou nas questões, nos temas e livremente, num só lugar.</p></section>
  <section class="panel flat"><div class="row" style="align-items:flex-end">
    <label class="f">Tipo<select id="nf-kind" data-nf="kind"><option value="">Todas</option><option value="q" ${NF.kind === 'q' ? 'selected' : ''}>De questões</option><option value="t" ${NF.kind === 't' ? 'selected' : ''}>De temas</option><option value="l" ${NF.kind === 'l' ? 'selected' : ''}>Livres</option></select></label>
    <label class="f">Área<select id="nf-area" data-nf="area"><option value="">Todas</option>${AREAS.map((a, i) => `<option value="${i}" ${String(i) === String(NF.area) ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
    <label class="f" style="flex:1 1 220px">Buscar<input type="search" id="nf-q" data-nf="q" value="${esc(NF.q)}"></label></div></section>
  <section class="panel"><h2>Nova anotação livre</h2>${noteEditor('l', 'l_' + Date.now().toString(36), '', 'Texto')}</section>
  <section class="list">${list.length ? list.map(n => {
    const head = n.kind === 'q' && Q[n.ref] ? `${examLabel(Q[n.ref].e)} · questão ${Q[n.ref].n}` : n.kind === 't' ? 'Tema' : 'Anotação livre';
    return `<article class="panel"><div class="qh"><button class="btn s ghost" data-act="nimp" data-id="${esc(n.id)}" aria-pressed="${!!n.imp}" aria-label="Marcar como importante" style="font-size:16px;color:${n.imp ? 'var(--warn)' : 'var(--muted)'}">${n.imp ? '★' : '☆'}</button><b>${esc(head)}</b>${n.area !== '' && n.area != null && AREAS[n.area] ? `<span class="chip pen">${esc(AREAS[n.area])}</span>` : ''}<span class="num">${n.upd ? fmtD(n.upd.slice(0, 10)) : ''}</span></div>
      <div class="qs">${esc(n.text)}</div>
      ${n.kind === 'q' && Q[n.ref] ? `<details><summary class="btn ghost">Ver a questão</summary>${qCard(Q[n.ref], { reveal: true, lock: true, chosen: R(n.ref)?.a || null })}</details>` : ''}
      <details><summary class="btn ghost">Editar</summary>${noteEditor(n.kind, n.kind === 'l' ? n.id : n.ref, n.area ?? '', 'Texto')}</details></article>`;
  }).join('') : `<div class="empty">${all.length ? 'Nenhuma anotação com esses filtros.' : 'Nenhuma anotação ainda. Use “Anotar” em qualquer questão, o campo de cada tema no Planejador ou o quadro acima.'}</div>`}</section>
  ${hlCard()}`;
}

/* ---------- estilo mystdy: barra lateral, relógio, questões rápidas, relatório ---------- */
const ICON = {
  conteudos: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  painel: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  plano: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M7 13h10M7 17h6"/>',
  banco: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21h15M9 8l2 2 4-4"/>',
  simulado: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zM9 13l2 2 4-4"/>',
  provas: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  relogio: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6M12 2v3"/>',
  desempenho: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  relatorio: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 10h8M8 14h5"/>',
  revisar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  vespera: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  anotacoes: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>'
};
const TABN = { painel: 'Hoje', plano: 'Planejador', conteudos: 'Conteúdos', revisar: 'Revisar', banco: 'Questões', simulado: 'Simulado', provas: 'Provas', relogio: 'Relógio', desempenho: 'Desempenho', relatorio: 'Relatório', anotacoes: 'Anotações', vespera: 'Véspera' };
let selDay = null;
const fmtM = m => { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h${pad(r)}` : `${h}h`; };
const metaOf = d => { const o = (S.pl[d] || {}).meta; if (o != null && o !== '') return Number(o); const p = PLANMAP[d]; if (!p) return 0; const f = faseOf(d, p[1]); return f === 'leve' ? 60 : f === 'intensa' ? 210 : 0; };
const minOf = d => Math.round(((S.tempo[d] || {}).m || 0) + (CK.phase === 'foco' && d === todayISO() ? Math.max(0, ckEl() - (CK.cm || 0)) / 60 : 0));
const addD = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
const wkStart = s => addD(s, -((parseD(s).getDay() + 6) % 7));
/* relógio (pomodoro) */
const CKDEF = { mode: 'pomo', run: false, phase: 'foco', t0: 0, acc: 0, cm: 0, foco: 50, pausa: 10, tmin: 30, fdiv: 5, fb: 0 };
const CK = (() => { try { return Object.assign({}, CKDEF, JSON.parse(localStorage.getItem('suseme-ck') || '{}')); } catch (e) { return Object.assign({}, CKDEF); } })();
const ckSave = () => { try { localStorage.setItem('suseme-ck', JSON.stringify(CK)); } catch (e) {} };
const MODES = { pomo: 'Pomodoro', flow: 'Flowmodoro', timer: 'Timer', crono: 'Cronômetro' };
const ckEl = () => CK.acc + (CK.run ? (Date.now() - CK.t0) / 1000 : 0);
const ckLen = () => CK.mode === 'pomo' ? (CK.phase === 'foco' ? CK.foco : CK.pausa) * 60 : CK.mode === 'timer' ? CK.tmin * 60 : CK.mode === 'flow' && CK.phase === 'pausa' ? CK.fb : Infinity;
const ckUp = () => ckLen() === Infinity;
const ckLeft = () => Math.max(0, ckLen() - ckEl());
const ckShown = () => ckUp() ? ckEl() : ckLeft();
const ckFrac = () => ckUp() ? (ckEl() % 3600) / 3600 : Math.min(1, ckEl() / ckLen());
const phLabel = () => CK.phase === 'foco' ? (CK.mode === 'crono' ? 'CRONÔMETRO' : CK.mode === 'timer' ? 'TIMER' : 'FOCO') : 'PAUSA';
const fmtClk = s => { s = Math.round(s); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + `${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };
function ckCommit() { if (CK.phase !== 'foco') return; const sec = ckEl() - (CK.cm || 0); if (sec < 30) return; CK.cm = (CK.cm || 0) + sec; const d = todayISO(); const cur = (S.tempo[d] || {}).m || 0; put('tempo', d, { m: Math.round((cur + sec / 60) * 10) / 10 }); }
function ckToggle() { if (CK.run) { CK.acc = ckEl(); CK.run = false; ckCommit(); } else { CK.t0 = Date.now(); CK.run = true; ckAskNotify(); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (e) {} } ckSave(); render(); }
function ckNext() { CK.phase = CK.phase === 'foco' ? 'pausa' : 'foco'; CK.acc = 0; CK.cm = 0; CK.t0 = Date.now(); }
function ckReset() { if (CK.run || CK.acc) { CK.acc = ckEl(); ckCommit(); } CK.run = false; CK.acc = 0; CK.cm = 0; CK.phase = 'foco'; ckSave(); render(); }
function ckSkip() {
  CK.acc = ckEl(); ckCommit();
  if (CK.mode === 'flow' && CK.phase === 'foco') { CK.fb = Math.max(60, Math.round(CK.acc / (CK.fdiv || 5))); ckNext(); CK.run = true; toast('Pausa de ' + fmtClk(CK.fb) + ' (foco ÷ ' + CK.fdiv + ')'); }
  else if (CK.mode === 'flow') { ckNext(); CK.run = false; }
  else ckNext();
  ckSave(); render();
}
function ckMode(m) { if (CK.run || CK.acc) { CK.acc = ckEl(); ckCommit(); } Object.assign(CK, { mode: m, run: false, phase: 'foco', acc: 0, cm: 0 }); ckSave(); render(); }
function ckTick() {
  if (CK.run && !ckUp() && ckLeft() <= 0) {
    CK.acc = ckLen(); CK.t0 = Date.now(); ckCommit();
    if (CK.mode === 'timer') { CK.run = false; CK.acc = 0; CK.cm = 0; toast('Timer encerrado.'); ckAlarm('Timer encerrado.', 'pausa'); }
    else if (CK.mode === 'flow') { ckNext(); CK.run = false; toast('Pausa encerrada. Inicie o próximo bloco quando quiser.'); ckAlarm('Pausa encerrada. Inicie o próximo bloco quando quiser.', 'foco'); }
    else { ckNext(); const m = CK.phase === 'pausa' ? 'Bloco concluído. Hora da pausa.' : 'Pausa encerrada. De volta aos estudos.'; toast(m); ckAlarm(m, CK.phase); }
    ckSave(); render(); return;
  }
  const txt = fmtClk(ckShown()); ckTitle();
  for (const id of ['hjT', 'ckBig']) { const el = document.getElementById(id); if (el) el.textContent = txt; }
  const arc = document.getElementById('ckArc'); if (arc) arc.style.strokeDashoffset = String(arc.dataset.c * (1 - ckFrac()));
  const fl = document.getElementById('flowHint'); if (fl) fl.textContent = 'Pausa prevista: ' + fmtClk(Math.max(60, ckEl() / (CK.fdiv || 5)));
  const bub = $('#ckBub');
  if (CK.run && view !== 'relogio') { const c = 2 * Math.PI * 29; bub.innerHTML = `<button data-act="goclock" aria-label="Abrir relógio">${ring(64, 29, 4, c * (1 - ckFrac()), c)}<span style="position:relative;font-size:${txt.length > 5 ? 11 : 12.5}px">${txt}</span></button>`; }
  else bub.innerHTML = '';
  const tm = document.getElementById('hjM'); if (tm) tm.textContent = fmtM(minOf(todayISO()));
}
const ring = (S_, r, w, off, c) => `<svg viewBox="0 0 ${S_} ${S_}" aria-hidden="true"><circle cx="${S_ / 2}" cy="${S_ / 2}" r="${r}" fill="none" stroke="var(--soft)" stroke-width="${w}"/><circle cx="${S_ / 2}" cy="${S_ / 2}" r="${r}" fill="none" stroke="${CK.phase === 'foco' ? 'var(--pen)' : 'var(--rest)'}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${S_ / 2} ${S_ / 2})"/></svg>`;
setInterval(ckTick, 1000);
function vRelogio() {
  const c = 2 * Math.PI * 112; const t = todayISO();
  return `<section><h1>Relógio de estudo</h1><p class="muted" style="margin:6px 0 0">Pomodoro, flowmodoro, timer ou cronômetro. Todo tempo de estudo (fora das pausas) entra sozinho nas horas do dia e na meta.</p></section>
  <section class="grid2"><div class="panel"><div class="ckmain">
    <div class="seg" role="group" aria-label="Modo do relógio">${Object.entries(MODES).map(([k, l]) => `<button data-act="ckMode" data-m="${k}" aria-pressed="${CK.mode === k}">${l}</button>`).join('')}</div>
    <p class="muted small" style="margin:0;text-align:center;max-width:46ch">${{ pomo: 'Blocos fixos de foco e pausa, em ciclo.', flow: 'Estude o quanto o foco durar. Ao parar, a pausa é proporcional ao tempo estudado.', timer: 'Contagem regressiva de um tempo escolhido. Bom para provas e blocos de questões.', crono: 'Conta o tempo livremente, sem limite.' }[CK.mode]}</p>
    <div class="ckring">${ring(250, 112, 12, c * (1 - ckFrac()), c).replace('stroke-dashoffset', 'id="ckArc" data-c="' + c + '" stroke-dashoffset')}<div class="ckin"><span class="ckph" style="color:${CK.phase === 'foco' ? 'var(--pen)' : 'var(--rest)'}">${phLabel()}</span><span id="ckBig">${fmtClk(ckShown())}</span><span class="muted small">${CK.run ? 'contando' : ckEl() > 0 ? 'pausado' : 'pronto'}</span></div></div>
    <div class="ckctl"><button class="btn pri" style="min-width:130px" data-act="ckToggle">${CK.run ? 'Pausar' : ckEl() > 0 ? 'Continuar' : 'Iniciar'}</button>${CK.mode === 'pomo' ? `<button class="btn" data-act="ckSkip">${CK.phase === 'foco' ? 'Ir para a pausa' : 'Pular a pausa'}</button>` : CK.mode === 'flow' ? `<button class="btn" data-act="ckSkip" >${CK.phase === 'foco' ? 'Parar e descansar' : 'Pular a pausa'}</button>` : ''}<button class="btn" data-act="ckReset">Zerar</button></div>
    ${CK.mode === 'flow' && CK.phase === 'foco' ? '<p class="small muted" id="flowHint" style="margin:0"></p>' : ''}
    <div class="row">${CK.mode === 'pomo' ? `<label class="f">Foco (min)<input type="number" min="5" max="180" value="${CK.foco}" data-ck="foco" style="width:90px"></label><label class="f">Pausa (min)<input type="number" min="1" max="60" value="${CK.pausa}" data-ck="pausa" style="width:90px"></label>` : CK.mode === 'timer' ? `<label class="f">Duração (min)<input type="number" min="1" max="600" value="${CK.tmin}" data-ck="tmin" style="width:100px"></label><span class="row" style="gap:6px;align-self:flex-end">${[25, 60, 120].map(m => `<button class="btn s" data-act="ckPreset" data-m="${m}">${m === 120 ? '2h (prova)' : m + ' min'}</button>`).join('')}</span>` : CK.mode === 'flow' ? `<label class="f">Pausa = foco ÷<input type="number" min="2" max="10" value="${CK.fdiv}" data-ck="fdiv" style="width:90px"></label>` : ''}</div>
    <div class="row small" style="gap:8px"><button class="btn s" data-act="cktog" data-k="snd" aria-pressed="${CK.snd !== false}">${CK.snd !== false ? '🔔 Som ligado' : '🔕 Som desligado'}</button><button class="btn s" data-act="cktog" data-k="ntf" aria-pressed="${CK.ntf !== false}">${CK.ntf !== false ? 'Notificação ligada' : 'Notificação desligada'}</button><button class="btn s ghost" data-act="cktest">Testar aviso</button><span class="muted">Notificações: ${notifState()}. O tempo restante aparece no título da aba.</span></div>
  </div></div>
  <div class="panel"><h2>Hoje</h2><div class="kpis"><div class="kpi"><span>Estudado</span><b id="hjM">${fmtM(minOf(t))}</b></div><div class="kpi"><span>Meta</span><b>${fmtM(metaOf(t))}</b></div></div>
    <div class="bar"><i style="width:${metaOf(t) ? Math.min(100, minOf(t) / metaOf(t) * 100) : 0}%"></i></div>
    <h3>Registrar tempo manualmente</h3><div class="row"><input type="number" id="manM" min="1" placeholder="min" style="width:110px"><button class="btn" data-act="manAdd">Somar ao dia</button></div>
    <h3>Últimos 7 dias</h3>${[...Array(7)].map((_, i) => { const d = addD(t, -i); const m = minOf(d), g = metaOf(d); return `<div class="hbar"><span>${i ? DOWL[parseD(d).getDay()] + ' ' + fmtD(d) : 'Hoje'}</span><div class="track"><i style="width:${g ? Math.min(100, m / g * 100) : m ? 100 : 0}%" class="${g && m < g * .75 && i ? 'lo' : ''}"></i></div><span class="num small r">${fmtM(m)} / ${fmtM(g)}</span></div>`; }).join('')}
  </div></section>`;
}
/* barra lateral */
function renderSide() {
  const t = todayISO(); if (!selDay) selDay = PLANMAP[t] ? t : PLAN[0][0];
  const d = selDay, p = PLANMAP[d];
  const nav = `<nav class="card vtabs" aria-label="Seções">${Object.keys(TABN).map(k => `<a href="#${k}" ${view === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${TABN[k]}${k === 'simulado' && Object.values(S.sims).some(s => !s.fin) ? '<span class="bdg">1</span>' : ''}${k === 'revisar' && (revDue().length + cardsDue().length) ? `<span class="bdg">${revDue().length + cardsDue().length}</span>` : ''}</a>`).join('')}</nav>`;
  const dia = `<div class="card"><div class="daynav"><button class="ib" aria-label="Dia anterior" data-act="sdMv" data-n="-1">‹</button><button class="dl" data-act="sdToday">${d === t ? 'Hoje · ' : ''}${fmtD(d)}</button><button class="ib" aria-label="Próximo dia" data-act="sdMv" data-n="1">›</button></div>
    <p class="muted small" style="margin:6px 0 0;text-align:center">${DOWL[parseD(d).getDay()]}${p ? ' · ' + esc(p[1]) : ''}</p></div>`;
  const st = S.pl[d] || {};
  const its = dayItems(d).filter(x => !x.moved);
  const tasks = its.length ? its.map(x => { const on = isDone(d, x.k); return `<div class="row" style="gap:4px;flex-wrap:nowrap"><button class="act ${on ? 'on' : ''}" data-act="sck" data-d="${d}" data-i="${x.k}"><span class="box"></span><span class="t">${esc(x.t)}${x.from ? ' <span class="chip warn">atrasada</span>' : ''}</span></button>${x.a ? `<button class="btn s ghost" data-act="task" data-d="${d}" data-i="${x.k}" aria-label="Abrir">Abrir</button>` : ''}</div>`; }).join('') : `<p class="muted small" style="margin:0">${p ? 'Dia de descanso.' : 'Fora do cronograma.'}</p>`;
  const nRev = revDue().length + cardsDue().length;
  const md = metaOf(d), mm = minOf(d);
  const ativ = `<section class="card"><div class="h3row"><h3>Tarefas do dia</h3>${its.length ? `<span class="small muted num">${its.filter(x => isDone(d, x.k)).length}/${its.length}</span>` : ''}</div>${tasks}${d === t && nRev ? `<a class="act" href="#revisar" style="--c:var(--acc);text-decoration:none;color:inherit"><span class="box"></span><span class="t">Revisar ${nRev} ${nRev === 1 ? 'item' : 'itens'} (erradas e flashcards)</span></a>` : ''}${d === t && overdue().length ? `<button class="btn s" style="width:100%;margin-top:6px" data-act="replan">Replanejar ${overdue().length} atrasada(s)</button>` : ''}
    <div class="daysum"><span>Hora líquida</span><b>${fmtM(mm)} <span class="muted">/ ${fmtM(md)}</span></b></div><div class="bar" style="margin-top:6px"><i style="width:${md ? Math.min(100, mm / md * 100) : 0}%"></i></div></section>`;
  const hoje = `<section class="card"><div class="h3row"><h3>Relógio</h3><span class="small muted">hoje ${fmtM(minOf(t))}</span></div>
    <div class="hjck"><div><span class="ckph" style="color:${CK.phase === 'foco' ? 'var(--pen)' : 'var(--rest)'}">${MODES[CK.mode].toUpperCase()}${CK.phase === 'pausa' ? ' · PAUSA' : ''}</span><b id="hjT">${fmtClk(ckShown())}</b></div><button class="btn ${CK.run ? '' : 'pri'} s" data-act="ckToggle">${CK.run ? 'Pausar' : ckEl() > 0 ? 'Continuar' : 'Iniciar'}</button></div></section>`;
  const L = Object.values(S.qlog).filter(q => q.d === t); const f = L.reduce((s, q) => s + q.f, 0), a = L.reduce((s, q) => s + q.a, 0);
  const quest = `<section class="card"><div class="h3row"><h3>Questões rápidas</h3>${f ? `<span class="small">Hoje <b>${a}/${f}</b> · ${pct(a, f)}%</span>` : ''}</div>
    <p class="muted small" style="margin:0 0 6px">Para questões feitas fora da plataforma (apostila, outro banco).</p>
    <div class="qq"><label class="f">Fiz<input type="number" min="1" id="qqF" inputmode="numeric" placeholder="30"></label><label class="f">Acertei<input type="number" min="0" id="qqA" inputmode="numeric" placeholder="21"></label>
    <label class="f full">Área<select id="qqR">${AREAS.map((x, i) => `<option value="${i}" ${String(i) === String(qqLast) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <button class="btn pri s full" data-act="qqAdd">Registrar</button></div>
    ${L.length ? `<div class="qqlist">${L.slice(-4).reverse().map(q => `<span class="bch">${esc(AREAS[q.ar] || '')} ${q.a}/${q.f}<button class="qqx" data-act="qqDel" data-id="${q.id}" aria-label="Apagar">×</button></span>`).join('')}</div>` : ''}</section>`;
  const sk = streak(); const wq = weekQ();
  const seq = `<section class="card"><div class="h3row"><h3>🔥 ${sk.n} ${sk.n === 1 ? 'dia seguido' : 'dias seguidos'}</h3><span class="small muted num">${wq.q}/${metaQ()} na semana</span></div><div class="bar"><i style="width:${Math.min(100, wq.q / metaQ() * 100)}%"></i></div></section>`;
  $('#side').innerHTML = nav + dia + seq + ativ + hoje + quest;
}
let qqLast = 1;
/* heatmap */
function heatmap() {
  const t = todayISO(); const days = {};
  for (const r of Object.values(S.resp)) if (r && r.n && r.d) days[r.d] = (days[r.d] || 0) + 1;
  for (const q of Object.values(S.qlog)) days[q.d] = (days[q.d] || 0) + q.f;
  const end = t, start = addD(wkStart(t), -7 * 17);
  let cells = '', n = 0, act = 0;
  for (let d = start; d <= addD(wkStart(t), 6); d = addD(d, 1)) {
    if (d > end) { cells += '<i class="f"></i>'; continue; }
    const q = days[d] || 0, m = minOf(d); const sc = q + m / 3; n++; if (sc > 0) act++;
    const lv = sc <= 0 ? 0 : sc < 15 ? 1 : sc < 40 ? 2 : sc < 80 ? 3 : 4;
    cells += `<i class="${lv ? 'l' + lv : ''}" title="${fmtD(d)}: ${q} questões · ${fmtM(m)}"></i>`;
  }
  return `<section class="panel"><h2>Dias de estudo</h2><p class="muted small" style="margin:0">Últimas 18 semanas. Cor mais forte: mais questões e mais tempo de relógio. ${act} de ${n} dias com estudo.</p>
    <div class="hmy"><div class="hmd"><span>seg</span><span></span><span>qua</span><span></span><span>sex</span><span></span><span>dom</span></div><div class="hmc">${cells}</div></div>
    <div class="row small muted">Menos <i class="hlv"></i><i class="hlv l1"></i><i class="hlv l2"></i><i class="hlv l3"></i><i class="hlv l4"></i> Mais</div></section>`;
}
function qlogCard() {
  const L = Object.values(S.qlog); if (!L.length) return '';
  const by = {}; L.forEach(q => { by[q.ar] = by[q.ar] || [0, 0]; by[q.ar][0] += q.f; by[q.ar][1] += q.a; });
  const F = L.reduce((s, q) => s + q.f, 0), A = L.reduce((s, q) => s + q.a, 0);
  return `<section class="panel"><h2>Questões fora da plataforma</h2><p class="muted small" style="margin:0">${F} questões registradas · ${pct(A, F)}% de acerto</p>
    <div class="list" style="gap:8px">${Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).map(([ar, [f, a]]) => `<div class="hbar"><span>${esc(AREAS[ar] || '')}</span><div class="track"><i class="${pct(a, f) < 50 ? 'lo' : pct(a, f) < 70 ? 'mid' : ''}" style="width:${pct(a, f)}%"></i><span class="mark" style="left:50%"></span></div><span class="num small r">${pct(a, f)}% · ${f}</span></div>`).join('')}</div></section>`;
}
/* relatório semanal */
let relW = null;
function vRelatorio() {
  const t = todayISO(); if (!relW) relW = wkStart(t); const w = relW, we = addD(w, 6);
  const inW = d => d && d >= w && d <= we;
  let min = 0, meta = 0, ok = 0, nd = 0, tk = 0, tt = 0;
  for (let i = 0; i < 7; i++) { const d = addD(w, i); if (d > t) continue; const m = minOf(d), g = metaOf(d); min += m; meta += g; if (g) { nd++; if (m >= g) ok++; } const p = PLANMAP[d]; if (p) { tt += p[2].length; tk += p[2].filter((_, j) => (S.pl[d] || {}).done?.[j]).length; } }
  const rs = Object.values(S.resp).filter(r => r && r.n && inW(r.d)); const rok = rs.filter(r => r.ok).length;
  const ql = Object.values(S.qlog).filter(q => inW(q.d)); const qf = ql.reduce((s, q) => s + q.f, 0), qa = ql.reduce((s, q) => s + q.a, 0);
  const sims = Object.values(S.sims).filter(s => s.fin && inW(s.fin.slice(0, 10)));
  const r = S.rel[w] || {};
  return `<section class="row" style="justify-content:space-between"><div><h1>Relatório semanal</h1><p class="muted" style="margin:6px 0 0">Olhe para trás uma vez por semana: o que foi bom, o que travou e o que ajustar.</p></div>
    <span class="row"><button class="ib" aria-label="Semana anterior" data-act="rwMv" data-n="-7">‹</button><b class="num">${fmtD(w)} – ${fmtD(we)}</b><button class="ib" aria-label="Próxima semana" data-act="rwMv" data-n="7">›</button></span></section>
  <div class="wkbar"><div class="row"><span>Meta <b>${fmtM(meta)}</b></span><span>Feito <b>${fmtM(min)}</b></span><span>${!meta ? 'Sem meta' : min >= meta ? 'Meta batida' : 'Faltaram <b>' + fmtM(meta - min) + '</b>'}</span></div><div class="bar"><i style="width:${meta ? Math.min(100, min / meta * 100) : 0}%"></i></div></div>
  <div class="sum"><div>Dias com meta batida: <b>${ok}/${nd}</b></div><div>Tarefas do plano: <b>${tk}/${tt}</b></div>
    <div>Questões na plataforma: <b>${rs.length}</b>${rs.length ? ` · ${pct(rok, rs.length)}% de acerto` : ''}</div>${qf ? `<div>Questões fora: <b>${qa}/${qf}</b> · ${pct(qa, qf)}%</div>` : ''}
    <div>Simulados: ${sims.length ? sims.map(s => `<b>${esc(s.title)}</b> ${s.score}/${s.qids.length - (s.anul || 0)}`).join(', ') : 'nenhum'}</div></div>
  <section class="panel"><label class="f">O que foi bom<textarea data-rel="bom" data-w="${w}">${esc(r.bom || '')}</textarea></label><label class="f">Dificuldades<textarea data-rel="dif" data-w="${w}">${esc(r.dif || '')}</textarea></label><label class="f">Dúvidas e ajustes para a próxima semana<textarea data-rel="duv" data-w="${w}">${esc(r.duv || '')}</textarea></label>
  <div class="row"><button class="btn pri" data-act="relCopy">Copiar relatório</button><span class="muted small">Salva automaticamente.</span></div></section>`;
}
function relText() { const w = relW, r = S.rel[w] || {}; return `Relatório da semana ${fmtD(w)} a ${fmtD(addD(w, 6))}\n\nO que foi bom:\n${r.bom || '-'}\n\nDificuldades:\n${r.dif || '-'}\n\nDúvidas e ajustes:\n${r.duv || '-'}`; }

/* ---------- revisão espaçada, flashcards, motivos, temas recorrentes, véspera, previsão ---------- */
const IVQ = [1, 3, 7, 15];            // intervalos das questões erradas (dias)
const IVC = [1, 3, 7, 15, 30];        // intervalos dos flashcards
const MOT = [['nao', 'Não sabia'], ['conf', 'Confundi conceitos'], ['li', 'Li errado / pressa'], ['peg', 'Pegadinha da banca'], ['chute', 'Chutei']];
function revUpdate(id, ok) {
  const t = todayISO(), rv = S.rev[id];
  if (!ok) { put('rev', id, { box: 0, due: addD(t, IVQ[0]), lap: ((rv && rv.lap) || 0) + 1 }); return; }
  if (rv && !rv.done && rv.due <= t) { const nb = (rv.box || 0) + 1; put('rev', id, nb >= IVQ.length ? { box: nb, done: true, lap: rv.lap || 0, fin: t } : { box: nb, due: addD(t, IVQ[nb]), lap: rv.lap || 0 }); }
}
const revDue = () => { const t = todayISO(); return Object.entries(S.rev).filter(([id, r]) => r && !r.done && r.due <= t && Q[id]).map(([id]) => id); };
/* flashcards a partir das anotações */
function cardsAll() {
  return Object.entries(S.notas).filter(([, n]) => n && n.text).map(([id, n]) => {
    let front, back = n.text;
    if (n.kind === 'q' && Q[n.ref]) { const q = Q[n.ref]; front = `${examLabel(q.e)} · questão ${q.n}\n${q.s.length > 260 ? q.s.slice(0, 260) + '…' : q.s}`; back = n.text + (q.a !== 'X' ? `\n\nGabarito: ${q.a}) ${q.o['ABCD'.indexOf(q.a)]}` : ''); }
    else if (n.kind === 't') front = `${AREAS[n.area] || 'Tema'}: o que você anotou sobre este tema?`;
    else { const ls = n.text.split('\n'); if (ls.length > 1) { front = ls[0]; back = ls.slice(1).join('\n').trim(); } else front = 'Anotação livre'; }
    return { id, front, back, area: n.area, st: S.cards[id] || null };
  });
}
const cardsDue = () => { const t = todayISO(); return cardsAll().filter(c => !c.st || (!c.st.done && c.st.due <= t)); };
/* temas que mais se repetem */
const TOPICS = [
  ['Leis do SUS', null], ['Dengue', /dengue/], ['Chikungunya e zika', /chikun|chicun|zika/], ['Leptospirose', /leptosp|weil/], ['Meningites', /meningit/],
  ['HIV/AIDS', /\bhiv\b|\baids\b|\bsida\b/], ['Tuberculose', /tubercul/], ['Influenza', /influenza|oseltamivir/], ['Tétano e raiva', /t[ée]tano|antitet|raiva|antirr[áa]b/],
  ['Vacinação', /vacina/], ['Endocardite', /endocardit/], ['Sepse e choque', /seps|s[ée]ptic|\bchoque\b/], ['IAM e trombólise', /infarto|supradesn|trombol[íi]|fibrinol/],
  ['Arritmias e PCR', /taquicardia|fibrila[çc][ãa]o|arritm|parada card|desfibril|el[ée]trica sem pulso|bloqueio atrioventricular|\bbav\b/], ['Dissecção de aorta', /dissec[çc]/],
  ['Tamponamento', /tamponamento|pulso paradoxal/], ['AVC', /acidente vascular|\bav[ec]\b|rt-pa/], ['Hemorragia subaracnoide', /subaracn/],
  ['Convulsão e estado de mal', /estado de mal|status epil|convuls/], ['Cetoacidose e hipoglicemia', /cetoacidose|hiperosmolar|hipoglicem/],
  ['Tireoide', /tireo|tiroid|tireot/], ['Potássio', /hipercalem|hipocalem|potass|hiperpotass|hipopotass/], ['Ácido-base', /[âa]nion gap|hiato ani|acidose|alcalose/],
  ['Sódio', /hiponatrem|hipernatrem|mielin[óo]lise/], ['Pancreatite', /pancreatit/], ['HDA e varizes', /hemorragia digestiva|varizes/],
  ['Cirrose e PBE', /peritonite bacteriana|cirros|ascite/], ['TEP e TVP', /tromboembolismo|embolia pulmonar|trombose venosa|\btep\b|\btvp\b/],
  ['Pré-eclâmpsia e HELLP', /ecl[âa]mpsia|hellp|sulfato de magn/], ['Intoxicações', /intoxica/], ['Queimaduras', /queimad/], ['TCE e Glasgow', /glasgow|traumatismo cr[âa]nio|\btce\b/],
  ['Pneumotórax e trauma torácico', /pneumot[óo]rax|hemot[óo]rax/], ['Lesão renal aguda e diálise', /insufici[êe]ncia renal aguda|les[ãa]o renal aguda|necrose tubular|indica[çc][ãa]o de di[áa]lise|di[áa]lise de urg/], ['Anemia falciforme', /falciform|falc[êe]m/]
];
let TOPQ = null;
function topicIndex() {
  if (TOPQ) return TOPQ; TOPQ = TOPICS.map(([n, re]) => ({ n, ids: [], years: new Set() }));
  for (const q of D.q) { const txt = ((q.x || '') + ' ' + q.s + ' ' + q.o.join(' ')).toLowerCase(); TOPICS.forEach(([, re], i) => { if (re ? re.test(txt) : q.ar === 0) { TOPQ[i].ids.push(q.id); TOPQ[i].years.add(EX[q.e].y); } }); }
  TOPQ.forEach(t => { t.ny = t.years.size; t.ans = t.ids.filter(id => R(id)).length; });
  TOPQ.sort((a, b) => b.ny - a.ny || b.ids.length - a.ids.length); return TOPQ;
}
function topicStats(t) { let ans = 0, ok = 0; for (const id of t.ids) { const r = R(id); if (r) { ans++; if (r.ok) ok++; } } return { ans, ok }; }
/* previsão de nota */
function previsao() {
  const st = areaStats(); const tot = totals(); const p0 = tot.ans >= 10 ? tot.ok / tot.ans : 0.5; const k = 4;
  const acc = s => (s.ok + k * p0) / (s.ans + k);
  const spec = st.filter(s => s.i !== 0); const W = spec.reduce((a, s) => a + s.tot, 0);
  const sus = 10 * acc(st[0]); const esp = 30 * spec.reduce((a, s) => a + (s.tot / W) * acc(s), 0);
  const v = Math.round((sus + esp) * 10) / 10; const conf = tot.ans < 40 ? 'baixa' : tot.ans < 200 ? 'média' : 'boa';
  return { v, sus: Math.round(sus * 10) / 10, esp: Math.round(esp * 10) / 10, conf, n: tot.ans };
}
function prevSnap() { const p = previsao(); if (!p.n) return; const t = todayISO(); const o = S.prev[t]; if (!o || Math.abs(o.v - p.v) >= 0.1 || o.n !== p.n) put('prev', t, { v: p.v, n: p.n }); }
function prevCard() {
  const p = previsao();
  return `<div class="panel" style="border-color:var(--pen)"><div class="h3row" style="margin:0"><h3>Previsão de nota</h3><span class="chip ${p.v >= 20 ? 'ok' : 'bad'}">${p.v >= 20 ? 'acima do mínimo' : 'abaixo do mínimo'}</span></div>
    <div class="row" style="align-items:baseline;gap:6px"><b style="font-size:40px;line-height:1;font-weight:800" class="num">${p.n ? p.v.toFixed(1).replace('.', ',') : '–'}</b><span class="muted">de 40 · mínimo 20</span></div>
    <div class="bar" style="position:relative"><i style="width:${p.n ? p.v / 40 * 100 : 0}%;background:${p.v >= 20 ? 'var(--ok)' : 'var(--alarm)'}"></i></div>
    <p class="muted small" style="margin:0">${p.n ? `SUS ${p.sus.toFixed(1).replace('.', ',')}/10 · específico ${p.esp.toFixed(1).replace('.', ',')}/30. Calculada pelo seu acerto em cada área e pelo peso da área nas provas. Confiança ${p.conf} (${p.n} questões).` : 'Responda algumas questões para ver a previsão.'}</p></div>`;
}
/* replanejamento */
function dayItems(d) {
  const p = PLANMAP[d]; const st = S.pl[d] || {}; const out = [];
  if (p) p[2].forEach((x, i) => out.push({ k: String(i), t: x[0], a: x[1] || null, moved: st.moved && st.moved[i] }));
  (st.extra || []).forEach((x, j) => { if (!x.del) out.push({ k: 'x' + j, t: x.t, a: x.a || null, from: x.src, moved: x.gone, own: !!x.own }); });
  return out;
}
const isDone = (d, k) => !!((S.pl[d] || {}).done || {})[k];
function overdue() { const t = todayISO(), L = []; for (const p of PLAN) { if (p[0] >= t) break; dayItems(p[0]).forEach(it => { if (!it.moved && !isDone(p[0], it.k)) L.push({ d: p[0], ...it }); }); } return L; }
function replan() {
  const L = overdue(); if (!L.length) { toast('Nada atrasado'); return; }
  const t = todayISO(); const days = PLAN.filter(p => p[0] >= t && p[0] < '2027-01-16' && ['leve', 'intensa'].includes(faseOf(p[0], p[1]))).map(p => p[0]);
  if (!days.length) { toast('Não há dias livres antes da prova'); return; }
  const add = {}; let i = 0;
  for (const it of L) {
    let tries = 0; while (((S.pl[days[i % days.length]] || {}).extra || []).length + (add[days[i % days.length]] || []).length >= 2 && tries < days.length) { i++; tries++; }
    const dst = days[i % days.length]; (add[dst] = add[dst] || []).push({ t: it.t, a: it.a, src: it.d }); i++;
    const src = Object.assign({}, S.pl[it.d] || {});
    if (it.k[0] === 'x') { src.extra = (src.extra || []).slice(); src.extra[Number(it.k.slice(1))] = Object.assign({}, src.extra[Number(it.k.slice(1))], { gone: dst }); }
    else src.moved = Object.assign({}, src.moved || {}, { [it.k]: dst });
    S.pl[it.d] = src; put('pl', it.d, src);
  }
  for (const [d, xs] of Object.entries(add)) { const st = Object.assign({}, S.pl[d] || {}); st.extra = (st.extra || []).concat(xs); put('pl', d, st); }
  toast(L.length + ' tarefa(s) redistribuída(s) a partir de hoje'); render();
}
/* tela Revisar */
let revTab = 'q', cardFlip = false;
function vRevisar() {
  const dq = revDue(), dc = cardsDue();
  const head = `<section><h1>Revisar hoje</h1><p class="muted" style="margin:6px 0 0;max-width:72ch">Cada questão que você erra volta em 1, 3, 7 e 15 dias. Acertou na revisão, ela avança; errou, recomeça. Suas anotações viram flashcards com o mesmo sistema.</p></section>
  <div class="seg" role="group" aria-label="Tipo de revisão"><button data-act="revtab" data-t="q" aria-pressed="${revTab === 'q'}">Questões erradas · ${dq.length}</button><button data-act="revtab" data-t="c" aria-pressed="${revTab === 'c'}">Flashcards · ${dc.length}</button></div>`;
  if (revTab === 'q') {
    const fut = Object.values(S.rev).filter(r => r && !r.done && r.due > todayISO()).length, done = Object.values(S.rev).filter(r => r && r.done).length;
    return head + `<p class="muted small" style="margin:0">${fut} agendadas para os próximos dias · ${done} já fixadas (acertadas 4 vezes seguidas).</p>
      <section class="list">${dq.length ? dq.slice(0, 15).map(id => qCard(Q[id], { chosen: '' })).join('') : '<div class="empty">Nenhuma questão para revisar hoje. As que você errar entram aqui no dia seguinte.</div>'}</section>`;
  }
  if (!dc.length) return head + `<div class="empty">${cardsAll().length ? 'Nenhum flashcard para hoje.' : 'Você ainda não tem anotações. Cada anotação (de questão, de tema ou livre) vira um flashcard. Em anotações livres, a primeira linha é a frente e o resto é o verso.'}</div>`;
  const c = dc[0];
  return head + `<section class="panel" style="max-width:720px"><span class="muted small">${dc.length} para hoje${c.area !== '' && c.area != null && AREAS[c.area] ? ' · ' + esc(AREAS[c.area]) : ''}</span>
    <div class="qs" style="font-size:17px;font-weight:600">${esc(c.front)}</div>
    ${cardFlip ? `<div class="com"><p class="qs">${esc(c.back)}</p></div><div class="row"><button class="btn" data-act="cardAns" data-id="${esc(c.id)}" data-ok="0">Esqueci</button><button class="btn pri" data-act="cardAns" data-id="${esc(c.id)}" data-ok="1">Lembrei</button></div>` : `<div class="row"><button class="btn pri" data-act="cardFlip">Mostrar resposta</button></div>`}</section>`;
}
/* tela Véspera */
function vVespera() {
  const wk = weakest().slice(0, 4); const imp = Object.entries(S.notas).filter(([, n]) => n && n.text && n.imp);
  const often = Object.values(S.resp).length ? Object.entries(S.rev).filter(([id, r]) => r && (r.lap || 0) >= 1 && Q[id]).sort((a, b) => (b[1].lap || 0) - (a[1].lap || 0)).slice(0, 15).map(([id]) => Q[id]) : [];
  const tops = topicIndex().slice(0, 10);
  const p = previsao();
  return `<section><h1>Revisão relâmpago da véspera</h1><p class="muted" style="margin:6px 0 0;max-width:72ch">Tudo o que você precisa reler em cerca de 1 hora: seus pontos fracos, as anotações marcadas com ★, as questões que você mais errou e os temas que a banca mais repete.</p></section>
  <section class="grid2"><div class="list">${prevCard()}
    <div class="panel"><h2>Pontos fracos</h2>${wk.map(s => `<div class="row" style="justify-content:space-between"><b>${esc(s.n)}</b><span class="muted small num">${s.ans ? pct(s.ok, s.ans) + '% em ' + s.ans : 'pouco treinada'}</span></div>${(SUBS[s.i] || []).length ? `<p class="small muted" style="margin:-6px 0 0">${esc(SUBS[s.i].join(' · '))}</p>` : ''}`).join('')}</div>
    <div class="panel"><h2>Temas que a banca mais repete</h2>${tops.map(t => `<div class="row" style="justify-content:space-between"><span>${esc(t.n)}</span><span class="muted small num">${t.ny} provas</span></div>`).join('')}</div></div>
    <div class="list"><div class="panel"><h2>Anotações importantes ★</h2>${imp.length ? imp.map(([, n]) => `<div class="qx"><span class="tag">${n.kind === 'q' && Q[n.ref] ? esc(examLabel(Q[n.ref].e) + ' · questão ' + Q[n.ref].n) : AREAS[n.area] ? esc(AREAS[n.area]) : 'Livre'}</span><span class="qs">${esc(n.text)}</span></div>`).join('') : '<p class="muted small" style="margin:0">Marque anotações com ★ na aba Anotações para que apareçam aqui.</p>'}</div>
    <div class="panel"><h2>Questões que você mais errou</h2>${often.length ? often.map(q => `<div class="qx"><span class="tag">${esc(examLabel(q.e))} · ${esc(AREAS[q.ar])}</span>${esc(q.s.length > 180 ? q.s.slice(0, 180) + '…' : q.s)}<br><b>${q.a}) ${esc(q.o['ABCD'.indexOf(q.a)] || '')}</b></div>`).join('') : '<p class="muted small" style="margin:0">Sem erros registrados ainda.</p>'}</div>
    ${hlCard(12)}<div class="panel"><h2>No dia</h2><p style="margin:0" class="small">Confira no edital de 2027 o documento exigido, a cor da caneta, o horário de fechamento dos portões e os objetos proibidos, e deixe tudo separado na véspera. Dormir cedo vale mais que uma hora a mais de estudo.</p></div></div></section>`;
}

function motCard() {
  const c = {}; let n = 0; for (const r0 of Object.values(S.resp)) if (r0 && r0.n && !r0.ok) { n++; const k = r0.mot || 'sem'; c[k] = (c[k] || 0) + 1; }
  if (!n) return '';
  const rows = MOT.concat([['sem', 'Sem motivo marcado']]).filter(([k]) => c[k]);
  const mx = Math.max(...rows.map(([k]) => c[k]));
  return `<section class="panel"><h2>Por que você erra</h2><p class="muted small" style="margin:0">${n} questões erradas. Marque o motivo logo abaixo do comentário de cada erro.</p>${rows.map(([k, l]) => `<div class="hbar"><span>${l}</span><div class="track"><i class="${k === 'li' || k === 'peg' ? 'mid' : k === 'nao' || k === 'conf' ? 'lo' : ''}" style="width:${c[k] / mx * 100}%"></i></div><span class="num small r">${c[k]} · ${pct(c[k], n)}%</span></div>`).join('')}
    <p class="small muted" style="margin:0">Não sabia e Confundi pedem estudo de teoria. Li errado e Pegadinha pedem atenção ao enunciado: grife “exceto”, “incorreta” e “NÃO” na prova.</p></section>`;
}
function topCard() {
  const T = topicIndex().slice(0, 15);
  return `<section class="panel"><h2>Temas que a banca mais repete</h2><p class="muted small" style="margin:0">Em quantas provas cada tema caiu, de 2003 a 2025, e o seu acerto nele.</p>
    <div class="scroll"><table><thead><tr><th>Tema</th><th class="r">Provas</th><th class="r">Questões</th><th class="r">Seu acerto</th><th></th></tr></thead><tbody>${T.map(t => { const st = topicStats(t); return `<tr><td>${esc(t.n)}</td><td class="r">${t.ny}</td><td class="r">${t.ids.length}</td><td class="r">${st.ans ? pct(st.ok, st.ans) + '% em ' + st.ans : '–'}</td><td><button class="btn s" data-act="trainTop" data-t="${topicIndex().indexOf(t)}">Treinar</button></td></tr>`; }).join('')}</tbody></table></div></section>`;
}
/* ---------- backup, Anki, sequência e metas ---------- */
let DL = null; (async () => { try { DL = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { DL = null; } })();
async function saveFile(name, text, mime) {
  if (DL) { try { await DL.save({ filename: name, data: new Blob([text], { type: mime }) }); return true; } catch (e) { if (e && /declin|cancel|dismiss/i.test(String(e.code || e.message))) return false; } }
  try { const u = URL.createObjectURL(new Blob([text], { type: mime })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; } catch (e) { toast('Não foi possível baixar o arquivo aqui.'); return false; }
}
function backupJSON() { return JSON.stringify({ app: 'suseme', v: 1, em: new Date().toISOString(), data: S }); }
async function doBackup() { const ok = await saveFile(`suseme-backup-${todayISO()}.json`, backupJSON(), 'application/json'); if (ok) { put('cfg', 'main', Object.assign({}, S.cfg.main || {}, { bk: todayISO() })); toast('Backup gerado'); } }
async function doRestore(file) {
  let o; try { o = JSON.parse(await file.text()); } catch (e) { toast('Arquivo inválido'); return; }
  if (!o || o.app !== 'suseme' || !o.data) { toast('Este arquivo não é um backup do Preparatório SUSEME'); return; }
  let n = 0; for (const col of COLS) for (const [id, v] of Object.entries(o.data[col] || {})) { if (v && typeof v === 'object') { put(col, id, v); n++; } }
  toast(n + ' registros restaurados'); render();
}
const ankiEsc = t => esc(String(t || '')).replace(/\t/g, ' ').replace(/\r?\n/g, '<br>');
const tagOf = a => 'suseme::' + (AREAS[a] || 'geral').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
function ankiRows() {
  const rows = [];
  for (const c of cardsAll()) rows.push([ankiEsc(c.front), ankiEsc(c.back), 'suseme::anotacao ' + tagOf(c.area)]);
  const wrong = new Set(Object.keys(S.rev).filter(id => S.rev[id] && !S.rev[id].done && Q[id]));
  for (const [id, r] of Object.entries(S.resp)) if (r && r.n && !r.ok && Q[id]) wrong.add(id);
  for (const id of wrong) {
    const q = Q[id]; const ops = q.o.map((o, i) => `${'ABCD'[i]}) ${ankiEsc(o)}`).join('<br>');
    const front = `<small>${ankiEsc(examLabel(q.e))} · questão ${q.n}</small><br>${q.x ? ankiEsc(q.x) + '<br><br>' : ''}${ankiEsc(q.s)}<br><br>${ops}`;
    const back = `<b>Gabarito: ${q.a}) ${ankiEsc(q.o['ABCD'.indexOf(q.a)] || '')}</b>${q.c ? '<br><br>' + ankiEsc(q.c) : ''}${S.notas['q_' + id] && S.notas['q_' + id].text ? '<br><br><i>Sua anotação:</i> ' + ankiEsc(S.notas['q_' + id].text) : ''}`;
    rows.push([front, back, 'suseme::errada ' + tagOf(q.ar)]);
  }
  return rows;
}
async function doAnki() {
  const rows = ankiRows(); if (!rows.length) { toast('Ainda não há anotações nem questões erradas para exportar'); return; }
  const txt = '#separator:tab\n#html:true\n#notetype:Basic\n#deck:SUSEME\n#tags column:3\n' + rows.map(r => r.join('\t')).join('\n') + '\n';
  if (await saveFile(`suseme-anki-${todayISO()}.txt`, txt, 'text/plain')) toast(rows.length + ' cards exportados');
}
/* sequência de dias e meta semanal */
function bumpDia(ok) { const d = todayISO(); const o = S.dia[d] || { q: 0, ok: 0 }; put('dia', d, { q: (o.q || 0) + 1, ok: (o.ok || 0) + (ok ? 1 : 0) }); }
function activeOn(d) { return ((S.tempo[d] || {}).m || 0) >= 1 || ((S.dia[d] || {}).q || 0) > 0 || Object.values(S.qlog).some(x => x.d === d); }
function streak() { const t = todayISO(); let d = activeOn(t) ? t : addD(t, -1), n = 0; while (activeOn(d) && n < 400) { n++; d = addD(d, -1); } let best = 0, run = 0; const all = new Set([...Object.keys(S.tempo), ...Object.keys(S.dia), ...Object.values(S.qlog).map(x => x.d)]); const ks = [...all].filter(activeOn).sort(); let prev = null; for (const k of ks) { run = prev && addD(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; } return { n, today: activeOn(t), best }; }
const metaQ = () => Number((S.cfg.main || {}).wq) || 200;
function weekQ() { const w = wkStart(todayISO()); let q = 0, ok = 0; for (let i = 0; i < 7; i++) { const d = addD(w, i); const o = S.dia[d] || {}; q += o.q || 0; ok += o.ok || 0; for (const x of Object.values(S.qlog)) if (x.d === d) { q += x.f; ok += x.a; } } return { q, ok }; }
function areaFirstPlan(a) { const p = PLAN.find(x => x[2].some(t => t[1] && t[1].b === a)); return p ? p[0] : null; }
function neglected() {
  const t = todayISO(); const last = {};
  for (const [id, r] of Object.entries(S.resp)) if (r && r.n && Q[id] && r.d) { const a = Q[id].ar; if (!last[a] || r.d > last[a]) last[a] = r.d; }
  for (const x of Object.values(S.qlog)) if (!last[x.ar] || x.d > last[x.ar]) last[x.ar] = x.d;
  const out = [];
  AREAS.forEach((n, a) => { const fp = areaFirstPlan(a); const l = last[a]; const tot = D.q.filter(q => q.ar === a).length; if (tot < 15) return;
    if (l) { const days = Math.round((parseD(t) - parseD(l)) / 864e5); if (days >= 7) out.push({ a, n, days, l }); }
    else if (fp && fp < t) out.push({ a, n, days: Math.round((parseD(t) - parseD(fp)) / 864e5), l: null }); });
  return out.sort((x, y) => y.days - x.days);
}
function streakCard() {
  const s = streak(), w = weekQ(), m = metaQ(), ng = neglected();
  const pc = Math.min(100, w.q / m * 100);
  return `<div class="panel"><div class="h3row" style="margin:0"><h3>Sequência e meta da semana</h3><span class="chip ${s.today ? 'ok' : 'warn'}">${s.today ? 'hoje já contou' : 'estude hoje para manter'}</span></div>
    <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><b class="num">🔥 ${s.n}</b><span>${s.n === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><div class="kpi"><b class="num">${s.best}</b><span>recorde</span></div><div class="kpi"><b class="num">${w.q}<span class="muted" style="font-size:.55em"> / ${m}</span></b><span>questões na semana</span></div></div>
    <div class="bar"><i style="width:${pc}%;background:${pc >= 100 ? 'var(--ok)' : 'var(--pen)'}"></i></div>
    <div class="row small" style="justify-content:space-between;gap:8px"><span class="muted">${pc >= 100 ? 'Meta batida.' : `Faltam ${m - w.q} até domingo${w.q ? ` · acerto ${pct(w.ok, w.q)}%` : ''}.`} Conta um dia quando você estuda 1 minuto no relógio ou faz uma questão.</span>
    <label class="row" style="gap:6px">Meta<input type="number" min="10" step="10" value="${m}" data-cfg="wq" style="width:84px" aria-label="Meta de questões por semana"></label></div>
    ${ng.length ? `<div class="list" style="gap:6px"><b class="small">Áreas paradas</b>${ng.slice(0, 4).map(x => `<div class="row" style="justify-content:space-between;gap:8px"><span class="small">${esc(x.n)} · <span class="muted">${x.l ? 'há ' + x.days + ' dias sem questões' : 'ainda não começou (estava no plano há ' + x.days + ' dias)'}</span></span><button class="btn s" data-act="train" data-a="${x.a}">Treinar</button></div>`).join('')}</div>` : ''}</div>`;
}
function dataCard() {
  const bk = (S.cfg.main || {}).bk; const nR = ankiRows().length;
  return `<section class="panel"><h2>Seus dados</h2>
    <p class="muted small" style="margin:0;max-width:72ch">${mode === 'db' ? 'Seu progresso fica salvo na sua conta do Claude.' : 'Seu progresso fica salvo só neste navegador. Faça backup com frequência: limpar o navegador apaga tudo.'} O backup guarda respostas, anotações, plano, simulados, tempo e revisões num arquivo .json, que você restaura aqui ou em outra cópia da plataforma (por exemplo, a do GitHub Pages).${bk ? ` Último backup: ${fmtD(bk)}.` : ''}</p>
    <div class="row"><button class="btn pri" data-act="backup">Baixar backup</button><label class="btn" style="cursor:pointer">Restaurar backup<input type="file" accept=".json,application/json" id="restoreF" hidden></label></div>
    <h3>Anki</h3><p class="muted small" style="margin:0;max-width:72ch">Gera um arquivo .txt com ${nR} card(s): suas anotações e as questões que você errou, com gabarito e comentário no verso e etiquetas por área. No Anki: Arquivo › Importar, escolha o arquivo; o baralho SUSEME e o tipo Básico já vêm configurados.</p>
    <div class="row"><button class="btn" data-act="anki" ${nR ? '' : 'disabled'}>Exportar para o Anki</button></div>
    <h3>Recomeçar do zero</h3>${RESETASK ? `<div class="panel flat" style="border-color:var(--alarm);background:var(--alarm-soft)"><p class="small" style="margin:0"><b>Apagar todo o progresso?</b> Somem respostas, simulados, anotações, destaques, riscos, flashcards, revisões, marcações do plano, tempo de estudo e metas${mode === 'db' ? ', inclusive na sua conta do Claude' : ''}. As questões e as provas continuam. Se quiser guardar uma cópia, baixe o backup antes.</p><div class="row"><button class="btn" data-act="backup">Baixar backup</button><button class="btn" style="background:var(--alarm);color:#fff;border-color:var(--alarm)" data-act="resetgo">Sim, apagar tudo</button><button class="btn ghost" data-act="resetno">Cancelar</button></div></div>` : `<p class="muted small" style="margin:0;max-width:72ch">Apaga todo o seu progresso nesta ${mode === 'db' ? 'conta' : 'cópia da plataforma'} e deixa como no primeiro acesso.</p><div class="row"><button class="btn" style="color:var(--alarm);border-color:var(--alarm)" data-act="resetask">Apagar todo o progresso…</button></div>`}</section>`;
}

/* ---------- riscar alternativas, destacar enunciado e menu do botão direito ---------- */
const mkOf = id => S.mk[id] || {};
function mkSet(id, patch) { const o = Object.assign({}, mkOf(id), patch); if (!o.x && !o.key && !(o.tags || []).length && !(o.hs || []).length && !(o.hx || []).length) { if (S.mk[id]) del('mk', id); return; } put('mk', id, o); }
function hlRender(text, rs) {
  if (!rs || !rs.length) return esc(text); let out = '', p = 0;
  rs.forEach(([a, b], i) => { if (a > p) out += esc(text.slice(p, a)); out += `<mark class="hl" data-hi="${i}">${esc(text.slice(a, b))}</mark>`; p = b; });
  return out + esc(text.slice(p));
}
function rsAdd(rs, a, b) { const all = (rs || []).concat([[a, b]]).sort((x, y) => x[0] - y[0]); const out = []; for (const r of all) { const l = out[out.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else out.push([r[0], r[1]]); } return out; }
function rsSub(rs, a, b) { const out = []; for (const [s, e] of rs || []) { if (e <= a || s >= b) { out.push([s, e]); continue; } if (s < a) out.push([s, a]); if (e > b) out.push([b, e]); } return out; }
const rsCovers = (rs, a, b) => (rs || []).some(([s, e]) => s <= a && e >= b);
function hlText(id, f) { const q = Q[id]; return f === 'x' ? q.x || '' : q.s; }
function hlRefresh(id, f) { const el = document.querySelector(`[data-hlq="${id}"][data-hlf="${f}"]`); if (el) el.innerHTML = hlRender(hlText(id, f), mkOf(id)['h' + f]); }
function selInfo() {
  const sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const rg = sel.getRangeAt(0); const n = rg.commonAncestorContainer; const el = (n.nodeType === 1 ? n : n.parentElement).closest('[data-hlq]'); if (!el) return null;
  const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(rg.startContainer, rg.startOffset);
  let a = pre.toString().length, b = a + rg.toString().length; const t = hlText(el.dataset.hlq, el.dataset.hlf);
  while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (b <= a) return null;
  return { id: el.dataset.hlq, f: el.dataset.hlf, a, b, rect: rg.getBoundingClientRect() };
}
function hlApply(info, remove) { const k = 'h' + info.f; const cur = mkOf(info.id)[k] || []; mkSet(info.id, { [k]: remove ? rsSub(cur, info.a, info.b) : rsAdd(cur, info.a, info.b) }); hlRefresh(info.id, info.f); window.getSelection().removeAllRanges(); hidePill(); }
function strike(id, L) { const x = mkOf(id).x || ''; const nx = x.includes(L) ? x.replace(L, '') : (x + L).split('').sort().join(''); mkSet(id, { x: nx }); document.querySelectorAll(`.opt[data-q="${id}"][data-l="${L}"]`).forEach(b => b.classList.toggle('risc', nx.includes(L))); }
/* botão flutuante sobre o texto selecionado */
let PILL = null;
function hidePill() { const p = $('#hlPill'); if (p) p.hidden = true; PILL = null; }
function showPill() {
  const info = selInfo(); if (!info) { hidePill(); return; } PILL = info;
  const rm = rsCovers(mkOf(info.id)['h' + info.f], info.a, info.b);
  let p = $('#hlPill'); if (!p) { p = document.createElement('div'); p.id = 'hlPill'; p.className = 'pill'; document.body.appendChild(p); p.addEventListener('mousedown', e => e.preventDefault()); p.addEventListener('click', e => { const b = e.target.closest('button'); if (b && PILL) hlApply(PILL, b.dataset.rm === '1'); }); }
  p.innerHTML = `<button type="button" data-rm="${rm ? 1 : 0}">${rm ? 'Remover destaque' : '🖍 Destacar'}</button>`;
  p.hidden = false; const r = info.rect; const w = p.offsetWidth || 120;
  p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; p.style.top = Math.max(8, r.top - 44) + 'px';
}
document.addEventListener('mouseup', e => { if (e.button === 0 && !(e.target.closest && e.target.closest('#hlPill'))) setTimeout(showPill, 0); });
document.addEventListener('touchend', () => setTimeout(showPill, 250));
document.addEventListener('keyup', e => { if (e.shiftKey) showPill(); });
addEventListener('scroll', hidePill, { passive: true }); addEventListener('hashchange', () => { hidePill(); hideCtx(); });
/* menu de contexto */
function hideCtx() { const m = $('#ctx'); if (m) m.hidden = true; }
function ctxItems(t) {
  const I = []; const add = (label, attrs, extra = '') => I.push({ label, attrs, extra }); const sep = () => I.length && I[I.length - 1] !== '-' && I.push('-');
  const card = t.closest('article.q[id^="q-"]');
  if (card) {
    const id = card.id.slice(2), q = Q[id], mk = mkOf(id);
    const info = selInfo(); if (info && info.id === id) { const rm = rsCovers(mk['h' + info.f], info.a, info.b); add(rm ? 'Remover destaque da seleção' : '🖍 Destacar seleção', `data-ctx="hl" data-rm="${rm ? 1 : 0}"`); }
    const mkEl = t.closest('mark.hl'); if (mkEl && !info) { const host = mkEl.closest('[data-hlq]'); add('Remover este destaque', `data-ctx="hlrm" data-q="${id}" data-f="${host.dataset.hlf}" data-hi="${mkEl.dataset.hi}"`); }
    if ((mk.hs || []).length || (mk.hx || []).length) add('Limpar destaques da questão', `data-ctx="hlclr" data-q="${id}"`);
    if (mk.x) add('Limpar alternativas riscadas', `data-ctx="xclr" data-q="${id}"`);
    sep();
    card.querySelectorAll('.qa [data-act]').forEach(b => add(b.textContent.trim(), [...b.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}="${esc(a.value)}"`).join(' ')));
    if (SIM.active && view === 'simulado') add(SIM.active.flag[id] ? 'Tirar marca de dúvida' : 'Marcar dúvida', 'data-act="sflag"');
    sep(); add('Copiar enunciado', `data-ctx="copy" data-q="${id}"`);
    if (!(SIM.active && view === 'simulado')) { add('Ler a prova inteira', `data-act="popen" data-e="${q.e}" data-ctx="goprov"`); if (EX[q.e].pdf) I.push({ label: 'Abrir PDF da prova', href: EX[q.e].pdf }); }
    return I;
  }
  const day = t.closest('[data-act="pday"]');
  if (day) { const d = day.dataset.d; add('Abrir o dia', `data-act="pday" data-d="${d}"`); if (dayItems(d).some(x => !x.moved)) { add('Marcar todas como feitas', `data-ctx="dayall" data-d="${d}" data-v="1"`); add('Desmarcar todas', `data-ctx="dayall" data-d="${d}" data-v="0"`); } return I; }
  const task = t.closest('[data-act="sck"], li:has(> [data-act="ck"])');
  if (task) { const el = task.matches('li') ? task.querySelector('[data-act="ck"]') : task; const d = el.dataset.d, k = el.dataset.i; const it = dayItems(d).find(x => x.k === String(k)); if (!it) return I;
    add(isDone(d, k) ? 'Desmarcar tarefa' : 'Concluir tarefa', `data-ctx="tdone" data-d="${d}" data-i="${k}"`); if (it.a) add('Abrir', `data-act="task" data-d="${d}" data-i="${k}"`); add('Adiar para o próximo dia de estudo', `data-ctx="tmove" data-d="${d}" data-i="${k}"`); if (it.own) { add('Editar tarefa', `data-act="ownedit" data-d="${d}" data-i="${k}"`); add('Apagar tarefa', `data-act="owndel" data-d="${d}" data-i="${k}"`, 'danger'); } return I; }
  const note = t.closest('article.panel'); const star = note && note.querySelector('[data-act="nimp"]');
  if (star && view === 'anotacoes') { const id = star.dataset.id; const n = S.notas[id]; add(n && n.imp ? 'Tirar ★ importante' : '★ Marcar como importante', `data-act="nimp" data-id="${esc(id)}"`); add('Editar', `data-ctx="nedit" data-id="${esc(id)}"`); add('Copiar texto', `data-ctx="ncopy" data-id="${esc(id)}"`); sep(); add('Apagar anotação', `data-ctx="ndel" data-id="${esc(id)}"`, 'danger'); return I; }
  const ex = t.closest('.exam'); const eb = ex && ex.querySelector('[data-act="popen"]');
  if (eb) { const e = eb.dataset.e; add('Ler a prova', `data-act="popen" data-e="${e}"`); add('Fazer como simulado', `data-act="psim" data-e="${e}"`); add('Questões desta prova no banco', `data-ctx="exbank" data-e="${e}"`); if (EX[e].pdf) I.push({ label: 'Abrir PDF', href: EX[e].pdf }); return I; }
  const tr = t.closest('[data-act="train"], [data-act="trainTop"]'); if (tr) { add('Treinar questões', [...tr.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}="${esc(a.value)}"`).join(' ')); return I; }
  return I;
}
function showCtx(e, items) {
  let m = $('#ctx'); if (!m) { m = document.createElement('div'); m.id = 'ctx'; m.className = 'ctx'; m.setAttribute('role', 'menu'); document.body.appendChild(m); }
  while (items[items.length - 1] === '-') items.pop();
  m.innerHTML = items.map(it => it === '-' ? '<hr>' : it.href ? `<a role="menuitem" href="${esc(it.href)}" target="_blank" rel="noopener">${esc(it.label)}</a>` : `<button type="button" role="menuitem" class="${it.extra}" ${it.attrs}>${esc(it.label)}</button>`).join('') + '<div class="ctxh">Shift + botão direito: menu do navegador</div>';
  m.hidden = false; const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.min(e.clientX, innerWidth - w - 8) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - h - 8) + 'px';
  m.querySelector('button, a')?.focus({ preventScroll: true });
}
document.addEventListener('contextmenu', e => {
  if (e.shiftKey) return; const t = e.target.closest ? e.target : e.target.parentElement; if (!t) return;
  if (t.closest('textarea, input, select, #ctx')) return;
  const opt = t.closest('.opt[data-q]');
  if (opt && !opt.disabled && !window.getSelection().toString()) { e.preventDefault(); hideCtx(); strike(opt.dataset.q, opt.dataset.l); return; }
  const items = ctxItems(t); if (!items.filter(x => x !== '-').length) { hideCtx(); return; }
  e.preventDefault(); showCtx(e, items);
});
document.addEventListener('mousedown', e => { if (!(e.target.closest && e.target.closest('#ctx'))) hideCtx(); });
document.addEventListener('keydown', e => {
  const m = $('#ctx'); if (!m || m.hidden) return;
  if (e.key === 'Escape') { hideCtx(); e.stopPropagation(); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const L = [...m.querySelectorAll('button, a')]; const i = L.indexOf(document.activeElement); L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); }
}, true);
addEventListener('resize', hideCtx); addEventListener('blur', hideCtx);
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch (e) { toast('Não foi possível copiar aqui'); } }
function nextStudyDay(d) { for (const p of PLAN) if (p[0] > d && p[0] >= todayISO() && ['leve', 'intensa'].includes(faseOf(p[0], p[1]))) return p[0]; return null; }
document.addEventListener('click', e => {
  const b = e.target.closest('#ctx [data-ctx], #ctx a'); if (!b) { if (e.target.closest('#ctx [data-act]')) setTimeout(hideCtx, 0); return; }
  hideCtx(); const c = b.dataset.ctx; if (!c) return; const id = b.dataset.q;
  if (c === 'hl') { const info = selInfo(); if (info) hlApply(info, b.dataset.rm === '1'); return; }
  if (c === 'hlrm') { const k = 'h' + b.dataset.f; const rs = (mkOf(id)[k] || []).filter((_, i) => i !== Number(b.dataset.hi)); mkSet(id, { [k]: rs }); hlRefresh(id, b.dataset.f); return; }
  if (c === 'hlclr') { mkSet(id, { hs: [], hx: [] }); hlRefresh(id, 's'); hlRefresh(id, 'x'); return; }
  if (c === 'xclr') { mkSet(id, { x: '' }); document.querySelectorAll(`.opt[data-q="${id}"]`).forEach(o => o.classList.remove('risc')); return; }
  if (c === 'copy') { const q = Q[id]; copyText(`${examLabel(q.e)} · questão ${q.n}\n${q.x ? q.x + '\n\n' : ''}${q.s}\n${q.o.map((o, i) => 'ABCD'[i] + ') ' + o).join('\n')}`); return; }
  if (c === 'goprov') { go('provas'); return; }
  if (c === 'dayall') { const d = b.dataset.d; const st = Object.assign({}, S.pl[d] || {}); const dn = {}; if (b.dataset.v === '1') dayItems(d).filter(x => !x.moved).forEach(x => dn[x.k] = true); st.done = dn; put('pl', d, st); render(); return; }
  if (c === 'tdone') { const d = b.dataset.d, k = b.dataset.i; const st = Object.assign({}, S.pl[d] || {}); st.done = Object.assign({}, st.done || {}, { [k]: !isDone(d, k) }); put('pl', d, st); render(); return; }
  if (c === 'tmove') {
    const d = b.dataset.d, k = b.dataset.i; const it = dayItems(d).find(x => x.k === String(k)); const dst = nextStudyDay(d); if (!it || !dst) { toast('Não há próximo dia de estudo'); return; }
    const src = Object.assign({}, S.pl[d] || {});
    if (k[0] === 'x') { src.extra = (src.extra || []).slice(); src.extra[Number(k.slice(1))] = Object.assign({}, src.extra[Number(k.slice(1))], { gone: dst }); } else src.moved = Object.assign({}, src.moved || {}, { [k]: dst });
    put('pl', d, src); const ds = Object.assign({}, S.pl[dst] || {}); ds.extra = (ds.extra || []).concat([{ t: it.t, a: it.a, src: d }]); put('pl', dst, ds); toast('Tarefa adiada para ' + fmtD(dst)); render(); return;
  }
  if (c === 'nedit') { const star = document.querySelector(`[data-act="nimp"][data-id="${CSS.escape(b.dataset.id)}"]`); const det = star && star.closest('article').querySelector('details'); if (det) { det.open = true; det.querySelector('textarea')?.focus(); } return; }
  if (c === 'ncopy') { const n = S.notas[b.dataset.id]; if (n) copyText(n.text); return; }
  if (c === 'ndel') { const nid = b.dataset.id; const old = S.notas[nid]; del('notas', nid); render(); undoToast('Anotação apagada', () => { put('notas', nid, old); render(); }); return; }
  if (c === 'exbank') { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: b.dataset.e, st: 'todas', q: '', page: 0, top: '' }); go('banco'); return; }
});
function undoToast(msg, fn, ms = 5000) { const el = $('#toast'); el.innerHTML = `${esc(msg)} <button type="button" class="undo">Desfazer</button>`; el.classList.add('on'); el.querySelector('.undo').onclick = () => { fn(); el.classList.remove('on'); }; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }

/* ---------- qualidade de vida: atalhos, modo foco, confirmação, busca, imagens, letra, destaques, backup, app ---------- */
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
Object.assign(F, LS.get('suseme-f', {})); if (!F.mode) F.mode = 'lista'; if (F.idx == null) F.idx = 0;
const saveF = () => LS.set('suseme-f', F);
const confOn = () => !!(S.cfg.main || {}).conf;
const PEND = {};
function setPending(id, L) {
  PEND[id] = L; const card = $('#q-' + id); if (!card) return;
  card.querySelectorAll('.opt[data-act=ans]').forEach(o => o.classList.toggle('sel', o.dataset.l === L));
  let c = card.querySelector('.qconf'); if (!c) { c = document.createElement('div'); c.className = 'qconf row'; card.querySelector('.opts').after(c); }
  c.innerHTML = `<button class="btn pri" data-act="ans" data-q="${id}" data-l="${L}" data-ok="1">Confirmar ${L}</button><span class="small muted">ou clique de novo na alternativa · Enter</span>`;
}
function openQ(id) { const q = Q[id]; if (!q) return; Object.assign(F, { mod: '', area: '', ex: q.e, st: 'todas', q: '', page: 0, top: '', mk: false, nt: false, cur: id }); saveF(); go('banco'); }
/* questão "atual" para os atalhos */
let kbCard = null;
document.addEventListener('mouseover', e => { const c = e.target.closest && e.target.closest('article.q[id^="q-"]'); if (c) kbCard = c.id; });
function curCard() {
  const all = [...document.querySelectorAll('#view article.q[id^="q-"]')]; if (!all.length) return null;
  if (kbCard) { const c = document.getElementById(kbCard); if (c && all.includes(c)) { const r = c.getBoundingClientRect(); if (r.bottom > 60 && r.top < innerHeight) return c; } }
  return all.find(c => c.getBoundingClientRect().bottom > 90) || all[0];
}
function focusCard(c) { if (!c) return; kbCard = c.id; document.querySelectorAll('.q.kbcur').forEach(x => x.classList.remove('kbcur')); c.classList.add('kbcur'); c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
function stepCard(d) {
  if (SIM.active && view === 'simulado') { simLeave(); SIM.cur = Math.max(0, Math.min(SIM.active.qids.length - 1, SIM.cur + d)); render(); return; }
  if (view === 'banco' && F.mode === 'foco') { F.idx += d; render(); window.scrollTo(0, 0); return; }
  const all = [...document.querySelectorAll('#view article.q[id^="q-"]')]; const c = curCard(); const i = all.indexOf(c);
  if (i + d >= 0 && i + d < all.length) focusCard(all[i + d]);
  else if (view === 'banco') { const pages = Math.ceil(filtered().length / 10); if (F.page + d >= 0 && F.page + d < pages) { F.page += d; saveF(); render(); window.scrollTo(0, 0); } }
}
const typing = () => { const a = document.activeElement; return a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable); };
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { closeOverlay(); return; }
  if ($('.ovl:not([hidden])')) return;
  if (typing()) return;
  const k = e.key; const inSim = SIM.active && view === 'simulado';
  if (k === '?') { e.preventDefault(); showKeys(); return; }
  if (k === '/') { e.preventDefault(); openSearch(); return; }
  if (k === 'j' || k === 'J') { e.preventDefault(); stepCard(1); return; }
  if (k === 'k' || k === 'K') { e.preventDefault(); stepCard(-1); return; }
  if (!inSim && (k === 'ArrowRight' || k === 'ArrowLeft') && view === 'banco' && F.mode === 'foco') { e.preventDefault(); stepCard(k === 'ArrowRight' ? 1 : -1); return; }
  const card = curCard(); if (!card) return; const id = card.id.slice(2);
  const up = k.toUpperCase(); const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
  let L = 'ABCD'.includes(up) && k.length === 1 ? up : map[k];
  if (L && e.shiftKey && 'ABCD'.includes(up)) { e.preventDefault(); strike(id, up); return; }
  if (L && !inSim) { const b = card.querySelector(`.opt[data-act=ans][data-l="${L}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
  if (L && inSim && map[k]) { e.preventDefault(); card.querySelector(`.opt[data-l="${L}"]`)?.click(); return; }
  if (k === 'Enter' && PEND[id] && !inSim) { e.preventDefault(); card.querySelector('.qconf [data-act=ans]')?.click(); return; }
  if (up === 'X') { e.preventDefault(); toast('Para riscar: Shift + letra da alternativa'); return; }
  if (up === 'F') { e.preventDefault(); (inSim ? $('[data-act=sflag]') : card.querySelector('[data-act=flag]'))?.click(); return; }
  if (up === 'N' && !inSim) { e.preventDefault(); card.querySelector('[data-act=note]')?.click(); return; }
  if (up === 'G' && !inSim) { e.preventDefault(); card.querySelector('[data-act=reveal]')?.click(); return; }
  if (up === 'R' && !inSim) { e.preventDefault(); card.querySelector('[data-act=redo]')?.click(); return; }
});
/* sobreposições: atalhos, busca, imagem */
function overlay(id, html, cls = '') {
  let o = document.getElementById(id); if (!o) { o = document.createElement('div'); o.id = id; o.className = 'ovl'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); o.addEventListener('mousedown', e => { if (e.target === o) closeOverlay(); }); }
  o.innerHTML = `<div class="ovlbox ${cls}">${html}</div>`; o.hidden = false; document.body.classList.add('noscroll'); return o;
}
function closeOverlay() { document.querySelectorAll('.ovl').forEach(o => o.hidden = true); document.body.classList.remove('noscroll'); }
function showKeys() {
  const K = [['A B C D ou 1 2 3 4', 'Responder a questão'], ['Shift + A B C D', 'Riscar ou desriscar alternativa'], ['Enter', 'Confirmar a resposta (com confirmação ligada)'], ['J ou K', 'Próxima ou anterior questão'], ['← →', 'Navegar no modo uma por vez e no simulado'], ['F', 'Marcar para revisar (dúvida, no simulado)'], ['N', 'Anotar'], ['G', 'Ver gabarito'], ['R', 'Refazer (no banco de questões: marcar para revisar)'], ['Ctrl/⌘ + K ou /', 'Busca rápida'], ['?', 'Esta lista'], ['Esc', 'Fechar menus e janelas']];
  overlay('ovKeys', `<div class="h3row"><h2>Atalhos de teclado</h2><button class="btn s ghost" data-ovclose aria-label="Fechar">✕</button></div><p class="muted small" style="margin:0">Valem para a questão sob o mouse ou a primeira visível. Não funcionam enquanto você digita.</p><dl class="keys">${K.map(([a, b]) => `<dt>${a.split(' ou ').map(x => `<kbd>${esc(x)}</kbd>`).join(' ou ')}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`, 'narrow');
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ovclose]')) closeOverlay(); });
/* busca rápida */
let SR = [], srSel = 0;
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function srBuild(t) {
  const n = norm(t).trim(); const R0 = [];
  if (!n) { Object.keys(TABN).forEach(k => R0.push({ k: 'Aba', l: TABN[k], go: () => go(k) })); return R0; }
  Object.keys(TABN).forEach(k => { if (norm(TABN[k]).includes(n)) R0.push({ k: 'Aba', l: TABN[k], go: () => go(k) }); });
  D.exams.forEach(e => { if (norm(examLabel(e.id) + ' ' + e.y + ' ' + e.mod).includes(n)) R0.push({ k: 'Prova', l: examLabel(e.id), go: () => { provaOpen = e.id; provaGab = false; go('provas'); } }); });
  AREAS.forEach((a, i) => { if (norm(a).includes(n)) R0.push({ k: 'Área', l: a + ' · treinar', go: () => { Object.assign(F, { mk: false, nt: false, cur: null, area: String(i), ex: '', st: 'todas', q: '', page: 0, top: '', idx: 0 }); saveF(); go('banco'); } }); });
  topicIndex().forEach((tp, i) => { if (norm(tp.n).includes(n)) R0.push({ k: 'Tema', l: `${tp.n} · ${tp.ids.length} questões`, go: () => { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'todas', q: '', page: 0, top: String(i), idx: 0 }); saveF(); go('banco'); } }); });
  const m = n.match(/^(\d{4})\D+(\d{1,2})$/); if (m) { const q = D.q.find(x => String(EX[x.e].y) === m[1] && x.n === Number(m[2])); if (q) R0.unshift({ k: 'Questão', l: `${examLabel(q.e)} · questão ${q.n}`, s: q.s.slice(0, 90), go: () => openQ(q.id) }); }
  if (n.length >= 3) { let c = 0; for (const q of D.q) { if (c >= 12) break; const hay = norm((q.x || '') + ' ' + q.s + ' ' + q.o.join(' ')); const i = hay.indexOf(n); if (i >= 0) { c++; const raw = ((q.x || '') + ' ' + q.s + ' ' + q.o.join(' ')); R0.push({ k: 'Questão', l: `${examLabel(q.e)} · questão ${q.n} · ${AREAS[q.ar]}`, s: '…' + raw.slice(Math.max(0, i - 40), i + 70) + '…', go: () => openQ(q.id) }); } } }
  return R0.slice(0, 30);
}
function srDraw() {
  const box = $('#srList'); if (!box) return;
  box.innerHTML = SR.length ? SR.map((r, i) => `<button type="button" class="sr ${i === srSel ? 'on' : ''}" data-sri="${i}" role="option" aria-selected="${i === srSel}"><span class="chip">${esc(r.k)}</span><span><b>${esc(r.l)}</b>${r.s ? `<br><span class="small muted">${esc(r.s)}</span>` : ''}</span></button>`).join('') : '<p class="muted small" style="margin:8px">Nada encontrado. Tente outro termo, um ano ("2019") ou "2019 25" para a questão 25.</p>';
  box.querySelector('.sr.on')?.scrollIntoView({ block: 'nearest' });
}
function openSearch() {
  const o = overlay('ovSearch', `<input type="search" id="srIn" placeholder="Buscar prova, área, tema, aba ou texto de questão" aria-label="Busca rápida" autocomplete="off"><div id="srList" class="srlist" role="listbox"></div><p class="small muted" style="margin:0">↑ ↓ para escolher · Enter abre · Esc fecha · Ex.: "2019 25", "HELLP", "Neurologia"</p>`, 'search');
  const inp = $('#srIn'); SR = srBuild(''); srSel = 0; srDraw(); setTimeout(() => inp.focus(), 0);
  inp.oninput = () => { SR = srBuild(inp.value); srSel = 0; srDraw(); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); srSel = (srSel + (e.key === 'ArrowDown' ? 1 : -1) + SR.length) % Math.max(1, SR.length); srDraw(); } if (e.key === 'Enter' && SR[srSel]) { e.preventDefault(); const r = SR[srSel]; closeOverlay(); r.go(); } };
  o.querySelector('#srList').onclick = e => { const b = e.target.closest('[data-sri]'); if (b) { const r = SR[Number(b.dataset.sri)]; closeOverlay(); r.go(); } };
}
/* imagens ampliadas */
let imgZ = 1;
function openImg(src, alt) { imgZ = 1; overlay('ovImg', `<div class="h3row"><span class="row"><button class="btn s" data-z="-1" aria-label="Diminuir">−</button><button class="btn s" data-z="1" aria-label="Aumentar">+</button><button class="btn s ghost" data-z="0">Ajustar</button></span><button class="btn s ghost" data-ovclose aria-label="Fechar">✕</button></div><div class="imgwrap"><img id="ovI" src="${esc(src)}" alt="${esc(alt || '')}"></div>`, 'wide');
  const I = $('#ovI'); const set = () => { I.style.width = (imgZ * 100) + '%'; I.style.maxWidth = imgZ === 1 ? '100%' : 'none'; };
  $('#ovImg').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const z = Number(b.dataset.z); imgZ = z === 0 ? 1 : Math.max(1, Math.min(4, imgZ + z * 0.5)); set(); });
  I.ondblclick = () => { imgZ = imgZ > 1 ? 1 : 2; set(); };
}
document.addEventListener('click', e => { const im = e.target.closest && e.target.closest('img.qimg'); if (im) openImg(im.getAttribute('src'), im.alt); });
/* tamanho da letra */
let QF = LS.get('suseme-qf', 1);
const applyQF = () => { document.documentElement.style.setProperty('--qf', QF); const l = $('#fsLbl'); if (l) l.textContent = Math.round(QF * 100) + '%'; };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fs]'); if (!b) return; QF = Math.round(Math.max(0.85, Math.min(1.5, QF + Number(b.dataset.fs) * 0.1)) * 100) / 100; LS.set('suseme-qf', QF); applyQF(); });
/* destaques reunidos */
function hlList(limit) {
  const out = []; for (const [id, m] of Object.entries(S.mk)) { if (!Q[id]) continue; const parts = []; for (const f of ['x', 's']) for (const [a, b] of (m['h' + f] || [])) parts.push(hlText(id, f).slice(a, b)); if (parts.length) out.push({ id, parts }); }
  out.sort((a, b) => a.id < b.id ? -1 : 1); return limit ? out.slice(0, limit) : out;
}
function hlCard(limit) {
  const L = hlList(limit); const n = hlList().length;
  return `<section class="panel"><div class="h3row"><h2>Trechos destacados</h2><span class="small muted">${n} ${n === 1 ? 'questão' : 'questões'}</span></div>${L.length ? L.map(x => { const q = Q[x.id]; return `<div class="qx"><div class="row" style="justify-content:space-between"><span class="tag">${esc(examLabel(q.e))} · questão ${q.n} · ${esc(AREAS[q.ar])}</span><button class="btn s ghost" data-act="openq" data-q="${x.id}">Abrir questão</button></div>${x.parts.map(p => `<mark class="hl">${esc(p)}</mark>`).join(' <span class="muted">·</span> ')}</div>`; }).join('') + (limit && n > limit ? `<p class="small muted" style="margin:0">E mais ${n - limit} na aba Anotações.</p>` : '') : '<p class="muted small" style="margin:0">Selecione um trecho de qualquer enunciado e clique em Destacar. Os trechos aparecem aqui.</p>'}</section>`;
}
/* lembrete de backup */
function bkDue() {
  if (mode === 'db' || (typeof SYNC !== 'undefined' && SYNC && SYNC.token && !SYNC.err)) return false; const bk = (S.cfg.main || {}).bk; const sn = LS.get('suseme-bksnooze', ''); const t = todayISO();
  if (sn && sn > t) return false; const nresp = Object.keys(S.resp).length + Object.keys(S.notas).length; if (nresp < 15) return false;
  return !bk || (parseD(t) - parseD(bk)) / 864e5 >= 7;
}
function bkBanner() { if (!bkDue()) return ''; const bk = (S.cfg.main || {}).bk; return `<div class="panel flat row" style="justify-content:space-between;border-color:var(--warn)"><span class="small"><b>Faça um backup.</b> Seu progresso fica só neste navegador${bk ? ` e o último backup foi em ${fmtD(bk)}` : ' e você ainda não fez nenhum backup'}. Limpar o navegador apagaria tudo.</span><span class="row"><button class="btn pri" data-act="backup">Baixar backup</button><button class="btn ghost" data-act="bksnooze">Lembrar em 3 dias</button></span></div>`; }
/* app instalável e offline (só fora do Claude) */
let INSTALL = null; const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; softRender && softRender(); });
addEventListener('appinstalled', () => { INSTALL = null; toast('App instalado'); });
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:' && !/claude/.test(location.hostname)) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
function appCard() {
  if (window.top !== window || standalone()) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<section class="panel"><h2>App no celular e offline</h2><p class="muted small" style="margin:0;max-width:72ch">Instalado, o site abre em tela cheia com ícone próprio e funciona sem internet: questões, comentários e PDFs ficam guardados no aparelho depois da primeira abertura.</p>
    ${INSTALL ? '<div class="row"><button class="btn pri" data-act="install">Instalar app</button></div>' : `<p class="small" style="margin:0">${ios ? 'No iPhone: abra o site no Safari, toque em Compartilhar (□↑) e depois em <b>Adicionar à Tela de Início</b>.' : 'No Android (Chrome): menu ⋮ › <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. No computador (Chrome ou Edge): ícone de instalar na barra de endereço.'}</p>`}</section>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (a === 'install' && INSTALL) { INSTALL.prompt(); await INSTALL.userChoice.catch(() => {}); INSTALL = null; render(); }
  if (a === 'bksnooze') { LS.set('suseme-bksnooze', addD(todayISO(), 3)); render(); }
  if (a === 'openq') openQ(b.dataset.q);
  if (a === 'search') openSearch();
  if (a === 'keys') showKeys();
  if (a === 'strike') { e.stopPropagation(); strike(b.dataset.q, b.dataset.l); }
  if (a === 'bmode') { F.mode = b.dataset.m; if (F.mode === 'foco') F.idx = F.page * 10; else F.page = Math.floor((F.idx || 0) / 10); saveF(); render(); }
  if (a === 'fnav') { F.idx += Number(b.dataset.d); saveF(); render(); window.scrollTo(0, 0); }
  if (a === 'qconf') { put('cfg', 'main', Object.assign({}, S.cfg.main || {}, { conf: b.getAttribute('aria-pressed') !== 'true' })); render(); }
});

let RESETASK = false;
function resetAll() {
  const snap = JSON.parse(backupJSON()).data; let n = 0;
  for (const col of COLS) for (const id of Object.keys(S[col])) { del(col, id); n++; }
  if (SIM.active) { clearInterval(SIM.tick); SIM.active = null; } SIM.review = null; SIM.confirm = false;
  for (const k in PEND) delete PEND[k];
  Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'todas', q: '', page: 0, top: '', mode: 'lista', idx: 0 }); saveF();
  try { ['suseme-bksnooze', 'suseme-ck'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  if (typeof CK !== 'undefined') Object.assign(CK, CKDEF);
  RESETASK = false; selDay = null; go('painel'); render();
  undoToast(`Progresso apagado (${n} registros)`, () => { for (const col of COLS) for (const [id, v] of Object.entries(snap[col] || {})) put(col, id, v); toast('Progresso restaurado'); render(); });
  clearTimeout(toast.t); toast.t = setTimeout(() => $('#toast').classList.remove('on'), 12000);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (a === 'resetask') { RESETASK = true; render(); } if (a === 'resetno') { RESETASK = false; render(); } if (a === 'resetgo') resetAll(); });
/* ===== BANCO DE QUESTÕES no formato do banco-questoes ===== */
const BQ = { pending: null, lastClick: {}, editKey: false, ekSel: null, list: [] };
const BL = 'ABCDEFGH';
if (F.mod == null) F.mod = ''; if (F.st === 'marcadas') { F.st = 'todas'; F.mk = true; } if (F.st === 'anotadas') { F.st = 'todas'; F.nt = true; }
if (F.seed == null) F.seed = 1;
const bqMods = [['', 'Todas'], ['sus', 'Políticas Públicas do SUS'], ['esp', 'Conhecimento específico']];
const keyOf = q => { const k = (S.mk[q.id] || {}).key; return k && k.a ? k.a : q.a; };
const ovrOf = q => (S.mk[q.id] || {}).key || null;
function bqRng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function bqH(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const ORDER_DEP = /(acima|anterior|abaixo|alternativa|afirmativa|assertiva|\btodas\b|\btodos\b|nenhuma|apenas|somente|^[IVX]+\b|^[A-E]-)/i;
function bqPerm(q) {
  const id = q.o.map((_, i) => i);
  if (!F.sho || q.o.some(o => ORDER_DEP.test(o))) return id;
  const r = bqRng(Math.imul(bqH(q.id + ':' + F.seed), 2654435761) ^ bqH(String(F.seed * 7919)));
  for (let i = id.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; }
  return id;
}
const bqStatus = q => { const r = R(q.id); if (!r || q.a === 'X') return 'new'; return r.a === keyOf(q) ? 'ok' : 'bad'; };
const bqMark = id => !!(S.resp[id] && S.resp[id].f);
const bqNote = id => { const n = S.notas['q_' + id]; return n && n.text ? n.text : ''; };
const inBqMod = q => !F.mod || (F.mod === 'sus' ? q.ar === 0 : q.ar !== 0);
function bqList() {
  const term = (F.q || '').trim().toLowerCase();
  let L = D.q.filter(q => {
    if (!inBqMod(q)) return false;
    if (F.area !== '' && F.area != null && q.ar !== Number(F.area)) return false;
    if (F.ex && q.e !== F.ex) return false;
    if (F.top !== '' && F.top != null && !topicIndex()[Number(F.top)].ids.includes(q.id)) return false;
    const s = bqStatus(q);
    if (F.st === 'nao' && s !== 'new') return false;
    if (F.st === 'erradas' && s !== 'bad') return false;
    if (F.st === 'certas' && s !== 'ok') return false;
    if (F.mk && !bqMark(q.id)) return false;
    if (F.nt && !bqNote(q.id)) return false;
    if (F.tag && !tagsOf(q.id).includes(F.tag)) return false;
    if (term && !((q.x || '') + ' ' + q.s + ' ' + q.o.join(' ')).toLowerCase().includes(term)) return false;
    return true;
  });
  if (!F.shq) L = L.slice().sort((a, b) => EX[b.e].y - EX[a.e].y || (/cti$/.test(a.e) - /cti$/.test(b.e)) || a.n - b.n);
  else { const r = bqRng(bqH('seed' + F.seed) * 2654435761); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } }
  return L;
}
function bqCurIdx(L) { const i = L.findIndex(q => q.id === F.cur); return i >= 0 ? i : 0; }
function vBanco() {
  if (F.area !== '' && F.area != null && ((F.mod === 'sus' && Number(F.area) !== 0) || (F.mod === 'esp' && Number(F.area) === 0))) F.mod = '';
  if (!BQ.list.length || !BQ.list.some(q => q.id === F.cur)) BQ.pending = null;
  saveF();
  const L = bqList(); BQ.list = L; const ci = bqCurIdx(L); if (L[ci]) F.cur = L[ci].id;
  const MQ = D.q.filter(inBqMod); const st = MQ.map(bqStatus); const graded = st.filter(s => s !== 'new');
  const ok = st.filter(s => s === 'ok').length, bad = st.filter(s => s === 'bad').length;
  const nex = new Set(MQ.map(q => q.e)).size;
  const grouped = !F.shq && !F.ex;
  const areasIn = AREAS.map((a, i) => [a, i]).filter(([, i]) => MQ.some(q => q.ar === i));
  const exIn = D.exams.filter(e => MQ.some(q => q.e === e.id));
  const grid = L.map((q, i) => { const s = bqStatus(q); const head = grouped && (i === 0 || L[i - 1].e !== q.e) ? `<div class="b-ghead">${esc(examLabel(q.e))}</div>` : ''; return head + `<button type="button" class="b-cell ${s === 'new' ? '' : s} ${i === ci ? 'cur' : ''} ${bqMark(q.id) ? 'mk' : ''} ${bqNote(q.id) ? 'nt' : ''}" data-b="go" data-i="${i}" aria-label="Questão ${i + 1}">${i + 1}</button>`; }).join('');
  return `<div class="bq" id="bq">
  <div class="b-head"><div><h1>Banco de Questões · ${esc(bqMods.find(m => m[0] === F.mod)[1] === 'Todas' ? 'Todas as questões' : bqMods.find(m => m[0] === F.mod)[1])}</h1>
    <p class="b-sub">${MQ.length} questões de ${nex} provas da SUSEME · gabarito oficial com comentário</p></div>
    <div class="b-kpis"><div class="b-kpi"><b>${graded.length}/${MQ.length}</b><span>respondidas</span></div><div class="b-kpi"><b>${graded.length ? Math.round(ok / graded.length * 100) + '%' : '–'}</b><span>acerto</span></div><div class="b-kpi"><b>${bad}</b><span>erradas</span></div></div></div>
  <div class="b-mods" role="group" aria-label="Módulo">${bqMods.map(([k, l]) => `<button type="button" class="b-mod" data-b="mod" data-m="${k}" aria-pressed="${F.mod === k}">${l}</button>`).join('')}</div>
  <section class="b-layout">
    <aside class="b-side" aria-label="Filtros">
      <details class="b-filt" id="bfilt" ${innerWidth > 1180 || BQ.filtOpen ? 'open' : ''}><summary>Filtros e opções</summary><div class="b-filtin">
        <div class="b-field"><label for="bf-area">Área</label><select id="bf-area" data-bf="area"><option value="">Todas as áreas (${MQ.length})</option>${areasIn.map(([a, i]) => `<option value="${i}" ${String(i) === String(F.area) ? 'selected' : ''}>${esc(a)} (${MQ.filter(q => q.ar === i).length})</option>`).join('')}</select></div>
        <div class="b-field"><label for="bf-ex">Prova de origem</label><select id="bf-ex" data-bf="ex"><option value="">Todas as provas</option>${exIn.map(e => `<option value="${e.id}" ${e.id === F.ex ? 'selected' : ''}>${esc(examLabel(e.id))}</option>`).join('')}</select></div>
        <div class="b-field"><label for="bf-top">Tema recorrente</label><select id="bf-top" data-bf="top"><option value="">Todos os temas</option>${topicIndex().map((t, i) => `<option value="${i}" ${String(i) === String(F.top) ? 'selected' : ''}>${esc(t.n)} (${t.ny} provas)</option>`).join('')}</select></div>
        <div class="b-field"><label for="bf-st">Situação</label><select id="bf-st" data-bf="st">${[['todas', 'Todas'], ['nao', 'Não respondidas'], ['erradas', 'Erradas'], ['certas', 'Acertadas']].map(([v, l]) => `<option value="${v}" ${v === F.st ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="b-field"><label for="bf-q">Buscar no enunciado</label><input type="search" id="bf-q" data-bf="q" value="${esc(F.q || '')}" placeholder="Ex.: HELLP, rivaroxabana…"></div>
        ${allTags().length || F.tag ? `<div class="b-field"><label for="bf-tag">Etiqueta</label><select id="bf-tag" data-bf="tag"><option value="">Todas</option>${allTags().map(([t, n]) => `<option value="${esc(t)}" ${t === F.tag ? 'selected' : ''}>${esc(t)} (${n})</option>`).join('')}</select></div>` : ''}
        <label class="b-check"><input type="checkbox" data-bf="mk" ${F.mk ? 'checked' : ''}> Só marcadas para revisar ★</label>
        <label class="b-check"><input type="checkbox" data-bf="nt" ${F.nt ? 'checked' : ''}> Só com anotações ✎</label>
        <div class="b-shuf"><label class="b-check"><input type="checkbox" data-bf="shq" ${F.shq ? 'checked' : ''}> Embaralhar questões</label><label class="b-check"><input type="checkbox" data-bf="sho" ${F.sho ? 'checked' : ''}> Embaralhar alternativas</label><button type="button" class="b-btn sm" data-b="reshuffle">Novo sorteio</button></div>
      </div></details>
      <div class="b-count">${L.length} de ${MQ.length} questões</div>
      <div class="b-grid ${grouped ? 'grouped' : ''}" id="bgrid" aria-label="Navegar pelas questões">${grid}</div>
      <div class="b-legend"><span><i style="background:var(--ok-soft);border-color:var(--ok)"></i>certa</span><span>★ marcada</span><span>✎ anotada</span><span><i style="background:var(--bad-soft);border-color:var(--bad)"></i>errada</span><span><i></i>não respondida</span></div>
      <p class="b-keys"><b>Atalhos:</b> <kbd>A</kbd>–<kbd>D</kbd> escolhem, <kbd>Enter</kbd> valida/avança, <kbd>←</kbd> <kbd>→</kbd> navegam, <kbd>R</kbd> marca para revisar, <kbd>Esc</kbd> sai do modo foco. Selecione um trecho do enunciado para destacar. Botão direito (ou <kbd>Shift</kbd>+letra) risca a alternativa.</p>
    </aside>
    <article class="b-card" id="bcard" aria-live="polite">${bqCard(L, ci)}</article>
  </section></div>`;
}
function bqCard(L, ci) {
  if (!L.length) return '<div class="b-empty">Nenhuma questão com esses filtros.</div>';
  const q = L[ci], r = R(q.id), done = !!r, anul = q.a === 'X', mk = mkOf(q.id), ov = ovrOf(q), key = keyOf(q);
  if (BQ.editKey && BQ.editKey !== q.id) BQ.editKey = false;
  const ok = done && !anul && r.a === key; const P = bqPerm(q); const Dl = L0 => BL[P.indexOf('ABCD'.indexOf(L0))];
  const focusOn = document.body.classList.contains('bqfocus');
  let h = `<div class="b-meta"><span class="b-pos">Questão ${ci + 1} de ${L.length}</span><button type="button" class="b-star ${bqMark(q.id) ? 'on' : ''}" data-b="star" aria-pressed="${bqMark(q.id)}" title="Marcar para revisar (tecla R)">${bqMark(q.id) ? '★ Marcada para revisar' : '☆ Marcar para revisar'}</button>`;
  h += `<span class="b-chip theme">${esc(AREAS[q.ar])}</span>`;
  if (anul) h += '<span class="b-chip rep">Questão anulada</span>';
  else if (!ov) h += '<span class="b-chip off">Gabarito oficial da prova</span>';
  if (ov) h += '<span class="b-chip mine">Gabarito alterado por você</span>';
  h += `<span class="b-chip">${esc(examLabel(q.e))} · questão ${q.n}</span>`;
  h += `<span class="b-spacer"></span><span class="b-tb"><button type="button" class="b-tbtn" data-fs="-1" title="Diminuir letra" aria-label="Diminuir letra">A−</button><button type="button" class="b-tbtn" data-fs="1" title="Aumentar letra" aria-label="Aumentar letra">A+</button><button type="button" class="b-tbtn" data-b="focus" title="Modo foco">${focusOn ? 'Sair do foco' : 'Modo foco'}</button></span></div>`;
  if (done) h += anul ? '<div class="b-verdict neu">Questão anulada pela banca: não entra nas estatísticas.</div>' : `<div class="b-verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Você acertou.' : 'Você errou. A resposta é a alternativa ' + Dl(key) + '.'}</div>`;
  if (done && !ok && !anul) h += `<div class="b-mot"><span class="b-lbl">Por que errei?</span>${MOT.map(([k, l]) => `<button type="button" data-act="mot" data-q="${q.id}" data-m="${k}" aria-pressed="${S.resp[q.id].mot === k}">${l}</button>`).join('')}</div>`;
  if (q.x) h += `<p class="b-ctx" data-hlq="${q.id}" data-hlf="x">${hlRender(q.x, mk.hx)}</p>`;
  h += `<p class="b-stem" id="bstem" data-hlq="${q.id}" data-hlf="s">${hlRender(q.s, mk.hs)}</p>`;
  if (q.im) h += `<img class="b-qimg qimg" src="${esc(q.im)}" alt="Imagem da questão">`;
  const sel = done ? 'ABCD'.indexOf(r.a) : BQ.pending;
  h += '<div class="b-opts" role="radiogroup" aria-label="Alternativas">';
  P.forEach((i, pos) => {
    const Lo = 'ABCD'[i]; const isKey = !anul && Lo === key;
    let cls = 'b-opt' + (done ? ' locked' : '') + (!done && (mk.x || '').includes(Lo) ? ' x' : '');
    if (done) { if (isKey) cls += ' right'; else if (i === sel) cls += ' wrong'; } else if (i === sel) cls += ' sel';
    h += `<div class="${cls}"><button type="button" role="radio" aria-checked="${i === sel}" data-b="opt" data-o="${i}" ${done ? 'disabled' : ''}><span class="b-letter">${BL[pos]}</span><span class="b-otext">${esc(q.o[i])}</span></button>`;
    if (done && isKey) h += `<div class="b-cmt r"><b>${ov && Lo !== q.a ? 'Correta pelo seu gabarito.' : 'Correta.'}</b> ${q.c ? esc(q.c) : 'Sem comentário disponível para esta questão.'}</div>`;
    else if (done && ov && Lo === q.a) h += '<div class="b-cmt n"><b>Correta no gabarito original.</b></div>';
    else if (done && i === sel && !anul) h += '<div class="b-cmt w"><b>Sua resposta.</b> Veja o comentário na alternativa correta.</div>';
    h += '</div>';
  });
  h += '</div>';
  if (done && anul && q.c) h += `<div class="b-note"><b>Observação:</b> ${esc(q.c)}</div>`;
  if (done && q.c) h += `<div class="b-src"><b>Fonte:</b> ${q.cb ? 'comentário escrito para esta plataforma, a partir do gabarito oficial da banca.' : 'comentário do material original da prova.'}</div>`;
  if (ov) h += `<div class="b-mykey"><b>Você alterou o gabarito.</b> Gabarito original: ${Dl(q.a)}.${ov.why ? ` Seu motivo: “${esc(ov.why)}”.` : ''} <button type="button" class="b-lnk" data-b="restore">Restaurar gabarito original</button></div>`;
  if (done && !anul && BQ.editKey === q.id) h += `<div class="b-keyedit"><span class="b-lbl">Escolha a alternativa que você considera correta</span><div class="b-kopts">${P.map((i, pos) => `<button type="button" class="b-kopt" aria-pressed="${BQ.ekSel === i}" data-b="kopt" data-k="${i}">${BL[pos]}</button>`).join('')}</div><div class="b-field"><label for="bkwhy">Motivo (opcional)</label><input type="text" id="bkwhy" placeholder="Ex.: o gabarito oficial está desatualizado" value="${esc((ov || {}).why || '')}"></div><div class="b-actions"><button type="button" class="b-btn primary" data-b="ksave" ${BQ.ekSel === null ? 'disabled' : ''}>Salvar gabarito</button><button type="button" class="b-btn" data-b="kcancel">Cancelar</button></div></div>`;
  h += tagRow(q.id);
  h += `<div class="b-field"><label for="bqnote">Minhas anotações</label><textarea id="bqnote" rows="2" data-q="${q.id}" placeholder="Ex.: caí na pegadinha do potássio">${esc(bqNote(q.id))}</textarea></div>`;
  h += `<div class="b-actions"><button type="button" class="b-btn" data-b="prev" ${ci === 0 ? 'disabled' : ''}>← Anterior</button>`;
  if (!done) h += `<button type="button" class="b-btn primary" data-b="validate" ${BQ.pending === null ? 'disabled' : ''}>Validar</button>`;
  else { h += '<button type="button" class="b-btn" data-b="redo">Refazer questão</button>'; if (!anul && BQ.editKey !== q.id) h += '<button type="button" class="b-btn" data-b="chkey">Mudar gabarito</button>'; }
  h += `<span class="b-spacer"></span><button type="button" class="b-btn ${done ? 'primary' : ''}" data-b="next" ${ci >= L.length - 1 ? 'disabled' : ''}>Próxima →</button></div>`;
  return h;
}
function bqRedraw(scroll) {
  if (view !== 'banco') return;
  const L = BQ.list; const ci = bqCurIdx(L); const card = $('#bcard'); if (!card) { render(); return; }
  card.innerHTML = bqCard(L, ci);
  const g = $('#bgrid'); if (g) { g.querySelectorAll('.b-cell').forEach(c => { const i = Number(c.dataset.i), q = L[i], s = bqStatus(q); c.className = `b-cell ${s === 'new' ? '' : s} ${i === ci ? 'cur' : ''} ${bqMark(q.id) ? 'mk' : ''} ${bqNote(q.id) ? 'nt' : ''}`; }); const cc = g.querySelector('.b-cell.cur'); if (cc) { const gr = g.getBoundingClientRect(), cr = cc.getBoundingClientRect(); if (cr.top < gr.top || cr.bottom > gr.bottom) g.scrollTop += cr.top - gr.top - 40; } }
  if (scroll && innerWidth <= 1180) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function bqGo(i, scroll = true) { const L = BQ.list; if (!L.length) return; i = Math.max(0, Math.min(L.length - 1, i)); F.cur = L[i].id; BQ.pending = null; BQ.editKey = false; saveF(); bqRedraw(scroll); }
function bqValidate() {
  const q = BQ.list[bqCurIdx(BQ.list)]; if (!q || BQ.pending === null) return; const Lo = 'ABCD'[BQ.pending]; BQ.pending = null;
  if (q.a === 'X') { put('resp', q.id, Object.assign({ n: 0, c: 0 }, S.resp[q.id] || {}, { a: Lo, ok: true, n: ((S.resp[q.id] || {}).n || 0) + 1, t: new Date().toISOString(), d: todayISO() })); }
  else answerUndoable(q.id, Lo);
  render();
}
function bqKeyFix(q) { const r0 = S.resp[q.id]; if (r0 && r0.a) put('resp', q.id, Object.assign({}, r0, { ok: r0.a === keyOf(q) })); }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.bq [data-b]'); if (!b) return; const a = b.dataset.b; const L = BQ.list; const ci = bqCurIdx(L); const q = L[ci];
  if (a === 'mod') { F.mod = b.dataset.m; F.area = ''; F.cur = null; BQ.pending = null; render(); return; }
  if (a === 'go') { bqGo(Number(b.dataset.i)); return; }
  if (a === 'prev') { bqGo(ci - 1); return; } if (a === 'next') { bqGo(ci + 1); return; }
  if (a === 'reshuffle') { F.seed = (F.seed || 1) + 1; render(); return; }
  if (a === 'focus') { const on = !document.body.classList.contains('bqfocus'); document.body.classList.toggle('bqfocus', on); LS.set('suseme-bqfocus', on); bqRedraw(); return; }
  if (!q) return;
  if (a === 'star') { const r0 = S.resp[q.id] || {}; put('resp', q.id, Object.assign({ n: 0, c: 0, ok: false, a: null, t: new Date().toISOString(), d: todayISO() }, r0, { f: !r0.f })); bqRedraw(); return; }
  if (a === 'opt') { const i = Number(b.dataset.o), now = Date.now();
    if (BQ.lastClick.i === i && BQ.lastClick.id === q.id && now - BQ.lastClick.t < 450) { BQ.lastClick = {}; BQ.pending = i; getSelection()?.removeAllRanges(); bqValidate(); return; }
    BQ.lastClick = { i, id: q.id, t: now }; BQ.pending = i; bqRedraw(); $(`#bcard [data-o="${i}"]`)?.focus(); return; }
  if (a === 'validate') { bqValidate(); return; }
  if (a === 'redo') { const r0 = S.resp[q.id]; if (r0) put('resp', q.id, Object.assign({}, r0, { n: 0 })); BQ.pending = null; render(); return; }
  if (a === 'chkey') { BQ.editKey = q.id; BQ.ekSel = 'ABCD'.indexOf(keyOf(q)); bqRedraw(); return; }
  if (a === 'kopt') { const w = $('#bkwhy')?.value || ''; BQ.ekSel = Number(b.dataset.k); bqRedraw(); const k = $('#bkwhy'); if (k) k.value = w; return; }
  if (a === 'ksave') { const why = ($('#bkwhy')?.value || '').trim(); const La = 'ABCD'[BQ.ekSel]; mkSet(q.id, { key: La === q.a ? null : { a: La, why } }); BQ.editKey = false; bqKeyFix(q); render(); return; }
  if (a === 'kcancel') { BQ.editKey = false; bqRedraw(); return; }
  if (a === 'restore') { mkSet(q.id, { key: null }); bqKeyFix(q); render(); return; }
});
document.addEventListener('click', e => { const m = e.target.closest && e.target.closest('.bq mark.hl'); if (!m || !getSelection().isCollapsed) return; const host = m.closest('[data-hlq]'); const id = host.dataset.hlq, f = host.dataset.hlf, k = 'h' + f; mkSet(id, { [k]: (mkOf(id)[k] || []).filter((_, i) => i !== Number(m.dataset.hi)) }); hlRefresh(id, f); });
document.addEventListener('contextmenu', e => { const o = e.target.closest && e.target.closest('.bq .b-opt:not(.locked) [data-o]'); if (!o || e.shiftKey) return; e.preventDefault(); const q = BQ.list[bqCurIdx(BQ.list)]; const Lo = 'ABCD'[Number(o.dataset.o)]; strike(q.id, Lo); if (BQ.pending === Number(o.dataset.o) && (mkOf(q.id).x || '').includes(Lo)) BQ.pending = null; bqRedraw(); });
let bqNT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'bqnote') { const id = t.dataset.q, q = Q[id]; clearTimeout(bqNT); bqNT = setTimeout(() => { const v = t.value.trim(); if (v) put('notas', 'q_' + id, { kind: 'q', ref: id, area: q.ar, text: t.value, upd: new Date().toISOString() }); else if (S.notas['q_' + id]) del('notas', 'q_' + id); const c = $(`#bgrid .b-cell.cur`); if (c) c.classList.toggle('nt', !!v); }, 400); return; }
  if (t.dataset.bf === 'q') { clearTimeout(bqNT); bqNT = setTimeout(() => { F.q = t.value; F.cur = null; render(); const el = $('#bf-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 300); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.dataset || !t.dataset.bf || t.dataset.bf === 'q') return;
  BQ.filtOpen = true; const k = t.dataset.bf; F[k] = t.type === 'checkbox' ? t.checked : t.value; if (k !== 'sho') F.cur = null; BQ.pending = null; render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('bqfocus')) { document.body.classList.remove('bqfocus'); LS.set('suseme-bqfocus', false); bqRedraw(); return; }
  if (view !== 'banco' || e.ctrlKey || e.metaKey || e.altKey) return;
  if ($('.ovl:not([hidden])') || ($('#ctx') && !$('#ctx').hidden)) return;
  const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
  const L = BQ.list; const ci = bqCurIdx(L); const q = L[ci]; if (!q) return; const done = !!R(q.id), k = e.key;
  if (k === 'ArrowRight' || k === 'j' || k === 'J') { bqGo(ci + 1, false); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === 'ArrowLeft' || k === 'k' || k === 'K') { bqGo(ci - 1, false); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === 'r' || k === 'R') { $('.bq [data-b=star]')?.click(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === 'Enter') { const v = $('.bq [data-b=validate]'); if (v && !v.disabled) { v.click(); e.preventDefault(); } else if (done && ci < L.length - 1) { bqGo(ci + 1, false); e.preventDefault(); } e.stopImmediatePropagation(); return; }
  const pos = 'abcd'.indexOf(k.toLowerCase()); const posN = '1234'.indexOf(k); const p = pos >= 0 ? pos : posN;
  if (p >= 0 && !done && k.length === 1) { const i = bqPerm(q)[p]; e.preventDefault(); e.stopImmediatePropagation(); if (e.shiftKey && pos >= 0) { strike(q.id, 'ABCD'[i]); if (BQ.pending === i) BQ.pending = null; bqRedraw(); return; } BQ.pending = i; bqRedraw(); return; }
  if ('fgnFGN'.includes(k)) { e.stopImmediatePropagation(); if (k.toLowerCase() === 'n') { e.preventDefault(); $('#bqnote')?.focus(); } }
}, true);
if (LS.get('suseme-bqfocus', false)) document.body.classList.add('bqfocus');
addEventListener('hashchange', () => { if (location.hash !== '#banco') document.body.classList.remove('bqfocus'); else if (LS.get('suseme-bqfocus', false)) document.body.classList.add('bqfocus'); });

/* ---------- desfazer resposta, deslizar, aviso do relógio, tarefas próprias, agenda .ics, etiquetas ---------- */
function answerUndoable(id, L) {
  const d = todayISO(); const snap = { resp: S.resp[id] ? JSON.parse(JSON.stringify(S.resp[id])) : null, rev: S.rev[id] ? JSON.parse(JSON.stringify(S.rev[id])) : null, dia: S.dia[d] ? JSON.parse(JSON.stringify(S.dia[d])) : null };
  answerQ(id, L);
  undoToast('Resposta registrada', () => {
    for (const [col, key, v] of [['resp', id, snap.resp], ['rev', id, snap.rev], ['dia', d, snap.dia]]) { if (v) put(col, key, v); else if (S[col][key]) del(col, key); }
    toast('Resposta desfeita'); render();
  }, 6000);
}
/* deslizar para os lados no celular */
let SW0 = null;
document.addEventListener('touchstart', e => { const c = e.target.closest && e.target.closest('#bcard, body[data-view="simulado"] article.q'); if (!c || e.touches.length !== 1 || e.target.closest('textarea, input, select')) { SW0 = null; return; } SW0 = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!SW0) return; const t = e.changedTouches[0]; const dx = t.clientX - SW0.x, dy = t.clientY - SW0.y, dt = Date.now() - SW0.t; SW0 = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 45 || dt > 700 || !getSelection().isCollapsed) return;
  const d = dx < 0 ? 1 : -1;
  if (view === 'banco') { bqGo(bqCurIdx(BQ.list) + d, false); window.scrollTo({ top: Math.min(scrollY, ($('#bcard')?.getBoundingClientRect().top || 0) + scrollY - 70), behavior: 'smooth' }); }
  else if (SIM.active && view === 'simulado') { simLeave(); SIM.cur = Math.max(0, Math.min(SIM.active.qids.length - 1, SIM.cur + d)); render(); }
}, { passive: true });
/* som, notificação e título da aba */
let AC = null;
function ckBeep(kind) {
  if (CK.snd === false) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const notes = kind === 'pausa' ? [784, 988, 1175] : [1175, 988, 784];
    notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; const t0 = AC.currentTime + i * 0.22; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + 0.21); }); } catch (e) {}
}
function ckNotify(msg) {
  if (CK.ntf === false) return;
  try { if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') new Notification('Preparatório SUSEME', { body: msg, icon: 'icon-192.png', tag: 'suseme-clock' }); } catch (e) {}
}
function ckAskNotify() { try { if (CK.ntf !== false && 'Notification' in window && Notification.permission === 'default' && window.top === window) Notification.requestPermission().catch(() => {}); } catch (e) {} }
function ckAlarm(msg, kind) { ckBeep(kind); ckNotify(msg); }
const BASE_TITLE = document.title;
function ckTitle() { if (CK.run) { const ph = CK.mode === 'crono' ? 'Cronômetro' : CK.mode === 'timer' ? 'Timer' : CK.phase === 'pausa' ? 'Pausa' : 'Foco'; document.title = `${fmtClk(ckShown())} · ${ph} · SUSEME`; } else if (document.title !== BASE_TITLE) document.title = BASE_TITLE; }
function notifState() { try { if (window.top !== window) return 'indisponível na versão do Claude'; if (!('Notification' in window)) return 'navegador sem suporte'; return { granted: 'permitidas', denied: 'bloqueadas no navegador', default: 'ainda não autorizadas' }[Notification.permission]; } catch (e) { return 'indisponível'; } }
/* tarefas próprias no plano */
function ownAdd(d, t) { t = (t || '').trim(); if (!t) return; const st = Object.assign({}, S.pl[d] || {}); st.extra = (st.extra || []).concat([{ t, own: true }]); put('pl', d, st); }
function ownEdit(d, k, t) { const j = Number(k.slice(1)); const st = Object.assign({}, S.pl[d] || {}); st.extra = (st.extra || []).slice(); st.extra[j] = Object.assign({}, st.extra[j], { t }); put('pl', d, st); }
function ownDel(d, k) { const j = Number(k.slice(1)); const st = Object.assign({}, S.pl[d] || {}); st.extra = (st.extra || []).slice(); const old = st.extra[j]; st.extra[j] = Object.assign({}, old, { del: true }); put('pl', d, st); render(); undoToast('Tarefa apagada', () => { const s2 = Object.assign({}, S.pl[d] || {}); s2.extra = (s2.extra || []).slice(); s2.extra[j] = Object.assign({}, s2.extra[j], { del: false }); put('pl', d, s2); render(); }); }
let ownEditing = null;
function ownBox(d) { return `<form class="row ownadd" data-own="${d}" style="gap:6px"><input type="text" placeholder="Adicionar tarefa sua: aula de anestesio, revisar resumo…" aria-label="Nova tarefa" style="flex:1 1 220px;min-width:0"><button class="btn" type="submit">Adicionar</button></form>`; }
document.addEventListener('submit', e => {
  const f = e.target.closest('form.ownadd'); if (f) { e.preventDefault(); const inp = f.querySelector('input'); if (!inp.value.trim()) return; ownAdd(f.dataset.own, inp.value); render(); setTimeout(() => document.querySelector(`form.ownadd[data-own="${f.dataset.own}"] input`)?.focus(), 0); return; }
  const g = e.target.closest('form.ownedit'); if (g) { e.preventDefault(); const v = g.querySelector('input').value.trim(); if (v) ownEdit(g.dataset.d, g.dataset.k, v); ownEditing = null; render(); }
});
/* agenda .ics */
function icsText() {
  const pad2 = n => String(n).padStart(2, '0'); const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const escI = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = l => { const out = []; while (l.length > 74) { out.push(l.slice(0, 74)); l = ' ' + l.slice(74); } out.push(l); return out.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Preparatorio SUSEME//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Preparatório SUSEME', 'X-WR-TIMEZONE:America/Sao_Paulo'];
  for (const p of PLAN) {
    const d = p[0]; const f = faseOf(d, p[1]); const its = dayItems(d).filter(x => !x.moved);
    const ymd = d.replace(/-/g, ''); const nx = addD(d, 1).replace(/-/g, '');
    const title = f === 'prova' ? 'PROVA SUSEME (data estimada)' : f === 'folga' ? 'SUSEME: ' + p[1] : /^Simulado|Diagnóstico/.test(p[1]) ? 'SUSEME · ' + p[1] + ' (2h)' : 'SUSEME · ' + p[1];
    const desc = (its.length ? its.map(x => '• ' + x.t).join('\n') : 'Descanso.') + (f !== 'folga' && f !== 'prova' ? `\nMeta: ${fmtM(metaOf(d))} de estudo.` : '') + '\nPlano completo no Preparatório SUSEME.';
    L.push('BEGIN:VEVENT', `UID:suseme-${ymd}@preparatorio`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd}`, `DTEND;VALUE=DATE:${nx}`, fold('SUMMARY:' + escI(title)), fold('DESCRIPTION:' + escI(desc)), 'TRANSP:TRANSPARENT');
    if (f !== 'folga') L.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold('DESCRIPTION:' + escI(title)), f === 'prova' ? 'TRIGGER:-PT18H' : 'TRIGGER:PT8H', 'END:VALARM');
    if (f === 'prova') L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Prova SUSEME em uma semana', 'TRIGGER:-P7D', 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
}
async function doIcs() { if (await saveFile('cronograma-suseme.ics', icsText(), 'text/calendar')) { ICSHELP = true; render(); } }
let ICSHELP = false;
function icsCard() {
  return `<section class="panel flat"><div class="row" style="justify-content:space-between"><span class="small"><b>Levar o cronograma para a agenda do celular.</b> Gera um arquivo com cada dia de estudo, os simulados e a prova, já com as suas tarefas próprias.</span><button class="btn" data-act="ics">Baixar para o Google Agenda (.ics)</button></div>
  ${ICSHELP ? `<ol class="small" style="margin:0;padding-left:20px"><li>No computador, abra <b>calendar.google.com</b> › engrenagem › <b>Configurações</b>.</li><li>Em <b>Adicionar agenda › Criar nova agenda</b>, crie "SUSEME" (assim dá para apagar tudo de uma vez depois).</li><li>Em <b>Importar e exportar</b>, escolha o arquivo <b>cronograma-suseme.ics</b> e a agenda "SUSEME", e clique em <b>Importar</b>.</li><li>Para receber lembrete, abra as configurações da agenda "SUSEME" e defina uma <b>notificação padrão para eventos de dia inteiro</b> (ex.: no dia, às 8h). O Google ignora os lembretes que vêm dentro do arquivo; no iPhone (app Calendário) eles funcionam.</li><li>Se mudar o plano aqui, baixe de novo e importe: os eventos são atualizados, sem duplicar.</li></ol>` : ''}</section>`;
}
/* etiquetas nas questões */
const tagsOf = id => (S.mk[id] || {}).tags || [];
const allTags = () => { const c = {}; for (const m of Object.values(S.mk)) for (const t of (m && m.tags) || []) c[t] = (c[t] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
const TAGSUG = ['decorar', 'véspera', 'dúvida com professor', 'pegadinha', 'rever teoria'];
function tagAdd(id, t) { t = t.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 40); if (!t) return; const cur = tagsOf(id); if (cur.includes(t)) return; mkSet(id, { tags: cur.concat([t]) }); }
function tagDel(id, t) { mkSet(id, { tags: tagsOf(id).filter(x => x !== t) }); }
function tagRow(id) {
  const cur = tagsOf(id); const sug = [...new Set(allTags().map(x => x[0]).concat(TAGSUG))].filter(t => !cur.includes(t)).slice(0, 8);
  return `<div class="b-field"><span class="b-lbl">Etiquetas</span><div class="b-tags">${cur.map(t => `<span class="b-tag">${esc(t)}<button type="button" data-tagdel="${esc(t)}" data-q="${id}" aria-label="Tirar etiqueta ${esc(t)}">×</button></span>`).join('')}
    <form class="b-tagform" data-q="${id}"><input type="text" list="tagsug" placeholder="+ etiqueta" aria-label="Nova etiqueta" maxlength="40"><datalist id="tagsug">${sug.map(t => `<option value="${esc(t)}">`).join('')}</datalist></form>
    ${sug.slice(0, 4).map(t => `<button type="button" class="b-tagsug" data-tagadd="${esc(t)}" data-q="${id}">+ ${esc(t)}</button>`).join('')}</div></div>`;
}
document.addEventListener('submit', e => { const f = e.target.closest('form.b-tagform'); if (!f) return; e.preventDefault(); const v = f.querySelector('input').value; if (!v.trim()) return; tagAdd(f.dataset.q, v); render(); setTimeout(() => $('.b-tagform input')?.focus(), 0); });
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-tagadd],[data-tagdel]'); if (a) { if (a.dataset.tagadd) tagAdd(a.dataset.q, a.dataset.tagadd); else tagDel(a.dataset.q, a.dataset.tagdel); render(); return; }
  const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; const k = b.dataset.act;
  if (k === 'ics') doIcs();
  if (k === 'ownedit') { ownEditing = b.dataset.d + '|' + b.dataset.i; render(); setTimeout(() => $('form.ownedit input')?.focus(), 0); }
  if (k === 'owndel') ownDel(b.dataset.d, b.dataset.i);
  if (k === 'owncancel') { ownEditing = null; render(); }
  if (k === 'cktog') { CK[b.dataset.k] = CK[b.dataset.k] === false; ckSave(); if (b.dataset.k === 'ntf' && CK.ntf) ckAskNotify(); if (b.dataset.k === 'snd' && CK.snd) ckBeep('foco'); render(); }
  if (k === 'cktest') { ckBeep('pausa'); try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Preparatório SUSEME', { body: 'Teste de aviso do relógio', icon: 'icon-192.png' }); else ckAskNotify(); } catch (e2) {} }
});

/* ---------- sincronização entre aparelhos (GitHub Gist secreto) ---------- */
const SYNCFILE = 'suseme-progresso.json', SYNCDESC = 'Preparatório SUSEME · progresso (sincronização)';
let SYNC = LS.get('suseme-sync', null);            // { token, gist, last, err }
let STS = LS.get('suseme-syncts', {});            // { 'col/id': { t, d } }
const syncOK = () => mode !== 'db' && window.top === window && (location.protocol === 'https:' || location.hostname === 'localhost');
let stsT = null; const saveSTS = () => { clearTimeout(stsT); stsT = setTimeout(() => LS.set('suseme-syncts', STS), 300); };
function syncMark(col, id, d) { STS[col + '/' + id] = d ? { t: Date.now(), d: 1 } : { t: Date.now() }; saveSTS(); syncSoon(); }
const SYNCST = { busy: false, again: false, timer: null, msg: '' };
async function gh(path, opts = {}) {
  const r = await fetch('https://api.github.com' + path, Object.assign({}, opts, { headers: Object.assign({ Authorization: 'Bearer ' + SYNC.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opts.body ? { 'Content-Type': 'application/json' } : {}) }));
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
}
function syncPayload() { const data = {}; for (const col of COLS) data[col] = S[col]; return JSON.stringify({ app: 'suseme', v: 1, at: Date.now(), ts: STS, data }); }
async function syncFindAll() {
  const out = []; for (let page = 1; page <= 5; page++) { const L = await gh(`/gists?per_page=100&page=${page}`); L.filter(x => x.files && x.files[SYNCFILE]).forEach(x => out.push(x)); if (L.length < 100) break; }
  return out.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || ''))).map(x => x.id);
}
async function syncFind() {
  const ids = await syncFindAll(); if (ids.length) return ids[0];
  const g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: SYNCDESC, public: false, files: { [SYNCFILE]: { content: syncPayload() } } }) }); return g.id;
}
async function syncRead() {
  const g = await gh('/gists/' + SYNC.gist); const f = g.files && g.files[SYNCFILE]; if (!f) return null;
  const txt = f.truncated ? await (await fetch(f.raw_url)).text() : f.content; try { return JSON.parse(txt); } catch (e) { return null; }
}
function syncMerge(rem) {
  let changed = false, pushNeeded = !rem;
  for (const col of COLS) for (const id of Object.keys(S[col])) if (!STS[col + '/' + id]) STS[col + '/' + id] = { t: 1 };
  if (rem && rem.ts && rem.data) {
    const keys = new Set([...Object.keys(STS), ...Object.keys(rem.ts)]);
    for (const k of keys) {
      const l = STS[k] || { t: 0 }, r = rem.ts[k] || { t: 0 }; const i = k.indexOf('/'); const col = k.slice(0, i), id = k.slice(i + 1); if (!S[col]) continue;
      if (r.t > l.t) { if (r.d) { if (id in S[col]) { delete S[col][id]; changed = true; } } else { const v = (rem.data[col] || {})[id]; if (v !== undefined && JSON.stringify(v) !== JSON.stringify(S[col][id])) { S[col][id] = v; changed = true; } } STS[k] = r; }
      else if (l.t > r.t) pushNeeded = true;
    }
  }
  LS.set('suseme-syncts', STS); if (changed) saveLocal(); return { changed, pushNeeded };
}
async function syncNow(manual) {
  if (!SYNC || !SYNC.token || !syncOK()) return; if (SYNCST.busy) { SYNCST.again = true; return; }
  SYNCST.busy = true; SYNCST.msg = 'Sincronizando…'; syncPaint();
  try {
    if (!SYNC.gist) { SYNC.gist = await syncFind(); LS.set('suseme-sync', SYNC); }
    let changedOther = false;
    if (manual || !SYNC.chk || Date.now() - SYNC.chk > 600000) { // confere se há mais de um arquivo (aparelhos conectados ao mesmo tempo) e junta tudo no mais antigo
      const ids = await syncFindAll(); SYNC.chk = Date.now();
      if (ids.length) { for (const other of ids.slice(1).concat(ids[0] !== SYNC.gist ? [SYNC.gist] : [])) { if (other === ids[0]) continue; const keep = SYNC.gist; SYNC.gist = other; try { const o = await syncRead(); if (syncMerge(o).changed) changedOther = true; } catch (e) {} SYNC.gist = keep; } SYNC.gist = ids[0]; LS.set('suseme-sync', SYNC); }
    }
    let rem = null; try { rem = await syncRead(); } catch (e) { if (e.status === 404) { SYNC.gist = await syncFind(); LS.set('suseme-sync', SYNC); rem = await syncRead(); } else throw e; }
    const mr = syncMerge(rem); const changed = mr.changed || changedOther; const pushNeeded = mr.pushNeeded || changedOther;
    if (pushNeeded) await gh('/gists/' + SYNC.gist, { method: 'PATCH', body: JSON.stringify({ files: { [SYNCFILE]: { content: syncPayload() } } }) });
    SYNC.last = Date.now(); SYNC.err = null; LS.set('suseme-sync', SYNC); SYNCST.msg = '';
    if (changed) { render(); if (manual) toast('Dados de outro aparelho recebidos'); } else if (manual) toast('Tudo sincronizado');
  } catch (e) {
    SYNC.err = e.status === 401 ? 'Token inválido ou expirado. Gere um novo e conecte de novo.' : e.status === 403 || e.status === 404 ? 'O token não tem permissão de Gists (leitura e escrita).' : 'Sem conexão. Tento de novo em instantes.';
    LS.set('suseme-sync', SYNC); SYNCST.msg = ''; if (manual) toast(SYNC.err);
  } finally { SYNCST.busy = false; syncPaint(); if (SYNCST.again) { SYNCST.again = false; syncSoon(1500); } }
}
function syncSoon(ms = 3000) { if (!SYNC || !SYNC.token || !syncOK()) return; clearTimeout(SYNCST.timer); SYNCST.timer = setTimeout(() => syncNow(), ms); }
function syncLabel() {
  if (!SYNC || !SYNC.token || !syncOK()) return null; if (SYNCST.msg) return SYNCST.msg; if (SYNC.err) return '⚠ Sincronização com erro';
  if (!SYNC.last) return 'Sincronização ligada'; const d = new Date(SYNC.last); return `Sincronizado às ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function syncPaint() { const l = syncLabel(); const st = $('#stat'); if (st && l) st.textContent = l; const c = $('#syncState'); if (c) c.innerHTML = syncStateHTML(); }
function syncStateHTML() { return SYNC && SYNC.err ? `<span style="color:var(--alarm)">${esc(SYNC.err)}</span>` : esc(syncLabel() || ''); }
async function syncConnect(token) {
  token = (token || '').trim(); if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(token)) { toast('Isso não parece um token do GitHub. Ele começa com github_pat_'); return; }
  SYNC = { token, gist: null, last: null, err: null }; LS.set('suseme-sync', SYNC); render(); await syncNow(true); render();
}
function syncDisconnect() { SYNC = null; try { localStorage.removeItem('suseme-sync'); } catch (e) {} toast('Sincronização desligada neste aparelho. Seus dados continuam aqui.'); render(); }
function syncCard() {
  if (mode === 'db' || window.top !== window) return `<section class="panel"><h2>Sincronizar celular e computador</h2><p class="muted small" style="margin:0">Na versão do Claude o progresso já fica salvo na sua conta. A sincronização entre aparelhos é para o site do GitHub (iam-felps.github.io/projeto-suseme).</p></section>`;
  if (SYNC && SYNC.token) return `<section class="panel"><h2>Sincronizar celular e computador</h2><p class="small" style="margin:0" id="syncState">${syncStateHTML()}</p><p class="muted small" style="margin:0;max-width:72ch">Seu progresso vai para um arquivo secreto na sua conta do GitHub e volta para os outros aparelhos conectados. Sincroniza ao abrir o site, ao voltar para ele, uns 3 segundos depois de cada mudança e a cada 30 segundos.${SYNC.gist ? ` Arquivo: …${esc(String(SYNC.gist).slice(-6))} (deve ser igual em todos os aparelhos).` : ''}</p><div class="row"><button class="btn pri" data-act="syncnow">Sincronizar agora</button><button class="btn ghost" data-act="syncoff">Desligar neste aparelho</button></div></section>`;
  return `<section class="panel"><h2>Sincronizar celular e computador</h2><p class="muted small" style="margin:0;max-width:72ch">Cole aqui um token do GitHub com permissão só de <b>Gists</b>. Faça o mesmo em cada aparelho, com o mesmo token. O token fica guardado apenas neste navegador.</p>
    <form class="row" id="syncForm" style="gap:6px"><input type="password" id="syncTok" autocomplete="off" placeholder="github_pat_…" aria-label="Token do GitHub" style="flex:1 1 260px;min-width:0;font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)"><button class="btn pri" type="submit">Conectar</button></form></section>`;
}
document.addEventListener('submit', e => { if (e.target.id === 'syncForm') { e.preventDefault(); syncConnect($('#syncTok').value); } });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'syncnow') syncNow(true); if (b.dataset.act === 'syncoff') syncDisconnect(); });
document.addEventListener('visibilitychange', () => { if (!SYNC || !SYNC.token) return; if (document.visibilityState === 'visible') syncSoon(500); else syncNow(); });
setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 30000);
addEventListener('focus', () => syncSoon(300));
addEventListener('online', () => syncSoon(1000));

const CGROUPS = [["SUS", 0, ["CF/88, arts. 194 a 200 (seguridade social e saúde)", "Lei 8.080: princípios e diretrizes do SUS", "Lei 8.080: competências das esferas de governo", "Lei 8.080: financiamento e gestão", "Lei 8.142: conselhos, conferências e fundos de saúde", "Plano Nacional de Saúde 2024–2027", "Evolução histórica, diretrizes, propostas e financiamento do SUS"]], ["Cardiologia", 1, ["Reanimação cardiopulmonar", "Arritmias cardíacas", "Emergências e urgências hipertensivas; encefalopatia hipertensiva", "Insuficiência cardíaca congestiva", "Suporte hemodinâmico e drogas vasoativas", "Choque cardiogênico", "Infarto agudo do miocárdio", "Alterações valvares", "Pericardite", "Síndrome aórtica aguda: dissecção de aorta"]], ["Infectologia", 2, ["Uso racional de antibióticos: bactericida × bacteriostático", "Meningites e encefalites", "Endocardite", "AIDS", "Dengue, zika e chikungunya", "Tuberculose", "Febre amarela", "Febre tifoide", "Febre maculosa", "Leptospirose", "Hanseníase", "Malária", "Difteria", "Tétano", "Raiva", "Poliomielite", "Sarampo", "Rubéola", "Varicela", "Coqueluche", "Doença de Chagas", "Influenza", "Herpes", "Pediculose"]], ["Choque e sepse", 14, ["Choque séptico"]], ["Epidemiologia", 0, ["Indicadores de saúde", "Estudos epidemiológicos", "Testes diagnósticos", "Medidas de saúde coletiva", "Declaração de óbito"]], ["Gastroenterologia", 3, ["Encefalopatia hepática", "Síndrome hepatorrenal", "Hemorragias digestivas alta e baixa", "Pancreatite", "Abdome agudo", "Insuficiência hepática", "Doenças das vias biliares", "Hepatites virais", "Diarreias", "Obstrução intestinal", "Colite pseudomembranosa", "Peritonite bacteriana espontânea (PBE)", "Doença ulcerosa péptica e H. pylori", "Doença de Crohn × RCU"]], ["Pneumologia", 4, ["Doença pulmonar obstrutiva crônica", "Asma", "Doença pulmonar intersticial", "Insuficiência respiratória e ventilação mecânica", "Trombose venosa profunda", "Tromboembolismo pulmonar", "Pneumonias comunitárias, atípicas e hospitalares", "SARA"]], ["Neurologia", 5, ["Traumatismo cranioencefálico", "Hipertensão intracraniana", "Estado de mal epiléptico", "AVE isquêmico", "AVE hemorrágico", "Morte encefálica e coma", "Hemorragia subaracnoide", "Cefaleias", "Síndrome de Wernicke", "Síndrome de Guillain-Barré", "Miastenia gravis e outras desordens da placa motora", "Delirium"]], ["Trauma", 6, ["Politrauma: ABCDE do trauma", "Trauma abdominal", "Trauma torácico", "Síndrome compartimental abdominal", "Síndrome compartimental muscular", "Queimaduras", "Afogamento"]], ["Ortopedia", 6, ["Lombalgia", "Fratura exposta e fratura patológica", "Patologias da coluna", "Patologias do joelho", "Síndrome do túnel do carpo", "Lesões musculares"]], ["Endocrinologia", 8, ["Diabetes mellitus: cetoacidose × estado hiperosmolar", "Insuficiência adrenal e síndrome de Cushing", "Crise tireotóxica", "Coma mixedematoso", "Nutrição enteral e parenteral"]], ["Eletrólitos e ácido-base", 10, ["Distúrbios ácido-básicos", "Alterações do sódio", "Alterações do potássio", "Alterações do cálcio"]], ["Nefrologia", 11, ["Insuficiência renal aguda e crônica", "Indicações de diálise", "Rabdomiólise", "Síndrome nefrótica e síndrome nefrítica", "NTA × IR pré-renal × nefrite intersticial aguda", "Infecção urinária"]], ["Hematologia", 7, ["Distúrbios da coagulação", "Terapia transfusional", "Anemia ferropriva", "Anemia falciforme", "Anemia megaloblástica", "Anemia sideroblástica", "Talassemias", "Anemia de doença crônica"]], ["Ginecologia e Obstetrícia", 9, ["Síndrome HELLP, eclâmpsia e pré-eclâmpsia", "Hemorragias do primeiro trimestre", "Hemorragias do terceiro trimestre", "Vaginose, herpes e candidíase", "Indicações de cesárea e uso de fórceps", "Crescimento fetal e CIUR"]], ["Toxicologia", 13, ["Intoxicação por benzodiazepínicos", "Intoxicação por cianeto", "Intoxicação por atropina (anticolinérgicos)", "Metemoglobinemia", "Intoxicação por carbamatos", "Intoxicação por organofosforados", "Intoxicação por antidepressivos tricíclicos", "Intoxicação por opioides", "Intoxicação por betabloqueadores", "Intoxicação por cocaína", "Intoxicação por acetaminofeno (paracetamol)", "Acidentes com animais peçonhentos"]], ["Pediatria", 12, ["IVAS e bronquiolite", "Doença de Kawasaki", "Calendário vacinal", "Hidratação pediátrica"]], ["Oncologia", 17, ["Síndrome de lise tumoral", "Síndrome de veia cava superior", "Hipercalcemia", "Análise do líquido ascítico e do derrame pleural"]], ["Reumatologia", 16, ["Febre reumática", "Síndrome do anticorpo antifosfolípide (SAF)", "Hipertermia maligna", "Lúpus eritematoso sistêmico", "Gota", "Artrite séptica"]], ["Dermatologia", 19, ["Eritrodermia", "Psoríase", "Púrpura fulminante", "Urticárias"]]];
/* ---------- CONTEÚDOS: lista de tudo o que precisa ser visto ---------- */
function contLoc(t) { // onde o conteúdo está hoje no plano (segue adiamentos e replanejamentos)
  for (const p of PLAN) { const it = dayItems(p[0]).find(x => x.t === t && !x.moved); if (it) return { d: p[0], k: it.k }; }
  return null;
}
let CF = 'todos';
function vConteudos() {
  const t0 = todayISO(); let tot = 0, ok = 0;
  const G = CGROUPS.map(([lab, a, L]) => { const rows = L.map(t => { const loc = contLoc(t); const done = loc ? isDone(loc.d, loc.k) : false; tot++; if (done) ok++; return { t, loc, done }; }); return { lab, a, rows, ok: rows.filter(r => r.done).length }; });
  const late = G.reduce((n, g) => n + g.rows.filter(r => !r.done && r.loc && r.loc.d < t0).length, 0);
  const show = r => CF === 'todos' || (CF === 'pend' ? !r.done : r.done);
  return `<section><h1>Conteúdos</h1><p class="muted" style="margin:6px 0 0;max-width:72ch">Tudo o que o checklist do edital pede, por área, com o dia em que cada conteúdo está no Planejador. Marcar aqui ou no Planejador é a mesma coisa.</p></section>
  <section class="panel"><div class="row" style="justify-content:space-between;align-items:baseline"><span><b style="font-size:28px" class="num">${ok}</b><span class="muted"> de ${tot} conteúdos vistos · ${pct(ok, tot)}%</span></span>${late ? `<span class="chip warn">${late} com data já passada</span>` : ''}</div>
    <div class="bar"><i style="width:${tot ? ok / tot * 100 : 0}%"></i></div>
    <div class="row" style="justify-content:space-between"><div class="seg" role="group" aria-label="Mostrar">${[['todos', 'Todos'], ['pend', 'Pendentes'], ['vistos', 'Vistos']].map(([k, l]) => `<button data-act="cfilt" data-f="${k}" aria-pressed="${CF === k}">${l}</button>`).join('')}</div>
    <span class="row"><button class="btn s ghost" data-act="cfold" data-v="1">Recolher tudo</button><button class="btn s ghost" data-act="cfold" data-v="0">Expandir tudo</button></span></div></section>
  <section class="list">${G.map((g, gi) => { const rows = g.rows.filter(show); if (!rows.length) return ''; return `<details class="panel cgrp" ${LS.get('suseme-cfold', {})[gi] ? '' : 'open'} data-gi="${gi}"><summary class="h3row" style="cursor:pointer"><h2 style="margin:0">${esc(g.lab)}</h2><span class="row" style="gap:10px"><span class="small muted num">${g.ok}/${g.rows.length}</span><span class="bar" style="width:90px;margin:0"><i style="width:${g.ok / g.rows.length * 100}%"></i></span></span></summary>
    <ul class="checks">${rows.map(r => { const id = 'ct-' + CGROUPS[gi][2].indexOf(r.t); const lateR = !r.done && r.loc && r.loc.d < t0; return `<li><input type="checkbox" id="${gi}-${id}" data-act="ctog" data-d="${r.loc ? r.loc.d : ''}" data-i="${r.loc ? r.loc.k : ''}" ${r.done ? 'checked' : ''} ${r.loc ? '' : 'disabled'}><label for="${gi}-${id}" class="${r.done ? 'done' : ''}">${esc(r.t)}</label>${r.loc ? `<button class="btn s ghost" data-act="pday2" data-d="${r.loc.d}" title="Abrir o dia no Planejador" style="${lateR ? 'color:var(--alarm)' : ''}">${r.loc.d === t0 ? 'hoje' : fmtD(r.loc.d)}</button>` : '<span class="small muted">fora do plano</span>'}</li>`; }).join('')}</ul>
    <div class="row"><button class="btn s" data-act="train" data-a="${g.a}">Treinar questões de ${esc(AREAS[g.a])}</button></div></details>`; }).join('')}</section>`;
}
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.act === 'ctog' && t.dataset.d) { const d = t.dataset.d, k = t.dataset.i; const st = Object.assign({}, S.pl[d] || {}); st.done = Object.assign({}, st.done || {}, { [k]: t.checked }); put('pl', d, st); render(); } });
document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('cgrp')) { const f = LS.get('suseme-cfold', {}); if (d.open) delete f[d.dataset.gi]; else f[d.dataset.gi] = 1; LS.set('suseme-cfold', f); } }, true);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'cfilt') { CF = b.dataset.f; render(); }
  if (b.dataset.act === 'cfold') { const f = {}; if (b.dataset.v === '1') CGROUPS.forEach((_, i) => f[i] = 1); LS.set('suseme-cfold', f); render(); } });

/* ---------- ações ---------- */
function openTask(date, i) {
  const it = dayItems(date).find(x => x.k === String(i)); const a = it && it.a; if (!a) return;
  if (a.b != null) { Object.assign(F, { mk: false, nt: false, cur: null, area: String(a.b), ex: '', st: 'nao', q: '', page: 0 }); return go('banco'); }
  if (a.p) { SIM.cfg.mode = 'prova'; SIM.cfg.ex = a.p; return buildSim(); }
  if (a.mix) { SIM.cfg.mode = 'oficial'; return buildSim(); }
  if (a.rev) { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'erradas', q: '', page: 0 }); return go('banco'); }
  if (a.notas) return go('anotacoes');
  if (a.fraco != null) { const w = weakest()[a.fraco]; Object.assign(F, { mk: false, nt: false, cur: null, area: w ? String(w.i) : '', ex: '', st: 'todas', q: '', page: 0 }); return go('banco'); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, qid = b.dataset.q;
  if (act === 'ck' || act === 'tsub') return;
  if (act === 'ans') { if (readOnly) return; if (confOn() && !b.dataset.ok && PEND[qid] !== b.dataset.l) { setPending(qid, b.dataset.l); return; } delete PEND[qid]; answerUndoable(qid, b.dataset.l); const card = $('#q-' + qid); if (card) card.outerHTML = qCard(Q[qid], { study: true }); return; }
  if (act === 'reveal') { const card = $('#q-' + qid); if (card) card.outerHTML = qCard(Q[qid], { reveal: true }); return; }
  if (act === 'redo') { const card = $('#q-' + qid); if (card) card.outerHTML = qCard(Q[qid], { chosen: '' }); return; }
  if (act === 'flag') { const r = S.resp[qid] || {}; put('resp', qid, Object.assign({ n: 0, c: 0, ok: false, a: null, t: new Date().toISOString(), d: todayISO() }, r, { f: !r.f })); const card = $('#q-' + qid); if (card) card.outerHTML = qCard(Q[qid], { study: true }); return; }
  if (act === 'note') { const box = $('#nb-' + qid); box.hidden = false; box.innerHTML = noteEditor('q', qid, Q[qid].ar, 'Sua anotação'); box.querySelector('textarea').focus(); return; }
  if (act === 'savenote' || act === 'delnote') {
    const box = b.closest('[data-note]'); const id = box.dataset.note; const kind = box.dataset.kind; const ref = box.dataset.ref; const area = box.dataset.area;
    if (act === 'delnote') { del('notas', id); toast('Anotação apagada'); render(); return; }
    const text = box.querySelector('textarea').value.trim();
    if (!text) { del('notas', id); render(); return; }
    put('notas', id, { kind, ref, area: area === '' ? '' : Number(area), text, upd: new Date().toISOString() }); toast('Anotação salva'); render(); return;
  }
  if (act === 'pday') { planSel = selDay = b.dataset.d; render(); return; }
  if (act === 'mot') { const r0 = S.resp[qid]; if (!r0) return; const m = r0.mot === b.dataset.m ? null : b.dataset.m; put('resp', qid, Object.assign({}, r0, { mot: m })); b.parentElement.querySelectorAll('[data-act=mot]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === m))); return; }
  if (act === 'replan') return replan();
  if (act === 'backup') return doBackup();
  if (act === 'anki') return doAnki();
  if (act === 'trainTop') { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'todas', q: '', page: 0, top: b.dataset.t }); return go('banco'); }
  if (act === 'revtab') { revTab = b.dataset.t; cardFlip = false; render(); return; }
  if (act === 'cardFlip') { cardFlip = true; render(); return; }
  if (act === 'cardAns') { const id = b.dataset.id, ok = b.dataset.ok === '1'; const c0 = S.cards[id] || { box: -1 }; const nb = ok ? c0.box + 1 : 0; put('cards', id, nb >= IVC.length ? { box: nb, done: true } : { box: nb, due: addD(todayISO(), IVC[Math.max(0, nb)]) }); cardFlip = false; render(); return; }
  if (act === 'nimp') { const n = S.notas[b.dataset.id]; if (n) { put('notas', b.dataset.id, Object.assign({}, n, { imp: !n.imp })); render(); } return; }
  if (act === 'pday2') { selDay = b.dataset.d; planMonth = selDay.slice(0, 7); go('plano'); return; }
  if (act === 'sdMv') { selDay = addD(selDay, Number(b.dataset.n)); planMonth = selDay.slice(0, 7); render(); return; }
  if (act === 'sdToday') { selDay = todayISO(); planMonth = selDay.slice(0, 7); render(); return; }
  if (act === 'sck') { const d = b.dataset.d, i = b.dataset.i; const st = Object.assign({}, S.pl[d] || {}); st.done = Object.assign({}, st.done || {}, { [i]: !(st.done && st.done[i]) }); put('pl', d, st); render(); return; }
  if (act === 'pmeta') { const d = b.dataset.d; const v = $('#pm-' + d).value; put('pl', d, Object.assign({}, S.pl[d] || {}, { meta: v === '' ? null : Number(v) })); toast('Meta salva'); render(); return; }
  if (act === 'ckToggle') return ckToggle();
  if (act === 'ckReset') return ckReset();
  if (act === 'ckSkip') return ckSkip();
  if (act === 'ckMode') return ckMode(b.dataset.m);
  if (act === 'ckPreset') { if (CK.run || CK.acc) { CK.acc = ckEl(); ckCommit(); } Object.assign(CK, { tmin: Number(b.dataset.m), run: false, acc: 0, cm: 0, phase: 'foco' }); ckSave(); render(); return; }
  if (act === 'goclock') return go('relogio');
  if (act === 'manAdd') { const m = Number($('#manM').value); if (!(m > 0)) { toast('Informe os minutos'); return; } const d = todayISO(); put('tempo', d, { m: ((S.tempo[d] || {}).m || 0) + m }); toast(fmtM(m) + ' somados a hoje'); render(); return; }
  if (act === 'qqAdd') { const f = Math.round(Number($('#qqF').value)), a = Math.round(Number($('#qqA').value)), ar = Number($('#qqR').value); if (!(f > 0) || !(a >= 0) || a > f) { toast(a > f ? 'Acertos não podem passar do total' : 'Informe quantas questões fez'); return; } qqLast = ar; const id = 'q' + Date.now().toString(36); put('qlog', id, { id, d: todayISO(), f, a, ar, ts: Date.now() }); toast(`${a}/${f} registradas`); render(); return; }
  if (act === 'qqDel') { del('qlog', b.dataset.id); render(); return; }
  if (act === 'rwMv') { relW = addD(relW, Number(b.dataset.n)); render(); return; }
  if (act === 'relCopy') { const tx = relText(); (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => toast('Relatório copiado'), () => toast('Não foi possível copiar')); return; }
  if (act === 'pmonth') { planMonth = b.dataset.m; render(); return; }
  if (act === 'pnotesave') { const d = b.dataset.d; const t = $('#pn-' + d).value; put('pl', d, Object.assign({}, S.pl[d] || {}, { nota: t })); toast('Salvo'); return; }
  if (act === 'task') return openTask(b.dataset.d, Number(b.dataset.i));
  if (act === 'train') { Object.assign(F, { mk: false, nt: false, cur: null, area: b.dataset.a, ex: '', st: 'nao', q: '', page: 0 }); return go('banco'); }
  if (act === 'gowrong') { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'erradas', q: '', page: 0 }); return go('banco'); }
  if (act === 'pg') { F.page += Number(b.dataset.d); saveF(); render(); window.scrollTo(0, 0); return; }
  if (act === 'fclear') { Object.assign(F, { mk: false, nt: false, cur: null, area: '', ex: '', st: 'todas', q: '', page: 0, top: '', idx: 0 }); saveF(); render(); return; }
  if (act === 'banksim') { const ids = filtered().slice(0, 40).map(q => q.id).filter(id => Q[id].a !== 'X'); newSim(`Do banco · ${ids.length} questões`, ids, Math.round(ids.length * 3), 'pers'); return; }
  if (act === 'smode') { SIM.cfg.mode = b.dataset.m; render(); return; }
  if (act === 'sarea') { const a = Number(b.dataset.a); const i = SIM.cfg.areas.indexOf(a); if (i >= 0) SIM.cfg.areas.splice(i, 1); else SIM.cfg.areas.push(a); b.setAttribute('aria-pressed', i < 0); return; }
  if (act === 'startsim') { const o = Object.values(S.sims).find(s => !s.fin); if (o) del('sims', o.id); buildSim(); return; }
  if (act === 'resume') { const o = Object.values(S.sims).find(s => !s.fin); if (o) { SIM.active = JSON.parse(JSON.stringify(o)); SIM.cur = 0; SIM.qT = Date.now(); SIM.review = null; startTick(); go('simulado'); } return; }
  if (act === 'discard') { del('sims', b.dataset.s); render(); return; }
  if (act === 'simans') { const s = SIM.active; s.ans[qid] = b.dataset.l; put('sims', s.id, s); render(); return; }
  if (act === 'snav') { simLeave(); SIM.cur = Math.max(0, Math.min(SIM.active.qids.length - 1, SIM.cur + Number(b.dataset.d))); render(); window.scrollTo(0, 0); return; }
  if (act === 'sgo') { simLeave(); SIM.cur = Number(b.dataset.i); render(); window.scrollTo(0, 0); return; }
  if (act === 'sflag') { const s = SIM.active; const id = s.qids[SIM.cur]; s.flag[id] = !s.flag[id]; put('sims', s.id, s); render(); return; }
  if (act === 'askfinish') { SIM.confirm = true; render(); return; }
  if (act === 'noconfirm') { SIM.confirm = false; render(); return; }
  if (act === 'finish') { finishSim(); return; }
  if (act === 'pause') { simLeave(); put('sims', SIM.active.id, SIM.active); clearInterval(SIM.tick); SIM.active = null; render(); toast('Simulado pausado'); return; }
  if (act === 'sview') { SIM.review = b.dataset.s; render(); window.scrollTo(0, 0); return; }
  if (act === 'sback') { SIM.review = null; render(); return; }
  if (act === 'sjump') { const el = $('#q-' + qid); if (el) el.scrollIntoView({ block: 'start' }); return; }
  if (act === 'popen') { provaOpen = b.dataset.e; provaGab = false; render(); window.scrollTo(0, 0); return; }
  if (act === 'pclose') { provaOpen = null; render(); return; }
  if (act === 'pgab') { provaGab = !provaGab; render(); return; }
  if (act === 'psim') { SIM.cfg.mode = 'prova'; SIM.cfg.ex = b.dataset.e; buildSim(); return; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'restoreF' && e.target.files[0]) { doRestore(e.target.files[0]); e.target.value = ''; return; }
  if (e.target.dataset && e.target.dataset.cfg) { const v = Math.max(10, Number(e.target.value) || 200); put('cfg', 'main', Object.assign({}, S.cfg.main || {}, { [e.target.dataset.cfg]: v })); render(); return; }
  const t = e.target;
  if (t.dataset.act === 'ck') { const d = t.dataset.d, i = t.dataset.i; const st = Object.assign({}, S.pl[d] || {}); st.done = Object.assign({}, st.done || {}, { [i]: t.checked }); put('pl', d, st); render(); return; }
  if (t.dataset.act === 'tsub') { const a = t.dataset.a, j = t.dataset.j; const st = Object.assign({}, S.temas[a] || {}); st.sub = Object.assign({}, st.sub || {}, { [j]: t.checked }); planOpen[a] = true; put('temas', a, st); render(); return; }
  if (t.dataset.f && t.dataset.f !== 'q') { F[t.dataset.f] = t.value; F.page = 0; F.idx = 0; saveF(); render(); return; }
  if (t.dataset.s) { SIM.cfg[t.dataset.s] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Number(t.value) : t.value; return; }
  if (t.dataset.nf && t.dataset.nf !== 'q') { NF[t.dataset.nf] = t.value; render(); return; }
});
let qT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f === 'q') { clearTimeout(qT); qT = setTimeout(() => { F.q = t.value; F.page = 0; F.idx = 0; saveF(); render(); const el = $('#f-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 350); }
  if (t.dataset.nf === 'q') { clearTimeout(qT); qT = setTimeout(() => { NF.q = t.value; render(); const el = $('#nf-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 350); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.ck) { CK[t.dataset.ck] = Math.max(1, Number(t.value) || 1); ckSave(); ckTick(); } });
let relT = null;
document.addEventListener('input', e => { const t = e.target; if (t.dataset.rel) { const w = t.dataset.w, k = t.dataset.rel; S.rel[w] = Object.assign({}, S.rel[w] || {}, { [k]: t.value }); clearTimeout(relT); relT = setTimeout(() => put('rel', w, S.rel[w]), 700); } });
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.tema != null) planOpen[d.dataset.tema] = d.open; }, true);
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => {
  if (!SIM.active || view !== 'simulado' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.ovl:not([hidden])')) return;
  const k = e.key.toUpperCase();
  if ('ABCD'.includes(k) && k.length === 1) { const s = SIM.active; s.ans[s.qids[SIM.cur]] = k; put('sims', s.id, s); render(); }
  if (e.key === 'ArrowRight') { simLeave(); SIM.cur = Math.min(SIM.active.qids.length - 1, SIM.cur + 1); render(); }
  if (e.key === 'ArrowLeft') { simLeave(); SIM.cur = Math.max(0, SIM.cur - 1); render(); }
});

/* ---------- tema ---------- */
function applyTheme(t) { const r = document.documentElement; if (t === 'light' || t === 'dark') r.dataset.theme = t; else delete r.dataset.theme; document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === (t || 'auto')))); }
let THEME = 'light'; try { THEME = localStorage.getItem('suseme-theme') || 'light'; } catch (e) {}
applyTheme(THEME);
document.addEventListener('click', e => { const b = e.target.closest('[data-theme-set]'); if (!b) return; THEME = b.dataset.themeSet; try { localStorage.setItem('suseme-theme', THEME); } catch (e2) {} applyTheme(THEME); if (view === 'desempenho') drawCharts(); });
new MutationObserver(() => { const want = THEME === 'auto' ? undefined : THEME; if (document.documentElement.dataset.theme !== want && THEME !== 'auto') applyTheme(THEME); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
/* ---------- início ---------- */
applyQF();
setTimeout(() => syncNow(), 1500);
(async () => {
  try {
    const res = await fetch('dados.json');
    D = await res.json();
  } catch (err) { $('#view').innerHTML = '<div class="empty">Não foi possível carregar as questões. Recarregue a página.</div>'; return; }
  AREAS = D.areas; D.q.forEach(q => { Q[q.id] = q; }); D.exams.forEach(e => { EX[e.id] = e; });
  loadLocal();
  route();
  initStore().then(() => render()).catch(() => {});
})();
}
