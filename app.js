'use strict';

(() => {
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  // Map original display asset path -> optimized WebP thumbnail path
  const toThumb = (url) => {
    const clean = url.replace(/^\.\//, '');
    const m = clean.match(/^assets\/([^/]+)\.(jpg|jpeg|png|webp)$/i);
    return m ? `assets/thumbs/${m[1]}.webp` : clean;
  };

  // =========================================================================
  // 1. Smooth Anchor Navigation & Passive IntersectionObserver Rail Spy
  // =========================================================================
  const railItems = Array.from(document.querySelectorAll('.rail-item'));
  const sectionIds = railItems.map((a) => a.dataset.section);
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', `#${targetId}`);
    });
  });

  if ('IntersectionObserver' in window && sections.length) {
    const visibleMap = new Map();
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = null;
        let bestRatio = 0;
        for (const [id, ratio] of visibleMap.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          railItems.forEach((item) => {
            item.classList.toggle('active', item.dataset.section === bestId);
          });
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // =========================================================================
  // 2. Hero Ambient Motion Toggle + Auto-Pause When Off-Screen
  // =========================================================================
  const ambientTrack = document.querySelector('.ambient-track');
  const ambientToggle = document.getElementById('ambientToggle');
  const heroBand = document.getElementById('top');
  let userPaused = false;
  let heroVisible = true;

  const syncAmbient = () => {
    if (!ambientTrack) return;
    ambientTrack.classList.toggle('is-paused', userPaused || !heroVisible);
  };

  if (ambientToggle && ambientTrack) {
    ambientToggle.addEventListener('click', () => {
      userPaused = !userPaused;
      ambientToggle.innerHTML = userPaused
        ? '<span aria-hidden="true">&#9654;</span>'
        : '<span class="pause-bars" aria-hidden="true">II</span>';
      ambientToggle.setAttribute('aria-label', userPaused ? 'Resume background motion' : 'Pause background motion');
      syncAmbient();
    });
  }

  if ('IntersectionObserver' in window && heroBand && ambientTrack) {
    new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0].isIntersecting;
        syncAmbient();
      },
      { threshold: 0.02 }
    ).observe(heroBand);
  }

  // =========================================================================
  // 3. Lightbox Dialogs (Sample & Figure)
  // =========================================================================
  const sampleDialog = document.getElementById('sampleDialog');
  const figureDialog = document.getElementById('figureDialog');
  let samples = [];

  function bindDialog(dialog, closeId) {
    if (!dialog) return;
    const closeBtn = document.getElementById(closeId);
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          dialog.close();
        }
      }
    });
  }

  bindDialog(sampleDialog, 'closeDialog');
  bindDialog(figureDialog, 'closeFigure');

  function openSample(id) {
    const s = samples.find((x) => x.sample_id === id);
    if (!s || !sampleDialog) return;
    document.getElementById('dialogId').textContent = `${s.sample_id} · ${s.topic}`;
    document.getElementById('dialogTitle').textContent = s.title;
    document.getElementById('dialogSource').href = s.source_page_url;
    const imgEl = document.getElementById('dialogImage');
    imgEl.src = s.processed_url;
    imgEl.alt = `${s.title} — processed`;
    document.getElementById('fullImageLink').href = s.processed_url;
    document.getElementById('dialogStatus').textContent = s.unchanged
      ? 'Processed view · no crop needed (identical to raw file).'
      : 'Processed view · cropped target region without resizing.';
    document.getElementById('dialogDimensions').textContent = `${s.processed_size.join(' × ')} px`;
    sampleDialog.showModal();
  }

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open]');
    if (openBtn) {
      openSample(openBtn.dataset.open);
      return;
    }
    const figBtn = e.target.closest('[data-figure]');
    if (figBtn && figureDialog) {
      document.getElementById('figureTitle').textContent = figBtn.dataset.title || 'Benchmark Figure';
      const img = document.getElementById('figureImage');
      img.src = figBtn.dataset.figure;
      img.alt = figBtn.dataset.title || 'Benchmark Figure';
      document.getElementById('figureOriginal').href = figBtn.dataset.figure;
      figureDialog.showModal();
    }
  });

  // =========================================================================
  // 4. Interactive Gallery
  // =========================================================================
  const classifyTopic = (topic) => {
    const t = topic.toLowerCase();
    if (t.includes('edit') || t.includes('poster')) return 'edited';
    if (t.includes('historical') || t.includes('disaster') || t.includes('landmark')) return 'historical';
    return 'viral';
  };

  let activeGalleryFilter = 'all';

  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid || !samples.length) return;
    const filtered = samples.filter(
      (s) => activeGalleryFilter === 'all' || classifyTopic(s.topic) === activeGalleryFilter
    );
    grid.innerHTML = filtered
      .map((s) => {
        const thumb = toThumb(s.processed_url);
        const dims = `${s.processed_size[0]}×${s.processed_size[1]}`;
        return `
          <article class="gallery-card">
            <button class="gallery-thumb-btn" type="button" data-open="${esc(s.sample_id)}" aria-label="Inspect ${esc(s.title)}">
              <img src="${esc(thumb)}" alt="${esc(s.title)}" loading="lazy" decoding="async" />
              <span class="gallery-badge">AI / EDITED</span>
              <span class="gallery-zoom">Inspect &#8599;</span>
            </button>
            <div class="gallery-body">
              <span class="gallery-topic">${esc(s.topic)}</span>
              <h3>${esc(s.title)}</h3>
              <div class="gallery-foot">
                <span>${esc(dims)} px</span>
                <a href="${esc(s.source_page_url)}" target="_blank" rel="noopener">Source &#8599;</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  document.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGalleryFilter = btn.dataset.galleryFilter;
      document.querySelectorAll('[data-gallery-filter]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderGallery();
    });
  });

  // =========================================================================
  // 5. Interactive Before/After Curtain Slider (V3 Pair 1)
  // =========================================================================
  const compareStage = document.getElementById('compareStage');
  const compareClip = document.getElementById('compareClip');
  const compareDivider = document.getElementById('compareDivider');
  let sliderPct = 50;

  function setSlider(pct) {
    sliderPct = Math.max(4, Math.min(96, pct));
    if (compareClip) compareClip.style.clipPath = `inset(0 ${100 - sliderPct}% 0 0)`;
    if (compareDivider) compareDivider.style.left = `${sliderPct}%`;
    if (compareStage) compareStage.setAttribute('aria-valuenow', String(Math.round(sliderPct)));
  }

  if (compareStage) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = compareStage.getBoundingClientRect();
      if (!rect.width) return;
      setSlider(((clientX - rect.left) / rect.width) * 100);
    };

    compareStage.addEventListener('pointerdown', (e) => {
      dragging = true;
      compareStage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener('pointerup', () => {
      dragging = false;
    });
    compareStage.addEventListener('pointercancel', () => {
      dragging = false;
    });
    compareStage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlider(sliderPct - 4);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSlider(sliderPct + 4);
      }
    });
  }

  document.querySelectorAll('[data-pair-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.pairView;
      document.querySelectorAll('[data-pair-view]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const sliderView = document.getElementById('pair1SliderView');
      const sideView = document.getElementById('pair1SideView');
      if (sliderView) sliderView.hidden = mode !== 'slider';
      if (sideView) sideView.hidden = mode !== 'side';
    });
  });

  // =========================================================================
  // 6. Interactive Recall vs FPR SVG Scatter Plot
  // =========================================================================
  let v3Rows = [];
  let crossRows = [];
  let scatterZoom = 'focused';

  function renderScatter() {
    const container = document.getElementById('scatterPlot');
    if (!container || !v3Rows.length) return;

    const W = 820;
    const H = 370;
    const pad = { top: 24, right: 32, bottom: 48, left: 56 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxFpr = scatterZoom === 'focused' ? 30 : 55;
    const minRec = 10;
    const maxRec = 74;

    const xPos = (fpr) => pad.left + (Math.min(fpr, maxFpr) / maxFpr) * plotW;
    const yPos = (rec) => pad.top + ((maxRec - rec) / (maxRec - minRec)) * plotH;

    // Constant Balanced Accuracy contour lines: BA = (Recall + (100 - FPR)) / 2 => Recall = 2*BA - 100 + FPR
    const contours = [50, 60, 70, 80].map((ba) => {
      const x1 = 0;
      const y1 = 2 * ba - 100 + x1;
      const x2 = maxFpr;
      const y2 = 2 * ba - 100 + x2;
      // Clip segment to [minRec, maxRec]
      let cx1 = x1, cy1 = y1, cx2 = x2, cy2 = y2;
      if (cy1 < minRec) { cx1 += minRec - cy1; cy1 = minRec; }
      if (cy2 > maxRec) { cx2 -= cy2 - maxRec; cy2 = maxRec; }
      if (cx1 > maxFpr || cx2 < 0 || cy1 > maxRec || cy2 < minRec) return '';
      const lx = xPos(cx2) - 4;
      const ly = yPos(cy2) + 12;
      return `
        <line x1="${xPos(cx1).toFixed(1)}" y1="${yPos(cy1).toFixed(1)}" x2="${xPos(cx2).toFixed(1)}" y2="${yPos(cy2).toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="end" font-size="10" fill="#94a3b8" font-family="JetBrains Mono, monospace">BA ${ba}%</text>
      `;
    }).join('');

    // Grid lines
    const xTicks = scatterZoom === 'focused' ? [0, 5, 10, 15, 20, 25, 30] : [0, 10, 20, 30, 40, 50];
    const yTicks = [15, 25, 35, 45, 55, 65];

    const gridSvg = [
      ...xTicks.map((t) => {
        const x = xPos(t);
        return `
          <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${pad.top + plotH}" stroke="#eef1f6" stroke-width="1" />
          <text x="${x}" y="${pad.top + plotH + 18}" text-anchor="middle" font-size="11" fill="#64748b" font-family="JetBrains Mono, monospace">${t}%</text>
        `;
      }),
      ...yTicks.map((t) => {
        const y = yPos(t);
        return `
          <line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="#eef1f6" stroke-width="1" />
          <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b" font-family="JetBrains Mono, monospace">${t}%</text>
        `;
      }),
    ].join('');

    // Label offsets to prevent overlap for key highlighted models
    const labelOffsets = {
      'Gemini-3.8-Flash': [11, -13],
      'GPT-6.2-Astra': [-2, 23],
      'Kimi-K3': [11, -3],
      'DeepSeek-V4.1-Flash': [11, 12],
      'MiniMax-M3': [-10, -10],
      'GLM-5.3-Flash': [10, 4],
      'Qwen3.8-27B': [10, 4],
      'GPT-5.6-sol': [10, -4],
      'UniGenDet': [10, 4],
      'B-Free': [10, 12],
      'DDA': [10, -6],
      'PE-518': [10, 4],
      'FakeVLM': [-10, 4],
      'CO-SPY': [-10, -8],
      'PGC': [10, 4],
    };

    const visibleRows = v3Rows.filter((r) => scatterZoom === 'full' || r.fpr <= 30);
    const clippedCount = v3Rows.length - visibleRows.length;

    const pointsSvg = visibleRows.map((r) => {
      const cx = xPos(r.fpr);
      const cy = yPos(r.processed_recall);
      const isMllm = r.family === 'mllm';
      const fill = isMllm ? '#2557c7' : '#d97706';
      const isTop = r.method === 'GPT-6.2-Astra' || r.method === 'Gemini-3.8-Flash' || r.method === 'Kimi-K3';
      const isFeatured = isTop || r.method === 'DeepSeek-V4.1-Flash' || r.method === 'GPT-5.6-sol';
      const rad = isTop ? 7.5 : isFeatured ? 6.8 : 5.8;
      const off = labelOffsets[r.method];
      const anchor = off && off[0] < 0 ? 'end' : 'start';
      const labelEl = off
        ? `<text x="${(cx + off[0]).toFixed(1)}" y="${(cy + off[1]).toFixed(1)}" text-anchor="${anchor}" font-size="${isFeatured ? 11.5 : 10.5}" font-weight="${isFeatured ? 700 : 500}" fill="${isFeatured ? '#1b2230' : '#475569'}" pointer-events="none">${esc(r.method)}</text>`
        : '';

      return `
        <g class="scatter-pt" data-method="${esc(r.method)}" tabindex="0" role="img" aria-label="${esc(r.method)}: Recall ${r.processed_recall.toFixed(2)}%, FPR ${r.fpr.toFixed(2)}%, Balanced Acc ${r.balanced_accuracy.toFixed(2)}%">
          ${isTop ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="12" fill="${fill}" opacity="0.14" />` : ''}
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad}" fill="${fill}" stroke="#ffffff" stroke-width="2" style="cursor:pointer" />
          ${labelEl}
        </g>
      `;
    }).join('');

    const clipBadge = clippedCount > 0
      ? `<text x="${W - pad.right}" y="${pad.top + 12}" text-anchor="end" font-size="10.5" fill="#be123c" font-family="Inter, sans-serif">Note: FakeVLM (49.5% FPR, 66.5% Recall) shown in Full Range view</text>`
      : '';

    container.innerHTML = `
      <svg class="scatter-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter plot of AI Recall versus Real-image FPR">
        <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="#fcfdff" stroke="#e2e8f0" rx="6" />
        ${gridSvg}
        ${contours}
        ${clipBadge}
        ${pointsSvg}
        <text x="${pad.left + plotW / 2}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Real-Image False Positive Rate (FPR %, lower is better &larr;)</text>
        <text x="16" y="${pad.top + plotH / 2}" text-anchor="middle" font-size="12" font-weight="600" fill="#475569" transform="rotate(-90 16 ${pad.top + plotH / 2})">AI-Image Recall (%, higher is better &uarr;)</text>
      </svg>
      <div class="scatter-tooltip" id="scatterTooltip"></div>
    `;

    const tooltip = document.getElementById('scatterTooltip');
    container.querySelectorAll('.scatter-pt').forEach((pt) => {
      const m = v3Rows.find((x) => x.method === pt.dataset.method);
      if (!m || !tooltip) return;
      const show = (e) => {
        tooltip.innerHTML = `
          <strong>${esc(m.method)}</strong> <span style="opacity:.7">(${m.family === 'mllm' ? 'MLLM' : 'Classifier'})</span><br/>
          Balanced Acc: <strong>${m.balanced_accuracy.toFixed(2)}%</strong><br/>
          AI Recall: ${m.processed_recall.toFixed(2)}% &middot; Real FPR: ${m.fpr.toFixed(2)}%
        `;
        const rect = container.getBoundingClientRect();
        const ptRect = pt.getBoundingClientRect();
        let left = ptRect.left - rect.left + 16;
        let top = ptRect.top - rect.top - 12;
        if (left > rect.width - 230) left = ptRect.left - rect.left - 220;
        if (top < 6) top = 12;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
        tooltip.classList.add('visible');
      };
      const hide = () => tooltip.classList.remove('visible');
      pt.addEventListener('mouseenter', show);
      pt.addEventListener('focus', show);
      pt.addEventListener('mouseleave', hide);
      pt.addEventListener('blur', hide);
    });
  }

  document.querySelectorAll('[data-scatter-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scatterZoom = btn.dataset.scatterZoom;
      document.querySelectorAll('[data-scatter-zoom]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderScatter();
    });
  });

  // =========================================================================
  // 7. Interactive Dumbbell Chart (WildAIGC V3 vs 9-Benchmark External Mean)
  // =========================================================================
  let dbFamily = 'all';
  let dbSort = 'drop';

  function renderDumbbell() {
    const el = document.getElementById('interactiveChart');
    if (!el || !crossRows.length) return;

    let list = crossRows
      .map((r, i) => ({
        ...r,
        group: i < 10 ? 'classifier' : 'mllm',
        w: r.wild.processed.recall * 100,
        m: r.common_benchmark_macro.recall * 100,
      }))
      .map((r) => ({ ...r, drop: r.m - r.w }))
      .filter((r) => dbFamily === 'all' || r.group === dbFamily);

    if (dbSort === 'drop') list.sort((a, b) => b.drop - a.drop);
    else if (dbSort === 'recall') list.sort((a, b) => b.w - a.w);
    else if (dbSort === 'external') list.sort((a, b) => b.m - a.m);

    el.innerHTML =
      list
        .map((r) => {
          const lo = Math.min(r.w, r.m);
          const hi = Math.max(r.w, r.m);
          const dotClass = r.group === 'mllm' ? 'mllm' : 'clf';
          return `
            <div class="db-row" title="${esc(r.method)}: WildAIGC ${r.w.toFixed(2)}% vs External Mean ${r.m.toFixed(2)}% (Drop −${r.drop.toFixed(2)} pp)">
              <span class="db-name"><i class="fam-dot ${dotClass}"></i>${esc(r.method)}</span>
              <div class="db-track" style="--lo:${lo.toFixed(2)}%;--hi:${hi.toFixed(2)}%">
                <i class="db-line"></i>
                <i class="db-pt wild" style="left:${r.w.toFixed(2)}%"></i>
                <i class="db-pt ext" style="left:${r.m.toFixed(2)}%"></i>
              </div>
              <span class="db-drop">&minus;${r.drop.toFixed(1)} pp</span>
            </div>
          `;
        })
        .join('') +
      `<div class="db-axis"><span>Method</span><div class="db-axis-ticks"><span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span></div><span style="text-align:right">Drop</span></div>`;
  }

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dbFamily = btn.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderDumbbell();
    });
  });

  const chartSortEl = document.getElementById('chartSort');
  if (chartSortEl) {
    chartSortEl.addEventListener('change', (e) => {
      dbSort = e.target.value;
      renderDumbbell();
    });
  }

  // =========================================================================
  // 8. Sortable V3 Leaderboard & Cross-Benchmark Heatmap Matrix
  // =========================================================================
  let lbFamily = 'all';
  let lbQuery = '';
  let lbSortKey = 'balanced_accuracy';
  let lbSortDir = 'desc';

  function buildMergedRows() {
    const extMap = new Map();
    crossRows.forEach((r) => {
      extMap.set(r.method, r.common_benchmark_macro.recall * 100);
    });
    return v3Rows.map((r) => {
      const ext = extMap.has(r.method) ? extMap.get(r.method) : null;
      return {
        ...r,
        crop_delta: Number((r.processed_recall - r.raw_recall).toFixed(2)),
        external_mean: ext,
        recall_drop: ext !== null ? Number((ext - r.processed_recall).toFixed(2)) : null,
      };
    });
  }

  function renderLeaderboard() {
    const tbody = document.getElementById('v3TableBody');
    if (!tbody || !v3Rows.length) return;

    const merged = buildMergedRows();
    const maxBA = Math.max(...merged.map((r) => r.balanced_accuracy));
    const maxRec = Math.max(...merged.map((r) => r.processed_recall));
    const minFpr = Math.min(...merged.map((r) => r.fpr));

    let list = merged.filter((r) => {
      if (lbFamily !== 'all' && r.family !== lbFamily) return false;
      if (lbQuery && !r.method.toLowerCase().includes(lbQuery)) return false;
      return true;
    });

    list.sort((a, b) => {
      const va = a[lbSortKey];
      const vb = b[lbSortKey];
      if (va === null && vb === null) return 0;
      if (va === null) return 1;
      if (vb === null) return -1;
      if (typeof va === 'string') {
        return lbSortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return lbSortDir === 'asc' ? va - vb : vb - va;
    });

    tbody.innerHTML = list
      .map((r, idx) => {
        const rank = idx + 1;
        const rankClass = rank <= 3 && lbSortKey === 'balanced_accuracy' && lbSortDir === 'desc' && lbFamily === 'all' && !lbQuery
          ? `rank-${rank}`
          : '';
        const famLabel = r.family === 'mllm' ? 'MLLM' : 'Classifier';
        const famClass = r.family === 'mllm' ? 'mllm' : 'clf';
        const fprClass = r.fpr <= 3.5 ? 'fpr-low' : r.fpr >= 20 ? 'fpr-high' : '';
        const deltaStr = `${r.crop_delta > 0 ? '+' : ''}${r.crop_delta.toFixed(2)}`;
        const deltaClass = r.crop_delta > 0 ? 'delta-pos' : r.crop_delta < 0 ? 'delta-neg' : '';

        return `
          <tr>
            <td><span class="rank-badge ${rankClass}">${rank}</span></td>
            <td><strong>${esc(r.method)}</strong></td>
            <td><span class="fam-pill ${famClass}">${famLabel}</span></td>
            <td class="${r.balanced_accuracy === maxBA ? 'val-best' : ''}">
              <span class="metric-bar-cell">
                <span class="mini-bar"><i style="width:${r.balanced_accuracy.toFixed(1)}%"></i></span>
                ${r.balanced_accuracy.toFixed(2)}
              </span>
            </td>
            <td class="${r.processed_recall === maxRec ? 'val-best' : ''}">${r.processed_recall.toFixed(2)}</td>
            <td class="${fprClass} ${r.fpr === minFpr ? 'val-best' : ''}">${r.fpr.toFixed(2)}</td>
            <td>${r.raw_recall.toFixed(2)}</td>
            <td class="${deltaClass}">${deltaStr}</td>
            <td>${r.external_mean !== null ? r.external_mean.toFixed(2) : '&mdash;'}</td>
            <td class="${r.recall_drop !== null ? 'drop-val' : ''}">${r.recall_drop !== null ? '&minus;' + r.recall_drop.toFixed(2) : '&mdash;'}</td>
          </tr>
        `;
      })
      .join('');
  }

  document.querySelectorAll('#v3ResultsTable th.sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (lbSortKey === key) {
        lbSortDir = lbSortDir === 'desc' ? 'asc' : 'desc';
      } else {
        lbSortKey = key;
        lbSortDir = key === 'fpr' || key === 'method' ? 'asc' : 'desc';
      }
      document.querySelectorAll('#v3ResultsTable th.sortable').forEach((h) => {
        h.classList.remove('sort-asc', 'sort-desc');
      });
      th.classList.add(lbSortDir === 'asc' ? 'sort-asc' : 'sort-desc');
      renderLeaderboard();
    });
  });

  document.querySelectorAll('[data-lb-family]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lbFamily = btn.dataset.lbFamily;
      document.querySelectorAll('[data-lb-family]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderLeaderboard();
    });
  });

  const lbSearchEl = document.getElementById('lbSearch');
  if (lbSearchEl) {
    lbSearchEl.addEventListener('input', (e) => {
      lbQuery = e.target.value.trim().toLowerCase();
      renderLeaderboard();
    });
  }

  function heatBg(val) {
    if (val >= 85) return 'rgba(15, 118, 110, 0.14)';
    if (val >= 70) return 'rgba(15, 118, 110, 0.06)';
    if (val < 35) return 'rgba(190, 18, 60, 0.11)';
    if (val < 50) return 'rgba(217, 119, 6, 0.08)';
    return 'transparent';
  }

  function renderCrossTable() {
    const tbody = document.getElementById('crossTableBody');
    if (!tbody || !crossRows.length) return;
    const benchKeys = ['EvalGen', 'synthbuster', 'UnivFD', 'AIGIBench', 'Chameleon', 'SynthWildx', 'WildRF', 'RRDataset', 'ITW-SM'];

    const renderGroup = (title, items) => {
      const header = `<tr class="cross-group-row"><td colspan="12">${title}</td></tr>`;
      const body = items
        .map((r) => {
          const cells = benchKeys
            .map((k) => {
              const rawVal = k === 'ITW-SM' ? r.itw_sm?.recall : r.cross_benchmark?.[k]?.recall;
              if (typeof rawVal !== 'number') return '<td>&mdash;</td>';
              const v = rawVal * 100;
              return `<td style="background:${heatBg(v)}">${v.toFixed(2)}</td>`;
            })
            .join('');
          const w = r.wild.processed.recall * 100;
          const m = r.common_benchmark_macro.recall * 100;
          return `
            <tr>
              <td>${esc(r.method)}</td>
              ${cells}
              <td style="background:${heatBg(w)};font-weight:700">${w.toFixed(2)}</td>
              <td style="font-weight:700;background:#f8fafd">${m.toFixed(2)}</td>
            </tr>
          `;
        })
        .join('');
      return header + body;
    };

    tbody.innerHTML =
      renderGroup('Classification Models (10)', crossRows.slice(0, 10)) +
      renderGroup('Multimodal Large Language Models (9 with external eval)', crossRows.slice(10));
  }

  // Tabs switching
  document.querySelectorAll('[data-panel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPanel = btn.dataset.panel;
      document.querySelectorAll('[data-panel]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
        const p = document.getElementById(b.dataset.panel);
        if (p) p.hidden = !on;
      });
      const tools = document.getElementById('v3TableTools');
      if (tools) tools.hidden = targetPanel !== 'v3Panel';
    });
  });

  // =========================================================================
  // 9. Data Profile Interactive Mini Charts
  // =========================================================================
  function renderProfile(stats) {
    const resEl = document.getElementById('resolutionChart');
    if (resEl && stats.resolution) {
      const labels = ['< 256 px', '256–512', '512–1024', '1024–1536', '> 1536 px'];
      const rawBins = stats.resolution.raw.bin_counts;
      const procBins = stats.resolution.processed.bin_counts;
      const maxVal = Math.max(...rawBins, ...procBins);

      resEl.innerHTML =
        `<div style="display:flex;gap:16px;font-size:11.5px;color:var(--muted);margin-bottom:4px">
          <span><i class="swatch" style="background:#94a3b8;margin-right:5px"></i>Raw</span>
          <span><i class="swatch" style="background:#0f766e;margin-right:5px"></i>Processed</span>
        </div>` +
        labels
          .map((lbl, i) => {
            const rw = (rawBins[i] / maxVal) * 100;
            const pw = (procBins[i] / maxVal) * 100;
            return `
              <div class="res-row">
                <span class="res-label">${lbl}</span>
                <div class="res-bars">
                  <div class="res-bar-track"><div class="res-bar-fill raw" style="width:${rw.toFixed(1)}%"></div></div>
                  <div class="res-bar-track"><div class="res-bar-fill proc" style="width:${pw.toFixed(1)}%"></div></div>
                </div>
                <span class="res-counts">${rawBins[i]} / ${procBins[i]}</span>
              </div>
            `;
          })
          .join('');
    }

    const srcEl = document.getElementById('sourcesChart');
    if (srcEl && stats.source_plot_display_counts) {
      const entries = Object.entries(stats.source_plot_display_counts).sort((a, b) => {
        if (a[0] === 'Other sources') return 1;
        if (b[0] === 'Other sources') return -1;
        return b[1] - a[1];
      });
      const maxVal = Math.max(...entries.map((e) => e[1]));
      srcEl.innerHTML = entries
        .map(([name, count]) => {
          const w = (count / maxVal) * 100;
          const isOther = name === 'Other sources';
          return `
            <div class="src-row">
              <span class="src-name" title="${esc(name)}">${esc(name)}</span>
              <div class="src-track"><div class="src-fill ${isOther ? 'other' : ''}" style="width:${w.toFixed(1)}%"></div></div>
              <span class="src-val">${count}</span>
            </div>
          `;
        })
        .join('');
    }
  }

  // =========================================================================
  // 10. Copy Buttons (Quickstart & BibTeX)
  // =========================================================================
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      const text = target.textContent;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied!';
        const status = document.getElementById('copyStatus');
        if (status) status.textContent = 'Copied to clipboard.';
        setTimeout(() => {
          btn.textContent = orig;
          if (status) status.textContent = '';
        }, 2000);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(target);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        btn.textContent = 'Selected';
        setTimeout(() => (btn.textContent = orig), 2000);
      }
    });
  });

  // =========================================================================
  // 11. Fetch All Benchmark Data in Parallel
  // =========================================================================
  const CACHE_VER = '20261208-3';
  Promise.all([
    fetch(`assets/sample_examples.json?v=${CACHE_VER}`).then((r) => r.json()).catch(() => []),
    fetch(`assets/evaluation_v3.json?v=${CACHE_VER}`).then((r) => r.json()).catch(() => ({ rows: [] })),
    fetch(`assets/cross_benchmark_v3.json?v=${CACHE_VER}`).then((r) => r.json()).catch(() => ({ rows: [] })),
    fetch(`assets/statistics.json?v=${CACHE_VER}`).then((r) => r.json()).catch(() => ({})),
  ]).then(([sampleData, evalData, crossData, statsData]) => {
    samples = sampleData || [];
    v3Rows = evalData.rows || [];
    crossRows = crossData.rows || [];

    renderGallery();
    renderScatter();
    renderDumbbell();
    renderLeaderboard();
    renderCrossTable();
    renderProfile(statsData || {});
  });
})();
