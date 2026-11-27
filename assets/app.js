// Fondo de estrellas, cambio de tema y envío automático del cambio de estado.
const html = document.documentElement;

const frag = document.createDocumentFragment();
for (let i = 0; i < 70; i++) {
  const s = document.createElement("i");
  const t = Math.random() < 0.2 ? 3 : 2;
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${t}px;height:${t}px;animation-delay:${Math.random() * 3}s`;
  frag.appendChild(s);
}
document.getElementById("estrellas").appendChild(frag);

document.getElementById("tema").addEventListener("click", () => {
  const nuevo = html.dataset.theme === "dark" ? "light" : "dark";
  html.classList.add("theming");
  html.dataset.theme = nuevo;
  setTimeout(() => html.classList.remove("theming"), 900);
  try { localStorage.setItem("tema", nuevo); } catch (e) {}
});

// Al cambiar el estado de un pedido se envía su formulario
document.querySelectorAll("select[data-auto]").forEach((s) => s.addEventListener("change", () => s.form.submit()));

// Contacto: diálogo independiente de las rutas del panel.
const contactoDialog = document.getElementById("contacto");
document.getElementById("abrir-contacto").addEventListener("click", () => contactoDialog.showModal());
contactoDialog.addEventListener("click", (event) => {
  if (event.target === contactoDialog) {
    const r = contactoDialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) contactoDialog.close();
  }
});
