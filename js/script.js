document.addEventListener("DOMContentLoaded", () => {
  // carrega carrinho
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

  // elementos
  const contador = document.getElementById("contador-carrinho");
  const addButtons = document.querySelectorAll(".btn-carrinho");
  const cartBtn = document.getElementById("btn-carrinho");

  // modal elementos
  const cartModal = document.getElementById("cart-modal");
  const closeCartBtn = document.getElementById("close-cart");
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");
  const clearCartBtn = document.getElementById("clear-cart");
  const goToPaymentBtn = document.getElementById("go-to-payment");

  // util
  const salvar = () => localStorage.setItem("carrinho", JSON.stringify(carrinho));
  const atualizaContador = () => {
    contador.textContent = carrinho.reduce((s, it) => s + (it.quantidade || 1), 0);
  };

  function calcularTotal() {
    return carrinho.reduce((sum, it) => sum + (it.preco * (it.quantidade || 1)), 0);
  }

  function renderCartModal() {
    cartItems.innerHTML = "";
    if (carrinho.length === 0) {
      cartItems.innerHTML = "<li style='color:#777'>Seu carrinho está vazio.</li>";
      cartTotal.textContent = "R$ 0,00";
      return;
    }

    carrinho.forEach((it, idx) => {
      const li = document.createElement("li");
      li.className = "item-mini";
      li.innerHTML = `
        <img src="${it.imagem}" alt="${it.nome}">
        <div class="meta">
          <strong>${it.nome}</strong>
          <small>${it.tamanho ? it.tamanho + " • " : ""}R$ ${it.preco.toFixed(2)}</small>
        </div>
        <div class="acoes">
          <button class="qty-decr" data-idx="${idx}">−</button>
          <span class="qty-label">${it.quantidade || 1}</span>
          <button class="qty-incr" data-idx="${idx}">+</button>
          <button class="btn-danger" data-remove="${idx}" aria-label="Remover item">X</button>
        </div>
      `;
      cartItems.appendChild(li);
    });

    cartTotal.textContent = "R$ " + calcularTotal().toFixed(2);
  }

  // FUNÇÃO DA ANIMAÇÃO
  function animarItemParaCarrinho(imagemElemento) {
    const carrinhoIcon = document.querySelector(".icone-carrinho");

    if (!carrinhoIcon || !imagemElemento) return;

    const imgClone = imagemElemento.cloneNode(true);
    imgClone.style.position = "fixed";
    imgClone.style.zIndex = "9999";
    imgClone.style.width = imagemElemento.offsetWidth + "px";
    imgClone.style.height = imagemElemento.offsetHeight + "px";

    const rect = imagemElemento.getBoundingClientRect();
    imgClone.style.left = rect.left + "px";
    imgClone.style.top = rect.top + "px";
    imgClone.style.opacity = "0.9";
    imgClone.style.transition = "all 0.7s ease";

    document.body.appendChild(imgClone);

    const iconRect = carrinhoIcon.getBoundingClientRect();

    setTimeout(() => {
        imgClone.style.left = iconRect.left + "px";
        imgClone.style.top = iconRect.top + "px";
        imgClone.style.width = "30px";
        imgClone.style.height = "30px";
        imgClone.style.opacity = "0";
    }, 50);

    setTimeout(() => imgClone.remove(), 800);
  }

  // adicionar ao carrinho COM ANIMAÇÃO
  addButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {

      const produto = e.currentTarget.closest(".produto");
      const id = produto.dataset.id;
      const nome = produto.dataset.nome;
      const preco = parseFloat(produto.dataset.preco);
      const imagem = produto.dataset.img;
      const select = produto.querySelector(".select-tamanho");
      let tamanho = "";

      if (select) {
        tamanho = select.value;
        if (!tamanho) {
          alert("Selecione um tamanho antes de adicionar ao carrinho.");
          return;
        }
      }

      const idx = carrinho.findIndex(i => i.id === id && i.tamanho === tamanho);

      if (idx > -1) carrinho[idx].quantidade = (carrinho[idx].quantidade || 1) + 1;
      else carrinho.push({ id, nome, preco, imagem, tamanho, quantidade: 1 });

      salvar();
      atualizaContador();

      // PEGA A IMAGEM DO PRODUTO PARA ANIMAR
      const imgProduto = produto.querySelector("img");
      animarItemParaCarrinho(imgProduto);
    });
  });

  // abrir modal do carrinho
  cartBtn.addEventListener("click", () => {
    renderCartModal();
    cartModal.classList.remove("hidden");
    cartModal.setAttribute("aria-hidden", "false");
  });

  // fechar modal
  closeCartBtn.addEventListener("click", () => {
    cartModal.classList.add("hidden");
    cartModal.setAttribute("aria-hidden", "true");
  });

  // delegação de eventos no modal
  cartItems.addEventListener("click", (e) => {
    const idx = e.target.dataset.idx;
    const remove = e.target.dataset.remove;

    if (remove !== undefined) {
      carrinho.splice(Number(remove), 1);
      salvar();
      renderCartModal();
      atualizaContador();
      return;
    }

    if (e.target.classList.contains("qty-decr") && idx !== undefined) {
      const item = carrinho[Number(idx)];
      if (!item) return;
      if ((item.quantidade || 1) > 1) item.quantidade--;
      else carrinho.splice(Number(idx), 1);
      salvar();
      renderCartModal();
      atualizaContador();
      return;
    }

    if (e.target.classList.contains("qty-incr") && idx !== undefined) {
      const item = carrinho[Number(idx)];
      if (!item) return;
      item.quantidade = (item.quantidade || 1) + 1;
      salvar();
      renderCartModal();
      atualizaContador();
      return;
    }
  });

  // limpar carrinho
  clearCartBtn.addEventListener("click", () => {
    if (!confirm("Limpar todo o carrinho?")) return;
    carrinho = [];
    salvar();
    renderCartModal();
    atualizaContador();
  });

  // ir para pagamento
  goToPaymentBtn.addEventListener("click", () => {
    salvar();
    window.location.href = "pagamento.html";
  });

  // inicial
  atualizaContador();
});
// ======================
// ANIMAÇÃO DE TRANSIÇÃO ENTRE PÁGINAS
// ======================

// Fade-in ao carregar
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("fade-body");
  setTimeout(() => document.body.classList.add("visible"), 10);
});

// Fade-out ao trocar de página
document.querySelectorAll("a, button").forEach(el => {
  el.addEventListener("click", e => {
    const url = el.getAttribute("href");

    if (!url || url.startsWith("#") || url.includes("javascript:")) return;

    e.preventDefault();
    document.body.classList.remove("visible");

    setTimeout(() => {
      window.location.href = url;
    }, 350);
  });
});

// ======================
// ANIMAÇÃO SLIDE ENTRE PÁGINAS
// ======================

// Adiciona classe base
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("page-transition");

  // Ativa animação de entrada
  setTimeout(() => {
    document.body.classList.add("visible");
  }, 10);
});

// Links + botões que mudam de página
document.querySelectorAll("a, button").forEach(el => {
  el.addEventListener("click", e => {
    const url = el.getAttribute("href");

    // Ignora âncoras, botões sem link, e scripts
    if (!url || url.startsWith("#") || url.includes("javascript:")) return;

    e.preventDefault();

    // Anima saída
    document.body.classList.add("exit");
    document.body.classList.remove("visible");

    // Depois leva pra página
    setTimeout(() => {
      window.location.href = url;
    }, 380);
  });
});
