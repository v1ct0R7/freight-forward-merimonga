import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { smooth, clamp01, span } from './progress'

export { span }

/*
 * Procedural low-poly world for the landing hero. Every object is built here from
 * boxes and cylinders: no external models, textures or fonts (see ASSETS.md).
 * Units are metres. The truck faces +x; the wireframe wipe moves along +x.
 */

export const PALETTE = {
  skyTop: '#3d4043',
  skyMid: '#686a6c',
  horizon: '#c49a7e',
  ink: '#121416',
  ground: '#3a3d40',
  apron: '#55585b',
  water: '#2b3238',
  quay: '#7b7e80',
  cab: '#dcdedf',
  trailer: '#c6c9cb',
  chassis: '#1c1e20',
  tyre: '#141516',
  glass: '#23272b',
  light: '#ffe8d2',
  crane: '#b4552a',
  building: '#8f9294',
  roof: '#5c5f62',
  plane: '#e4e6e7',
  wire: '#e9ecee',
  signal: '#ff6a2b',
}

const CONTAINER_COLORS = ['#7a4a3a', '#4f5b66', '#8c8f91', '#6b7b6e', '#3e4650', '#b7b9ba', '#5d4a44', '#9a6b4f', '#46525c', '#d0642c']

/** Small deterministic random so the world (and its stills) never changes between builds. */
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Collects coloured parts, then merges them into one mesh plus one set of edges. */
class Builder {
  constructor() {
    this.solids = []
    this.edges = []
  }

  add(geometry, color, matrix, { edges = true, edgeAngle = 25 } = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    g.deleteAttribute('uv')
    const c = new THREE.Color(color)
    const count = g.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.applyMatrix4(matrix)
    this.solids.push(g)
    if (edges) {
      const e = new THREE.EdgesGeometry(geometry, edgeAngle)
      e.applyMatrix4(matrix)
      this.edges.push(e)
    }
    return this
  }

  box(w, h, d, x, y, z, color, opts = {}) {
    const m = new THREE.Matrix4().makeTranslation(x, y + h / 2, z)
    if (opts.rotY) m.multiply(new THREE.Matrix4().makeRotationY(opts.rotY))
    return this.add(new THREE.BoxGeometry(w, h, d), color, m, opts)
  }

  cylinder(r, len, x, y, z, color, axis = 'z', segments = 10, opts = {}) {
    const g = new THREE.CylinderGeometry(r, r, len, segments)
    const m = new THREE.Matrix4().makeTranslation(x, y, z)
    if (axis === 'z') m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))
    if (axis === 'x') m.multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2))
    return this.add(g, color, m, opts)
  }

  build() {
    const solid = this.solids.length ? mergeGeometries(this.solids) : new THREE.BufferGeometry()
    const edges = this.edges.length ? mergeGeometries(this.edges) : new THREE.BufferGeometry()
    this.solids.forEach((g) => g.dispose())
    this.edges.forEach((g) => g.dispose())
    return { solid, edges }
  }
}

/** Articulated truck: cab and 13.6 m curtain-side trailer. Origin at the middle, wheels on y=0. */
function buildTruck() {
  const b = new Builder()
  // Trailer (13.6 m long, 2.55 m wide, 2.7 m high body on a 1.2 m deck)
  b.box(13.6, 2.7, 2.55, -2.2, 1.25, 0, PALETTE.trailer)
  b.box(13.6, 0.25, 2.4, -2.2, 1.0, 0, PALETTE.chassis)
  // Trailer wheels: three axles at the back
  for (const x of [-7.4, -6.1, -4.8]) {
    for (const z of [-1.05, 1.05]) b.cylinder(0.5, 0.42, x, 0.5, z, PALETTE.tyre, 'z', 12)
  }
  // Landing legs
  b.box(0.15, 0.9, 0.15, 2.2, 0.1, -1, PALETTE.chassis, { edges: false })
  b.box(0.15, 0.9, 0.15, 2.2, 0.1, 1, PALETTE.chassis, { edges: false })
  // Tractor chassis
  b.box(5.6, 0.45, 1.1, 5.9, 0.7, 0, PALETTE.chassis)
  // Cab: body, roof fairing, windscreen, bumper
  b.box(2.3, 2.5, 2.5, 7.5, 1.15, 0, PALETTE.cab)
  b.box(1.9, 0.7, 2.4, 7.3, 3.65, 0, PALETTE.cab)
  b.box(0.08, 1.05, 2.2, 8.67, 2.35, 0, PALETTE.glass, { edges: false })
  b.box(0.9, 0.9, 0.05, 7.9, 2.35, 1.26, PALETTE.glass, { edges: false })
  b.box(0.9, 0.9, 0.05, 7.9, 2.35, -1.26, PALETTE.glass, { edges: false })
  b.box(0.3, 0.55, 2.5, 8.6, 0.55, 0, PALETTE.chassis)
  // Fuel tank and tractor wheels
  b.cylinder(0.32, 1.3, 6.1, 0.85, 1.05, PALETTE.trailer, 'x', 10)
  for (const x of [8.0, 4.6, 3.3]) {
    for (const z of [-1.05, 1.05]) b.cylinder(0.5, 0.42, x, 0.5, z, PALETTE.tyre, 'z', 12)
  }
  return b.build()
}

function addContainer(b, x, y, z, len, color, rotY = 0) {
  b.box(len, 2.59, 2.44, x, y, z, color, { rotY })
}

/** Terminal: container blocks, gantry cranes, a quay with a ship, a warehouse with docks, an apron with a plane. */
function buildWorld() {
  const b = new Builder()
  const rand = rng(1309)

  // Paved terminal area and quay
  b.box(150, 0.2, 92, 70, -0.2, -38, PALETTE.apron, { edges: false })
  b.box(150, 2.0, 6, 70, -2, -84, PALETTE.quay)

  // Container blocks
  for (let bx = 0; bx < 6; bx++) {
    for (let row = 0; row < 14; row++) {
      if (row === 7) continue
      const x = 36 + bx * 15
      const z = -14 - row * 2.7
      const h = 1 + Math.floor(rand() * 4)
      for (let level = 0; level < h; level++) {
        const color = CONTAINER_COLORS[Math.floor(rand() * CONTAINER_COLORS.length)]
        addContainer(b, x, level * 2.6, z, 12.19, color)
      }
    }
  }

  // Ship alongside the quay, loaded with containers
  b.box(150, 9, 22, 85, -6, -99, '#2f3a42')
  b.box(150, 1, 22, 85, 3, -99, '#5a2f28', { edges: false })
  b.box(14, 14, 18, 150, 4, -99, '#d8dadb')
  b.box(10, 3, 16, 150, 18, -99, '#2b2f33')
  for (let bay = 0; bay < 9; bay++) {
    for (let row = 0; row < 7; row++) {
      const h = 2 + Math.floor(rand() * 4)
      for (let level = 0; level < h; level++) {
        addContainer(b, 32 + bay * 13.2, 4 + level * 2.6, -91.5 - row * 2.5, 12.19, CONTAINER_COLORS[Math.floor(rand() * CONTAINER_COLORS.length)])
      }
    }
  }

  // Ship-to-shore gantry cranes
  for (const x of [50, 85, 120]) {
    for (const z of [-78, -88]) {
      b.box(1.2, 42, 1.2, x - 8, 0, z, PALETTE.crane)
      b.box(1.2, 42, 1.2, x + 8, 0, z, PALETTE.crane)
    }
    b.box(18, 2, 14, x, 40, -83, PALETTE.crane)
    b.box(3, 2.4, 70, x, 42, -100, PALETTE.crane)
    b.box(4, 3, 4, x, 37, -95, '#2b2f33')
  }

  // Warehouse with loading docks facing +z
  b.box(40, 10, 24, -30, 0, -34, PALETTE.building)
  b.box(40.6, 0.6, 24.6, -30, 10, -34, PALETTE.roof, { edges: false })
  for (let i = 0; i < 6; i++) {
    b.box(3.2, 3.6, 0.2, -46 + i * 6.4, 1.2, -21.95, '#2b2f33', { edges: false })
    b.box(3.8, 1.2, 2.2, -46 + i * 6.4, 0, -20.8, '#6c6f71')
  }

  // Apron with a cargo plane and air containers (ULDs)
  b.box(90, 0.2, 80, -120, -0.2, -50, PALETTE.apron, { edges: false })
  const px = -125
  const pz = -45
  b.cylinder(3.0, 44, px, 4.2, pz, PALETTE.plane, 'x', 14)
  b.add(new THREE.ConeGeometry(3.0, 7, 14), PALETTE.plane, new THREE.Matrix4().makeTranslation(px + 25.5, 4.2, pz).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)))
  b.add(new THREE.ConeGeometry(3.0, 9, 14), PALETTE.plane, new THREE.Matrix4().makeTranslation(px - 26.5, 4.9, pz).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)))
  b.box(12, 0.6, 52, px + 2, 3.2, pz, PALETTE.plane)
  b.box(5, 0.4, 18, px - 26, 5.6, pz, PALETTE.plane)
  b.box(6, 9, 0.5, px - 27, 5.6, pz, PALETTE.plane)
  for (const z of [pz - 11, pz + 11]) b.cylinder(1.3, 5, px + 4, 2.1, z, '#9fa3a6', 'x', 12)
  b.box(0.6, 1.4, 0.6, px + 18, 0, pz, PALETTE.chassis, { edges: false })
  b.box(0.6, 1.4, 4, px - 1, 0, pz, PALETTE.chassis, { edges: false })
  for (let i = 0; i < 6; i++) b.box(3.2, 1.6, 2.4, px + 18 + i * 3.8, 0, pz + 12, i % 3 === 0 ? '#8c8f91' : '#b7b9ba')

  // A few parked trucks and trailers along the gate road
  for (let i = 0; i < 5; i++) b.box(13.6, 2.7, 2.55, 2 + i * 16, 1.25, -8.5, i % 2 ? PALETTE.trailer : '#9fa3a6')

  return b.build()
}

function buildGround() {
  const ground = new THREE.PlaneGeometry(2400, 2400, 1, 1)
  ground.rotateX(-Math.PI / 2)
  const water = new THREE.PlaneGeometry(1600, 600, 1, 1)
  water.rotateX(-Math.PI / 2)
  water.translate(70, -1.2, -390)
  return { ground, water }
}

/** Routes that start scattered over the map and merge into one line (last part of the hero). */
function buildRoutes() {
  const rand = rng(77)
  const merge = new THREE.Vector3(175, 0.4, -20)
  const end = new THREE.Vector3(520, 0.4, -20)
  const routes = []
  for (let i = 0; i < 9; i++) {
    const a = i / 9
    const start = new THREE.Vector3(-140 + rand() * 120, 0.4, -170 + a * 300)
    const mid = new THREE.Vector3(40 + rand() * 60, 0.4, -120 + a * 220)
    const curve = new THREE.CatmullRomCurve3([start, mid, merge])
    routes.push(new THREE.BufferGeometry().setFromPoints(curve.getPoints(120)))
  }
  const main = new THREE.BufferGeometry().setFromPoints(new THREE.LineCurve3(merge, end).getPoints(120))
  return { routes, main }
}


const v = (x, y, z) => new THREE.Vector3(x, y, z)

/** The hero truck drives along this line, in front of the terminal, with open land behind it. */
export const TRUCK_Z = 150

/** Camera path for the hero, keyed by scroll progress. */
const HERO_KEYS = [
  { p: 0.0, pos: v(-0.5, 1.5, TRUCK_Z + 27), target: v(-0.5, 3.2, TRUCK_Z) },
  { p: 0.12, pos: v(-0.5, 1.5, TRUCK_Z + 27), target: v(-0.5, 3.2, TRUCK_Z) },
  { p: 0.4, pos: v(16, 2.2, TRUCK_Z + 28), target: v(28, 3.0, TRUCK_Z) },
  { p: 0.5, pos: v(30, 24, TRUCK_Z + 10), target: v(50, 0, 40) },
  { p: 0.6, pos: v(38, 58, 46), target: v(72, 0, -36) },
  { p: 0.8, pos: v(52, 72, 44), target: v(80, 0, -38) },
  { p: 1.0, pos: v(110, 175, 150), target: v(170, 0, -20) },
]

/** Fixed views used for the stills (mode cards, steps, auth backdrop, share image). */
export const VIEWS = {
  road: { pos: v(16, 2.6, TRUCK_Z + 15), target: v(0, 2.2, TRUCK_Z), truckX: 0 },
  sea: { pos: v(-12, 24, -48), target: v(70, 8, -100), truckX: -400 },
  air: { pos: v(-80, 9, 8), target: v(-122, 4, -44), truckX: -400 },
  dock: { pos: v(-12, 7, 10), target: v(-32, 2.6, -16), truck: { x: -33.2, z: -11.4, rotY: -Math.PI / 2 } },
  terminal: { pos: v(38, 58, 46), target: v(72, 0, -36), truckX: 26 },
}

export function heroCamera(p, outPos, outTarget) {
  let i = 0
  while (i < HERO_KEYS.length - 2 && p > HERO_KEYS[i + 1].p) i++
  const a = HERO_KEYS[i]
  const b = HERO_KEYS[i + 1]
  const t = smooth(span(p, a.p, b.p))
  outPos.lerpVectors(a.pos, b.pos, t)
  outTarget.lerpVectors(a.target, b.target, t)
}

/** Truck x position along the road for hero progress p. */
export function heroTruckX(p) {
  const t = span(p, 0.12, 0.45)
  return 30 * t * t
}

/** Wipe front (x) for hero progress p. */
export function heroWipeX(p) {
  return -200 + 390 * smooth(span(p, 0.6, 0.8))
}

/** Creates every object of the world once. Call dispose() when the canvas unmounts. */
export function createWorld() {
  const solidPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 40)
  const wirePlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -40)

  const solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0.04, clippingPlanes: [solidPlane] })
  const wireMat = new THREE.LineBasicMaterial({ color: PALETTE.wire, transparent: true, opacity: 0.85, clippingPlanes: [wirePlane] })
  const groundMat = new THREE.MeshStandardMaterial({ color: PALETTE.ground, roughness: 1, clippingPlanes: [solidPlane] })
  const waterMat = new THREE.MeshStandardMaterial({ color: PALETTE.water, roughness: 0.35, metalness: 0.2, clippingPlanes: [solidPlane] })

  const group = new THREE.Group()

  const w = buildWorld()
  const worldMesh = new THREE.Mesh(w.solid, solidMat)
  const worldLines = new THREE.LineSegments(w.edges, wireMat)
  group.add(worldMesh, worldLines)

  const t = buildTruck()
  const truck = new THREE.Group()
  truck.add(new THREE.Mesh(t.solid, solidMat), new THREE.LineSegments(t.edges, wireMat))
  // Headlights: emissive lamps plus a spot that lights the road ahead
  const lampMat = new THREE.MeshBasicMaterial({ color: PALETTE.light })
  for (const z of [-0.85, 0.85]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.45), lampMat)
    lamp.position.set(8.78, 1.05, z)
    truck.add(lamp)
  }
  const head = new THREE.SpotLight(PALETTE.light, 60, 45, 0.5, 0.6, 1.4)
  head.position.set(8.9, 1.1, 0)
  head.target.position.set(30, 0, 0)
  head.decay = 1.2
  truck.add(head, head.target)
  group.add(truck)

  const g = buildGround()
  const ground = new THREE.Mesh(g.ground, groundMat)
  ground.position.y = -0.21
  const water = new THREE.Mesh(g.water, waterMat)
  group.add(ground, water)

  // Ground grid that lights up when the truck starts moving
  const grid = new THREE.GridHelper(1200, 240, PALETTE.wire, PALETTE.wire)
  grid.material.transparent = true
  grid.material.opacity = 0
  grid.material.depthWrite = false
  grid.position.y = -0.05
  group.add(grid)

  // The scan line at the wipe front
  const scanMat = new THREE.MeshBasicMaterial({ color: PALETTE.signal, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  const scanThin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 420), scanMat)
  scanThin.position.set(-40, 0.2, 40)
  group.add(scanThin)

  // Routes
  const r = buildRoutes()
  const routeMat = new THREE.LineBasicMaterial({ color: PALETTE.wire, transparent: true, opacity: 0 })
  const mainMat = new THREE.LineBasicMaterial({ color: PALETTE.signal, transparent: true, opacity: 0 })
  const routes = r.routes.map((geo) => new THREE.Line(geo, routeMat))
  const main = new THREE.Line(r.main, mainMat)
  routes.forEach((l) => group.add(l))
  group.add(main)

  // Lights: cool sky fill, low warm sun near the horizon behind the truck
  const hemi = new THREE.HemisphereLight('#c3c7cb', '#3a3d40', 1.7)
  const sun = new THREE.DirectionalLight('#ffc7a0', 2.4)
  sun.position.set(-80, 16, -300)
  const fill = new THREE.DirectionalLight('#dde2e8', 1.2)
  fill.position.set(40, 50, 260)
  group.add(hemi, sun, fill)

  const sky = new THREE.Color()
  const top = new THREE.Color(PALETTE.skyTop)
  const horizon = new THREE.Color(PALETTE.horizon)
  const ink = new THREE.Color(PALETTE.ink)

  // Sky dome: nardo grey overhead, warm low light at the horizon, ink after the wipe
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { low: { value: new THREE.Color(PALETTE.ground) }, top: { value: top }, mid: { value: new THREE.Color(PALETTE.skyMid) }, horizon: { value: horizon }, ink: { value: ink }, wiped: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 low; uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 ink; uniform float wiped;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 c = h < 0.0 ? mix(horizon, low, smoothstep(0.0, -0.08, h)) : h < 0.06 ? mix(horizon, mid, smoothstep(-0.02, 0.06, h)) : mix(mid, top, smoothstep(0.06, 0.6, h));
        gl_FragColor = vec4(mix(c, ink, wiped), 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), skyMat)
  dome.renderOrder = -1
  group.add(dome)

  const state = { dome, solidPlane, wirePlane, truck, grid, scanThin, scanMat, routes, main, routeMat, mainMat, wireMat, sun, head }

  /**
   * Applies a scene state.
   * wipeX: wipe front; grid: 0..1; routes: 0..1 drawn length; truckX / truck pose; drift: seconds for light drift.
   */
  function apply({ wipeX = -40, gridOpacity = 0, routes: routeT = 0, truckX = 0, truckPose, drift = 0, background }) {
    solidPlane.constant = -wipeX
    wirePlane.constant = wipeX
    const wiped = clamp01((wipeX + 200) / 390)
    grid.material.opacity = gridOpacity * (1 - wiped * 0.4) * 0.35
    scanThin.position.x = wipeX
    scanThin.position.z = truckPose ? 0 : 40
    scanMat.opacity = wiped > 0 && wiped < 1 ? 0.9 : 0
    if (truckPose) {
      truck.position.set(truckPose.x, 0, truckPose.z)
      truck.rotation.y = truckPose.rotY ?? 0
    } else {
      truck.position.set(truckX, 0, TRUCK_Z)
      truck.rotation.y = 0
    }
    // Lines fade back while the routes take over
    wireMat.opacity = 0.85 - routeT * 0.6
    routeMat.opacity = Math.min(1, routeT * 3) * 0.7
    mainMat.opacity = Math.min(1, Math.max(0, routeT - 0.35) * 3)
    const count = Math.floor(121 * clamp01(routeT / 0.7))
    routes.forEach((l) => l.geometry.setDrawRange(0, count))
    main.geometry.setDrawRange(0, Math.floor(121 * clamp01((routeT - 0.55) / 0.45)))
    // Slow light drift on the horizon
    sun.position.x = -80 + Math.sin(drift * 0.15) * 30
    sun.intensity = 2.1 * (1 - wiped)
    head.intensity = 60 * (1 - wiped)
    skyMat.uniforms.wiped.value = wiped
    sky.copy(horizon).lerp(new THREE.Color(PALETTE.skyMid), 0.55).lerp(ink, wiped)
    if (background) background.copy(sky)
    return sky
  }

  function dispose() {
    group.traverse((o) => {
      o.geometry?.dispose()
      if (o.material) [].concat(o.material).forEach((m) => m.dispose())
    })
  }

  return { group, apply, dispose, state, colors: { top, horizon, ink } }
}
