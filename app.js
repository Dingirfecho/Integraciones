/* ============ Scroll-spy sidebar ============ */
(function () {
  const links = [...document.querySelectorAll('.sidebar .nav-list a')];
  const sections = links
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function setActive(id) {
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + id);
    });
  }

  const io = new IntersectionObserver((entries) => {
    // pick the entry closest to the top that is intersecting
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) setActive(visible[0].target.id);
  }, { rootMargin: '-10% 0px -70% 0px', threshold: 0 });

  sections.forEach(s => io.observe(s));
})();

/* ============ Copy buttons ============ */
(function () {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.code-block');
      const code = block && block.querySelector('pre code');
      if (!code) return;
      const text = code.innerText;
      navigator.clipboard.writeText(text).then(() => {
        const label = btn.querySelector('.icn');
        const prev = label ? label.textContent : 'copiar';
        btn.classList.add('copied');
        if (label) label.textContent = 'copiado ✓';
        setTimeout(() => {
          btn.classList.remove('copied');
          if (label) label.textContent = prev;
        }, 1400);
      }).catch(() => {
        const label = btn.querySelector('.icn');
        if (label) label.textContent = 'error';
      });
    });
  });
})();

/* ============ Tabs (Claude / Gemini) ============ */
(function () {
  const tabGroups = new Map();
  document.querySelectorAll('.tabs').forEach(group => {
    const tabs = [...group.querySelectorAll('.tab')];
    // find sibling panels
    const panels = [];
    let el = group.nextElementSibling;
    while (el && el.classList.contains('tab-panel')) {
      panels.push(el);
      el = el.nextElementSibling;
    }
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.tab;
        tabs.forEach(t => t.classList.toggle('active', t === tab));
        panels.forEach(p => p.classList.toggle('active', p.dataset.panel === key));
      });
    });
  });
})();

/* ============ Interactive flow diagram ============ */
(function () {
  const container = document.getElementById('flow-interactive');
  if (!container) return;

  const detail = document.getElementById('flow-detail');
  const nodes = [...container.querySelectorAll('.flow-node')];

  const STEPS = [
    {
      title: 'El trigger dispara el escenario',
      desc: 'Make queda escuchando. Cuando llega un evento relevante (email nuevo, webhook entrante, registro creado en Airtable, o simplemente pasa el tiempo en un trigger de cron), se arma el primer bundle con los datos crudos.',
      meta: [
        ['Ejemplo', 'Gmail · Watch emails'],
        ['Frecuencia', 'Instantáneo o polling cada 15min'],
        ['Cost', '1 operación por bundle']
      ]
    },
    {
      title: 'Claude o Gemini transforman el dato',
      desc: 'Los datos crudos se inyectan en el prompt usando las variables de mapping de Make (por ejemplo {{1.subject}}). El modelo devuelve el resultado: clasificación, resumen, extracción estructurada, o redacción nueva.',
      meta: [
        ['Modelo sugerido', 'Haiku 4.5 · Flash 2.5'],
        ['Latencia', '0.4s – 3s según modelo'],
        ['Cost', 'Tokens in + tokens out']
      ]
    },
    {
      title: 'La acción persiste o notifica',
      desc: 'El output del LLM se parsea (si es JSON), se valida, y se usa para disparar la acción final: crear un record en Airtable, mandar un mensaje a Slack, responder al webhook original, o lo que haga falta.',
      meta: [
        ['Destino típico', 'Airtable · Slack · Webhook'],
        ['Error handling', 'Router con fallback'],
        ['Cost', '1 operación por bundle']
      ]
    }
  ];

  function render(i) {
    const s = STEPS[i];
    const metaHtml = s.meta.map(([k, v]) => `<span><strong>${k}:</strong> ${v}</span>`).join('');
    detail.innerHTML = `
      <div class="fd-title">Paso ${String(i + 1).padStart(2, '0')}</div>
      <h4>${s.title}</h4>
      <p>${s.desc}</p>
      <div class="fd-meta">${metaHtml}</div>
    `;
    nodes.forEach((n, idx) => n.classList.toggle('active', idx === i));
  }

  nodes.forEach((node, idx) => {
    node.addEventListener('click', () => render(idx));
  });

  render(0);
})();
