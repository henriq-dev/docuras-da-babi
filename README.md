# Doçuras da Babi — Site

Site institucional e de pedidos da confeitaria Doçuras da Babi (Porto Velho - RO).
Construído com **HTML5, CSS3 e JavaScript puro** — sem frameworks, sem build step.
Basta subir os arquivos em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages, etc.).

---

## 📁 Estrutura de arquivos

```
├── index.html              → toda a estrutura da página (uma página só)
├── css/
│   ├── base.css              → variáveis de cor/tipografia, reset, botões, selo
│   ├── secoes.css            → header, hero, sobre, galeria, sabores, pote, contato
│   ├── interativos.css       → carrinho, modal de pedido, lightbox, toast
│   └── responsivo.css        → media queries (tablet e celular)
├── js/
│   ├── produtos.js          → "banco de dados" dos produtos (edite aqui!)
│   ├── carrinho.js          → lógica do carrinho (localStorage)
│   ├── pedido.js            → valida o formulário e monta a mensagem do WhatsApp
│   └── script.js            → menu, galeria, filtros, lightbox
└── imagens/
    ├── logo/
    └── produtos/
        ├── bolo-encomendas/
        └── bolo-no-pote/
```

---

## ✏️ Tarefas comuns de manutenção

Tudo que você vai precisar editar no dia a dia está no arquivo **`js/produtos.js`**.
Não é preciso mexer no HTML, CSS ou nos outros arquivos JS para isso.

### Adicionar um novo bolo de encomenda
Abra `js/produtos.js`, encontre a lista `BOLOS_ENCOMENDA` e adicione uma linha:

```js
{ arquivo: "bolo44.webp", categoria: "infantil", nome: "Novo Bolo Tema X" },
```

- `arquivo`: nome do arquivo de imagem (coloque a foto em `imagens/produtos/bolo-encomendas/`)
- `categoria`: uma das chaves já existentes em `CATEGORIAS_BOLOS` (`infantil`, `adulto`, `mesversario`, `temas`, `naked`)
- `nome`: nome que aparece na legenda e no carrinho

### Criar uma nova categoria de filtro
Edite a lista `CATEGORIAS_BOLOS` no topo do `produtos.js`:

```js
{ chave: "casamento", rotulo: "Casamento" },
```

Depois é só usar `categoria: "casamento"` nos bolos que quiser encaixar nela.

### Alterar o preço do bolo no pote
No mesmo arquivo, dentro de `BOLOS_POTE`, altere o valor de `preco`.

### Adicionar um novo sabor de bolo no pote
Copie o objeto existente dentro de `BOLOS_POTE` e ajuste `id`, `nome`, `descricao`,
`preco` e `imagens` (lista de fotos daquele sabor).

### Editar massas, recheios e acréscimos (seção "Sabores")
No `js/produtos.js`, procure o objeto `SABORES`. Ele tem três listas:
`massas`, `recheiosTradicionais` (sem acréscimo) e `recheiosEspeciais`
(cada um com `nome` e `acrescimo` em reais). Edite os valores diretamente
— o site atualiza sozinho, sem precisar mexer em mais nada.

### Trocar o número de WhatsApp
O número aparece em dois lugares:
1. `js/pedido.js` → constante `WHATSAPP_NUMERO` (usada no botão do formulário)
2. `index.html` → busque por `5569992701228` (aparece nos links do hero, galeria e botão flutuante)

---

## 🛒 Como funciona o carrinho (resumo)

- Não existe backend nem pagamento online.
- O carrinho fica salvo no navegador do cliente (`localStorage`), então não se perde
  se ele recarregar a página.
- Bolo no pote entra no carrinho com preço e quantidade.
- Bolo de encomenda entra como "solicitação de orçamento" (sem preço fixo).
- Ao clicar em **Finalizar Pedido**, o cliente preenche o formulário e o site monta
  automaticamente uma mensagem de texto com o resumo do pedido, abrindo o WhatsApp
  já com tudo preenchido (o cliente só precisa apertar enviar).

---

## 💻 Testando localmente antes de publicar

O JavaScript deste projeto usa **ES modules** (`import`/`export` entre os
arquivos). Por segurança, os navegadores **bloqueiam módulos abertos
diretamente do disco** (clicar duas vezes no `index.html` não funciona mais
— a página abre, mas fica sem os bolos, sem carrinho, tudo vazio).

Pra testar localmente, rode um servidor simples na pasta do projeto:

```bash
# Se tiver Python instalado:
python3 -m http.server 8080
# depois abra http://localhost:8080 no navegador

# Ou, no VS Code, instale a extensão "Live Server" e clique em "Go Live"
```

Isso **não afeta o site publicado** — Vercel e Netlify já servem os arquivos
via HTTP normalmente, então os módulos funcionam sem nenhuma configuração extra.

## 🚀 Deploy (Vercel ou Netlify)

Como é um site 100% estático, o deploy é bem direto:

**Vercel:**
1. Crie um repositório no GitHub com esses arquivos
2. Acesse vercel.com → "Add New Project" → selecione o repositório
3. Não precisa configurar build command nem output directory — deixe em branco
4. Deploy

Depois do deploy, o Vercel te dá **de graça uma URL própria**, algo como
`docuras-da-babi.vercel.app` — você não precisa comprar domínio pra começar.

### ⚠️ Depois do primeiro deploy, não esqueça:
Troque `https://seudominio.com` pela URL real que o Vercel gerou (ex:
`https://docuras-da-babi.vercel.app`) nestes lugares:
- `index.html` → tags `og:url`, `og:image`, `twitter:image` e o JSON-LD, no `<head>`
- `sitemap.xml` → tag `<loc>`
- `robots.txt` → linha `Sitemap:`

Sem isso, o preview do link não aparece corretamente quando alguém
compartilhar o site no WhatsApp ou Instagram.

**Netlify:**
1. Acesse app.netlify.com → "Add new site" → "Deploy manually"
2. Arraste a pasta inteira do projeto (com index.html na raiz)
3. Pronto, o link já fica no ar

---

## 🖼️ Sobre as imagens

As imagens foram convertidas para **`.webp`** (formato mais leve que `.jpeg`, mesma
qualidade visual) para o site carregar mais rápido. Se for adicionar fotos novas,
o ideal é convertê-las para `.webp` também antes de subir — dá pra fazer isso
gratuitamente em sites como squoosh.app, sem precisar instalar nada.
