import crypto from "crypto";
import { sequelize } from "../../database/db.js";
import shipmentModel from "../../database/models/shipmentModel.js";
import orderModel from "../../database/models/orderModel.js";
import documentModel from "../../database/models/documentModel.js";
import ApiError from "../utils/apiError.js";
import readShipment from "../utils/readShipment.js";

const includeOrders = { model: orderModel, attributes: ["id", "pickedUpAt", "deliveredAt"] };

// what happened to the shipment until now, from the dates of its orders
const getEvents = (shipment) => {
  const event = (at, status, place) => ({ at, status, place, noteKey: null, timeZone: "Europe/Tirane" });
  const times = (key) => shipment.Orders.map((o) => o[key]).filter(Boolean).sort((a, b) => a - b);

  const events = [event(shipment.createdAt, "confirmed", shipment.origin)];
  const pickedUp = times("pickedUpAt");
  if (pickedUp.length) events.push(event(pickedUp[0], "picked_up", shipment.origin));
  if (shipment.status === "delivered") {
    events.push(event(times("deliveredAt").at(-1), "delivered", shipment.destination));
  }
  return events;
};

// the format the main page expects
const serializeShipment = (shipment) => {
  const { packages } = shipment;
  const party = ({ company, contact, city, country }) => ({ company, contact, city, country });
  const events = getEvents(shipment);
  const grossKg = packages.reduce((sum, p) => sum + p.weight * p.quantity, 0);

  return {
    id: String(shipment.id),
    number: shipment.number,
    mode: shipment.mode,
    service: shipment.service,
    status: shipment.status,
    origin: shipment.origin,
    destination: shipment.destination,
    stops: [shipment.origin, shipment.destination],
    createdAt: shipment.createdAt,
    readyDate: shipment.readyDate,
    pieces: packages.reduce((sum, p) => sum + p.quantity, 0),
    grossKg: String(Math.round(grossKg * 100) / 100),
    packages,
    events,
    lastUpdate: events.at(-1).at,
    parties: { sender: party(shipment.sender), receiver: party(shipment.receiver) },
    documents: (shipment.Documents || []).map(({ id, kind, name, size }) => ({ id: String(id), kind, name, size })),
    // not known yet: there are no prices and no live position
    eta: null,
    position: null,
    total: null,
    currency: "EUR",
    contact: null,
  };
};

// a free tracking number, random so nobody can guess the numbers of the others
const newNumber = async () => {
  for (;;) {
    const digits = String(crypto.randomInt(1000000)).padStart(6, "0");
    const number = `DRG-${new Date().getFullYear()}-${digits}`;
    if (!(await shipmentModel.findOne({ where: { number }, attributes: ["id"] }))) return number;
  }
};

// The customer sends the form: save the shipment, and its packages as orders for the worker.
const createShipment = async (req, res) => {
  const { values } = req.body || {};
  const { shipment, orders } = readShipment(values);
  const documentIds = (Array.isArray(values.parties.documents) ? values.parties.documents : [])
    .map(Number)
    .filter(Number.isInteger);

  // the same request sent again gets the shipment that was already saved
  const key = req.get("Idempotency-Key");
  const requestKey = key ? `${req.user.id}:${key}`.slice(0, 255) : null;
  const findSaved = () => requestKey && shipmentModel.findOne({ where: { requestKey } });

  let saved = await findSaved();
  if (!saved) {
    try {
      const number = await newNumber();
      saved = await sequelize.transaction(async (t) => {
        const created = await shipmentModel.create(
          { ...shipment, number, requestKey, userId: req.user.id },
          { transaction: t },
        );
        await orderModel.bulkCreate(
          orders.map((order) => ({ ...order, userId: req.user.id, shipmentId: created.id })),
          { transaction: t },
        );
        await documentModel.update(
          { shipmentId: created.id },
          { where: { id: documentIds, userId: req.user.id, shipmentId: null }, transaction: t },
        );
        return created;
      });
    } catch (error) {
      // sent twice at the same moment
      if (error.name !== "SequelizeUniqueConstraintError") throw error;
      saved = await findSaved();
      if (!saved) throw error;
    }
  }

  res.status(201).json({ shipmentId: String(saved.id), number: saved.number });
};

// list with search, filters, sorting and pages
const listShipments = async (req, res) => {
  const { q, status, mode, from, to, sort = "-createdAt" } = req.query;

  const shipments = await shipmentModel.findAll({
    where: { userId: req.user.id },
    include: [includeOrders],
    order: [["id", "DESC"]],
  });

  let items = shipments.map(serializeShipment);
  if (q) {
    const search = String(q).toLowerCase();
    items = items.filter((s) =>
      [s.number, s.origin.city, s.destination.city].some((x) => x.toLowerCase().includes(search)),
    );
  }
  if (status) items = items.filter((s) => String(status).split(",").includes(s.status));
  if (mode) items = items.filter((s) => s.mode === mode);
  const day = (s) => s.createdAt.toISOString().slice(0, 10);
  if (from) items = items.filter((s) => day(s) >= from);
  if (to) items = items.filter((s) => day(s) <= to);

  const direction = String(sort).startsWith("-") ? -1 : 1;
  const value = String(sort).endsWith("number") ? (s) => s.number : (s) => s.createdAt.toISOString();
  items.sort((a, b) => value(a).localeCompare(value(b)) * direction);

  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
  res.json({
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize,
  });
};

const getShipment = async (req, res) => {
  const shipment = await shipmentModel.findOne({
    where: { id: Number(req.params.id) || 0, userId: req.user.id },
    include: [includeOrders, documentModel],
  });
  if (!shipment) throw new ApiError(404, "not_found");
  res.json(serializeShipment(shipment));
};

// public tracking by number: only the status and the cities, no names or addresses
const trackShipment = async (req, res) => {
  const shipment = await shipmentModel.findOne({
    where: { number: String(req.params.number).trim().toUpperCase() },
    include: [includeOrders],
  });
  if (!shipment) throw new ApiError(404, "not_found");

  const cityOnly = ({ city, country, lat, lng }) => ({
    city,
    country,
    lat: Math.round(lat * 100) / 100,
    lng: Math.round(lng * 100) / 100,
  });
  const { number, mode, status, origin, destination, eta, position, events, lastUpdate } = serializeShipment(shipment);
  res.json({
    number,
    mode,
    status,
    origin: cityOnly(origin),
    destination: cityOnly(destination),
    stops: [cityOnly(origin), cityOnly(destination)],
    eta,
    position,
    lastUpdate,
    events: events.map((e) => ({ ...e, place: cityOnly(e.place) })),
  });
};

export { createShipment, listShipments, getShipment, trackShipment };
