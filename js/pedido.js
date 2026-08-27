/* ==========================================================================
   PEDIDO.JS
   Cuida do formulário de finalização: valida os campos, monta um resumo
   do pedido em texto e abre o WhatsApp já com a mensagem pronta para envio
   (usando o link "wa.me"). Não existe pagamento online — o valor final e
   a confirmação são combinados diretamente pelo WhatsApp.
   ========================================================================== */

// Precisa do carrinho (pra saber o que o cliente está pedindo) e das funções
// de cálculo de preço, que moram no carrinho.js
import { carrinho, calcularTotalCarrinho, formatarPreco } from "./carrinho.js";

// Número de WhatsApp da confeitaria, no formato internacional (sem espaços ou símbolos)
const WHATSAPP_NUMERO = "5569992701228";

const formularioPedido = document.querySelector("#formulario-pedido");

if (formularioPedido) {
  // Limpa a mensagem de erro de um campo assim que a pessoa começa a corrigi-lo,
  // sem precisar esperar tentar enviar o formulário de novo — mais natural no celular
  formularioPedido.querySelectorAll("input, textarea").forEach((campo) => {
    campo.addEventListener("input", () => {
      const erroEl = document.querySelector(`[data-erro-de="${campo.name}"]`);
      if (erroEl) erroEl.textContent = "";
    });
  });

  formularioPedido.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (carrinho.length === 0) {
      mostrarToast("Seu carrinho está vazio.");
      return;
    }

    const dados = new FormData(formularioPedido);
    const nome = dados.get("nome").trim();
    const telefone = dados.get("telefone").trim();
    const endereco = dados.get("endereco").trim();
    const cep = dados.get("cep").trim();
    const data = dados.get("data");
    const observacoes = dados.get("observacoes").trim();

    if (!validarFormularioPedido({ nome, telefone, endereco, cep, data })) {
      return; // validarFormularioPedido já exibe os erros nos campos
    }

    const mensagem = montarMensagemPedido({ nome, telefone, endereco, cep, data, observacoes });
    const linkWhatsapp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;

    // Usamos location.href (em vez de window.open) porque o Safari/iOS costuma
    // bloquear pop-ups abertos dentro de eventos assíncronos. Navegar direto
    // é o jeito mais confiável de abrir o WhatsApp em qualquer aparelho.
    window.location.href = linkWhatsapp;
  });
}

// Limpa o formulário e as mensagens de erro antigas. Chamada toda vez que o
// modal de pedido é reaberto, pra não mostrar erro de uma tentativa anterior.
export function limparFormularioPedido() {
  if (!formularioPedido) return;
  formularioPedido.reset();
  formularioPedido.querySelectorAll("[data-erro-de]").forEach((elementoErro) => {
    elementoErro.textContent = "";
  });
}

// Valida os campos obrigatórios do formulário, mostrando uma mensagem de
// erro abaixo de cada campo que estiver inválido.
function validarFormularioPedido({ nome, telefone, endereco, cep, data }) {
  let valido = true;

  valido = validarCampo("nome", nome.length >= 3, "Informe seu nome completo.") && valido;
  valido = validarCampo("telefone", /^[\d\s()+-]{10,}$/.test(telefone), "Informe um telefone válido com DDD.") && valido;
  valido = validarCampo("endereco", endereco.length >= 5, "Informe o endereço de entrega.") && valido;
  valido = validarCampo("cep", /^\d{5}-?\d{3}$/.test(cep), "Informe um CEP válido (ex: 76800-000).") && valido;
  valido = validarCampo("data", data !== "", "Escolha a data desejada.") && valido;

  return valido;
}

// Verifica uma condição para um campo específico e exibe/limpa a mensagem de erro correspondente.
function validarCampo(nomeCampo, condicao, mensagemErro) {
  const erroEl = document.querySelector(`[data-erro-de="${nomeCampo}"]`);
  if (erroEl) erroEl.textContent = condicao ? "" : mensagemErro;
  return condicao;
}

// Monta o texto que será enviado no WhatsApp, listando os itens do carrinho
// e os dados de entrega informados no formulário.
// Formata a data (que vem como "AAAA-MM-DD" do input type="date") para "DD/MM/AAAA".
// Fazemos isso "na mão", sem passar por new Date(), para não correr nenhum risco
// de fuso horário — o campo <input type="date"> já entrega o dia certo como texto puro.
function formatarDataSemFuso(dataString) {
  const [ano, mes, dia] = dataString.split("-");
  return `${dia}/${mes}/${ano}`;
}

function montarMensagemPedido({ nome, telefone, endereco, cep, data, observacoes }) {
  const dataFormatada = formatarDataSemFuso(data);

  const linhasItens = carrinho
    .map((item) => {
      if (item.tipo === "pote") {
        return `• ${item.quantidade}x ${item.nome} — ${formatarPreco(item.preco * item.quantidade)}`;
      }
      return `• ${item.nome} (bolo de encomenda — sob orçamento)`;
    })
    .join("\n");

  const temItemComPreco = carrinho.some((item) => item.tipo === "pote");
  const linhaTotal = temItemComPreco ? `\n\nSubtotal (bolo no pote): ${formatarPreco(calcularTotalCarrinho())}` : "";

  return (
    `Olá, Doçuras da Babi! 🍰 Gostaria de fazer o seguinte pedido:\n\n` +
    `${linhasItens}${linhaTotal}\n\n` +
    `--- Dados para entrega ---\n` +
    `Nome: ${nome}\n` +
    `Telefone: ${telefone}\n` +
    `Endereço: ${endereco}\n` +
    `CEP: ${cep}\n` +
    `Data desejada: ${dataFormatada}` +
    (observacoes ? `\nObservações: ${observacoes}` : "")
  );
}

// Pequena notificação no rodapé da tela (ex: "Item adicionado ao carrinho").
let temporizadorToast = null;
export function mostrarToast(mensagem) {
  const toast = document.querySelector(".toast");
  if (!toast) return;

  toast.textContent = mensagem;
  toast.classList.add("visivel");

  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.remove("visivel"), 2600);
}
