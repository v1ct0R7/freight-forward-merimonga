import express from "express";
import { trackShipment } from "../controllers/shipmentController.js";
import { searchPlaces } from "../controllers/placeController.js";

const publicRouter = express.Router();

publicRouter.get("/tracking/:number", trackShipment);
publicRouter.get("/geocode", searchPlaces);

// There are no prices yet. The main page uses its own rules for the weight and shows
// "quote on request" instead of a price. Return rateCards, surcharges... here to add prices.
publicRouter.get("/config/modes", (req, res) => res.json({}));
publicRouter.get("/quotes", (req, res) => res.json({ items: [] }));

export default publicRouter;
