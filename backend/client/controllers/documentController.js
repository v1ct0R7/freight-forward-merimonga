import fs from "fs/promises";
import { fileURLToPath } from "url";
import crypto from "crypto";
import multer from "multer";
import documentModel from "../../database/models/documentModel.js";
import ApiError from "../utils/apiError.js";
import { text } from "../utils/text.js";

const folder = new URL("../../uploads/", import.meta.url);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 10 * 1024 * 1024 },
});

// the real type comes from the first bytes, the name can lie
const getExtension = (buffer) => {
  const start = buffer.subarray(0, 4).toString("hex");
  if (start === "25504446") return "pdf";
  if (start === "89504e47") return "png";
  if (start.startsWith("ffd8ff")) return "jpg";
  return null;
};

// saves the file in backend/uploads and its details in the database
const addDocument = async (req, res) => {
  const extension = req.file && getExtension(req.file.buffer);
  if (!extension) throw new ApiError(422, "file_type");

  const fileName = `${crypto.randomUUID()}.${extension}`;
  await fs.mkdir(folder, { recursive: true });
  await fs.writeFile(fileURLToPath(new URL(fileName, folder)), req.file.buffer);

  const document = await documentModel.create({
    userId: req.user.id,
    kind: text(req.body.kind) || "invoice",
    // multer reads file names as latin1, this keeps ë and ç
    name: text(Buffer.from(req.file.originalname, "latin1").toString("utf8")) || fileName,
    size: req.file.size,
    fileName,
  });
  res.status(201).json({
    id: String(document.id),
    kind: document.kind,
    name: document.name,
    size: document.size,
  });
};

export { addDocument };
