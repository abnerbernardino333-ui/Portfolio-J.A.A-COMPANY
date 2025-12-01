document.addEventListener("DOMContentLoaded", () => {

  // =============================
  // DADOS
  // =============================
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  let cupom = JSON.parse(localStorage.getItem("cupom")) || null;

  let shippingCost = 0;
  let shippingEta = "";


  // =============================
  // ELEMENTOS
  // =============================
  const miniLista = document.getElementById("mini-lista");
  const totalFinal = document.getElementById("total-final");
  const infoCupom = document.getElementById("info-cupom");
  const valorParcela = document.getElementById("valor-parcela");
  const selectParcelas = document.getElementById("parcelas");

  const entregaRapida = document.getElementById("entrega-rapida");
  const cepInput = document.getElementById("cep");
  const freteInfo = document.getElementById("frete-info");
  const freteValorEl = document.getElementById("frete-valor");
  const fretePrazoEl = document.getElementById("frete-prazo");

  const aplicarCupomBtn = document.getElementById("aplicar-cupom");
  const inputCupom = document.getElementById("input-cupom");
  const removerCupomBtn = document.getElementById("remover-cupom");
  const msgCupom = document.getElementById("msg-cupom");

  const finalizarBtn = document.getElementById("finalizar-pedido");
  const loading = document.getElementById("loading");
  const popup = document.getElementById("popup-sucesso");
  const popupOk = document.getElementById("popup-ok");


  // =============================
  // FUNÇÕES
  // =============================
  function salvar() { localStorage.setItem("carrinho", JSON.stringify(carrinho)); }
  function salvarCupom() { localStorage.setItem("cupom", JSON.stringify(cupom)); }

  function calcularFretePorCep(cep) {
    const digits = (cep || "").replace(/\D/g, "");
    if (digits.length < 8) return null;

    const first = digits.charAt(0);
    if ("01".includes(first)) return { cost: 12, eta: "1–2 dias úteis" };
    if ("2345".includes(first)) return { cost: 18, eta: "2–4 dias úteis" };
    return { cost: 28, eta: "3–6 dias úteis" };
  }

  function calcularTotal() {
    let total = 0;

    carrinho.forEach(it => {
      total += (it.preco * (it.quantidade || 1));
    });

    if (cupom) {
      if (cupom.tipo === "percent") total -= total * (cupom.valor / 100);
      else total -= cupom.valor;
    }

    total += shippingCost;

    if (entregaRapida.checked) total += 10;

    return Math.max(0, total);
  }

  // =============================
  // ATUALIZAR RESUMO
  // =============================
  function atualizarResumo() {
    const total = calcularTotal();

    infoCupom.textContent = cupom ? `Cupom: ${cupom.desconto}` : "Nenhum cupom aplicado";

    totalFinal.textContent = `Total: R$ ${total.toFixed(2)}`;

    const parcelas = Number(selectParcelas.value || 1);
    valorParcela.textContent = `${parcelas}x de R$ ${(total / parcelas).toFixed(2)}`;
  }


  // =============================
  // MINI LISTA
  // =============================
  function renderMiniLista() {
    miniLista.innerHTML = "";

    if (carrinho.length === 0) {
      miniLista.innerHTML = "<li>Seu carrinho está vazio.</li>";
      atualizarResumo();
      return;
    }

    carrinho.forEach((it, idx) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <img src="${it.imagem}" alt="${it.nome}">
        <div>
          <strong>${it.nome}</strong><br>
          <small>${it.tamanho ? it.tamanho + " • " : ""}R$ ${Number(it.preco).toFixed(2)}</small>
        </div>
        <button class="btn-danger" data-remove="${idx}">X</button>
      `;

      miniLista.appendChild(li);
    });

    atualizarResumo();
  }


  miniLista.addEventListener("click", e => {
    const rem = e.target.dataset.remove;
    if (rem !== undefined) {
      carrinho.splice(Number(rem), 1);
      salvar();
      renderMiniLista();
    }
  });


  // =============================
  // CEP → FRETE
  // =============================
  cepInput.addEventListener("blur", (e) => {
    const val = e.target.value || "";
    const res = calcularFretePorCep(val);

    if (res) {
      shippingCost = res.cost;
      shippingEta = res.eta;

      freteInfo.style.display = "block";
      freteValorEl.textContent = `R$ ${shippingCost.toFixed(2)}`;
      fretePrazoEl.textContent = res.eta;
    } else {
      freteInfo.style.display = "none";
      shippingCost = 0;
      shippingEta = "";
    }

    atualizarResumo();
  });


  // =============================
  // CUPOM
  // =============================
  aplicarCupomBtn.addEventListener("click", () => {
    const code = inputCupom.value.trim().toUpperCase();

    const sample = {
      "STAR10": { desconto: "10%", tipo: "percent", valor: 10 },
      "DESCONTO15": { desconto: "R$15", tipo: "valor", valor: 15 }
    };

    if (!sample[code]) {
      msgCupom.textContent = "Cupom inválido.";
      msgCupom.style.color = "#d66";
      return;
    }

    cupom = sample[code];
    salvarCupom();

    msgCupom.textContent = `Cupom ${code} aplicado!`;
    msgCupom.style.color = "#7fd1ff";

    atualizarResumo();
  });

  removerCupomBtn.addEventListener("click", () => {
    cupom = null;
    localStorage.removeItem("cupom");
    msgCupom.textContent = "Cupom removido.";
    msgCupom.style.color = "#7fd1ff";
    atualizarResumo();
  });


  // =============================
  // ENTREGA (seleção)
  // =============================
  document.querySelectorAll(".entrega-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".entrega-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");

      const opt = btn.dataset.opt;

      document.getElementById("end-cliente").classList.toggle("hidden", opt !== "casa");
      document.getElementById("end-loja").classList.toggle("hidden", opt !== "loja");
    });
  });


  // =============================
  // PAGAMENTO (seleção)
  // =============================
  document.querySelectorAll(".pag-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pag-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");

      const opt = btn.dataset.opt;

      document.getElementById("pag-pix").classList.toggle("hidden", opt !== "pix");
      document.getElementById("pag-cartao").classList.toggle("hidden", opt !== "cartao");
    });
  });


  // =============================
  // FINALIZAR PEDIDO
  // =============================
  finalizarBtn.addEventListener("click", () => {

    if (carrinho.length === 0) {
      alert("Seu carrinho está vazio.");
      return;
    }

    loading.classList.remove("hidden");

    setTimeout(() => {
      loading.classList.add("hidden");
      popup.classList.remove("hidden");
    }, 1500);
  });


  // =============================
  // CONFIRMAR POPUP E SALVAR PEDIDO
  // =============================
  popupOk.addEventListener("click", () => {

    // coleta dados
    const entregaSelecionada = document.querySelector(".entrega-btn.selected")?.dataset.opt || "casa";
    const pagamentoSelecionado = document.querySelector(".pag-btn.selected")?.dataset.opt || "pix";

    const pedido = {
      entrega: entregaSelecionada,
      pagamento: pagamentoSelecionado,

      endereco: {
        cep: document.getElementById("cep")?.value || "",
        rua: document.getElementById("rua")?.value || "",
        numero: document.getElementById("numero")?.value || "",
        bairro: document.getElementById("bairro")?.value || "",
        cidade: document.getElementById("cidade")?.value || "",
        estado: document.getElementById("estado")?.value || "",
      },

      itens: carrinho,
      freteValor: shippingCost,
      fretePrazo: shippingEta,
      total: calcularTotal(),
      cupom: cupom,
      data: new Date().toLocaleString()
    };

    // SALVA PEDIDO COMPLETO
    localStorage.setItem("pedidoFinalizado", JSON.stringify(pedido));

    // limpa carrinho
    localStorage.removeItem("carrinho");

    // fecha popup
    popup.classList.add("hidden");

    // REDIRECIONA PARA O ACOMPANHAMENTO
    window.location.href = "acompanhe.html";
  });


  // =============================
  // INICIALIZA
  // =============================
  renderMiniLista();
  atualizarResumo();

});
