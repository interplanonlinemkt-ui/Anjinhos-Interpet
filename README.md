# Anjinho · Interpet

Sistema de pedidos do **Anjinho** (porta-retrato com a arte do pet) e do **Mural** (polaroid no memorial).
A vendedora registra o pedido com as fotos, e a produção recebe na hora, num quadro com 4 etapas.

**Stack:** React + Vite · Firebase Authentication · Firestore · Storage · Hosting

## Como funciona

| Quem | O que faz |
|---|---|
| **Vendedora** | Registra o pedido. Obrigatório: fotos e nome do pet. Opcional: nome e WhatsApp do tutor, Mural sim/não, entrega combinada e observações. O Anjinho está sempre incluso. Vê só os pedidos dela e o andamento. Pode corrigir os dados enquanto o pedido está "Recebido". |
| **Produção** | Vê todos os pedidos, move entre as etapas, marca o Mural como colocado no memorial e faz anotações. |
| **Administrador** | Tudo da produção, mais a tela **Equipe** (nome e papel de cada pessoa) e excluir pedidos. |

**Etapas:** Recebido → Em produção → Pronto → Entregue. Cada mudança fica no histórico com nome e horário.

**Arte final:** ao mover um pedido para **Pronto**, o sistema pede o link do Google Drive do PDF da arte final. A vendedora vê os botões **Abrir arte** e **Baixar PDF** (download direto) no cartão e no pedido. Antes de colar o link, deixe o arquivo como *Compartilhar → Acesso geral → Qualquer pessoa com o link* (ou restrito à organização, se todos usam a conta da empresa). A produção pode anexar ou trocar o link a qualquer momento depois que o pedido entra em produção.

**Tutorial:** abre sozinho quando a pessoa entra, com passos diferentes para vendedora e produção. Ele continua aparecendo a cada acesso até a pessoa marcar "Não mostrar novamente" no último passo. Essa escolha fica salva no perfil (`tutorialVisto`), então vale em qualquer aparelho. O botão "?" no cabeçalho reabre o tutorial quando quiser.

**Avisos:** a produção recebe um aviso na tela quando chega pedido novo, e a vendedora quando a arte de um pedido dela fica pronta. Clicando em "Ativar avisos", o aviso também aparece no navegador. A aba mostra quantos pedidos aguardam produção, por exemplo: `(3) Anjinho · Interpet`.

**Outros detalhes:** número sequencial (ANJ-0001), alerta de foto com resolução baixa para impressão, filtro de Murais pendentes e de pedidos atrasados, busca, quadro ou lista, link direto para o WhatsApp do tutor.

## Configuração (uma vez só)

### 1. Projeto no Firebase
1. Em [console.firebase.google.com](https://console.firebase.google.com), crie um projeto (ex.: `anjinho-interpet`).
2. **Authentication → Começar → E-mail/senha → Ativar.**
3. **Firestore Database → Criar banco** → modo de produção → região `southamerica-east1` (São Paulo).
4. **Storage → Começar.** O Storage pede o **plano Blaze** (pago por uso). A cota gratuita cobre bem esse volume de fotos. Vale criar um alerta de orçamento de R$ 10 em *Uso e faturamento*, por segurança.
5. **Configurações do projeto → Seus apps → Web (`</>`)** → registre o app e copie o bloco `firebaseConfig`.

### 2. Projeto no computador
```bash
npm install
cp .env.example .env.local     # no Windows: copy .env.example .env.local
```
Preencha o `.env.local` com os valores do `firebaseConfig` e rode:
```bash
npm run dev
```

### 3. Regras de segurança
As regras estão em `firestore.rules` e `storage.rules`. Publique pelo terminal:
```bash
npm install -g firebase-tools
firebase login
firebase use --add            # escolha o projeto criado
firebase deploy --only firestore:rules,storage
```
Ou copie e cole o conteúdo de cada arquivo na aba **Regras** do Firestore e do Storage no console.
> A regra do Storage consulta o Firestore para saber se a pessoa é admin. Na primeira publicação, o Firebase pede para autorizar essa consulta. Aceite.

### 4. Primeiro administrador
1. **Authentication → Adicionar usuário** com o seu e-mail e uma senha.
2. Entre no sistema uma vez (o perfil é criado como vendedora).
3. No console, abra **Firestore → usuarios → (seu documento)** e troque `papel` para `admin`.
4. Recarregue a página. A partir daí, use a tela **Equipe** para os outros.

### 5. Equipe
Para cada pessoa: crie o usuário em **Authentication → Adicionar usuário**, mande o e-mail e a senha para ela, e depois do primeiro login ajuste o nome e o papel na tela **Equipe**. A própria pessoa pode trocar a senha em "Esqueci minha senha".

### 6. Publicar
```bash
npm run deploy     # gera o build e publica no Firebase Hosting
```
O endereço fica como `https://anjinho-interpet.web.app`. Dá para ligar um domínio próprio em **Hosting → Adicionar domínio personalizado** (ex.: `anjinho.interpetfuneraria.com.br`).

### 7. Publicar no GitHub Pages (alternativa ao Firebase Hosting)
O workflow `.github/workflows/deploy.yml` faz o build e publica sozinho a cada push na `main`.
1. **Settings → Pages → Build and deployment → Source:** escolha **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → New repository secret:** crie os 6 secrets com os mesmos nomes e valores do `.env.local` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
3. Faça um push (ou rode o workflow em **Actions → Publicar no GitHub Pages → Run workflow**).
4. No Firebase, em **Authentication → Configurações → Domínios autorizados**, adicione `interplanonlinemkt-ui.github.io`. Sem isso, o "Esqueci minha senha" e outros fluxos de login reclamam do domínio.

O site fica em `https://interplanonlinemkt-ui.github.io/NOME-DO-REPO/`. A subpasta é preenchida sozinha pelo workflow (`VITE_BASE`).

## Estrutura

```
src/
├── firebase.js            conexão com o Firebase (lê o .env.local)
├── data.js                todas as leituras e gravações no banco e no Storage
├── constants.js           etapas, espécies, papéis, limites de foto
├── auth.jsx               login e perfil
├── pedidos.jsx            lista em tempo real e avisos de pedido novo
├── util.js                datas, máscara de telefone, WhatsApp
├── styles.css             visual (cores da Interpet no topo do arquivo)
├── components/            Layout, CartaoPedido, CamposPedido, Arte, Icon
└── pages/                 Login, Painel, NovoPedido, Pedido, Equipe
```

**Visual:** segue o padrão das LPs da Interpet (paleta leve 60-30-10). Os tokens no topo do `src/styles.css` têm os mesmos nomes e valores do CSS da LP de Planos: `--ip-lilac` #A78CC1, `--ip-lilac-deep` #6E4F9A (texto na cor da marca), `--ip-teal` #13BECF (botões de ação, sempre com texto escuro `--ip-btn-ink`). Fonte: Heebo em todo o sistema. Mudou algo na LP? Copie o mesmo valor para cá.

**Logo e favicons** (pasta `public/`): `logo-interpet.svg` (cabeçalho e login; no celular aparece o símbolo redondo), `simbolo-interpet.png` (polaroid do login), `favicon.ico`, `favicon-32.png`, `icon-512.png` (também usado nos avisos do navegador) e `apple-touch-icon.png` (atalho no iPhone).
**Mudar etapas, espécies ou limites de foto:** `src/constants.js`.

## Banco de dados

```
usuarios/{uid}      nome, email, papel (vendedora | producao | admin), tutorialVisto
pedidos/{id}        codigo, numero, status, tutor{nome, telefone},
                    pet{nome, especie, especieOutro},
                    produtos{anjinho, mural}, muralNoMemorial, entregaPrevista,
                    observacoes, fotos[{caminho, url, nome, tamanho}],
                    arteFinal{link, por, em},
                    criadoPor{uid, nome}, criadoEm, atualizadoEm, datas{etapa: data},
                    historico[{acao, status, texto, por, em}]
config/contador     ultimo (número do último pedido)
```
Fotos: `Storage → pedidos/{id do pedido}/foto-1-....jpg`, no tamanho original.
