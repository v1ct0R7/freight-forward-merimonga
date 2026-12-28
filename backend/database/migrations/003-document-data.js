import { DataTypes } from "sequelize";

// The uploaded file is kept in the database: a server like Vercel has no disk to save it on,
// and this way the three backends can all read it.
export const up = async (db) => {
  const columns = await db.describeTable("documents");
  if (!columns.data) await db.addColumn("documents", "data", { type: DataTypes.BLOB("medium"), allowNull: true });
};
