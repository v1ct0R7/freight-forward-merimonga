import * as THREE from 'three'
import { COLORS, Parts, canvasTexture, extrudeSide, glow, polygon, rng, roundedRect } from './kit'

const WHEEL_R = 0.52
/** x of every axle: steering, drive, then the three trailer axles. */
const AXLES = [6.78, 3.1, -2.64, -3.95, -5.26]
const SIDE_LEN = 13.5
const SIDE_H = 2.72

/** The trailer curtain: brand name and an orange sweep. */
function liveryTexture() {
  const texture = canvasTexture(2048, 412, (c, w, h) => {
    const base = c.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, '#f7f7f5')
    base.addColorStop(1, '#dfe0df')
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    c.fillStyle = COLORS.ink
    c.beginPath(); c.moveTo(1330, h); c.lineTo(1580, 0); c.lineTo(w, 0); c.lineTo(w, h); c.fill()
    c.fillStyle = COLORS.signal
    c.beginPath(); c.moveTo(1200, h); c.lineTo(1450, 0); c.lineTo(1580, 0); c.lineTo(1330, h); c.fill()
    c.fillStyle = COLORS.ink
    c.font = '700 226px "Hanken Grotesk Variable", sans-serif'
    c.letterSpacing = '-8px'
    c.textBaseline = 'middle'
    c.fillText('Merimonga', 90, h / 2 + 12)
    // folds of the curtain
    for (let x = 0; x < w; x += 64) {
      const g = c.createLinearGradient(x, 0, x + 64, 0)
      g.addColorStop(0, 'rgba(0,0,0,0.07)'); g.addColorStop(0.12, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = g
      c.fillRect(x, 0, 64, h)
    }
  })
  // The brand font may still be loading: draw again when it is there.
  document.fonts?.load('700 100px "Hanken Grotesk Variable"').then(() => texture.redraw()).catch(() => {})
  return texture
}

function wheelGeometries() {
  const tyre = new THREE.LatheGeometry([
    [0.3, -0.15], [0.42, -0.17], [0.5, -0.15], [WHEEL_R, -0.11], [WHEEL_R, -0.05], [0.505, -0.045], [0.505, -0.03], [WHEEL_R, -0.025],
    [WHEEL_R, 0.025], [0.505, 0.03], [0.505, 0.045], [WHEEL_R, 0.05], [WHEEL_R, 0.11], [0.5, 0.15], [0.42, 0.17], [0.3, 0.15],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 40)
  tyre.rotateX(Math.PI / 2)

  const disc = new THREE.Shape().absarc(0, 0, 0.3, 0, Math.PI * 2)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    disc.holes.push(new THREE.Path().absarc(Math.cos(a) * 0.215, Math.sin(a) * 0.215, 0.036, 0, Math.PI * 2, true))
  }
  const rim = new Parts()
  const m = 'rim'
  rim.add(m, new THREE.ExtrudeGeometry(disc, { depth: 0.03, bevelEnabled: false, curveSegments: 28 }), { at: [0, 0, 0.1] })
  rim.add(m, new THREE.TorusGeometry(0.3, 0.022, 10, 44), { at: [0, 0, 0.155] })
  rim.add(m, new THREE.CylinderGeometry(0.085, 0.11, 0.1, 24), { at: [0, 0, 0.17], rot: [Math.PI / 2, 0, 0] })
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * Math.PI * 2
    rim.add(m, new THREE.CylinderGeometry(0.013, 0.013, 0.05, 6), { at: [Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0.145], rot: [Math.PI / 2, 0, 0] })
  }
  const rimMesh = rim.build().children[0]
  const inner = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28)
  inner.rotateX(Math.PI / 2)
  return { tyre, rim: rimMesh.geometry, inner }
}

function createWheels(materials) {
  const geo = wheelGeometries()
  const places = []
  AXLES.forEach((x, i) => {
    for (const side of [1, -1]) {
      places.push({ x, z: 1.06 * side, side })
      if (i === 1) places.push({ x, z: 0.7 * side, side }) // twin tyres on the drive axle
    }
  })
  const meshes = [[geo.tyre, materials.rubber], [geo.rim, materials.alloy], [geo.inner, materials.black]].map(([g, m]) => {
    const mesh = new THREE.InstancedMesh(g, m, places.length)
    mesh.castShadow = m === materials.rubber
    mesh.frustumCulled = false
    return mesh
  })
  const dummy = new THREE.Object3D()
  dummy.rotation.order = 'YZX'
  const set = (angle) => {
    places.forEach((p, i) => {
      dummy.position.set(p.x, WHEEL_R, p.z)
      dummy.rotation.set(0, p.side > 0 ? 0 : Math.PI, p.side > 0 ? -angle : angle)
      dummy.updateMatrix()
      meshes.forEach((mesh) => mesh.setMatrixAt(i, dummy.matrix))
    })
    meshes.forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true })
  }
  set(0)
  return { meshes, set }
}

/** Euro pallets with cartons: what the trailer carries, seen when its side turns to glass. */
function createCargo() {
  const group = new THREE.Group()
  const rand = rng(41)
  const cartons = []
  const pallets = []
  for (let i = 0; i < 11; i++) {
    for (let row = 0; row < 2; row++) {
      const x = -7.45 + i * 1.22
      const z = row ? 0.6 : -0.6
      pallets.push([x, 1.33, z])
      const levels = 2 + Math.floor(rand() * 3)
      for (let l = 0; l < levels; l++) {
        for (const [dx, dz] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) cartons.push([x + dx, 1.4 + 0.25 + l * 0.5, z + dz])
      }
    }
  }
  const dummy = new THREE.Object3D()
  const fill = (mesh, list) => {
    list.forEach((p, i) => { dummy.position.set(...p); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix) })
    mesh.frustumCulled = false
    group.add(mesh)
  }
  const tones = ['#c99a63', '#b98a55', '#d6a970', '#a97c4c', COLORS.signal].map((c) => new THREE.Color(c))
  const box = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.48, 0.52), new THREE.MeshStandardMaterial({ roughness: 0.85 }), cartons.length)
  fill(box, cartons)
  cartons.forEach((_, i) => { const r = rand(); box.setColorAt(i, tones[r > 0.93 ? 4 : Math.floor(r * 4)]) })
  fill(new THREE.InstancedMesh(new THREE.BoxGeometry(1.14, 0.13, 1.14), new THREE.MeshStandardMaterial({ color: '#7a5a38', roughness: 1 }), pallets.length), pallets)
  return group
}

/** European tractor and curtain-side trailer, 16.5 m long. Faces +x, wheels on y = 0. */
export function createTruck() {
  const std = (o) => new THREE.MeshStandardMaterial(o)
  const mat = {
    paint: new THREE.MeshPhysicalMaterial({ color: '#f4581a', roughness: 0.34, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }),
    black: std({ color: '#0c0d0f', roughness: 0.55, metalness: 0.3 }),
    trim: std({ color: '#17191c', roughness: 0.38, metalness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#05080c', roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5, side: THREE.DoubleSide }),
    chrome: std({ color: '#d9dde0', roughness: 0.18, metalness: 1 }),
    alloy: std({ color: '#c3c8cc', roughness: 0.3, metalness: 0.95 }),
    rubber: std({ color: '#0d0e0f', roughness: 0.92 }),
    frame: std({ color: '#b9bdc0', roughness: 0.4, metalness: 0.75 }),
    lampWhite: new THREE.MeshBasicMaterial({ color: '#fff4e2', toneMapped: false }),
    lampRed: new THREE.MeshBasicMaterial({ color: '#ff2a1c', toneMapped: false }),
    lampAmber: new THREE.MeshBasicMaterial({ color: '#ffa01c', toneMapped: false }),
  }
  const group = new THREE.Group()

  /* ---- Tractor ---- */
  const cab = new Parts()
  const body = new THREE.Shape()
  body.moveTo(5.95, 0.72)
  body.lineTo(5.95, 3.2)
  body.lineTo(7.5, 3.24)
  body.quadraticCurveTo(7.76, 3.22, 7.83, 3.0)
  body.lineTo(8.1, 2.02)
  body.quadraticCurveTo(8.2, 1.9, 8.2, 1.7)
  body.lineTo(8.2, 0.8)
  body.quadraticCurveTo(8.18, 0.42, 7.96, 0.38)
  body.lineTo(7.46, 0.36)
  body.absarc(AXLES[0], WHEEL_R, 0.67, -0.24, Math.PI - 0.3, false)
  body.closePath()
  cab.add(mat.paint, extrudeSide(body, 2.5, 0.1, 24))
  // high roof
  const roof = new THREE.Shape()
  roof.moveTo(5.97, 3.1)
  roof.lineTo(5.97, 3.9)
  roof.bezierCurveTo(6.5, 3.98, 7.05, 3.86, 7.74, 3.14)
  roof.closePath()
  cab.add(mat.paint, extrudeSide(roof, 2.34, 0.16, 24))
  // windscreen, sun visor, wipers
  const tilt = Math.atan2(0.27, 0.98)
  cab.add(mat.glass, new THREE.ShapeGeometry(roundedRect(2.2, 0.98, 0.12), 8), { at: [7.985, 2.51, 0], rot: [0, 0, 0] })
  const screen = cab.byMaterial.get(mat.glass).pop()
  screen.translate(-7.985, -2.51, 0).rotateY(Math.PI / 2).rotateZ(tilt).translate(7.985, 2.515, 0)
  cab.byMaterial.get(mat.glass).push(screen)
  cab.box(mat.glass, 0.34, 0.03, 2.24, 7.98, 3.06, 0, { rot: [0, 0, -0.42] })
  for (const z of [-0.5, 0.45]) cab.box(mat.black, 0.02, 0.03, 0.8, 8.1, 2.09, z, { r: 0, rot: [0.12, 0, tilt] })
  // side windows, door gaps, handles
  for (const s of [1, -1]) {
    const win = new THREE.ShapeGeometry(polygon([[6.72, 2.08], [7.86, 2.08], [7.62, 2.98], [6.72, 2.98]]))
    cab.add(mat.glass, win, { at: [0, 0, 1.254 * s] })
    cab.add(mat.glass, new THREE.ShapeGeometry(polygon([[6.1, 2.2], [6.5, 2.2], [6.5, 2.9], [6.1, 2.9]])), { at: [0, 0, 1.253 * s] })
    cab.box(mat.black, 0.018, 1.9, 0.012, 6.62, 2.1, 1.25 * s, { r: 0 })
    cab.box(mat.black, 0.018, 0.85, 0.012, 7.92, 1.62, 1.25 * s, { r: 0 })
    cab.box(mat.black, 1.3, 0.018, 0.012, 7.27, 1.2, 1.25 * s, { r: 0 })
    cab.box(mat.chrome, 0.2, 0.045, 0.05, 6.82, 1.86, 1.265 * s)
    // mirrors
    cab.box(mat.trim, 0.07, 0.05, 0.3, 7.9, 2.86, 1.36 * s)
    cab.box(mat.trim, 0.16, 0.72, 0.24, 7.93, 2.5, 1.53 * s, { r: 0.07 })
    cab.box(mat.chrome, 0.012, 0.6, 0.18, 7.845, 2.5, 1.53 * s, { r: 0 })
    // steps and the arch lip
    cab.box(mat.black, 0.46, 0.07, 0.06, 7.72, 0.62, 1.245 * s)
    cab.box(mat.black, 0.46, 0.07, 0.06, 7.72, 0.95, 1.245 * s)
    cab.add(mat.trim, new THREE.TorusGeometry(0.67, 0.035, 8, 36, Math.PI - 0.1), { at: [AXLES[0], WHEEL_R, 1.235 * s] })
    // air guides that close the gap to the trailer, and side skirts
    cab.box(mat.paint, 0.55, 2.75, 0.05, 5.72, 2.42, 1.17 * s)
    cab.box(mat.paint, 1.95, 0.62, 0.07, 4.86, 0.76, 1.2 * s, { r: 0.034 })
    cab.box(mat.trim, 1.95, 0.05, 0.075, 4.86, 0.48, 1.2 * s, { r: 0 })
    cab.box(mat.lampAmber, 0.09, 0.035, 0.02, 4.3, 0.98, 1.24 * s, { r: 0 })
    cab.box(mat.lampAmber, 0.09, 0.035, 0.02, 5.5, 0.98, 1.24 * s, { r: 0 })
  }
  // front: grille, chrome lines, lamps, bumper
  const front = (material, w, h, r, x, y, z = 0) => cab.add(material, new THREE.ExtrudeGeometry(roundedRect(w, h, r), { depth: 0.02, bevelEnabled: false }), { at: [x, y, z], rot: [0, Math.PI / 2, 0] })
  front(mat.black, 1.86, 0.62, 0.1, 8.195, 1.5)
  for (let i = 0; i < 5; i++) cab.box(mat.trim, 0.035, 0.05, 1.74, 8.225, 1.28 + i * 0.11, 0)
  cab.box(mat.chrome, 0.03, 0.028, 1.86, 8.225, 1.835, 0)
  cab.box(mat.chrome, 0.05, 0.1, 0.44, 8.24, 1.62, 0, { r: 0.02 })
  front(mat.black, 1.42, 0.24, 0.06, 8.185, 0.64)
  for (let i = 0; i < 2; i++) cab.box(mat.trim, 0.03, 0.025, 1.36, 8.21, 0.6 + i * 0.08, 0, { r: 0 })
  cab.box(mat.chrome, 0.02, 0.11, 0.5, 8.215, 0.88, 0, { r: 0 })
  for (const s of [1, -1]) {
    cab.box(mat.black, 0.14, 0.3, 0.5, 8.14, 0.98, 0.94 * s, { r: 0.05 })
    cab.box(mat.lampWhite, 0.04, 0.11, 0.17, 8.2, 0.98, 1.03 * s, { r: 0.02 })
    cab.box(mat.lampWhite, 0.04, 0.11, 0.15, 8.2, 0.98, 0.83 * s, { r: 0.02 })
    cab.box(mat.lampWhite, 0.035, 0.022, 0.46, 8.205, 1.105, 0.94 * s, { r: 0 }) // daytime running light
    cab.box(mat.lampAmber, 0.05, 0.022, 0.12, 8.18, 0.855, 1.08 * s, { r: 0 })
    cab.box(mat.lampWhite, 0.03, 0.07, 0.2, 8.19, 0.62, 0.93 * s, { r: 0.02 })
  }
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) cab.box(mat.lampAmber, 0.05, 0.035, 0.12, 7.5, 3.52, z, { r: 0.012 })
  // chassis, tanks, coupling, mudguards
  cab.pair(mat.black, 5.6, 0.24, 0.09, 4.9, 0.98, 0.42)
  cab.box(mat.black, 1.1, 0.12, 1.1, 3.6, 1.16, 0)
  cab.cyl(mat.chrome, 0.28, 1.5, 4.95, 0.72, 0.84, 'x', 32)
  cab.cyl(mat.chrome, 0.28, 1.5, 4.95, 0.72, -0.84, 'x', 32)
  cab.box(mat.black, 1.7, 0.5, 2.2, 6.7, 0.62, 0)
  for (const s of [1, -1]) cab.add(mat.black, new THREE.CylinderGeometry(0.62, 0.62, 0.5, 24, 1, true, -1.4, 2.8), { at: [AXLES[1], WHEEL_R, 0.95 * s], rot: [Math.PI / 2, Math.PI, 0] })
  for (const x of AXLES) cab.cyl(mat.black, 0.09, 2, x, WHEEL_R, 0, 'z', 12)
  const cabGroup = cab.build()
  group.add(cabGroup)

  /* ---- Trailer ---- */
  const tr = new Parts()
  const cx = -1.45
  tr.box(mat.frame, 13.6, 0.13, 2.52, cx, 1.2, 0)
  tr.box(mat.frame, 13.6, 0.1, 2.52, cx, 4.0, 0)
  for (const x of [-8.21, 5.31]) tr.pair(mat.frame, 0.09, 2.8, 0.09, x, 2.6, 1.215)
  tr.box(mat.frame, 0.05, 2.76, 2.44, 5.31, 2.6, 0)
  // back doors
  for (const z of [-0.61, 0.61]) {
    tr.box(mat.frame, 0.05, 2.66, 1.19, -8.23, 2.6, z)
    for (const dz of [-0.28, 0.28]) {
      tr.cyl(mat.chrome, 0.018, 2.56, -8.29, 2.6, z + dz, 'y', 8)
      tr.box(mat.trim, 0.04, 0.05, 0.22, -8.3, 2.2, z + dz * 0.6)
    }
  }
  tr.box(mat.black, 0.018, 2.66, 0.02, -8.262, 2.6, 0, { r: 0 })
  tr.pair(mat.black, 12.8, 0.2, 0.1, cx, 1.03, 0.45)
  // rear bumper, lamps, flaps, side guards, spare box, landing legs
  tr.box(mat.black, 0.12, 0.16, 2.4, -8.12, 0.72, 0)
  tr.pair(mat.lampRed, 0.04, 0.12, 0.42, -8.2, 0.95, 0.95, { r: 0.012 })
  tr.pair(mat.lampAmber, 0.04, 0.12, 0.12, -8.2, 0.95, 0.63, { r: 0.012 })
  tr.pair(mat.lampRed, 0.03, 0.03, 0.12, -8.27, 3.98, 1.1, { r: 0 })
  tr.pair(mat.rubber, 0.02, 0.5, 0.5, -6.05, 0.6, 1.02, { r: 0 })
  for (const y of [0.58, 0.8]) tr.pair(mat.frame, 3.5, 0.1, 0.03, 0.05, y, 1.2, { r: 0.012 })
  for (const x of [-1.4, 1.5]) tr.pair(mat.black, 0.07, 0.6, 0.05, x, 0.86, 1.17)
  tr.pair(mat.black, 0.14, 0.95, 0.14, 2.05, 0.72, 0.85)
  tr.box(mat.black, 1.1, 0.42, 1.9, -1.0, 0.85, 0)
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) tr.add(mat.black, new THREE.CylinderGeometry(0.6, 0.6, 0.42, 20, 1, true, -1.15, 2.3), { at: [AXLES[2 + i], WHEEL_R, 1.02 * s], rot: [Math.PI / 2, Math.PI, 0] })
    for (let i = 0; i < 9; i++) tr.box(mat.lampAmber, 0.1, 0.035, 0.02, -7.7 + i * 1.55, 1.2, 1.268 * s, { r: 0 })
    for (let i = 0; i < 22; i++) tr.box(mat.black, 0.03, 0.2, 0.012, -7.9 + i * 0.61, 1.3, 1.262 * s, { r: 0 }) // curtain straps
  }
  const trailer = tr.build()
  group.add(trailer)

  // the curtains fade to show the cargo
  const curtain = new THREE.MeshStandardMaterial({ map: liveryTexture(), roughness: 0.42, metalness: 0.05, transparent: true })
  const sides = [1, -1].map((s) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(SIDE_LEN, SIDE_H), curtain)
    m.position.set(cx, 2.6, 1.256 * s)
    if (s < 0) m.rotation.y = Math.PI
    m.castShadow = true
    m.receiveShadow = true
    group.add(m)
    return m
  })
  const cargo = createCargo()
  cargo.visible = false
  group.add(cargo)

  const wheels = createWheels(mat)
  wheels.meshes.forEach((m) => group.add(m))

  /* ---- Lights ---- */
  const lights = new THREE.Group()
  const headGlow = [1, -1].map((s) => { const g = glow('#ffe9cc', 1.7); g.position.set(8.34, 0.98, 0.94 * s); return g })
  const tailGlow = [1, -1].map((s) => { const g = glow('#ff2413', 1.3); g.position.set(-8.34, 0.95, 0.95 * s); return g })
  lights.add(...headGlow, ...tailGlow)
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { power: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float power; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float edge = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(vec3(1.0, 0.86, 0.66), pow(vUv.y, 2.6) * edge * power); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  })
  for (const s of [1, -1]) {
    const g = new THREE.CylinderGeometry(0.1, 2.1, 20, 32, 1, true)
    g.translate(0, -10, 0)
    const beam = new THREE.Mesh(g, beamMat)
    beam.rotation.z = Math.PI / 2 - 0.02
    beam.position.set(8.25, 0.98, 0.94 * s)
    lights.add(beam)
  }
  const spot = new THREE.SpotLight('#ffe6c4', 0, 90, 0.5, 0.85, 1.1)
  spot.position.set(8.4, 1.5, 0)
  spot.target.position.set(30, -0.6, 0)
  lights.add(spot, spot.target)
  group.add(lights)

  /** distance: metres driven; time: seconds; glass: 0..1 see-through trailer; night: 0..1. */
  function update({ distance = 0, time = 0, glass = 0, night = 0 }) {
    wheels.set(distance / WHEEL_R)
    // suspension: the cab and the trailer move a little, the wheels stay on the road
    const shake = Math.sin(time * 7.3) * 0.005 + Math.sin(time * 11.9) * 0.003
    cabGroup.position.y = shake
    cabGroup.rotation.z = Math.sin(time * 1.7) * 0.0015
    const tShake = Math.sin(time * 6.1 + 1) * 0.004
    for (const o of [trailer, cargo]) o.position.y = tShake
    sides.forEach((m) => { m.position.y = 2.6 + tShake; m.castShadow = glass < 0.5 })
    curtain.opacity = 1 - glass * 0.94
    curtain.depthWrite = glass < 0.05
    cargo.visible = glass > 0.02
    headGlow.forEach((g) => { g.material.opacity = 0.55 + night * 0.45; g.scale.setScalar(1.3 + night * 1.5) })
    tailGlow.forEach((g) => { g.material.opacity = 0.5 + night * 0.5 })
    beamMat.uniforms.power.value = 0.05 + night * 0.24
    spot.intensity = 8 + night * 330
  }

  return { group, update }
}
