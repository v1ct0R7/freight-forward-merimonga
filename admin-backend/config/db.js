import { Sequelize } from "sequelize";
import mysql from "mysql2/promise";
import "dotenv/config";

const DB_NAME = process.env.DB_NAME || "freight_forward";
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_SSL = process.env.DB_SSL === "true";

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: "mysql",
  dialectOptions: DB_SSL ? { ssl: {} } : {},
  logging: false,
});

// creates the database if it does not exist, connects, and creates missing tables
// (sync() without alter/force never touches tables that already exist)
const connectDB = async () => {
  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      ...(DB_SSL ? { ssl: {} } : {}),
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await connection.end();

    await sequelize.authenticate();
    await sequelize.sync();
    console.log("MySQL connected:", DB_NAME);
  } catch (error) {
    console.log("Database connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
