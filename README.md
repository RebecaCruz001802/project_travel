# Chihuahueños – Project (API)

API en **NestJS** + **PostgreSQL** (Docker) + **AWS S3** para la venta de boletos de autobús.

## Ejecutar en desarrollo
1. Copia `.env.example` como `.env` y llena los valores.
2. `docker compose up -d db` (levanta solo la base de datos)
3. `npm install`
4. `npm run start:dev`
5. Abre http://localhost:4000/api (Swagger)

## Levantar todo con Docker (API + Front + BD)
Con la carpeta `chihuahuenos-front` al lado de esta: `docker compose up --build`
