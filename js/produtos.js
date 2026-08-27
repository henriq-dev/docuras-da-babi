/* ==========================================================================
   PRODUTOS.JS
   Aqui ficam os "dados" do site: a lista de bolos de encomenda (com suas
   categorias) e os bolos no pote (com preço). Separar os dados da lógica
   deixa mais fácil adicionar ou remover produtos no futuro — basta editar
   este arquivo, sem mexer no restante do código.
   ========================================================================== */

// Categorias usadas nos filtros da galeria de bolos de encomenda.
// "chave" é o valor usado no atributo data-categoria de cada bolo.
// Escapa caracteres especiais de HTML antes de inserir texto com innerHTML.
// Protege contra HTML/JS indevido em nomes de produtos (ex: aspas ou tags),
// mesmo que hoje esses nomes só venham dos dados aqui do arquivo.
export function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// Sabores disponíveis para os bolos de encomenda (o bolo no pote já tem
// sabor fixo, então esses dados não afetam ele). Estrutura pensada pra
// facilitar edição: massas e recheios tradicionais são só uma lista de
// nomes; recheios especiais têm um valor de acréscimo cada.
export const SABORES = {
  massas: ["Baunilha", "Chocolate"],
  recheiosTradicionais: ["Ninho", "Brigadeiro", "Beijinho", "Oreo"],
  recheiosEspeciais: [
    { nome: "Ninho com morango", acrescimo: 20 },
    { nome: "Doce de leite com ameixa", acrescimo: 10 },
    { nome: "Abacaxi", acrescimo: 15 },
    { nome: "Brigadeiro de maracujá", acrescimo: 15 },
    { nome: "Ninho com Nutella", acrescimo: 10 },
  ],
  observacao: "Valores de acréscimo válidos para bolos de até 15 fatias. Para bolos maiores, o valor é combinado no orçamento.",
};

export const CATEGORIAS_BOLOS = [
  { chave: "todos", rotulo: "Todos" },
  { chave: "infantil", rotulo: "Aniversário Infantil" },
  { chave: "adulto", rotulo: "Aniversário Adulto" },
  { chave: "mesversario", rotulo: "Mesversário / Bebê" },
  { chave: "temas", rotulo: "Temas Especiais" },
  { chave: "naked", rotulo: "Naked Cake / Frutas" },
];

// Bolos de encomenda: são "sob orçamento" (tamanho, sabor e cobertura
// variam), então não têm preço fixo — o valor é combinado pelo WhatsApp.
export const BOLOS_ENCOMENDA = [
  { arquivo: "bolo1.webp", categoria: "adulto", nome: "Laço Elegante" },
  { arquivo: "bolo2.webp", categoria: "infantil", nome: "Princesa Encantada" },
  { arquivo: "bolo3.webp", categoria: "temas", nome: "Festa Brasil" },
  { arquivo: "bolo4.webp", categoria: "adulto", nome: "Laço Rosa 30 Anos" },
  { arquivo: "bolo5.webp", categoria: "adulto", nome: "Diva Dourado" },
  { arquivo: "bolo6.webp", categoria: "temas", nome: "Fã Clube" },
  { arquivo: "bolo7.webp", categoria: "naked", nome: "Naked Morango" },
  { arquivo: "bolo8.webp", categoria: "infantil", nome: "Patrulha Canina" },
  { arquivo: "bolo9.webp", categoria: "mesversario", nome: "Mesversário Vaquinha" },
  { arquivo: "bolo10.webp", categoria: "adulto", nome: "Laço Rosa 30 Anos" },
  { arquivo: "bolo11.webp", categoria: "infantil", nome: "Cinema" },
  { arquivo: "bolo12.webp", categoria: "adulto", nome: "Floral Romântico" },
  { arquivo: "bolo13.webp", categoria: "adulto", nome: "Margaridas" },
  { arquivo: "bolo14.webp", categoria: "adulto", nome: "Rosas Delicadas" },
  { arquivo: "bolo15.webp", categoria: "adulto", nome: "Jardim Clássico" },
  { arquivo: "bolo16.webp", categoria: "adulto", nome: "Borboletas Rosé" },
  { arquivo: "bolo17.webp", categoria: "infantil", nome: "Lilás 11 Anos" },
  { arquivo: "bolo18.webp", categoria: "adulto", nome: "Laço Delicado" },
  { arquivo: "bolo19.webp", categoria: "adulto", nome: "Frutas Vermelhas" },
  { arquivo: "bolo20.webp", categoria: "infantil", nome: "Herói Aranha" },
  { arquivo: "bolo21.webp", categoria: "infantil", nome: "Bela Adormecida" },
  { arquivo: "bolo22.webp", categoria: "infantil", nome: "Sereia Encantada" },
  { arquivo: "bolo23.webp", categoria: "temas", nome: "Copa do Mundo" },
  { arquivo: "bolo24.webp", categoria: "temas", nome: "Formatura Enfermagem" },
  { arquivo: "bolo25.webp", categoria: "naked", nome: "Morangos Frescos" },
  { arquivo: "bolo26.webp", categoria: "adulto", nome: "Degradê Azul" },
  { arquivo: "bolo27.webp", categoria: "temas", nome: "Vaso de Rosas" },
  { arquivo: "bolo28.webp", categoria: "mesversario", nome: "Primeira Copa" },
  { arquivo: "bolo29.webp", categoria: "mesversario", nome: "Dino Baby" },
  { arquivo: "bolo30.webp", categoria: "temas", nome: "Mulher Rica" },
  { arquivo: "bolo31.webp", categoria: "infantil", nome: "Duas Princesas" },
  { arquivo: "bolo32.webp", categoria: "mesversario", nome: "Ovelhinha 1 Aninho" },
  { arquivo: "bolo33.webp", categoria: "infantil", nome: "Morango com Borboleta" },
  { arquivo: "bolo34.webp", categoria: "temas", nome: "Tema Religioso" },
  { arquivo: "bolo35.webp", categoria: "infantil", nome: "Melancia Divertida" },
  { arquivo: "bolo36.webp", categoria: "temas", nome: "Floral Sofisticado" },
  { arquivo: "bolo37.webp", categoria: "infantil", nome: "Sextafeira 13" },
  { arquivo: "bolo38.webp", categoria: "mesversario", nome: "Abelhinha" },
  { arquivo: "bolo39.webp", categoria: "mesversario", nome: "Mesa de Mesversário" },
  { arquivo: "bolo40.webp", categoria: "temas", nome: "Banda de Rock" },
  { arquivo: "bolo41.webp", categoria: "temas", nome: "Boteco do Aniversariante" },
  { arquivo: "bolo42.webp", categoria: "mesversario", nome: "Vaquinha 1 Ano" },
  { arquivo: "bolo43.webp", categoria: "adulto", nome: "Jovem para Sempre" },
];

// Bolo no pote: produto padronizado, com preço fixo.
// 💰 Para alterar o preço, edite o valor de "preco" abaixo (em reais).
// 🍫 Hoje só temos fotos confirmadas do sabor Chocolate com Morango (as 3
//    imagens são o mesmo pote em ângulos diferentes). Quando novos sabores
//    forem confirmados, é só copiar este objeto e trocar id, nome, imagens e preço.
export const BOLOS_POTE = [
  {
    id: "pote-chocolate-morango",
    nome: "Bolo no Pote — Chocolate com Morango",
    descricao: "Camadas de bolo de chocolate, morangos frescos e um cremoso creme de doce de leite.",
    preco: 15.0,
    imagens: ["1pt.webp", "2pt.webp", "3pt.webp"],
  },
];
