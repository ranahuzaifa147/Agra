/* Agra Fast Food – site script. Reads data/site.json and data/menu.json. No tracking, no cookies. */
{
  const I18N = window.AGRA_I18N || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  document.documentElement.classList.add("js");

  let lang = store.get("agra-lang") === "en" ? "en" : "it";
  let site = null, menu = null;
  const filters = { q: "", veg: false };
  const t = k => (I18N[k] && I18N[k][lang]) || (I18N[k] && I18N[k].it) || k;
  const pick = v => (v && typeof v === "object") ? (v[lang] || v.it || "") : (v || "");
  const TITLES = {
    it: "Agra Fast Food Bologna | Take away indiano e kebab in zona universitaria",
    en: "Agra Fast Food Bologna | Indian takeaway and kebab in the university area"
  };

  /* ---------- Language ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = TITLES[lang];
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-attr]").forEach(el => {
      el.dataset.i18nAttr.split(",").forEach(pair => {
        const [attr, key] = pair.split(":");
        el.setAttribute(attr.trim(), t(key.trim()));
      });
    });
    $$("[data-i18n-alt]").forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    const lb = $("#langBtn");
    lb.textContent = lang === "it" ? "EN" : "IT";
    lb.setAttribute("aria-label", t("ui.lang"));
    lb.lang = lang === "it" ? "en" : "it";
    setBurger($("#nav").classList.contains("open"));
    $("#cats").setAttribute("aria-label", t("menu.cats"));
    if (site) { renderHours(); renderLegal(); renderRating(); }
    if (menu) renderMenu();
  }
  $("#langBtn").addEventListener("click", () => {
    lang = lang === "it" ? "en" : "it";
    store.set("agra-lang", lang);
    applyLang();
  });

  /* ---------- Mobile navigation ---------- */
  function setBurger(open) {
    const b = $("#burger");
    b.setAttribute("aria-expanded", String(open));
    b.setAttribute("aria-label", t(open ? "ui.menuClose" : "ui.menuOpen"));
    $("use", b).setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  $("#burger").addEventListener("click", () => {
    const open = !$("#nav").classList.contains("open");
    $("#nav").classList.toggle("open", open);
    setBurger(open);
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => { $("#nav").classList.remove("open"); setBurger(false); }));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("#nav").classList.contains("open")) { $("#nav").classList.remove("open"); setBurger(false); $("#burger").focus(); }
  });

  /* ---------- Site settings ---------- */
  function applySite() {
    const L = site.links || {};
    const digits = s => String(s || "").replace(/[^\d]/g, "");
    const map = {
      tel: site.phone ? "tel:" + site.phone : "",
      whatsapp: site.whatsapp ? "https://wa.me/" + digits(site.whatsapp) : "",
      directOrder: L.directOrder, justeat: L.justeat, glovo: L.glovo, deliveroo: L.deliveroo,
      googleMaps: L.googleMaps, directions: L.directions
    };
    $$("[data-link]").forEach(a => {
      const url = map[a.dataset.link];
      if (url) { a.href = url; a.hidden = false; }
      else { a.hidden = true; }
    });
    if (site.whatsapp) $$('[data-link="whatsapp"]').forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
    renderHours(); renderLegal(); renderRating();
  }

  function renderLegal() {
    const parts = [];
    if (site.legalName) parts.push(esc(site.legalName));
    if (site.vatNumber) parts.push(esc(t("foot.vat")) + " " + esc(site.vatNumber));
    $("#legalLine").innerHTML = parts.length ? " · " + parts.join(" · ") : "";
  }

  function renderRating() {
    const g = site.google || {};
    const box = $("#revScore");
    if (typeof g.rating === "number" && g.rating > 0) {
      $("#revRating").textContent = g.rating.toLocaleString(lang === "it" ? "it-IT" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      $("#revCount").textContent = g.reviewCount ? `${g.reviewCount} ${t("rev.count")}` : "";
      box.hidden = false;
    } else box.hidden = true;
  }

  function renderHours() {
    const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const today = days[new Date().getDay()];
    const rows = (site.hours || []).map(h => {
      const val = h.open && h.close ? `${esc(h.open)}–${esc(h.close)}` : esc(site.hoursConfirmed ? t("find.closed") : t("find.tbc"));
      return `<tr${h.day === today ? ' class="today"' : ""}><td>${esc(t("day." + h.day))}</td><td>${val}</td></tr>`;
    }).join("");
    $("#hours tbody").innerHTML = rows;
    $("#hoursNote").hidden = !!site.hoursConfirmed;
  }

  /* ---------- Menu ---------- */
  const money = n => new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-IE", { style: "currency", currency: (menu && menu.currency) || "EUR" }).format(n);
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function visibleItems(cat) {
    const showUnpriced = !site || !site.menu || site.menu.showUnpriced !== false;
    const q = norm(filters.q.trim());
    return (cat.items || []).filter(it => {
      if (!showUnpriced && (it.price === null || it.price === undefined)) return false;
      if (filters.veg && !it.veg) return false;
      if (q && !norm(it.name + " " + pick(it.desc) + " " + pick(cat.name)).includes(q)) return false;
      return true;
    });
  }

  function itemHTML(it, cat) {
    const hasPrice = typeof it.price === "number";
    const img = it.image ? `<div class="m-thumb"><img src="${esc(it.image)}" alt="${esc(it.name)}" width="64" height="64" loading="lazy" decoding="async"></div>` : "";
    const tags = (it.veg ? `<span class="tag tag-veg" title="${esc(t("menu.vegLong"))}"><svg aria-hidden="true"><use href="#i-leaf"/></svg>${esc(t("menu.veg"))}</span>` : "")
      + (it.popular ? `<span class="tag tag-pop">${esc(t("menu.popular"))}</span>` : "");
    return `<li class="m-item"${img ? "" : ' style="grid-template-columns:minmax(0,1fr) auto"'}>${img}
      <div><div class="m-name">${esc(it.name)}${tags}</div>${pick(it.desc) ? `<p class="m-desc">${esc(pick(it.desc))}</p>` : ""}</div>
      <div class="m-price${hasPrice ? "" : " tbc"}">${hasPrice ? esc(money(it.price)) : esc(t("menu.tbc"))}</div></li>`;
  }

  function renderMenu() {
    const cats = menu.categories || [];
    let total = 0;
    const sections = cats.map(cat => {
      const items = visibleItems(cat);
      total += items.length;
      if (!items.length) return "";
      return `<section class="m-cat" id="cat-${esc(cat.id)}" aria-labelledby="h-${esc(cat.id)}">
        <div class="m-cat-head"><svg aria-hidden="true"><use href="#c-${esc(cat.icon || "bowl")}"/></svg>
          <h3 id="h-${esc(cat.id)}">${esc(pick(cat.name))}</h3></div>
        <ul class="m-items">${items.map(it => itemHTML(it, cat)).join("")}</ul></section>`;
    }).join("");
    $("#menuList").innerHTML = sections;
    $("#menuEmpty").hidden = total > 0;
    $("#cats").innerHTML = cats.filter(c => visibleItems(c).length).map(c =>
      `<a href="#cat-${esc(c.id)}" data-cat="${esc(c.id)}"><svg aria-hidden="true"><use href="#c-${esc(c.icon || "bowl")}"/></svg>${esc(pick(c.name))}</a>`).join("");
    spy();
  }

  let spyObs = null;
  function spy() {
    if (spyObs) spyObs.disconnect();
    if (!("IntersectionObserver" in window)) return;
    spyObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id.replace("cat-", "");
        $$("#cats a").forEach(a => {
          const on = a.dataset.cat === id;
          a.setAttribute("aria-current", on ? "true" : "false");
          if (on) { const bar = $("#cats"); bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" }); }
        });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    $$(".m-cat").forEach(s => spyObs.observe(s));
  }

  let qTimer;
  $("#menuSearch").addEventListener("input", e => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { filters.q = e.target.value; if (menu) renderMenu(); }, 120);
  });
  $("#vegOnly").addEventListener("change", e => { filters.veg = e.target.checked; if (menu) renderMenu(); });

  /* ---------- Google Map (loaded only on request) ---------- */
  $("#loadMap").addEventListener("click", () => {
    const src = site && site.links && site.links.mapEmbed;
    if (!src) return;
    const f = document.createElement("iframe");
    f.src = src;
    f.title = "Google Maps – Agra Take Away Indiano";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.allowFullscreen = true;
    $("#map").appendChild(f);
    $(".map-gate").hidden = true;
  });

  /* ---------- Sticky mobile order bar ---------- */
  const hero = $(".hero"), bar = $("#mobileBar");
  if ("IntersectionObserver" in window) {
    const barObs = new IntersectionObserver(([e]) => bar.classList.toggle("show", !e.isIntersecting), { threshold: 0.15 });
    barObs.observe(hero);
    const ordObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) bar.classList.remove("show"); else if (hero.getBoundingClientRect().bottom < 0) bar.classList.add("show"); }, { threshold: 0.3 });
    ordObs.observe($("#ordina"));

    /* Gentle reveal */
    const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revObs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".sec-head, .o-card, .about-copy, .about-tiles li, .info-card, .map, .rev-in").forEach(el => { el.classList.add("reveal"); revObs.observe(el); });
  } else bar.classList.add("show");

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Load data ---------- */
  const getJSON = url => fetch(url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
  applyLang();
  getJSON("data/site.json").then(s => { site = s; applySite(); if (menu) renderMenu(); }).catch(err => console.warn("site.json:", err.message));
  getJSON("data/menu.json").then(m => { menu = m; renderMenu(); }).catch(err => {
    console.warn("menu.json:", err.message);
    $("#menuList").innerHTML = `<p class="menu-loading">${esc(t("menu.error"))}</p>`;
  });
}
