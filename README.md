# Encurtador de Links — Firebase

Aplicação web de encurtamento de links desenvolvida em contexto educacional (ProEducador), com React no front-end e Firebase/Firestore para persistência dos links.

## Tecnologias

- React + Vite
- Firebase e Cloud Firestore (`src/firebase.js`)
- ESLint

## Como executar

```bash
npm install
npm run dev
```

> A configuração do Firebase deve ser definida no projeto antes do uso.

## Estrutura

- `src/` — código da aplicação (inclui `firebase.js`)
- `public/` — arquivos públicos
- `index.html` — página principal
- `vite.config.js` — configuração do Vite
- `firestore.rules` — regras do Firestore
