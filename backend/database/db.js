import { ConnectionError, Sequelize } from "sequelize";
import mysql2 from "mysql2";
import "dotenv/config";

// the one database that the admin, client and driver backends share
export const DB_NAME = process.env.DB_NAME || "freight_forward";
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_SSL = process.env.DB_SSL === "true";

// MySQL 8 sends a key for the password check. On this computer nobody can stand in between,
// so it is accepted; a database on the internet must use DB_SSL=true.
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(DB_HOST);
const security = DB_SSL ? { ssl: {} } : isLocal ? { allowPublicKeyRetrieval: true } : {};

// connection settings without the database name (migrate.js uses them to create the database)
export const connectionOptions = {
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  ...security,
};

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: "mysql",
  dialectModule: mysql2, // Vercel only packs what is imported by name
  dialectOptions: { ...security, connectTimeout: 5000 },
  // A cloud database sometimes misses the first connection. Only errors from before the query
  // was sent are tried again, so nothing can be saved twice.
  retry: { max: 3, match: [ConnectionError, /closed state/] },
  logging: false,
});

// the tables are created by the migrations (npm run migrate), here we only connect
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connected:", DB_NAME);
  } catch (error) {
    console.log("Database connection failed:", error.message);
    // on Vercel the next request simply connects again
    if (!process.env.VERCEL) process.exit(1);
  }
};

export default connectDB;
