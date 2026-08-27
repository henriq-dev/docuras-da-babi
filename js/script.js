/* ==========================================================================
   SCRIPT.JS
   Script principal da página: monta a galeria de bolos e os cards de bolo
   no pote a partir dos dados em produtos.js, cuida do menu (desktop e
   mobile), dos filtros da galeria, do lightbox de imagens e da abertura/
   fechamento do carrinho e do modal de finalização de pedido.
   ========================================================================== */

// Dados dos produtos (produtos.js)
import { escaparHTML, CATEGORIAS_BOLOS, BOLOS_ENCOMENDA, BOLOS_POTE, SABORES } from "./produtos.js";
// Lógica do carrinho (carrinho.js)
import { adicionarAoCarrinho, formatarPreco } from "./carrinho.js";
// Toast e reset do formulário (pedido.js)
import { mostrarToast, limparFormularioPedido } from "./pedido.js";

document.addEventListener("DOMContentLoaded", () => {
  renderizarGaleria();
  renderizarFiltros();
  renderizarSabores();
  renderizarPotes();
  configurarMenu();
  configurarRolagemHeader();
  configurarLinkAtivoNoScroll();
  configurarCarrinhoEModal();
  configurarLightbox();
  configurarDataMinimaFormulario();
});

/* ---------- Galeria de bolos de encomenda ---------- */

const CAMINHO_BOLOS = "imagens/produtos/bolo-encomendas/";
const CAMINHO_POTES = "imagens/produtos/bolo-no-pote/";

// A partir do nome do arquivo grande (ex: "bolo1.webp"), monta o nome da
// versão pequena gerada para celular (ex: "bolo1-480w.webp"). Isso evita
// ter que listar as duas versões manualmente pra cada bolo em produtos.js.
function nomeVersaoPequena(nomeArquivo) {
  return nomeArquivo.replace(".webp", "-480w.webp");
}

// Monta o atributo srcset completo: no celular o navegador baixa a foto
// pequena (mais leve e rápida); em telas maiores, baixa a versão grande.
function montarSrcset(caminhoPasta, nomeArquivo) {
  return `${caminhoPasta}${nomeVersaoPequena(nomeArquivo)} 480w, ${caminhoPasta}${nomeArquivo} 900w`;
}

function renderizarGaleria(categoriaAtiva = "todos") {
  const grade = document.querySelector(".galeria");
  if (!grade) return;

  const itensFiltrados =
    categoriaAtiva === "todos" ? BOLOS_ENCOMENDA : BOLOS_ENCOMENDA.filter((bolo) => bolo.categoria === categoriaAtiva);

  if (itensFiltrados.length === 0) {
    grade.innerHTML = `<p class="galeria__vazio">Nenhum bolo encontrado nessa categoria ainda.</p>`;
    return;
  }

  grade.innerHTML = itensFiltrados
    .map((bolo, indice) => {
      const nomeSeguro = escaparHTML(bolo.nome);
      return `
        <div class="galeria__item" data-indice-galeria="${indice}">
          <button type="button" class="galeria__abrir" aria-label="Ver detalhes do bolo ${nomeSeguro}">
            <img
              src="${CAMINHO_BOLOS}${bolo.arquivo}"
              srcset="${montarSrcset(CAMINHO_BOLOS, bolo.arquivo)}"
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px"
              alt="${nomeSeguro}"
              loading="lazy"
            />
            <span class="galeria__legenda">${nomeSeguro}</span>
          </button>
          <button
            type="button"
            class="galeria__adicionar"
            data-adicionar-bolo="${bolo.arquivo}"
            aria-label="Adicionar ${nomeSeguro} ao orçamento"
            title="Adicionar ao orçamento"
          >
            +
          </button>
        </div>
      `;
    })
    .join("");

  // Guarda a lista atualmente exibida para o lightbox conseguir navegar (anterior/próximo)
  grade.dataset.itens = JSON.stringify(itensFiltrados);
}

// Os filtros de categoria seguem o padrão de acessibilidade de "abas" (tabs):
// role="tablist"/"tab", navegação com as setas do teclado, e só a aba ativa
// fica no caminho do Tab (roving tabindex) — assim leitores de tela anunciam
// certinho "aba selecionada" e o teclado funciona do jeito que se espera.
function renderizarFiltros() {
  const container = document.querySelector(".filtros");
  const painelGaleria = document.querySelector(".galeria");
  if (!container) return;

  container.setAttribute("role", "tablist");
  container.setAttribute("aria-label", "Filtrar bolos por categoria");

  if (painelGaleria) {
    painelGaleria.setAttribute("role", "tabpanel");
    painelGaleria.setAttribute("aria-label", "Resultado do filtro de bolos");
  }

  container.innerHTML = CATEGORIAS_BOLOS.map(
    (categoria, indice) => `
      <button
        type="button"
        id="filtro-${categoria.chave}"
        class="filtro ${indice === 0 ? "ativo" : ""}"
        data-categoria="${categoria.chave}"
        role="tab"
        aria-selected="${indice === 0}"
        tabindex="${indice === 0 ? "0" : "-1"}"
      >
        ${categoria.rotulo}
      </button>
    `
  ).join("");

  function selecionarFiltro(botao) {
    container.querySelectorAll(".filtro").forEach((f) => {
      f.classList.remove("ativo");
      f.setAttribute("aria-selected", "false");
      f.tabIndex = -1;
    });
    botao.classList.add("ativo");
    botao.setAttribute("aria-selected", "true");
    botao.tabIndex = 0;
    renderizarGaleria(botao.dataset.categoria);
  }

  container.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".filtro");
    if (!botao) return;
    selecionarFiltro(botao);
  });

  // Navegação por teclado: ← → movem entre as abas (padrão esperado de um tablist)
  container.addEventListener("keydown", (evento) => {
    if (!["ArrowRight", "ArrowLeft"].includes(evento.key)) return;

    const botoes = Array.from(container.querySelectorAll(".filtro"));
    const indiceAtual = botoes.indexOf(document.activeElement);
    if (indiceAtual === -1) return;

    evento.preventDefault();
    const proximoIndice =
      evento.key === "ArrowRight" ? (indiceAtual + 1) % botoes.length : (indiceAtual - 1 + botoes.length) % botoes.length;

    botoes[proximoIndice].focus();
    selecionarFiltro(botoes[proximoIndice]);
  });
}

/* ---------- Sabores (massas e recheios do bolo de encomenda) ---------- */

function renderizarSabores() {
  const container = document.querySelector(".sabores");
  if (!container) return;

  const listaSimples = (itens) => itens.map((item) => `<li>${escaparHTML(item)}</li>`).join("");

  const listaComAcrescimo = (itens) =>
    itens
      .map(
        (item) => `
          <li>
            <span>${escaparHTML(item.nome)}</span>
            <span class="sabores__acrescimo">+ ${formatarPreco(item.acrescimo)}</span>
          </li>
        `
      )
      .join("");

  container.innerHTML = `
    <div class="sabores__grupo">
      <h3 class="sabores__titulo">Massas</h3>
      <ul class="sabores__lista">${listaSimples(SABORES.massas)}</ul>
    </div>

    <div class="sabores__grupo">
      <h3 class="sabores__titulo">Recheios tradicionais</h3>
      <ul class="sabores__lista">${listaSimples(SABORES.recheiosTradicionais)}</ul>
    </div>

    <div class="sabores__grupo sabores__grupo--especial">
      <h3 class="sabores__titulo">Recheios especiais</h3>
      <ul class="sabores__lista sabores__lista--acrescimo">${listaComAcrescimo(SABORES.recheiosEspeciais)}</ul>
      <p class="sabores__observacao">${escaparHTML(SABORES.observacao)}</p>
    </div>
  `;
}

/* ---------- Cards de bolo no pote ---------- */

function renderizarPotes() {
  const container = document.querySelector(".potes");
  if (!container) return;

  container.innerHTML = BOLOS_POTE.map((produto) => {
    const nomeSeguro = escaparHTML(produto.nome);
    return `
      <article class="card-produto" data-produto="${produto.id}">
        <div class="card-produto__imagem">
          <img
            src="${CAMINHO_POTES}${produto.imagens[0]}"
            srcset="${montarSrcset(CAMINHO_POTES, produto.imagens[0])}"
            sizes="(max-width: 640px) 90vw, 380px"
            alt="${nomeSeguro}"
            loading="lazy"
            data-imagem-principal
          />
        </div>

        <!-- Miniaturas: como ainda são fotos do mesmo sabor em ângulos diferentes,
             isso deixa claro pro cliente que é o mesmo produto, só mostrando mais detalhes -->
        <div class="card-produto__miniaturas">
          ${produto.imagens
            .map(
              (imagem, indice) => `
                <button
                  type="button"
                  class="miniatura ${indice === 0 ? "ativa" : ""}"
                  data-miniatura="${imagem}"
                  aria-label="Ver foto ${indice + 1} de ${nomeSeguro}"
                >
                  <img src="${CAMINHO_POTES}${nomeVersaoPequena(imagem)}" alt="" loading="lazy" />
                </button>
              `
            )
            .join("")}
        </div>

        <div class="card-produto__corpo">
          <h3>${nomeSeguro}</h3>
          <p>${escaparHTML(produto.descricao)}</p>
          <div class="card-produto__rodape">
            <span class="preco">${formatarPreco(produto.preco)}</span>
            <div class="seletor-quantidade" data-produto="${produto.id}">
              <button type="button" data-passo="-1" aria-label="Diminuir quantidade">−</button>
              <span data-quantidade-selecionada>1</span>
              <button type="button" data-passo="1" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
          <button type="button" class="botao botao--primario botao--bloco" style="margin-top: 14px;" data-adicionar="${produto.id}">
            Adicionar ao carrinho
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.addEventListener("click", (evento) => {
    // Troca a foto principal ao clicar em uma miniatura
    const miniaturaBotao = evento.target.closest("[data-miniatura]");
    if (miniaturaBotao) {
      const card = miniaturaBotao.closest(".card-produto");
      const imagemPrincipal = card.querySelector("[data-imagem-principal]");
      imagemPrincipal.src = `${CAMINHO_POTES}${miniaturaBotao.dataset.miniatura}`;
      imagemPrincipal.srcset = montarSrcset(CAMINHO_POTES, miniaturaBotao.dataset.miniatura);
      card.querySelectorAll(".miniatura").forEach((m) => m.classList.remove("ativa"));
      miniaturaBotao.classList.add("ativa");
      return;
    }

    // Seletor de quantidade de cada card (antes de adicionar ao carrinho)
    const passoBotao = evento.target.closest("[data-passo]");
    if (passoBotao) {
      const seletor = passoBotao.closest(".seletor-quantidade");
      const span = seletor.querySelector("[data-quantidade-selecionada]");
      const novaQuantidade = Math.max(1, parseInt(span.textContent, 10) + parseInt(passoBotao.dataset.passo, 10));
      span.textContent = novaQuantidade;
      return;
    }

    const adicionarBotao = evento.target.closest("[data-adicionar]");
    if (adicionarBotao) {
      const produtoId = adicionarBotao.dataset.adicionar;
      const produto = BOLOS_POTE.find((p) => p.id === produtoId);
      const card = adicionarBotao.closest(".card-produto");
      const quantidade = parseInt(card.querySelector("[data-quantidade-selecionada]").textContent, 10);

      adicionarAoCarrinho({
        id: produto.id,
        tipo: "pote",
        nome: produto.nome,
        imagem: `${CAMINHO_POTES}${produto.imagens[0]}`,
        preco: produto.preco,
        quantidade,
      });

      mostrarToast(`${produto.nome} adicionado ao carrinho! 🛒`);
      animarVooParaCarrinho(card.querySelector("[data-imagem-principal]"));
    }
  });
}

/* ---------- Menu (desktop / mobile) ---------- */

function configurarMenu() {
  const botaoMenu = document.querySelector(".botao-menu-mobile");
  const nav = document.querySelector(".nav");
  if (!botaoMenu || !nav) return;

  botaoMenu.addEventListener("click", () => {
    const estaAberto = nav.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", estaAberto);
    // Trava o scroll do fundo enquanto o menu mobile está aberto,
    // senão dá pra rolar a página "por trás" do menu
    document.body.style.overflow = estaAberto ? "hidden" : "";
  });

  // Fecha o menu mobile ao clicar em qualquer link
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("aberto");
      botaoMenu.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
}

// Dá sombra no header assim que a página é rolada, para destacá-lo do conteúdo
function configurarRolagemHeader() {
  const header = document.querySelector(".cabecalho");
  if (!header) return;

  window.addEventListener("scroll", () => {
    header.classList.toggle("rolou", window.scrollY > 12);
  });
}

// Destaca no menu o link da seção que está visível na tela no momento
function configurarLinkAtivoNoScroll() {
  const secoes = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav__link");
  if (secoes.length === 0 || links.length === 0) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("ativo", link.getAttribute("href") === `#${entrada.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  secoes.forEach((secao) => observador.observe(secao));
}

/* ---------- Carrinho e modal de pedido ---------- */

/* ---------- Utilitário: prender o foco dentro de um modal/painel aberto ---------- */
// Enquanto um modal (carrinho, formulário ou lightbox) está aberto, o Tab não
// deve "escapar" para elementos escondidos atrás dele. Essa função encontra
// os elementos focáveis dentro do container e prende a navegação por Tab
// entre o primeiro e o último deles, devolvendo uma função para desativar.
/* ---------- Utilitário: microanimação "voa pro carrinho" ---------- */
// Ao adicionar um item, clona a foto do produto e anima ela "voando" até o
// ícone do carrinho no header, encolhendo e desaparecendo no caminho — dá
// um feedback visual satisfatório de que o item realmente foi adicionado.
// Se o usuário tiver "reduzir movimento" ativado no sistema, a regra global
// de prefers-reduced-motion já encurta essa transição para quase instantânea.
function animarVooParaCarrinho(elementoOrigem) {
  const iconeCarrinho = document.querySelector(".botao-carrinho");
  if (!elementoOrigem || !iconeCarrinho) return;

  const origem = elementoOrigem.getBoundingClientRect();
  const destino = iconeCarrinho.getBoundingClientRect();

  // Se a imagem de origem não está visível (ex: fora da tela), não anima
  if (origem.width === 0 || origem.height === 0) return;

  const clone = elementoOrigem.cloneNode(true);
  clone.style.position = "fixed";
  clone.style.left = `${origem.left}px`;
  clone.style.top = `${origem.top}px`;
  clone.style.width = `${origem.width}px`;
  clone.style.height = `${origem.height}px`;
  clone.style.borderRadius = "50%";
  clone.style.objectFit = "cover";
  clone.style.zIndex = "600";
  clone.style.pointerEvents = "none";
  clone.style.transition = "transform 0.55s cubic-bezier(0.4, 0, 0.7, 1), opacity 0.55s ease";
  document.body.appendChild(clone);

  // Espera um frame antes de aplicar o destino, senão o navegador não
  // anima a transição (ela precisa "ver" o estado inicial primeiro)
  requestAnimationFrame(() => {
    const deslocamentoX = destino.left + destino.width / 2 - (origem.left + origem.width / 2);
    const deslocamentoY = destino.top + destino.height / 2 - (origem.top + origem.height / 2);
    clone.style.transform = `translate(${deslocamentoX}px, ${deslocamentoY}px) scale(0.12)`;
    clone.style.opacity = "0.3";
  });

  clone.addEventListener(
    "transitionend",
    () => {
      clone.remove();
      // Pequeno pulso no ícone do carrinho, reforçando que o item chegou
      iconeCarrinho.classList.add("botao-carrinho--pulso");
      setTimeout(() => iconeCarrinho.classList.remove("botao-carrinho--pulso"), 350);
    },
    { once: true }
  );
}

function prenderFoco(container) {
  const seletorFocaveis = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function focaveis() {
    return Array.from(container.querySelectorAll(seletorFocaveis)).filter((el) => el.offsetParent !== null);
  }

  function aoPressionarTecla(evento) {
    if (evento.key !== "Tab") return;
    const elementos = focaveis();
    if (elementos.length === 0) return;

    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  container.addEventListener("keydown", aoPressionarTecla);

  // Foca automaticamente o primeiro elemento do modal ao abrir
  const primeiroElemento = focaveis()[0];
  if (primeiroElemento) primeiroElemento.focus();

  // Retorna uma função para "destravar" o foco quando o modal fechar
  return () => container.removeEventListener("keydown", aoPressionarTecla);
}

function configurarCarrinhoEModal() {
  const sobreposicao = document.querySelector(".sobreposicao");
  const carrinhoEl = document.querySelector(".carrinho");
  const modal = document.querySelector(".modal");

  const abrirCarrinho = document.querySelectorAll("[data-abrir-carrinho]");
  const fecharCarrinho = document.querySelector(".carrinho__fechar");
  const finalizarBotao = document.querySelector(".carrinho__finalizar");
  const fecharModal = document.querySelector(".modal__fechar");

  // Guarda quem "destrava" o foco atualmente, e qual elemento estava
  // focado antes de abrir (pra devolver o foco pra lá ao fechar)
  let destravarFoco = null;
  let elementoAnterior = null;

  function fecharTudo() {
    carrinhoEl.classList.remove("aberto");
    modal.classList.remove("aberto");
    sobreposicao.classList.remove("aberta");
    document.body.style.overflow = "";

    // Volta o "inert": enquanto fechados, o carrinho e o modal ficam
    // invisíveis pra leitor de tela e fora do caminho do Tab
    carrinhoEl.setAttribute("inert", "");
    modal.setAttribute("inert", "");

    if (destravarFoco) {
      destravarFoco();
      destravarFoco = null;
    }
    if (elementoAnterior) {
      elementoAnterior.focus();
      elementoAnterior = null;
    }
  }

  abrirCarrinho.forEach((botao) =>
    botao.addEventListener("click", () => {
      elementoAnterior = document.activeElement;
      carrinhoEl.removeAttribute("inert");
      carrinhoEl.classList.add("aberto");
      sobreposicao.classList.add("aberta");
      document.body.style.overflow = "hidden";
      destravarFoco = prenderFoco(carrinhoEl);
    })
  );

  fecharCarrinho?.addEventListener("click", fecharTudo);

  finalizarBotao?.addEventListener("click", () => {
    if (destravarFoco) destravarFoco();
    carrinhoEl.classList.remove("aberto");
    carrinhoEl.setAttribute("inert", "");
    modal.removeAttribute("inert");
    modal.classList.add("aberto");
    sobreposicao.classList.add("aberta");
    limparFormularioPedido();
    destravarFoco = prenderFoco(modal);
  });

  fecharModal?.addEventListener("click", fecharTudo);
  sobreposicao?.addEventListener("click", fecharTudo);

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") fecharTudo();
  });
}

/* ---------- Lightbox (ver bolo em destaque) ---------- */

function configurarLightbox() {
  const lightbox = document.querySelector(".lightbox");
  const imagemEl = lightbox.querySelector("img");
  const legendaEl = lightbox.querySelector(".lightbox__legenda");
  const botaoAdicionarLightbox = lightbox.querySelector("[data-adicionar-lightbox]");
  const grade = document.querySelector(".galeria");

  let indiceAtual = 0;
  let itensAtuais = [];
  let destravarFocoLightbox = null;
  let elementoAnteriorLightbox = null;

  function abrir(indice) {
    itensAtuais = JSON.parse(grade.dataset.itens || "[]");
    indiceAtual = indice;
    atualizarImagem();
    elementoAnteriorLightbox = document.activeElement;
    lightbox.removeAttribute("inert");
    lightbox.classList.add("aberto");
    document.body.style.overflow = "hidden";
    destravarFocoLightbox = prenderFoco(lightbox);
  }

  function atualizarImagem() {
    const item = itensAtuais[indiceAtual];
    if (!item) return;
    imagemEl.src = `${CAMINHO_BOLOS}${item.arquivo}`;
    imagemEl.srcset = montarSrcset(CAMINHO_BOLOS, item.arquivo);
    imagemEl.alt = item.nome;
    legendaEl.textContent = item.nome;
  }

  function fechar() {
    lightbox.classList.remove("aberto");
    lightbox.setAttribute("inert", "");
    document.body.style.overflow = "";

    if (destravarFocoLightbox) {
      destravarFocoLightbox();
      destravarFocoLightbox = null;
    }
    if (elementoAnteriorLightbox) {
      elementoAnteriorLightbox.focus();
      elementoAnteriorLightbox = null;
    }
  }

  function proximo() {
    indiceAtual = (indiceAtual + 1) % itensAtuais.length;
    atualizarImagem();
  }

  function anterior() {
    indiceAtual = (indiceAtual - 1 + itensAtuais.length) % itensAtuais.length;
    atualizarImagem();
  }

  // Adiciona um bolo de encomenda ao carrinho como "solicitação de orçamento"
  // (sem preço fixo — o valor é combinado depois pelo WhatsApp)
  function adicionarBoloAoOrcamento(bolo, elementoOrigem) {
    const resultado = adicionarAoCarrinho({
      id: bolo.arquivo,
      tipo: "encomenda",
      nome: bolo.nome,
      imagem: `${CAMINHO_BOLOS}${bolo.arquivo}`,
      preco: 0,
      quantidade: 1,
    });

    mostrarToast(
      resultado.duplicado ? `${bolo.nome} já está no seu carrinho.` : `${bolo.nome} adicionado ao orçamento! 🛒`
    );

    if (!resultado.duplicado) animarVooParaCarrinho(elementoOrigem || imagemEl);
  }

  // Clique nos cards da galeria: abre o lightbox ao clicar na foto,
  // ou adiciona direto ao carrinho ao clicar no botão "+"
  grade.addEventListener("click", (evento) => {
    const botaoAdicionar = evento.target.closest("[data-adicionar-bolo]");
    if (botaoAdicionar) {
      const bolo = BOLOS_ENCOMENDA.find((b) => b.arquivo === botaoAdicionar.dataset.adicionarBolo);
      const imagemDoCard = botaoAdicionar.closest(".galeria__item")?.querySelector("img");
      if (bolo) adicionarBoloAoOrcamento(bolo, imagemDoCard);
      return;
    }

    const item = evento.target.closest(".galeria__item");
    if (!item) return;
    abrir(parseInt(item.dataset.indiceGaleria, 10));
  });

  botaoAdicionarLightbox.addEventListener("click", () => {
    const bolo = itensAtuais[indiceAtual];
    if (bolo) adicionarBoloAoOrcamento(bolo);
  });

  lightbox.querySelector(".lightbox__fechar").addEventListener("click", fechar);
  lightbox.querySelector(".lightbox__proximo").addEventListener("click", proximo);
  lightbox.querySelector(".lightbox__anterior").addEventListener("click", anterior);
  lightbox.addEventListener("click", (evento) => {
    if (evento.target === lightbox) fechar();
  });

  document.addEventListener("keydown", (evento) => {
    if (!lightbox.classList.contains("aberto")) return;
    if (evento.key === "Escape") fechar();
    if (evento.key === "ArrowRight") proximo();
    if (evento.key === "ArrowLeft") anterior();
  });
}

/* ---------- Formulário: impede escolher uma data no passado ---------- */

function configurarDataMinimaFormulario() {
  const campoData = document.querySelector("#campo-data");
  if (!campoData) return;

  // ⚠️ Não usar new Date().toISOString() aqui: toISOString() converte para UTC,
  // então depois de um certo horário (ex: à noite em Porto Velho, UTC-4) a data
  // "pula" para o dia seguinte e o cliente não consegue mais escolher "hoje".
  // Por isso montamos a data manualmente a partir do horário local do navegador.
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");

  campoData.setAttribute("min", `${ano}-${mes}-${dia}`);
}
