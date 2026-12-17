# FocusFlow frontend

The React 19 frontend is built with Vite and React Router. See the [root README](../README.md) for complete local setup instructions, PostgreSQL schema setup, API configuration, and available features.

## Development

```powershell
npm install
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` to point to the Express API. It defaults to `http://localhost:5000/api`.

## Validation

```powershell
npm run lint
npm run build
```
