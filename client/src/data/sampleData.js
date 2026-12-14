// SAMPLE DATA - replace with the admin-backend lists (/api/company/list, /api/driver/list, ...)
// Nothing in here is a real company, person or phone number.

export const companies = [
  { id: 1, name: "Adria Shembull", email: "info@adria.example", phone: "+355 60 000 0001", address: "Rruga e Durrësit, Tiranë" },
  { id: 2, name: "Iliria Shembull", email: "info@iliria.example", phone: "+355 60 000 0002", address: "Lagjja 4, Durrës" },
  { id: 3, name: "Jugu Shembull", email: "info@jugu.example", phone: "+355 60 000 0003", address: "Skela, Vlorë" },
]

export const drivers = [
  { id: 1, name: "Shoferi A", phone: "+355 60 000 0011", email: "a@drivers.example", company: "Adria Shembull" },
  { id: 2, name: "Shoferi B", phone: "+355 60 000 0012", email: "b@drivers.example", company: "Adria Shembull" },
  { id: 3, name: "Shoferi C", phone: "+355 60 000 0013", email: "c@drivers.example", company: "Iliria Shembull" },
  { id: 4, name: "Shoferi D", phone: "+355 60 000 0014", email: "d@drivers.example", company: "Jugu Shembull" },
  { id: 5, name: "Shoferi E", phone: "+355 60 000 0015", email: "e@drivers.example", company: "Jugu Shembull" },
]

export const workers = [
  { id: 1, name: "Punonjësi A", email: "a@workers.example", isActive: true },
  { id: 2, name: "Punonjësi B", email: "b@workers.example", isActive: true },
  { id: 3, name: "Punonjësi C", email: "c@workers.example", isActive: false },
]

export const customers = [
  { id: 1, name: "Klienti A", email: "a@clients.example" },
  { id: 2, name: "Klienti B", email: "b@clients.example" },
  { id: 3, name: "Klienti C", email: "c@clients.example" },
  { id: 4, name: "Klienti D", email: "d@clients.example" },
]

// progress = how much of the route is done, in percent
export const orders = [
  { id: 1041, customer: "Klienti A", from: "Durrës", to: "Prishtinë", driver: "Shoferi A", status: "onRoad", progress: 68, eta: "14:20" },
  { id: 1042, customer: "Klienti B", from: "Tiranë", to: "Korçë", driver: "Shoferi B", status: "late", progress: 41, eta: "16:05" },
  { id: 1043, customer: "Klienti C", from: "Vlorë", to: "Shkodër", driver: "Shoferi D", status: "onRoad", progress: 22, eta: "17:40" },
  { id: 1044, customer: "Klienti A", from: "Fier", to: "Tiranë", driver: null, status: "waiting", progress: 0, eta: null },
  { id: 1045, customer: "Klienti D", from: "Elbasan", to: "Durrës", driver: null, status: "waiting", progress: 0, eta: null },
  { id: 1040, customer: "Klienti B", from: "Tiranë", to: "Vlorë", driver: "Shoferi C", status: "done", progress: 100, eta: null },
]
