(() => {
  const P = window.CHAEKAL_PROFILE;
  const API = window.ArchiveAPI;
  const appRoot = document.getElementById("appRoot");
  const savedBadge = document.getElementById("savedBadge");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNavPanel = document.getElementById("mobileNavPanel");
  const soundToggleBtn = document.getElementById("soundToggleBtn");

  if (soundToggleBtn && window.SoundFX) {
    soundToggleBtn.addEventListener("click", () => {
      const isOn = window.SoundFX.toggle();
      soundToggleBtn.textContent = isOn ? "SOUND: ON" : "SOUND: OFF";
      soundToggleBtn.setAttribute("aria-pressed", String(isOn));
    });
  }

  // Visitor Saved Shortlist (persisted in localStorage, backed by same entries)
  const STORAGE_KEY = "chaekal_saved_ids_v1";
  let savedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));

  function persistSaved() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(savedIds)));
    savedBadge.textContent = savedIds.size;
  }
  savedBadge.textContent = savedIds.size;

  function toggleSaved(id) {
    if (savedIds.has(id)) savedIds.delete(id);
    else savedIds.add(id);
    persistSaved();
    if (window.SoundFX) window.SoundFX.playMicroPop();
  }

  mobileMenuBtn.addEventListener("click", () => {
    mobileNavPanel.classList.toggle("hidden");
  });

  // Index filter state
  const indexState = {
    category: "all",
    year: "all",
    type: "all",
    status: "all",
    query: "",
    sort: "newest",
    view: "grid" // 'grid' | 'list'
  };

  function renderCanVisual(canSpec, labelTitle, labelSub, numberStr, imgPath) {
    const bubbles = Array.from({ length: 9 })
      .map((_, i) => {
        const left = 18 + ((i * 17) % 56);
        const size = 4 + (i % 4) * 2.2;
        const dx = ((i % 2 === 0 ? 1 : -1) * (4 + (i % 5) * 3)) + "px";
        const dy = -(34 + (i % 4) * 10) + "px";
        const dur = (0.42 + (i % 3) * 0.08).toFixed(2) + "s";
        const delay = (i * 0.035).toFixed(2) + "s";
        return `<span class="fizz-bubble" style="left:${left}px; width:${size}px; height:${size}px; --dx:${dx}; --dy:${dy}; --dur:${dur}; --delay:${delay};"></span>`;
      })
      .join("");

    if (imgPath) {
      return `
        <div class="ring-can-wrap">
          <div class="fizz-layer" aria-hidden="true">${bubbles}</div>
          <div class="can-pull-tab-overlay" aria-hidden="true"></div>
          <img src="${imgPath}" alt="${labelTitle}" class="can-real-img" draggable="false" />
        </div>
      `;
    }
    return renderCanSVG(canSpec, labelTitle, labelSub, numberStr);
  }

  // ========================================================================
  // REUSABLE ALUMINUM CAN COMPONENT (Fallback SVG)
  // ========================================================================
  function renderCanSVG(canSpec, labelTitle, labelSub, numberStr) {
    const shape = canSpec.shape || "standard";
    const dims = {
      standard: { w: 170, h: 270, r: 12 },
      slim:     { w: 142, h: 296, r: 10 },
      tallboy:  { w: 174, h: 318, r: 12 },
      custom:   { w: 186, h: 252, r: 14 }
    }[shape] || { w: 170, h: 270, r: 12 };

    const uid = `can-${numberStr}-${Math.random().toString(36).slice(2, 6)}`;
    const bg = canSpec.bg || "#172B45";
    const ink = canSpec.ink || "#F5F3ED";
    const accent = canSpec.accent || "#DCDAD3";
    const finish = canSpec.finish || "matte";
    const sheenOpacity = finish === "glossy" ? 0.38 : finish === "metallic" ? 0.28 : 0.14;

    const bodyTop = 28;
    const bodyH = dims.h - 46;
    const cx = dims.w / 2;

    let patternSvg = "";
    if (canSpec.labelPattern === "pinstripe") {
      patternSvg = `<pattern id="pat-${uid}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="1.5" height="10" fill="${accent}" opacity="0.22"/></pattern>`;
    } else if (canSpec.labelPattern === "grid") {
      patternSvg = `<pattern id="pat-${uid}" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="${accent}" stroke-width="0.6" opacity="0.22"/></pattern>`;
    } else if (canSpec.labelPattern === "checker") {
      patternSvg = `<pattern id="pat-${uid}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${accent}" opacity="0.16"/><rect x="8" y="8" width="8" height="8" fill="${accent}" opacity="0.16"/></pattern>`;
    } else if (canSpec.labelPattern === "split") {
      patternSvg = `<linearGradient id="pat-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="55%" stop-color="${bg}"/><stop offset="55.1%" stop-color="${accent}" stop-opacity="0.88"/><stop offset="100%" stop-color="${accent}" stop-opacity="0.88"/></linearGradient>`;
    } else if (canSpec.labelPattern === "gradient") {
      patternSvg = `<linearGradient id="pat-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="${accent}" stop-opacity="0.65"/></linearGradient>`;
    }

    const bubbles = Array.from({ length: 9 })
      .map((_, i) => {
        const left = 18 + ((i * 17) % 56);
        const size = 4 + (i % 4) * 2.2;
        const dx = ((i % 2 === 0 ? 1 : -1) * (4 + (i % 5) * 3)) + "px";
        const dy = -(34 + (i % 4) * 10) + "px";
        const dur = (0.42 + (i % 3) * 0.08).toFixed(2) + "s";
        const delay = (i * 0.035).toFixed(2) + "s";
        return `<span class="fizz-bubble" style="left:${left}px; width:${size}px; height:${size}px; --dx:${dx}; --dy:${dy}; --dur:${dur}; --delay:${delay};"></span>`;
      })
      .join("");

    return `
      <div class="ring-can-wrap">
        <div class="fizz-layer" aria-hidden="true">${bubbles}</div>
        <svg viewBox="0 0 ${dims.w} ${dims.h}" class="can-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${labelTitle} Aluminum Can">
          <defs>
            ${patternSvg}
            <linearGradient id="alu-${uid}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#8F908B"/>
              <stop offset="22%" stop-color="#EAEAE6"/>
              <stop offset="48%" stop-color="#B7B8B2"/>
              <stop offset="78%" stop-color="#F7F7F4"/>
              <stop offset="100%" stop-color="#7D7E79"/>
            </linearGradient>
            <linearGradient id="cyl-${uid}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#000" stop-opacity="0.24"/>
              <stop offset="18%" stop-color="#FFF" stop-opacity="${sheenOpacity}"/>
              <stop offset="36%" stop-color="#FFF" stop-opacity="0.04"/>
              <stop offset="74%" stop-color="#000" stop-opacity="0.06"/>
              <stop offset="92%" stop-color="#FFF" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0.28"/>
            </linearGradient>
            <clipPath id="clip-${uid}">
              <rect x="4" y="${bodyTop}" width="${dims.w - 8}" height="${bodyH}" rx="${dims.r}"/>
            </clipPath>
          </defs>

          <!-- Top Aluminum Shoulder & Rim -->
          <path d="M18 ${bodyTop} L24 14 L${dims.w - 24} 14 L${dims.w - 18} ${bodyTop} Z" fill="url(#alu-${uid})"/>
          <rect x="20" y="10" width="${dims.w - 40}" height="6" rx="3" fill="url(#alu-${uid})" stroke="#777" stroke-width="0.6"/>

          <!-- Interactive Pull-Tab -->
          <g class="can-pull-tab">
            <rect x="${cx - 9}" y="5" width="18" height="6" rx="3" fill="#D5D6D1" stroke="#6E6F6A" stroke-width="0.8"/>
            <circle cx="${cx + 3}" cy="8" r="1.6" fill="#555"/>
          </g>

          <!-- Can Body & Custom Label -->
          <g clip-path="url(#clip-${uid})">
            <rect x="4" y="${bodyTop}" width="${dims.w - 8}" height="${bodyH}" fill="${bg}"/>
            ${canSpec.labelPattern === "split" || canSpec.labelPattern === "gradient"
              ? `<rect x="4" y="${bodyTop}" width="${dims.w - 8}" height="${bodyH}" fill="url(#pat-${uid})"/>`
              : patternSvg
              ? `<rect x="4" y="${bodyTop}" width="${dims.w - 8}" height="${bodyH}" fill="url(#pat-${uid})"/>`
              : ""}

            <!-- Top & Bottom Label Hairlines -->
            <line x1="16" y1="${bodyTop + 26}" x2="${dims.w - 16}" y2="${bodyTop + 26}" stroke="${ink}" stroke-opacity="0.28" stroke-width="0.8"/>
            <line x1="16" y1="${bodyTop + bodyH - 28}" x2="${dims.w - 16}" y2="${bodyTop + bodyH - 28}" stroke="${ink}" stroke-opacity="0.28" stroke-width="0.8"/>

            <!-- Header Metadata -->
            <text x="16" y="${bodyTop + 18}" fill="${ink}" opacity="0.78" font-family="IBM Plex Mono, monospace" font-size="8" letter-spacing="1.2">CHAEKAL®</text>
            <text x="${dims.w - 16}" y="${bodyTop + 18}" text-anchor="end" fill="${accent}" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600">${numberStr}</text>

            <!-- Center Editorial Label -->
            <text x="${cx}" y="${bodyTop + bodyH * 0.44}" text-anchor="middle" fill="${ink}" font-family="Barlow Condensed, sans-serif" font-size="${labelTitle.length > 12 ? 20 : 25}" font-weight="800" letter-spacing="0.5">${labelTitle}</text>
            <rect x="${cx - 26}" y="${bodyTop + bodyH * 0.50}" width="52" height="2" fill="${accent}"/>
            <text x="${cx}" y="${bodyTop + bodyH * 0.59}" text-anchor="middle" fill="${ink}" opacity="0.82" font-family="IBM Plex Mono, monospace" font-size="8" letter-spacing="1">${(labelSub || "").slice(0, 18)}</text>

            <!-- Footer Metadata -->
            <text x="16" y="${bodyTop + bodyH - 12}" fill="${ink}" opacity="0.7" font-family="IBM Plex Mono, monospace" font-size="7.2" letter-spacing="0.8">${canSpec.volume || "330 ML"}</text>
            <text x="${dims.w - 16}" y="${bodyTop + bodyH - 12}" text-anchor="end" fill="${ink}" opacity="0.7" font-family="IBM Plex Mono, monospace" font-size="7.2">${(finish || "MATTE").toUpperCase()}</text>

            <!-- Cylindrical Specular Sheen -->
            <rect class="can-sheen" x="4" y="${bodyTop}" width="${dims.w - 8}" height="${bodyH}" fill="url(#cyl-${uid})"/>
          </g>

          <!-- Bottom Aluminum Chime -->
          <path d="M10 ${bodyTop + bodyH - 2} L18 ${dims.h - 6} L${dims.w - 18} ${dims.h - 6} L${dims.w - 10} ${bodyTop + bodyH - 2} Z" fill="url(#alu-${uid})"/>
        </svg>
      </div>
    `;
  }

  function triggerCanOpenAndRun(slotEl, callback) {
    if (slotEl.classList.contains("is-opening")) return;
    slotEl.classList.add("is-opening");
    if (window.SoundFX) {
      window.SoundFX.playCanOpen();
      setTimeout(() => window.SoundFX.playFizz(), 90);
    }
    setTimeout(() => {
      slotEl.classList.remove("is-opening");
      callback();
    }, 460);
  }

  // ========================================================================
  // HELPER: ENTRY CARD
  // ========================================================================
  function renderEntryCard(entry) {
    const col = API.getCollection(entry.category);
    const isSaved = savedIds.has(entry.id);
    let coverMarkup = "";
    if (entry.cover) {
      coverMarkup = `
        <div class="entry-cover-wrap" data-open-slug="${entry.slug}">
          <img src="${entry.cover}" alt="${entry.title}" loading="lazy" />
        </div>`;
    } else if (entry.canVariant) {
      coverMarkup = `
        <div class="entry-cover-wrap is-can" data-open-slug="${entry.slug}">
          ${renderCanSVG(entry.canVariant, entry.canVariant.code || entry.title, entry.classification, entry.canVariant.number || "00")}
        </div>`;
    }

    return `
      <article class="entry-card">
        ${coverMarkup}
        <div class="entry-body">
          <div class="entry-meta-top">
            <span class="mono-label muted-text">${col ? col.number + " · " + col.code : entry.category}</span>
            <span class="status-badge ${entry.status}">${entry.status}</span>
          </div>
          <h3 class="entry-title" data-open-slug="${entry.slug}">${entry.title}</h3>
          <p class="mono-label muted-text">${entry.classification} · ${entry.year}${entry.organization ? " · " + entry.organization : ""}</p>
          <p class="entry-desc">${entry.shortDescription}</p>
          <div class="entry-tags">
            ${entry.tags.slice(0, 4).map((t) => `<span class="tag-chip">${t}</span>`).join("")}
          </div>
        </div>
        <div class="entry-footer">
          <a href="#/archive/${entry.slug}" class="text-link-btn">OPEN CASE →</a>
          <button class="text-link-btn" data-save-id="${entry.id}">${isSaved ? "✓ SAVED" : "+ SAVE"}</button>
        </div>
      </article>
    `;
  }

  function bindCardEvents(scopeEl) {
    scopeEl.querySelectorAll("[data-open-slug]").forEach((el) => {
      el.addEventListener("click", () => {
        window.location.hash = `#/archive/${el.dataset.openSlug}`;
      });
    });
    scopeEl.querySelectorAll("[data-save-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.saveId;
        toggleSaved(id);
        btn.textContent = savedIds.has(id) ? "✓ SAVED" : "+ SAVE";
      });
    });
  }

  // ========================================================================
  // 1. HOME PAGE (Full-Viewport 3D Hanging Jersey Ring Studio)
  // ========================================================================
  let ringAnimId = null;

  function renderHome() {
    const footerEl = document.querySelector(".site-footer");
    if (footerEl) footerEl.classList.add("hidden");

    appRoot.innerHTML = `
      <section class="home-studio" aria-label="CHAEKAL 3D Can Archive">
        <div class="home-stage-wrap">
          <button id="prevRingBtn" class="ring-arrow left" aria-label="Previous Collection">←</button>
          <button id="nextRingBtn" class="ring-arrow right" aria-label="Next Collection">→</button>

          <div class="home-view-switcher" role="group" aria-label="Home View Mode">
            <button id="homeRingModeBtn" class="home-switch-btn active" title="3D Ring View" aria-label="3D Ring View">◯</button>
            <button id="homeGridModeBtn" class="home-switch-btn" title="Can Shelf Grid" aria-label="Can Shelf Grid">⊞</button>
          </div>

          <div id="ringStage" class="ring-stage">
            <div id="ringTrack" class="ring-track"></div>
          </div>

          <div id="homeGridStage" class="home-grid-stage hidden">
            <div id="homeCanGrid" class="home-can-grid"></div>
          </div>
        </div>

        <div class="ring-bottom-dock">
          <div>
            <div id="ringColNum" class="mono-label muted-text">COLLECTION 01</div>
            <div id="ringColTitle" class="ring-active-title">PROFESSIONAL EXPERIENCE</div>
            <p id="ringColSummary" class="muted-text" style="font-size:12.5px; margin-top:2px;"></p>
          </div>

          <div class="home-dock-center">
            <span class="mono-label muted-text">${P.heroHeadline} · DRAG TO SPIN · CLICK CAN TO POP</span>
          </div>

          <div class="home-dock-right">
            <button id="homeLightboxBtn" class="pill-btn pill-outline">LIGHTBOX</button>
            <button id="ringOpenColBtn" class="pill-btn pill-solid">OPEN CAN +</button>
          </div>
        </div>
      </section>
    `;

    document.getElementById("homeLightboxBtn").addEventListener("click", () => {
      openSpatialLightbox("CREATIVE PRODUCTION", API.getSpatialWorks());
    });

    initHomeRing();
  }

  function initHomeRing() {
    if (ringAnimId) cancelAnimationFrame(ringAnimId);
    const cols = API.collections;
    const N = cols.length;
    const ringStage = document.getElementById("ringStage");
    const ringTrack = document.getElementById("ringTrack");
    const homeGridStage = document.getElementById("homeGridStage");
    const homeCanGrid = document.getElementById("homeCanGrid");
    const homeRingModeBtn = document.getElementById("homeRingModeBtn");
    const homeGridModeBtn = document.getElementById("homeGridModeBtn");
    const ringColNum = document.getElementById("ringColNum");
    const ringColTitle = document.getElementById("ringColTitle");
    const ringColSummary = document.getElementById("ringColSummary");
    const ringOpenColBtn = document.getElementById("ringOpenColBtn");
    const prevRingBtn = document.getElementById("prevRingBtn");
    const nextRingBtn = document.getElementById("nextRingBtn");

    if (!ringStage || !ringTrack) return;

    let targetAngle = 0;
    let currentAngle = 0;
    let swayVelocity = 0;
    let activeIdx = 0;
    let isDragging = false;
    let hasDragged = false;
    let startX = 0;
    let startAngle = 0;

    function openCollectionTarget(col) {
      openCanHotspotDetail(col);
    }

    const items = cols.map((col, idx) => {
      const el = document.createElement("div");
      el.className = "ring-item";
      el.innerHTML = `
        ${renderCanVisual(col.can, col.code, col.can.edition, col.number, col.image)}
        <div class="ring-floor-shadow"></div>
      `;
      el.addEventListener("click", () => {
        if (hasDragged) return;
        if (idx === activeIdx) {
          triggerCanOpenAndRun(el, () => openCollectionTarget(col));
        } else {
          if (window.SoundFX) window.SoundFX.playSoftClink();
          spinTo(idx);
        }
      });
      ringTrack.appendChild(el);
      return el;
    });

    // Can Grid Mode
    homeCanGrid.innerHTML = cols
      .map(
        (col, idx) => `
      <div class="grid-can-slot" data-col-idx="${idx}">
        ${renderCanVisual(col.can, col.code, col.can.edition, col.number, col.image)}
        <div style="margin-top:10px; text-align:center;">
          <div style="font-size:13px; font-weight:700;">${col.number} / ${col.code}</div>
          <div class="mono-label muted-text">${col.title}</div>
        </div>
      </div>
    `
      )
      .join("");

    homeCanGrid.querySelectorAll("[data-col-idx]").forEach((slot) => {
      slot.addEventListener("click", () => {
        const col = cols[Number(slot.dataset.colIdx)];
        triggerCanOpenAndRun(slot, () => openCollectionTarget(col));
      });
    });

    homeRingModeBtn.addEventListener("click", () => {
      ringStage.classList.remove("hidden");
      homeGridStage.classList.add("hidden");
      prevRingBtn.classList.remove("hidden");
      nextRingBtn.classList.remove("hidden");
      homeRingModeBtn.classList.add("active");
      homeGridModeBtn.classList.remove("active");
    });

    homeGridModeBtn.addEventListener("click", () => {
      homeGridStage.classList.remove("hidden");
      ringStage.classList.add("hidden");
      prevRingBtn.classList.add("hidden");
      nextRingBtn.classList.add("hidden");
      homeGridModeBtn.classList.add("active");
      homeRingModeBtn.classList.remove("active");
    });

    function spinTo(idx) {
      const step = 360 / N;
      const desiredMod = -idx * step;
      const currentMod = ((targetAngle % 360) + 360) % 360;
      const desiredNorm = ((desiredMod % 360) + 360) % 360;
      let delta = desiredNorm - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      targetAngle += delta;
    }

    function updateDock(idx) {
      const col = cols[idx];
      ringColNum.textContent = `COLLECTION ${col.number} · ${col.code}`;
      ringColTitle.textContent = col.title;
      ringColSummary.textContent = col.summary;
    }
    updateDock(0);

    ringOpenColBtn.addEventListener("click", () => {
      const frontEl = items[activeIdx];
      if (frontEl) triggerCanOpenAndRun(frontEl, () => openCollectionTarget(cols[activeIdx]));
      else openCollectionTarget(cols[activeIdx]);
    });
    prevRingBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playSoftClink();
      spinTo((activeIdx - 1 + N) % N);
    });
    nextRingBtn.addEventListener("click", () => {
      if (window.SoundFX) window.SoundFX.playSoftClink();
      spinTo((activeIdx + 1) % N);
    });

    ringStage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      isDragging = true;
      hasDragged = false;
      startX = e.clientX;
      startAngle = targetAngle;
      ringStage.classList.add("dragging");
    });

    ringStage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        targetAngle -= delta * 0.16;
      },
      { passive: false }
    );

    const onMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) hasDragged = true;
      targetAngle = startAngle + dx * 0.36;
    };

    const onUp = () => {
      if (!isDragging) return;
      isDragging = false;
      ringStage.classList.remove("dragging");
      const step = 360 / N;
      targetAngle = Math.round(targetAngle / step) * step;
      setTimeout(() => { hasDragged = false; }, 60);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    function tick() {
      if (!document.getElementById("ringTrack")) {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        return;
      }
      const prev = currentAngle;
      currentAngle += (targetAngle - currentAngle) * 0.12;
      swayVelocity = swayVelocity * 0.84 + (currentAngle - prev) * 0.65;
      const sway = Math.max(-7, Math.min(7, -swayVelocity));

      const step = 360 / N;
      const isMobile = window.innerWidth < 768;
      const radiusX = isMobile ? Math.min(window.innerWidth * 0.44, 210) : Math.min(window.innerWidth * 0.31, 410);
      const radiusZ = isMobile ? 160 : 250;

      let bestIdx = 0;
      let bestCos = -2;

      items.forEach((el, idx) => {
        const rad = ((currentAngle + idx * step) * Math.PI) / 180;
        const x = Math.sin(rad) * radiusX;
        const z = Math.cos(rad) * radiusZ;
        const cos = Math.cos(rad);
        if (cos > bestCos) { bestCos = cos; bestIdx = idx; }
        const depth = (cos + 1) / 2;
        const scale = 0.46 + depth * 0.58;
        const yOff = (1 - depth) * -24;
        const opacity = depth > 0.42 ? 1 : 0.45 + (depth / 0.42) * 0.55;
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${yOff.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${(sway * (0.5 + depth * 0.5)).toFixed(2)}deg)`;
        el.style.zIndex = Math.round(depth * 100);
        el.style.opacity = opacity.toFixed(3);
        el.classList.toggle("is-front", cos > 0.92);
      });

      if (bestIdx !== activeIdx) {
        activeIdx = bestIdx;
        updateDock(activeIdx);
      }
      ringAnimId = requestAnimationFrame(tick);
    }
    ringAnimId = requestAnimationFrame(tick);
  }

  // ========================================================================
  // 2. INDEX PAGE (Center of All Collections)
  // ========================================================================
  function renderIndex() {
    const years = API.getYears();
    const filtered = API.filterAndSortEntries(indexState);

    appRoot.innerHTML = `
      <section class="container">
        <div class="section-header">
          <div>
            <div class="mono-label muted-text">LIVING ARCHIVE · ALL COLLECTIONS</div>
            <h1 class="section-title">Archive Index (${filtered.length})</h1>
          </div>
          <button id="indexSpatialBtn" class="pill-btn pill-outline">OPEN SPATIAL LIGHTBOX</button>
        </div>

        <!-- Collection Priority Filter Pills -->
        <div class="collection-pills">
          <button class="filter-pill ${indexState.category === "all" ? "active" : ""}" data-cat="all">ALL COLLECTIONS</button>
          ${API.collections
            .map(
              (c) => `
            <button class="filter-pill ${indexState.category === c.id ? "active" : ""}" data-cat="${c.id}">
              ${c.number} · ${c.code}
            </button>
          `
            )
            .join("")}
        </div>

        <!-- Search & Filter Toolbar -->
        <div class="filter-toolbar">
          <input id="indexSearch" class="input-ctrl" type="search" placeholder="Search title, org, role, tags, year..." value="${indexState.query}" />
          <select id="indexYear" class="select-ctrl" aria-label="Filter by Year">
            <option value="all">All Years</option>
            ${years.map((y) => `<option value="${y}" ${String(indexState.year) === String(y) ? "selected" : ""}>${y}</option>`).join("")}
          </select>
          <select id="indexType" class="select-ctrl" aria-label="Filter by Type">
            <option value="all">All Types</option>
            <option value="employment" ${indexState.type === "employment" ? "selected" : ""}>Employment</option>
            <option value="client-project" ${indexState.type === "client-project" ? "selected" : ""}>Client Project</option>
            <option value="independent-project" ${indexState.type === "independent-project" ? "selected" : ""}>Independent</option>
            <option value="experiment" ${indexState.type === "experiment" ? "selected" : ""}>Experiment</option>
            <option value="personal-work" ${indexState.type === "personal-work" ? "selected" : ""}>Personal Work</option>
            <option value="event-concept" ${indexState.type === "event-concept" ? "selected" : ""}>Event Concept</option>
          </select>
          <select id="indexStatus" class="select-ctrl" aria-label="Filter by Status">
            <option value="all">All Status</option>
            <option value="completed" ${indexState.status === "completed" ? "selected" : ""}>Completed</option>
            <option value="in-progress" ${indexState.status === "in-progress" ? "selected" : ""}>In Progress</option>
            <option value="experimental" ${indexState.status === "experimental" ? "selected" : ""}>Experimental</option>
            <option value="archived" ${indexState.status === "archived" ? "selected" : ""}>Archived</option>
            <option value="discontinued" ${indexState.status === "discontinued" ? "selected" : ""}>Discontinued</option>
          </select>
          <select id="indexSort" class="select-ctrl" aria-label="Sort entries">
            <option value="newest" ${indexState.sort === "newest" ? "selected" : ""}>Newest First</option>
            <option value="priority" ${indexState.sort === "priority" ? "selected" : ""}>Collection Priority</option>
            <option value="oldest" ${indexState.sort === "oldest" ? "selected" : ""}>Oldest First</option>
          </select>
          <div class="view-toggle-group">
            <button class="view-toggle-btn ${indexState.view === "grid" ? "active" : ""}" data-view="grid">GRID</button>
            <button class="view-toggle-btn ${indexState.view === "list" ? "active" : ""}" data-view="list">LIST</button>
          </div>
        </div>

        <!-- Results -->
        ${
          filtered.length === 0
            ? `<div style="padding:48px; text-align:center; background:#fff; border:1px solid var(--border);">
                <p class="mono-label muted-text">NO ENTRIES MATCH CURRENT FILTERS.</p>
                <button id="resetFiltersBtn" class="pill-btn pill-outline" style="margin-top:14px;">RESET FILTERS</button>
              </div>`
            : indexState.view === "grid"
            ? `<div class="cards-grid">${filtered.map(renderEntryCard).join("")}</div>`
            : `<div class="index-list">
                <div class="list-row list-head">
                  <span>Year</span><span>Title &amp; Org</span><span class="list-hide-sm">Category</span><span class="list-hide-sm">Classification</span><span>Status</span><span>Action</span>
                </div>
                ${filtered
                  .map((e) => {
                    const col = API.getCollection(e.category);
                    return `
                    <div class="list-row" data-open-slug="${e.slug}">
                      <span class="mono-label muted-text">${e.year}</span>
                      <div><strong>${e.title}</strong><div class="muted-text" style="font-size:12px;">${e.organization || e.role || ""}</div></div>
                      <span class="mono-label muted-text list-hide-sm">${col ? col.number + " " + col.code : e.category}</span>
                      <span class="mono-label muted-text list-hide-sm">${e.classification}</span>
                      <span class="status-badge ${e.status}">${e.status}</span>
                      <span class="text-link-btn">OPEN →</span>
                    </div>
                  `;
                  })
                  .join("")}
              </div>`
        }
      </section>
    `;

    bindCardEvents(appRoot);

    document.getElementById("indexSpatialBtn").addEventListener("click", () => {
      openSpatialLightbox("CREATIVE PRODUCTION", API.getSpatialWorks());
    });

    appRoot.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        indexState.category = btn.dataset.cat;
        renderIndex();
      });
    });

    document.getElementById("indexSearch").addEventListener("input", (e) => {
      indexState.query = e.target.value;
      renderIndex();
      const input = document.getElementById("indexSearch");
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });

    document.getElementById("indexYear").addEventListener("change", (e) => { indexState.year = e.target.value; renderIndex(); });
    document.getElementById("indexType").addEventListener("change", (e) => { indexState.type = e.target.value; renderIndex(); });
    document.getElementById("indexStatus").addEventListener("change", (e) => { indexState.status = e.target.value; renderIndex(); });
    document.getElementById("indexSort").addEventListener("change", (e) => { indexState.sort = e.target.value; renderIndex(); });

    appRoot.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        indexState.view = btn.dataset.view;
        renderIndex();
      });
    });

    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Object.assign(indexState, { category: "all", year: "all", type: "all", status: "all", query: "" });
        renderIndex();
      });
    }
  }

  // ========================================================================
  // 3. PROJECT DETAIL PAGE (Dynamic, omits empty fields)
  // ========================================================================
  function renderProjectDetail(slug) {
    const entry = API.getEntryBySlug(slug);
    if (!entry) {
      appRoot.innerHTML = `
        <section class="container-narrow">
          <h1 class="section-title">Entry Not Found</h1>
          <p class="muted-text" style="margin:12px 0 20px;">The requested archive entry does not exist or is marked private.</p>
          <a href="#/index" class="pill-btn pill-solid">BACK TO INDEX</a>
        </section>
      `;
      return;
    }

    const col = API.getCollection(entry.category);
    const related = API.getRelatedEntries(entry);
    const isSaved = savedIds.has(entry.id);

    const sections = [
      { label: "OVERVIEW", content: entry.description || entry.shortDescription },
      { label: "CHALLENGE", content: entry.challenge },
      { label: "APPROACH / INSIGHT", content: entry.insight },
      { label: "STRATEGY", content: entry.strategy },
      { label: "EXECUTION", content: entry.execution },
      {
        label: "PERSONAL CONTRIBUTION",
        content: Array.isArray(entry.contribution) && entry.contribution.length
          ? `<ul style="padding-left:18px; display:flex; flex-direction:column; gap:6px;">${entry.contribution.map((c) => `<li>${c}</li>`).join("")}</ul>`
          : null
      },
      {
        label: `OUTCOME / IMPACT (${entry.outcomeType})`,
        content: entry.impact
      },
      { label: "REFLECTION", content: entry.reflection }
    ].filter((s) => Boolean(s.content));

    appRoot.innerHTML = `
      <article class="container-narrow">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:22px; flex-wrap:wrap; gap:10px;">
          <a href="#/index" class="text-link-btn">← BACK TO INDEX</a>
          <div style="display:flex; gap:8px;">
            <button id="detailSaveBtn" class="pill-btn pill-outline">${isSaved ? "✓ SAVED" : "+ SAVE TO LIST"}</button>
            ${entry.gallery.length ? `<button id="detailSpatialBtn" class="pill-btn pill-solid">OPEN IN LIGHTBOX</button>` : ""}
          </div>
        </div>

        <div class="detail-hero">
          <div>
            <div class="mono-label muted-text">${col ? col.number + " · " + col.title : entry.category}</div>
            <h1 class="section-title" style="margin-top:8px;">${entry.title}</h1>
            <p style="margin-top:12px; font-size:15px; color:#3D3C38;">${entry.shortDescription}</p>
            <div class="entry-tags" style="margin-top:14px;">
              <span class="status-badge ${entry.status}">${entry.status}</span>
              <span class="tag-chip">${entry.classification}</span>
              <span class="tag-chip">${entry.outcomeType}</span>
              ${entry.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}
            </div>
          </div>

          <div class="detail-cover-box">
            <div class="mono-label muted-text" style="margin-bottom:8px;">METADATA</div>
            <div style="font-size:13px; display:flex; flex-direction:column; gap:6px;">
              ${entry.organization ? `<div><strong class="mono-label muted-text">ORG:</strong> ${entry.organization}</div>` : ""}
              ${entry.role ? `<div><strong class="mono-label muted-text">ROLE:</strong> ${entry.role}</div>` : ""}
              <div><strong class="mono-label muted-text">PERIOD:</strong> ${entry.startDate ? `${entry.startDate} – ${entry.endDate || entry.year}` : entry.year}</div>
              <div><strong class="mono-label muted-text">TYPE:</strong> ${entry.type}</div>
            </div>
            ${entry.cover ? `<img src="${entry.cover}" alt="${entry.title}" style="margin-top:14px;" />` : ""}
          </div>
        </div>

        ${sections
          .map(
            (s) => `
          <div class="detail-section">
            <div class="mono-label muted-text">${s.label}</div>
            <div style="font-size:14.5px; line-height:1.65;">${s.content}</div>
          </div>
        `
          )
          .join("")}

        ${
          entry.gallery.length
            ? `<div class="detail-section">
                <div class="mono-label muted-text">VISUAL GALLERY</div>
                <div class="detail-gallery">
                  ${entry.gallery.map((img, i) => `<img src="${img}" alt="${entry.title} ${i + 1}" data-zoom-idx="${i}" />`).join("")}
                </div>
              </div>`
            : ""
        }

        ${
          related.length
            ? `<div style="margin-top:32px;">
                <div class="mono-label muted-text" style="margin-bottom:14px;">RELATED ARCHIVE ENTRIES</div>
                <div class="cards-grid">${related.map(renderEntryCard).join("")}</div>
              </div>`
            : ""
        }
      </article>
    `;

    bindCardEvents(appRoot);

    document.getElementById("detailSaveBtn").addEventListener("click", (e) => {
      toggleSaved(entry.id);
      e.target.textContent = savedIds.has(entry.id) ? "✓ SAVED" : "+ SAVE TO LIST";
    });

    const spBtn = document.getElementById("detailSpatialBtn");
    if (spBtn) {
      spBtn.addEventListener("click", () => {
        const works = entry.gallery.map((img, idx) => ({
          img,
          title: entry.title,
          client: entry.organization || "",
          year: String(entry.year),
          tag: entry.tags[0] || entry.classification,
          idx
        }));
        openSpatialLightbox(entry.title, works);
      });
    }

    appRoot.querySelectorAll("[data-zoom-idx]").forEach((imgEl) => {
      imgEl.addEventListener("click", () => {
        const i = Number(imgEl.dataset.zoomIdx);
        openSpatialZoom({
          img: entry.gallery[i],
          title: entry.title,
          client: entry.organization || entry.role || "",
          year: String(entry.year),
          tag: entry.classification
        });
      });
    });
  }

  // ========================================================================
  // 4. CV / RESUME PAGE (Synchronized from Same Source + Print-Ready)
  // ========================================================================
  function renderCV() {
    const { experience, selectedProjects } = API.getCVData();
    appRoot.innerHTML = `
      <section class="container-narrow">
        <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; flex-wrap:wrap; gap:10px;">
          <span class="mono-label muted-text">SYNCHRONIZED FROM ARCHIVE DATA SOURCE</span>
          <div style="display:flex; gap:8px;">
            <button id="cvPrintBtn" class="pill-btn pill-solid">PRINT / SAVE PDF</button>
            <button id="cvReceiptBtn" class="pill-btn pill-outline">THERMAL SLIP</button>
          </div>
        </div>

        <div class="cv-sheet">
          <div class="cv-header">
            <div>
              <h1 class="section-title">${P.fullName}</h1>
              <p style="font-size:16px; font-weight:600; color:var(--navy); margin-top:4px;">${P.roleTitle}</p>
              <p class="muted-text" style="font-size:13px; margin-top:4px;">${P.heroSubline}</p>
            </div>
            <div class="mono-label" style="text-align:right; line-height:1.8;">
              <div>${P.contact.email}</div>
              <div>WA: ${P.contact.whatsappDisplay}</div>
              <div>${P.contact.instagramHandle} · ${P.contact.behanceLabel}</div>
            </div>
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:8px;">PROFESSIONAL SUMMARY</div>
            <p style="font-size:14px;">${P.about.professional} ${P.about.direction}</p>
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:8px;">WORK EXPERIENCE</div>
            ${experience
              .map(
                (exp) => `
              <div class="cv-exp-item">
                <div class="mono-label muted-text">${exp.startDate || exp.year} – ${exp.endDate || exp.year}</div>
                <div>
                  <strong>${exp.role} — ${exp.organization}</strong>
                  <p style="font-size:13px; color:#444; margin-top:4px;">${exp.shortDescription}</p>
                  ${
                    Array.isArray(exp.contribution)
                      ? `<ul style="padding-left:16px; margin-top:6px; font-size:12.5px; color:#444;">${exp.contribution.map((c) => `<li>${c}</li>`).join("")}</ul>`
                      : ""
                  }
                </div>
              </div>
            `
              )
              .join("")}
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:8px;">SELECTED PROJECTS &amp; IMPACT</div>
            ${selectedProjects
              .map(
                (proj) => `
              <div class="cv-exp-item">
                <div class="mono-label muted-text">${proj.year} · ${proj.classification}</div>
                <div>
                  <a href="#/archive/${proj.slug}" style="font-weight:700; text-decoration:none;">${proj.title}</a>
                  <p style="font-size:13px; color:#444; margin-top:3px;">${proj.impact || proj.shortDescription}</p>
                </div>
              </div>
            `
              )
              .join("")}
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:10px;">SKILLS &amp; CAPABILITIES</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">
              ${P.skills
                .map(
                  (sg) => `
                <div>
                  <strong style="font-size:13px;">${sg.group}</strong>
                  <ul style="padding-left:16px; margin-top:6px; font-size:12.5px; color:#444;">
                    ${sg.items.map((i) => `<li>${i}</li>`).join("")}
                  </ul>
                </div>
              `
                )
                .join("")}
            </div>
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:8px;">EDUCATION &amp; CERTIFICATIONS</div>
            ${P.education
              .map(
                (ed) => `
              <div class="cv-exp-item" style="padding:7px 0;">
                <div class="mono-label muted-text">${ed.year}</div>
                <div style="font-size:13.5px;"><strong>${ed.institution}</strong> — ${ed.program}</div>
              </div>
            `
              )
              .join("")}
          </div>

          <div class="cv-section">
            <div class="mono-label muted-text" style="margin-bottom:10px;">BRANDS, AGENCIES &amp; INSTITUTIONS</div>
            <div class="brand-logos-grid">
              ${(P.brands || [])
                .map(
                  (b) => `
                <div class="brand-logo-chip" title="${b.name}">
                  <span class="brand-logo-mark" style="background:${b.bg}; color:${b.fg};">${b.mark}</span>
                  <span class="mono-label muted-text" style="font-size:9.5px;">${b.role}</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById("cvPrintBtn").addEventListener("click", () => window.print());
    document.getElementById("cvReceiptBtn").addEventListener("click", openReceipt);
  }

  // ========================================================================
  // 5. ABOUT PAGE
  // ========================================================================
  function renderAbout() {
    appRoot.innerHTML = `
      <section class="container-narrow">
        <div class="section-header">
          <div>
            <div class="mono-label muted-text">IDENTITY &amp; WORKING PRINCIPLES</div>
            <h1 class="section-title">About ${P.fullName}</h1>
          </div>
          <a href="#/cv" class="pill-btn pill-outline">VIEW CV</a>
        </div>

        <div class="detail-section">
          <div class="mono-label muted-text">BACKGROUND</div>
          <p style="font-size:15px;">${P.about.intro}</p>
        </div>
        <div class="detail-section">
          <div class="mono-label muted-text">PROFESSIONAL PATH</div>
          <p style="font-size:15px;">${P.about.professional}</p>
        </div>
        <div class="detail-section">
          <div class="mono-label muted-text">DIRECTION 2027</div>
          <p style="font-size:15px;">${P.about.direction}</p>
        </div>

        <div style="margin-top:32px;">
          <div class="mono-label muted-text" style="margin-bottom:14px;">WORKING PRINCIPLES</div>
          <div class="cards-grid">
            ${P.principles
              .map(
                (pr) => `
              <div class="entry-card">
                <div class="entry-body">
                  <span class="mono-label muted-text">${pr.num}</span>
                  <h3 style="font-size:17px;">${pr.title}</h3>
                  <p class="entry-desc">${pr.body}</p>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  // ========================================================================
  // 6. SAVED PAGE (Featured + Shortlisted from Same Archive)
  // ========================================================================
  function renderSaved() {
    const entries = API.getPublicEntries();
    const bookmarked = entries.filter((e) => savedIds.has(e.id));
    const featured = entries.filter((e) => e.featured);

    appRoot.innerHTML = `
      <section class="container">
        <div class="section-header">
          <div>
            <div class="mono-label muted-text">CURATED &amp; SHORTLISTED (ONE DATA SOURCE)</div>
            <h1 class="section-title">Saved &amp; Featured</h1>
          </div>
          <button id="savedReceiptBtn" class="pill-btn pill-solid">PRINT CV RECEIPT</button>
        </div>

        ${
          bookmarked.length
            ? `<div style="margin-bottom:36px;">
                <div class="mono-label muted-text" style="margin-bottom:12px;">YOUR SHORTLIST (${bookmarked.length})</div>
                <div class="cards-grid">${bookmarked.map(renderEntryCard).join("")}</div>
              </div>`
            : ""
        }

        <div>
          <div class="mono-label muted-text" style="margin-bottom:12px;">EDITORIAL FEATURED SELECTION (${featured.length})</div>
          <div class="cards-grid">${featured.map(renderEntryCard).join("")}</div>
        </div>
      </section>
    `;

    bindCardEvents(appRoot);
    document.getElementById("savedReceiptBtn").addEventListener("click", openReceipt);
  }

  // ========================================================================
  // 7. CONTACT PAGE
  // ========================================================================
  function renderContact() {
    appRoot.innerHTML = `
      <section class="container-narrow">
        <div class="section-header">
          <div>
            <div class="mono-label muted-text">COLLABORATION &amp; HIRING INQUIRY</div>
            <h1 class="section-title">Contact</h1>
          </div>
          <span class="status-badge in-progress">${P.availability}</span>
        </div>

        <div class="cv-sheet">
          <p style="font-size:16px; margin-bottom:22px;">
            Terbuka untuk diskusi peran <strong>Creative Strategist</strong>, kolaborasi agensi, maupun proyek pengembangan brand dan konten.
          </p>
          <div class="detail-section" style="padding:16px 0;">
            <span class="mono-label muted-text">EMAIL</span>
            <a href="mailto:${P.contact.email}" style="font-weight:600;">${P.contact.email}</a>
          </div>
          <div class="detail-section" style="padding:16px 0;">
            <span class="mono-label muted-text">WHATSAPP</span>
            <a href="${P.contact.whatsapp}" target="_blank" rel="noopener" style="font-weight:600;">${P.contact.whatsappDisplay}</a>
          </div>
          <div class="detail-section" style="padding:16px 0;">
            <span class="mono-label muted-text">LINKEDIN</span>
            <a href="${P.contact.linkedin}" target="_blank" rel="noopener" style="font-weight:600;">${P.contact.linkedinLabel} ↗</a>
          </div>
          <div class="detail-section" style="padding:16px 0;">
            <span class="mono-label muted-text">INSTAGRAM</span>
            <a href="${P.contact.instagram}" target="_blank" rel="noopener" style="font-weight:600;">${P.contact.instagramHandle} ↗</a>
          </div>
          <div class="detail-section" style="padding:16px 0; border-bottom:none;">
            <span class="mono-label muted-text">BEHANCE &amp; CV</span>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a href="${P.contact.behance}" target="_blank" rel="noopener" class="pill-btn pill-outline">${P.contact.behanceLabel} ↗</a>
              <a href="#/cv" class="pill-btn pill-solid">DOWNLOAD / PRINT CV</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // ========================================================================
  // INTERACTIVE CAN HOTSPOT DETAIL MODAL
  // ========================================================================
  const canDetailOverlay = document.getElementById("canDetailOverlay");
  const closeCanDetailBtn = document.getElementById("closeCanDetailBtn");
  const canDetailCode = document.getElementById("canDetailCode");
  const canDetailImg = document.getElementById("canDetailImg");
  const canHotspotPins = document.getElementById("canHotspotPins");
  const canHotspotCaption = document.getElementById("canHotspotCaption");
  const canDetailTitle = document.getElementById("canDetailTitle");
  const canDetailSummary = document.getElementById("canDetailSummary");
  const canHotspotList = document.getElementById("canHotspotList");
  const canDetailIndexBtn = document.getElementById("canDetailIndexBtn");
  const canDetailLightboxBtn = document.getElementById("canDetailLightboxBtn");
  const canDetailReceiptBtn = document.getElementById("canDetailReceiptBtn");

  function openCanHotspotDetail(col) {
    canDetailCode.textContent = `${col.number} · ${col.code} · ${col.can.volume}`;
    canDetailImg.src = col.image || "";
    canDetailImg.alt = col.title;
    canDetailTitle.textContent = col.title;
    canDetailSummary.textContent = col.summary;

    const hs = col.hotspots || [];
    function renderPins(activeIdx = 0) {
      canHotspotPins.innerHTML = hs
        .map(
          (h, i) => `<button class="can-pin-btn ${i === activeIdx ? "active" : ""}" style="left:${h.x}%; top:${h.y}%;" data-hs-idx="${i}">${h.id}</button>`
        )
        .join("");

      const active = hs[activeIdx];
      canHotspotCaption.textContent = active ? `${active.id} — ${active.title}: ${active.detail}` : "";

      canHotspotList.innerHTML = hs
        .map(
          (h, i) => `
        <div class="can-hs-row ${i === activeIdx ? "active" : ""}" data-hs-idx="${i}">
          <span class="mono-label" style="color:var(--navy); font-weight:600;">${h.id}</span>
          <div>
            <strong style="font-size:13.5px;">${h.title}</strong>
            <div style="font-size:12.5px; color:#555;">${h.detail}</div>
          </div>
        </div>
      `
        )
        .join("");

      canDetailOverlay.querySelectorAll("[data-hs-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          if (window.SoundFX) window.SoundFX.playMicroPop();
          renderPins(Number(el.dataset.hsIdx));
        });
      });
    }
    renderPins(0);

    canDetailIndexBtn.onclick = () => {
      canDetailOverlay.classList.add("hidden");
      indexState.category = col.id;
      window.location.hash = "#/index";
    };

    if (col.id === "creative-production") {
      canDetailLightboxBtn.classList.remove("hidden");
      canDetailLightboxBtn.onclick = () => {
        canDetailOverlay.classList.add("hidden");
        openSpatialLightbox("CREATIVE PRODUCTION", API.getSpatialWorks());
      };
    } else {
      canDetailLightboxBtn.classList.add("hidden");
    }

    canDetailReceiptBtn.onclick = () => {
      canDetailOverlay.classList.add("hidden");
      openReceipt();
    };

    canDetailOverlay.classList.remove("hidden");
  }

  closeCanDetailBtn.addEventListener("click", () => canDetailOverlay.classList.add("hidden"));
  canDetailOverlay.addEventListener("click", (e) => {
    if (e.target === canDetailOverlay) canDetailOverlay.classList.add("hidden");
  });

  // ========================================================================
  // SPATIAL LIGHTBOX (best-run-655079.framer.app)
  // ========================================================================
  const spatialOverlay = document.getElementById("spatialOverlay");
  const spatialTabLightbox = document.getElementById("spatialTabLightbox");
  const spatialTabLink = document.getElementById("spatialTabLink");
  const spatialCloseBtn = document.getElementById("spatialCloseBtn");
  const spatialCanvasWrap = document.getElementById("spatialCanvasWrap");
  const spatialField = document.getElementById("spatialField");
  const spatialLinkWrap = document.getElementById("spatialLinkWrap");
  const spatialLinkInner = document.getElementById("spatialLinkInner");
  const spatialZoomModal = document.getElementById("spatialZoomModal");
  const spatialZoomClose = document.getElementById("spatialZoomClose");
  const spatialZoomImg = document.getElementById("spatialZoomImg");
  const spatialZoomTitle = document.getElementById("spatialZoomTitle");
  const spatialZoomSub = document.getElementById("spatialZoomSub");

  let spPanX = 0, spPanY = 0, spDrag = false, spHasDragged = false, spStartX = 0, spStartY = 0, spBaseX = 0, spBaseY = 0;

  function openSpatialLightbox(heading, works) {
    spPanX = 0;
    spPanY = 0;
    spatialField.style.transform = "translate3d(0px, 0px, 0px)";
    spatialTabLightbox.classList.add("active");
    spatialTabLink.classList.remove("active");
    spatialCanvasWrap.classList.remove("hidden");
    spatialLinkWrap.classList.add("hidden");

    const coords = [
      [15, 20, 210, 2], [37, 15, 190, 1], [58, 21, 205, 3], [79, 17, 195, 1],
      [23, 52, 225, 3], [46, 48, 185, 2], [67, 50, 200, 2], [84, 46, 185, 1],
      [14, 74, 190, 1], [38, 76, 175, 3], [58, 74, 185, 1], [77, 74, 180, 2]
    ];
    const scaleFactor = window.innerWidth < 768 ? 0.62 : 1;

    spatialField.innerHTML = works
      .slice(0, 12)
      .map((w, i) => {
        const [x, y, width, z] = coords[i % coords.length];
        return `
          <div class="spatial-tile" data-idx="${i}" style="left:${x}%; top:${y}%; width:${Math.round(width * scaleFactor)}px; z-index:${z}; opacity:${z === 1 ? 0.88 : 1};">
            <img src="${w.img}" alt="${w.title}" />
          </div>
        `;
      })
      .join("");

    spatialField.querySelectorAll(".spatial-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        if (!spHasDragged) openSpatialZoom(works[Number(tile.dataset.idx)]);
      });
    });

    spatialLinkInner.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; padding-bottom:14px; border-bottom:1px solid var(--border);">
        <h2 style="font-size:22px;">${heading}</h2>
        <span class="mono-label muted-text">${works.length} WORKS</span>
      </div>
      ${works
        .map(
          (w, i) => `
        <div class="spatial-link-row" data-sp-idx="${i}">
          <strong>${w.title}</strong>
          <span class="mono-label muted-text">${w.client}</span>
          <span class="mono-label muted-text">${w.year}</span>
        </div>
      `
        )
        .join("")}
    `;

    spatialLinkInner.querySelectorAll("[data-sp-idx]").forEach((row) => {
      row.addEventListener("click", () => openSpatialZoom(works[Number(row.dataset.spIdx)]));
    });

    spatialOverlay.classList.remove("hidden");
  }

  function openSpatialZoom(work) {
    spatialZoomImg.src = work.img;
    spatialZoomImg.alt = work.title;
    spatialZoomTitle.textContent = work.title;
    spatialZoomSub.textContent = `${work.client} · ${work.year} · ${work.tag}`;
    spatialZoomModal.classList.remove("hidden");
  }

  spatialTabLightbox.addEventListener("click", () => {
    spatialTabLightbox.classList.add("active");
    spatialTabLink.classList.remove("active");
    spatialCanvasWrap.classList.remove("hidden");
    spatialLinkWrap.classList.add("hidden");
  });
  spatialTabLink.addEventListener("click", () => {
    spatialTabLink.classList.add("active");
    spatialTabLightbox.classList.remove("active");
    spatialLinkWrap.classList.remove("hidden");
    spatialCanvasWrap.classList.add("hidden");
  });
  spatialCloseBtn.addEventListener("click", () => {
    spatialOverlay.classList.add("hidden");
    spatialZoomModal.classList.add("hidden");
  });
  spatialZoomClose.addEventListener("click", () => spatialZoomModal.classList.add("hidden"));

  spatialCanvasWrap.addEventListener("pointerdown", (e) => {
    spDrag = true; spHasDragged = false; spStartX = e.clientX; spStartY = e.clientY; spBaseX = spPanX; spBaseY = spPanY;
    spatialCanvasWrap.classList.add("dragging");
  });
  window.addEventListener("pointermove", (e) => {
    if (!spDrag) return;
    const dx = e.clientX - spStartX; const dy = e.clientY - spStartY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) spHasDragged = true;
    spPanX = Math.max(-240, Math.min(240, spBaseX + dx));
    spPanY = Math.max(-180, Math.min(180, spBaseY + dy));
    spatialField.style.transform = `translate3d(${spPanX}px, ${spPanY}px, 0px)`;
  });
  window.addEventListener("pointerup", () => {
    if (!spDrag) return;
    spDrag = false;
    spatialCanvasWrap.classList.remove("dragging");
    setTimeout(() => { spHasDragged = false; }, 50);
  });

  // ========================================================================
  // THERMAL RECEIPT CANDIDATE SLIP
  // ========================================================================
  const openReceiptBtn = document.getElementById("openReceiptBtn");
  const receiptOverlay = document.getElementById("receiptOverlay");
  const closeReceiptBtn = document.getElementById("closeReceiptBtn");
  const receiptPaper = document.getElementById("receiptPaper");

  function openReceipt() {
    const { experience } = API.getCVData();
    receiptPaper.innerHTML = `
      <div class="receipt-head">
        <div style="font-family:'Barlow Condensed',sans-serif; font-size:26px; font-weight:800;">${P.brand}</div>
        <div class="mono-label muted-text">${P.roleTitle} · ${P.location}</div>
      </div>
      <div class="receipt-section">
        <div class="receipt-row"><span>CANDIDATE</span><strong>${P.fullName}</strong></div>
        <div class="receipt-row"><span>HANDLE</span><strong>${P.contact.instagramHandle}</strong></div>
        <div class="receipt-row"><span>STATUS</span><strong>OPEN 2027</strong></div>
      </div>
      <div class="receipt-section">
        <div class="receipt-row" style="margin-bottom:4px;"><strong>EXPERIENCE</strong><strong>PERIOD</strong></div>
        ${experience.map((e) => `<div class="receipt-row"><span>${e.organization}</span><span>${e.startDate || e.year}–${e.endDate || e.year}</span></div>`).join("")}
      </div>
      <div class="receipt-section">
        <div class="receipt-row" style="margin-bottom:4px;"><strong>CERTIFIED &amp; TRAINING</strong><strong>YEAR</strong></div>
        <div class="receipt-row"><span>Kelas Pagi Indonesia — Presentasi</span><span>DEC 2026</span></div>
        <div class="receipt-row"><span>BNSP LSP SDM TIK — Pemasaran Digital</span><span>NOV 2026</span></div>
        <div class="receipt-row"><span>LSP BPVP — Penyangraian Kopi</span><span>2025</span></div>
        <div class="receipt-row"><span>Darwis Triadi — Photography</span><span>2020</span></div>
      </div>
      <div class="receipt-section" style="border-bottom:none; padding-bottom:0;">
        <div class="receipt-actions">
          <a class="receipt-link-btn primary" href="mailto:${P.contact.email}">EMAIL: ${P.contact.email}</a>
          <a class="receipt-link-btn" href="${P.contact.whatsapp}" target="_blank" rel="noopener">WA: ${P.contact.whatsappDisplay}</a>
          <a class="receipt-link-btn" href="${P.contact.behance}" target="_blank" rel="noopener">BEHANCE</a>
        </div>
        <div class="receipt-barcode" aria-hidden="true"></div>
        <div class="mono-label muted-text" style="text-align:center; margin-top:10px; font-size:9.5px;">${P.philosophyTitle}</div>
      </div>
    `;
    receiptOverlay.classList.remove("hidden");
  }

  openReceiptBtn.addEventListener("click", openReceipt);
  closeReceiptBtn.addEventListener("click", () => receiptOverlay.classList.add("hidden"));
  receiptOverlay.addEventListener("click", (e) => {
    if (e.target === receiptOverlay) receiptOverlay.classList.add("hidden");
  });

  // ========================================================================
  // HASH ROUTER
  // ========================================================================
  function route() {
    mobileNavPanel.classList.add("hidden");
    const hash = window.location.hash || "#/home";
    const clean = hash.replace(/^#\/?/, "");
    const parts = clean.split("/");
    const page = parts[0] || "home";

    document.querySelectorAll(".nav-link").forEach((a) => {
      a.classList.toggle("active", a.dataset.route === page || (page === "archive" && a.dataset.route === "index"));
    });

    document.querySelector(".site-footer")?.classList.remove("hidden");
    window.scrollTo({ top: 0 });

    if (page === "index") renderIndex();
    else if (page === "cv") renderCV();
    else if (page === "about") renderAbout();
    else if (page === "saved") renderSaved();
    else if (page === "contact") renderContact();
    else if (page === "archive" && parts[1]) renderProjectDetail(parts[1]);
    else renderHome();
  }

  window.addEventListener("hashchange", route);
  route();
})();
