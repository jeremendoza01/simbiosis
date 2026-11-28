(() => {
  "use strict";

  /* ======================================================================
     CONFIGURACIÓN — reemplazá el número por el WhatsApp real
     (código de país + área, sin "+", espacios ni guiones. Ej: 5492611234567)
     ====================================================================== */
  const CONFIG = {
    whatsapp: "5490000000000",
    brand: "Simbiosis",
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* modo privado */ } },
  };
  const waLink = (text) =>
    `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  const openWhatsApp = (text) => window.open(waLink(text), "_blank", "noopener");

  /* ---------- Links de WhatsApp ---------- */
  $$("[data-wa]").forEach((a) => {
    a.href = waLink(`¡Hola ${CONFIG.brand}! 🌿 Quería hacer una consulta.`);
  });

  /* ---------- Año ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg, icon = "fa-circle-check") {
    toastEl.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span></span>`;
    toastEl.querySelector("span").textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  /* ---------- Dialogs (helpers) ---------- */
  const syncScrollLock = () => {
    const menuOpen = $("#main-nav")?.classList.contains("is-open");
    document.body.classList.toggle("no-scroll", !!$("dialog[open]") || menuOpen);
  };
  function openDialog(d) {
    if (!d || d.open) return;
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
    syncScrollLock();
  }
  $$("dialog").forEach((d) => {
    d.addEventListener("close", syncScrollLock);
    // Cerrar al hacer clic en el fondo (excepto la verificación de edad)
    if (d.id !== "age-gate") {
      d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    }
  });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-close]");
    if (btn) btn.closest("dialog")?.close();
  });

  /* ---------- Verificación de edad ---------- */
  const AGE_KEY = "simbiosis:age-ok";
  const ageGate = $("#age-gate");
  if (ageGate && storage.get(AGE_KEY) !== "1") openDialog(ageGate);
  ageGate?.addEventListener("cancel", (e) => e.preventDefault());
  $("[data-age-ok]")?.addEventListener("click", () => {
    storage.set(AGE_KEY, "1");
    ageGate.close();
  });

  /* ---------- Header al hacer scroll + volver arriba ---------- */
  const header = $(".site-header");
  const toTop = $(".to-top");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    toTop?.classList.toggle("is-visible", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const nav = $("#main-nav");
  const menuBtn = $(".menu-toggle");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menuBtn.querySelector("i").className = `fa-solid ${open ? "fa-xmark" : "fa-bars"}`;
    syncScrollLock();
  }
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  window.matchMedia("(min-width: 992px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- Link activo según la sección visible ---------- */
  const navLinks = $$(".nav-link");
  const linkById = new Map(navLinks.map((l) => [l.getAttribute("href").slice(1), l]));
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((l) => { l.classList.remove("is-active"); l.removeAttribute("aria-current"); });
        const link = linkById.get(en.target.id);
        if (link) { link.classList.add("is-active"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section").forEach((s) => spy.observe(s));
  }

  /* ---------- Animaciones al hacer scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Tabs accesibles ---------- */
  $$("[data-tabs]").forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const select = (tab, focus = true) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t, false));
      t.addEventListener("keydown", (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        select(tabs[(keys[e.key] + tabs.length) % tabs.length]);
      });
    });
  });

  /* ---------- Filtros de productos ---------- */
  const chips = $$("[data-filter]");
  const products = $$(".product");
  const filterStatus = $("#filter-status");
  chips.forEach((chip) => {
    const f = chip.dataset.filter;
    const count = f === "all" ? products.length : products.filter((p) => p.dataset.category === f).length;
    const countEl = chip.querySelector(".chip__count");
    if (countEl) countEl.textContent = count;

    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      products.forEach((p) => {
        const ok = f === "all" || p.dataset.category === f;
        p.hidden = !ok;
        p.classList.remove("pop");
        if (ok) {
          shown++;
          p.classList.add("is-visible");
          void p.offsetWidth; // reinicia la animación
          p.classList.add("pop");
        }
      });
      filterStatus.textContent = `Mostrando ${shown} producto${shown === 1 ? "" : "s"}`;
    });
  });

  /* ---------- Mi consulta (lista tipo carrito) ---------- */
  const CART_KEY = "simbiosis:consulta";
  let cart;
  try { cart = JSON.parse(storage.get(CART_KEY)) || []; } catch { cart = []; }

  const drawer = $("#cart");
  const list = $("[data-cart-list]");
  const empty = $("[data-cart-empty]");
  const foot = $("[data-cart-foot]");
  const openers = $$("[data-cart-open]");
  const total = () => cart.reduce((s, i) => s + i.qty, 0);
  const cartText = () => cart.map((i) => `• ${i.qty} x ${i.name}`).join("\n");

  function render() {
    list.innerHTML = "";
    cart.forEach((item) => {
      const li = document.createElement("li");
      li.className = "cart-item";
      li.dataset.id = item.id;
      li.innerHTML = `
        <img alt="" width="60" height="60">
        <div>
          <p class="cart-item__name"></p>
          <div class="qty" role="group">
            <button type="button" data-qty="-1"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
            <output aria-live="polite"></output>
            <button type="button" data-qty="1"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
          </div>
        </div>
        <button type="button" class="icon-btn remove" data-remove><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>`;
      li.querySelector("img").src = item.img;
      li.querySelector(".cart-item__name").textContent = item.name;
      li.querySelector(".qty").setAttribute("aria-label", `Cantidad de ${item.name}`);
      li.querySelector("output").textContent = item.qty;
      const minus = li.querySelector('[data-qty="-1"]');
      minus.setAttribute("aria-label", "Restar uno");
      minus.disabled = item.qty <= 1;
      li.querySelector('[data-qty="1"]').setAttribute("aria-label", "Sumar uno");
      li.querySelector("[data-remove]").setAttribute("aria-label", `Quitar ${item.name}`);
      list.append(li);
    });

    const n = total();
    const hasItems = cart.length > 0;
    list.hidden = !hasItems;
    empty.hidden = hasItems;
    foot.hidden = !hasItems;

    $$("[data-cart-count]").forEach((b) => { b.textContent = n; b.hidden = n === 0; });
    $$("[data-cart-count-text]").forEach((b) => (b.textContent = n));
    openers.forEach((b) => b.setAttribute("aria-label", `Abrir mi consulta (${n} producto${n === 1 ? "" : "s"})`));

    $$("[data-add]").forEach((btn) => {
      const inCart = cart.some((i) => i.id === btn.dataset.id);
      btn.classList.toggle("is-added", inCart);
      btn.setAttribute("aria-pressed", String(inCart));
      btn.querySelector("i").className = `fa-solid ${inCart ? "fa-check" : "fa-plus"}`;
      btn.querySelector("span").textContent = inCart ? "En tu consulta · Ver" : "Agregar a mi consulta";
    });

    const include = $("[data-include-cart]");
    if (include) include.closest(".check").hidden = !hasItems;

    storage.set(CART_KEY, JSON.stringify(cart));
  }

  const bump = () => $$("[data-cart-count]").forEach((b) => {
    b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  });

  openers.forEach((b) => b.addEventListener("click", () => openDialog(drawer)));

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (!add) return;
    if (cart.some((i) => i.id === add.dataset.id)) { openDialog(drawer); return; }
    cart.push({ id: add.dataset.id, name: add.dataset.name, img: add.dataset.img, qty: 1 });
    render();
    bump();
    toast("Agregado a tu consulta");
  });

  list.addEventListener("click", (e) => {
    const li = e.target.closest(".cart-item");
    if (!li) return;
    const item = cart.find((i) => i.id === li.dataset.id);
    const qtyBtn = e.target.closest("[data-qty]");
    if (qtyBtn) {
      const dir = qtyBtn.dataset.qty;
      item.qty = Math.min(20, Math.max(1, item.qty + Number(dir)));
      render();
      const again = $(`.cart-item[data-id="${item.id}"] [data-qty="${dir}"]`);
      (again && !again.disabled ? again : $(`.cart-item[data-id="${item.id}"] [data-qty="1"]`))?.focus();
      return;
    }
    if (e.target.closest("[data-remove]")) {
      cart = cart.filter((i) => i !== item);
      render();
      toast("Producto quitado", "fa-trash-can");
      ($(".cart-item [data-remove]") || $("[data-close]", drawer)).focus();
    }
  });

  $("[data-cart-send]").addEventListener("click", () => {
    openWhatsApp(`¡Hola ${CONFIG.brand}! 🌿 Quiero consultar por estos productos:\n${cartText()}\n\n¿Me pasan precio y disponibilidad?`);
  });

  $("[data-cart-clear]").addEventListener("click", () => {
    if (!window.confirm("¿Querés vaciar tu lista de consulta?")) return;
    cart = [];
    render();
    $("[data-close]", drawer).focus();
  });

  render();

  /* ---------- Lightbox ---------- */
  const lightbox = $("#lightbox");
  $$("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = $("img", lightbox);
      img.src = btn.dataset.lightbox;
      img.alt = btn.dataset.alt || "";
      $("figcaption", lightbox).textContent = btn.dataset.caption || "";
      openDialog(lightbox);
    });
  });

  /* ---------- Formulario de contacto ---------- */
  const form = $("#contact-form");
  const formStatus = $("#form-status");
  const counter = $("[data-counter]");
  const rules = {
    nombre: (v) => v.trim().length >= 2 || "Contanos tu nombre (mínimo 2 letras).",
    motivo: (v) => !!v || "Elegí un motivo de consulta.",
    mensaje: (v) => v.trim().length >= 10 || "Escribí un mensaje de al menos 10 caracteres.",
  };

  function validate(el) {
    const rule = rules[el.name];
    if (!rule) return true;
    const result = rule(el.value);
    const ok = result === true;
    const field = el.closest(".field");
    field.classList.toggle("has-error", !ok);
    field.classList.toggle("is-valid", ok);
    el.setAttribute("aria-invalid", String(!ok));
    if (!ok) field.querySelector(".field__error span").textContent = result;
    return ok;
  }

  form.addEventListener("focusout", (e) => {
    if (e.target.name in rules && e.target.value !== "") validate(e.target);
  });
  form.addEventListener("input", (e) => {
    if (e.target.name === "mensaje") counter.textContent = e.target.value.length;
    if (e.target.closest(".field.has-error, .field.is-valid")) validate(e.target);
  });
  form.addEventListener("change", (e) => { if (e.target.tagName === "SELECT") validate(e.target); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const invalid = fields.filter((el) => !validate(el));
    if (invalid.length) {
      formStatus.className = "form__status is-error";
      formStatus.textContent = "Revisá los campos marcados.";
      invalid[0].focus();
      return;
    }
    const { nombre, motivo, mensaje, incluir } = form.elements;
    let msg = `¡Hola ${CONFIG.brand}! 🌿 Soy ${nombre.value.trim()}.\nMotivo: ${motivo.value}\n\n${mensaje.value.trim()}`;
    if (incluir?.checked && cart.length) msg += `\n\nProductos que me interesan:\n${cartText()}`;
    openWhatsApp(msg);

    formStatus.className = "form__status is-ok";
    formStatus.textContent = "¡Listo! Abrimos WhatsApp con tu mensaje.";
    form.reset();
    counter.textContent = "0";
    $$(".field", form).forEach((f) => f.classList.remove("is-valid", "has-error"));
    fields.forEach((el) => el.removeAttribute("aria-invalid"));
  });
})();
