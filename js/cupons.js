document.addEventListener("DOMContentLoaded", () => {

  const lista = document.getElementById("lista-cupons");

  // Lista fixa de cupons (pode puxar do banco depois)
  const cupons = [
    { nome: "STAR10", valor: "10% OFF" },
    { nome: "DESCONTO15", valor: "R$ 15,00 OFF" },
    { nome: "FRETEGRATIS", valor: "Frete Grátis" },
    { nome: "BLACK FRIDAY", valor: "20% OFF" }
  ];

  // Renderizar cupons
  cupons.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${c.nome}</span>
      <span>${c.valor}</span>
    `;

    li.addEventListener("click", () => {
      localStorage.setItem("cupom", JSON.stringify(c));
      li.classList.add("aplicado");

     // Mostrar popup com check
const popup = document.getElementById("cupomPopup");
const txt = document.getElementById("popupText");
txt.textContent = `Cupom ${c.nome} aplicado!`;
popup.classList.add("active");

// Redirecionar após animação
setTimeout(() => {
  window.location.href = "pagamento.html";
}, 1200);

    });

    lista.appendChild(li);
  });

  // HOME
  document.getElementById("goHome").addEventListener("click", () => {
    window.location.href = "index.html";
  });

});
