# Sa Gatonera – Frontend

Aplicació web d'adopció de gats de Sa Gatonera, una associació de Blanes dedicada a la protecció i cura dels gats. Inclou una àrea pública per consultar els gats en adopció i un _backoffice_ per a la gestió interna de l'associació. Forma part d'un Treball Final de Màster (Màster universitari en Desenvolupament de Llocs i Aplicacions Web, UOC).

Aquest repositori conté només el frontend. L'API és en un repositori independent: `sa-gatonera-backend`.

## Tecnologies

- Angular
- TypeScript
- SCSS
- Server-Side Rendering (SSR)

## Requisits

- Node.js 24 (versió 24.15 o superior)
- npm
- El backend en funcionament (vegeu el README de `sa-gatonera-backend`)

## Posada en marxa

1. Instal·lar les dependències:

   ```bash
   npm install
   ```

2. Comprovar que l'adreça de l'API a `src/environments/environment.development.ts` apunta al backend:

   ```text
   http://localhost:3000/api
   ```

3. Iniciar el servidor de desenvolupament:

   ```bash
   npm start
   ```

L'aplicació estarà disponible a `http://localhost:4200`. El _backoffice_ és a `http://localhost:4200/admin/login`. Cal un usuari creat al backend (vegeu el `README` del backend).

Per permetre la comunicació entre el frontend i el backend, la variable `FRONTEND_URL` del fitxer `.env` del backend ha de contenir `http://localhost:4200`.

En local pot aparèixer l'avís `Missing Netlify-specific environment variable`. És normal, perquè aquestes variables només existeixen a Netlify.

## Comandes disponibles

| Comanda         | Descripció                                                      |
| --------------- | --------------------------------------------------------------- |
| `npm start`     | Inicia el servidor de desenvolupament (equivalent a `ng serve`) |
| `npm run build` | Compila l'aplicació (equivalent a `ng build`)                   |
| `npm test`      | Executa els tests (equivalent a `ng test`)                      |

## Desplegament

Desplegat a Netlify amb la configuració de `netlify.toml`, que també redirigeix `/api` i `/uploads` al backend.
