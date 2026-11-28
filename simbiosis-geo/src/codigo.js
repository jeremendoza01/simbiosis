const toggleBtn = document.querySelector(".toggle-btn");
const toggleBtnIcon = toggleBtn ? toggleBtn.querySelector("i") : null;
const dropDownMenu = document.querySelector(".drop-menu");

function setMenu(open) {
  if (!toggleBtn || !dropDownMenu) return;
  dropDownMenu.classList.toggle("open", open);
  toggleBtn.setAttribute("aria-expanded", String(open));
  toggleBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  if (toggleBtnIcon) toggleBtnIcon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

if (toggleBtn && dropDownMenu) {
  toggleBtn.addEventListener("click", () => setMenu(!dropDownMenu.classList.contains("open")));
  // Cerrar al elegir un enlace, con Escape o al pasar a escritorio
  dropDownMenu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dropDownMenu.classList.contains("open")) { setMenu(false); toggleBtn.focus(); }
  });
  window.matchMedia("(min-width: 993px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
}