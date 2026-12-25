// Creates the database if it does not exist and runs every migration that has not run yet.
// Run it with: npm run migrate (npm run dev and npm run start:* also run it automatically).
//
// To change the database, add a new file in ./migrations with the next number.
// Never edit a migration that the others have already run.
import fs from "fs/promises";
import mysql from "mysql2/promise";
import { DB_NAME, connectionOptions, sequelize } from "./db.js";

const folder = new URL("./migrations/", import.meta.url);

const migrate = async () => {
  const connection = await mysql.createConnection(connectionOptions);

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);

    // only one migration at a time, even if the three backends start together
    const [[lock]] = await connection.query("SELECT GET_LOCK('freight_forward_migrate', 60) AS ok");
    if (lock.ok !== 1) throw new Error("Another migration is still running");

    await sequelize.query(
      "CREATE TABLE IF NOT EXISTS `migrations` (`name` VARCHAR(255) PRIMARY KEY, `ranAt` DATETIME NOT NULL)",
    );
    const [rows] = await sequelize.query("SELECT `name` FROM `migrations`");
    const done = new Set(rows.map((row) => row.name));

    const files = (await fs.readdir(folder)).filter((file) => file.endsWith(".js")).sort();
    const pending = files.filter((file) => !done.has(file));

    for (const file of pending) {
      const { up } = await import(new URL(file, folder));
      await up(sequelize.getQueryInterface());
      await sequelize.query("INSERT INTO `migrations` (`name`, `ranAt`) VALUES (?, NOW())", {
        replacements: [file],
      });
      console.log("Migrated:", file);
    }

    console.log(pending.length ? "Database is ready:" : "Database is up to date:", DB_NAME);
  } finally {
    // closing the connection also releases the lock
    await connection.end();
    await sequelize.close();
  }
};

migrate().catch((error) => {
  console.log("Migration failed:", error.message);
  process.exit(1);
});
