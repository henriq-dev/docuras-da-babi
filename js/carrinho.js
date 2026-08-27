/* ==========================================================================
   CARRINHO.JS
   Controla os itens que o cliente escolheu: guarda no localStorage (assim
   o carrinho não se perde se a página for recarregada), calcula o total
   e desenha a lista de itens dentro do painel lateral (drawer).

   Cada item do carrinho é um objeto assim:
   {
     id: "pote-1" ou "bolo1.jpeg" (identifica o produto),
     tipo: "pote" | "encomenda",
     nome: "Bolo no Pote — Chocolate com Morango",
     imagem: "imagens/produtos/bolo-no-pote/1pt.jpeg",
     preco: 22.0,          // 0 quando é "sob orçamento"
     quantidade: 2,
   }
   ========================================================================== */

// Precisa do escaparHTML pra montar o HTML dos itens do carrinho com segurança
import { escaparHTML } from "./produtos.js";

const CHAVE_LOCALSTORAGE = "docurasDaBabi.carrinho";

// Lê o carrinho salvo no navegador. Se nunca foi salvo, começa vazio.
function lerCarrinho() {
  try {
    const dados = localStorage.getItem(CHAVE_LOCALSTORAGE);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    // Se o localStorage estiver corrompido ou bloqueado, seguimos com um carrinho vazio
    console.warn("Não foi possível ler o carrinho salvo:", erro);
    return [];
  }
}

// Salva o carrinho atual no navegador.
function salvarCarrinho(carrinho) {
  try {
    localStorage.setItem(CHAVE_LOCALSTORAGE, JSON.stringify(carrinho));
  } catch (erro) {
    console.warn("Não foi possível salvar o carrinho:", erro);
  }
}

// Estado do carrinho, carregado assim que o script roda.
export let carrinho = lerCarrinho();

// Adiciona um item ao carrinho. Se o produto já estiver lá, apenas soma a quantidade
// (exceto para bolos de encomenda, que fazem sentido como pedido único de orçamento).
export function adicionarAoCarrinho(item) {
  const existente = carrinho.find((i) => i.id === item.id);

  if (existente && item.tipo === "pote") {
    existente.quantidade += item.quantidade;
  } else if (existente && item.tipo === "encomenda") {
    // Bolo de encomenda: não duplica, só avisa que já está na lista
    return { duplicado: true };
  } else {
    carrinho.push(item);
  }

  salvarCarrinho(carrinho);
  atualizarInterfaceCarrinho();
  return { duplicado: false };
}

// Remove um item do carrinho pelo id.
function removerDoCarrinho(id) {
  carrinho = carrinho.filter((item) => item.id !== id);
  salvarCarrinho(carrinho);
  atualizarInterfaceCarrinho();
}

// Altera a quantidade de um item já no carrinho (mínimo 1).
function alterarQuantidade(id, delta) {
  const item = carrinho.find((i) => i.id === id);
  if (!item) return;

  item.quantidade = Math.max(1, item.quantidade + delta);
  salvarCarrinho(carrinho);
  atualizarInterfaceCarrinho();
}

// Soma quantas unidades existem no carrinho (para o contador no ícone do header).
function contarItensCarrinho() {
  return carrinho.reduce((total, item) => total + item.quantidade, 0);
}

// Calcula o valor total apenas dos itens com preço fixo (bolo no pote).
// Bolos de encomenda entram como "sob orçamento" e não somam ao total.
export function calcularTotalCarrinho() {
  return carrinho.reduce((total, item) => total + item.preco * item.quantidade, 0);
}

export function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Redesenha toda a interface relacionada ao carrinho: badge no header,
// lista de itens no drawer e o total.
function atualizarInterfaceCarrinho() {
  const badge = document.querySelector(".badge-carrinho");
  const lista = document.querySelector(".carrinho__lista");
  const totalEl = document.querySelector(".carrinho__total");
  const botaoFinalizar = document.querySelector(".carrinho__finalizar");

  const quantidadeTotal = contarItensCarrinho();

  // Badge com o número de itens no ícone do carrinho
  if (badge) {
    badge.textContent = quantidadeTotal;
    badge.hidden = quantidadeTotal === 0;
  }

  if (!lista) return;

  // Carrinho vazio: mostra uma mensagem simples
  if (carrinho.length === 0) {
    lista.innerHTML = `<p class="carrinho__vazio">Seu carrinho está vazio.<br>Que tal escolher um docinho? 🍰</p>`;
    if (botaoFinalizar) botaoFinalizar.disabled = true;
    if (totalEl) totalEl.textContent = formatarPreco(0);
    return;
  }

  if (botaoFinalizar) botaoFinalizar.disabled = false;

  // Monta o HTML de cada item do carrinho
  lista.innerHTML = carrinho
    .map((item) => {
      const nomeSeguro = escaparHTML(item.nome);
      const precoTexto = item.tipo === "encomenda" ? "Sob orçamento" : formatarPreco(item.preco * item.quantidade);

      // Bolos de encomenda não têm seletor de quantidade (é uma solicitação única)
      const controleQuantidade =
        item.tipo === "pote"
          ? `<div class="seletor-quantidade" role="group" aria-label="Quantidade de ${nomeSeguro}">
               <button type="button" data-acao="diminuir" data-id="${item.id}" aria-label="Diminuir quantidade">−</button>
               <span>${item.quantidade}</span>
               <button type="button" data-acao="aumentar" data-id="${item.id}" aria-label="Aumentar quantidade">+</button>
             </div>`
          : "";

      return `
        <div class="item-carrinho">
          <img src="${item.imagem}" alt="${nomeSeguro}" loading="lazy" />
          <div class="item-carrinho__info">
            <h4>${nomeSeguro}</h4>
            <span>${item.tipo === "pote" ? "Bolo no pote" : "Bolo de encomenda"}</span>
            ${controleQuantidade}
            <button type="button" class="item-carrinho__remover" data-acao="remover" data-id="${item.id}">Remover</button>
          </div>
          <div class="item-carrinho__preco">${precoTexto}</div>
        </div>
      `;
    })
    .join("");

  if (totalEl) totalEl.textContent = formatarPreco(calcularTotalCarrinho());
}

// Delegação de eventos: um único listener cuida de todos os botões
// de quantidade e remover, mesmo que os itens sejam recriados dinamicamente.
document.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao]");
  if (!botao) return;

  const { acao, id } = botao.dataset;

  if (acao === "remover") removerDoCarrinho(id);
  if (acao === "aumentar") alterarQuantidade(id, 1);
  if (acao === "diminuir") alterarQuantidade(id, -1);
});

// Desenha o carrinho assim que a página carrega (útil se já havia itens salvos)
document.addEventListener("DOMContentLoaded", atualizarInterfaceCarrinho);
