# Landing Page de Vendas

MVP de landing page de vendas para lancamento pago, em pt-BR, pronto para deploy no Render.

## Rodando localmente

```bash
npm install
npm start
```

Abra `http://localhost:3000`.

## Endpoints

- `GET /api/health`: status da aplicacao
- `GET /api/leads`: lista os leads em memoria
- `POST /api/leads`: recebe leads do formulario

## Deploy no Render

1. Crie um novo Web Service apontando para este repositorio.
2. O Render pode usar o `render.yaml` automaticamente.
3. O comando de inicializacao e `npm start`.

## Observacao

Os leads ficam em memoria. Ao reiniciar a aplicacao, os registros sao limpos.
