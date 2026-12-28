# Freight Forward (Merimonga)

- Contributor Deivi
- Contributor Elvis
- Contributor Juri

## How it works

1. The **customer** registers on the main page and sends an order: pick up, drop off, weight and dimensions.
2. The **worker** sees the packages in the panel, puts them in containers with drag and drop and assigns each container to a company or a driver.
3. The **driver** sees the containers with the pick up and drop off addresses, and marks every order as picked up and delivered.
4. The customer follows the status on the main page. The **main admin** sees and manages everything.

## Folders

| Folder | What it is | Runs on |
|---|---|---|
| `klienti` | main page (customers) | http://localhost:5000 |
| `admin` | admin dashboard and worker panel | http://localhost:5001 |
| `driver-web-app` | driver app | http://localhost:7777 |
| `backend/client` | backend of the main page | http://localhost:4001 |
| `backend/admin` | backend of the admin and the worker | http://localhost:4000 |
| `backend/driver` | backend of the driver | http://localhost:4002 |
| `backend/database` | connection, models and migrations, shared by the three backends | |

## Start

You need Node 22 and a MySQL database (TiDB Cloud works too).

The first time, in the main folder of the project:

```bash
npm run install:all                       # installs the packages of every part
cp backend/.env.example backend/.env      # then write the database password and the secrets (SMTP_* sends the "forgot password" emails)
```

Every other time, one command starts the three backends and the three frontends (Ctrl+C stops them all):

```bash
npm run dev
```

It also creates / updates the database. To start only one part, run `npm run dev` inside its folder.

The main admin logs in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`, and creates the companies, drivers and workers.

## Database

`npm run migrate` (inside `backend`) creates the database and the tables. It also runs by itself before `npm run dev` and `npm run start:*`. It never deletes data, and remembers in the `migrations` table what it has already done.

To change the database:

1. add a file in `backend/database/migrations` with the next number, for example `003-add-price.js`
2. change the model in `backend/database/models`
3. push both, the others get the change the next time they start the backend

Never edit a migration that others have already run.

| Table | What is saved |
|---|---|
| `users`, `addresses` | customers and their address book |
| `shipments` | one request of a customer: pick up, drop off, sender, receiver |
| `orders` | the packages of a shipment, this is what the worker puts in containers |
| `documents` | files uploaded with a shipment (the file itself is in the `data` column, up to 4 MB) |
| `containers` | containers, and the company or driver they are assigned to |
| `companies`, `drivers`, `workers` | accounts created by the admin |

## Publish

The three backends are published separately, all with `backend` as the root folder and the same database settings. Start commands: `npm run start:admin`, `npm run start:client`, `npm run start:driver`. Set `NODE_ENV=production` and `ADMIN_URL`, `CLIENT_URL`, `DRIVER_URL`.
