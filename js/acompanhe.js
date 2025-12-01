// ------------------------------
// CORREÇÃO DE DADOS VINDOS DA PÁGINA DE PAGAMENTO
// ------------------------------

// Tenta várias chaves possíveis
const endereco =
  localStorage.getItem("endereco") ||
  localStorage.getItem("enderecoCliente") ||
  localStorage.getItem("enderecoEntrega");

const total =
  localStorage.getItem("totalCompra") ||
  localStorage.getItem("valorTotal") ||
  localStorage.getItem("pedidoTotal") ||
  localStorage.getItem("totalFinal");

const itens =
  JSON.parse(localStorage.getItem("carrinho")) ||
  JSON.parse(localStorage.getItem("itensPedido")) ||
  [];

// ----------------------------------
// EXIBE DADOS NA TELA
// ----------------------------------
document.getElementById("endereco-cliente").innerText =
  endereco || "Endereço não informado";

document.getElementById("total-pedido").innerText =
  total ? `R$ ${Number(total).toFixed(2)}` : "R$ 0,00";

// Lista itens
const ul = document.getElementById("lista-itens");
ul.innerHTML = "";

itens.forEach(item => {
  const li = document.createElement("li");
  li.innerText = `${item.nome} — R$ ${item.preco}`;
  ul.appendChild(li);
});

// ------------------------------
// TEMPO ESTIMADO DE ENTREGA
// ------------------------------
const tempoEntrega = document.createElement("div");
tempoEntrega.className = "info-box";
tempoEntrega.innerHTML = `
  <h3>⏳ Tempo Estimado</h3>
  <p id="tempo-estimado">Calculando...</p>
`;
document.querySelector(".pedido-info").appendChild(tempoEntrega);

// Simulação dinâmica
setTimeout(() => {
  document.getElementById("tempo-estimado").innerText =
    "Entrega prevista: 1–3 dias úteis";
}, 1500);

// ------------------------------
// PROGRESSO AUTOMÁTICO
// ------------------------------
let etapa = 1;
const circles = document.querySelectorAll(".circle");
const bars = document.querySelectorAll(".bar");

function atualizarProgresso() {
  if (etapa < circles.length) {
    circles[etapa].classList.add("active");
    if (bars[etapa - 1]) bars[etapa - 1].classList.add("active");
    etapa++;
  }
}

// Avança a cada 5s
setInterval(atualizarProgresso, 5000);
