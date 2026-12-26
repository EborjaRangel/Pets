# PetLink

Webapp municipal gratuita para registrar perros y gatos de residentes de la Alcaldía Coyoacán, imprimir el carnet y coordinar la búsqueda comunitaria si una mascota se pierde.

## Requisitos

- Node.js 20+
- PostgreSQL 18 en `localhost:5432`
- Token público de Mapbox en `.env.local`

## Arranque

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Cuentas de demostración

- Alcaldía: `admin@coyoacan.gob.mx` / `Admin123!`
- Dueña: `ana@ejemplo.mx` / `Dueno123!`
- Dueño: `luis@ejemplo.mx` / `Dueno123!`
- Dueña: `maria@ejemplo.mx` / `Dueno123!`

El registro solo acepta códigos postales y colonias de Coyoacán. El ciudadano no paga el servicio.
