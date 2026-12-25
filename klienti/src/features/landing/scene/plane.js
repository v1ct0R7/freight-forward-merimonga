import * as THREE from 'three'
import { COLORS, Parts, canvasTexture, createSky, disposeTree, glow, rng } from './kit'

const R = 3 // fuselage radius

/** Paint of the fuselage: white, dark belly, orange line, name, windows of the crew. */
function skinTexture() {
  // u goes around the body, v along it (0 = tail)
  const texture = canvasTexture(1024, 2048, (c, w, h) => {
    c.fillStyle = '#f5f5f3'
    c.fillRect(0, 0, w, h)
    // panel lines
    c.strokeStyle = 'rgba(40,48,60,0.10)'
    c.lineWidth = 2
    for (let y = 60; y < h; y += 92) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    // Side of the body is at u = 0.25 and 0.75, the belly at u = 0.5 and the back at 0.
    c.fillStyle = '#d3d6d8'
    c.fillRect(w * 0.36, 0, w * 0.28, h)
    c.fillStyle = COLORS.signal
    c.fillRect(w * 0.345, 0, w * 0.016, h)
    c.fillRect(w * 0.639, 0, w * 0.016, h)
    const along = (x) => h * (1 - (x + 27) / 51.75)
    for (const [u, dir] of [[0.2, -1], [0.8, 1]]) {
      c.save()
      c.translate(w * u, along(8.5))
      c.rotate((Math.PI / 2) * dir)
      c.scale(1, 1.37)
      c.fillStyle = COLORS.ink
      c.font = '700 104px "Hanken Grotesk Variable", sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('Merimonga', 0, 0)
      c.restore()
    }
    // cockpit windows
    c.fillStyle = '#0a0d12'
    for (const s of [1, -1]) {
      for (const [u0, u1, x0, x1] of [[0.006, 0.07, 22.5, 23.35], [0.078, 0.135, 22.2, 23.1], [0.143, 0.185, 21.9, 22.75]]) {
        const X = (u) => (s > 0 ? u : 1 - u) * w
        c.beginPath(); c.moveTo(X(u0), along(x0)); c.lineTo(X(u1), along(x0 - 0.25)); c.lineTo(X(u1), along(x1 - 0.35)); c.lineTo(X(u0), along(x1)); c.fill()
      }
    }
    // cargo door
    c.strokeStyle = 'rgba(30,36,44,0.45)'
    c.lineWidth = 3
    c.strokeRect(w * 0.13, along(-6), w * 0.13, h * 0.07)
  })
  document.fonts?.load('700 100px "Hanken Grotesk Variable"').then(() => texture.redraw()).catch(() => {})
  return texture
}

/** Tapered, swept wing: a flat outline given an aerofoil thickness. */
function wing({ root, tip, span, sweep, thick, rise = 0 }) {
  const N = 14
  const S = 10
  const pos = []
  const idx = []
  const foil = (t) => 2.6 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1015 * t ** 4)
  for (let s = 0; s <= S; s++) {
    const k = s / S
    const chord = root + (tip - root) * k
    const lead = -sweep * k
    for (let i = 0; i <= N * 2; i++) {
      const t = i <= N ? i / N : 2 - i / N
      const y = foil(t) * thick * chord * (i <= N ? 1 : -0.55)
      pos.push(lead - t * chord, y + rise * k * k, span * k)
    }
  }
  const ring = N * 2 + 1
  for (let s = 0; s < S; s++) for (let i = 0; i < ring - 1; i++) { const a = s * ring + i; idx.push(a, a + ring, a + 1, a + 1, a + ring, a + ring + 1) }
  for (let i = 1; i < ring - 2; i++) idx.push(S * ring, S * ring + i + 1, S * ring + i)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function createPlane() {
  const paint = (color, extra) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide, ...extra })
  const skin = paint('#ffffff', { map: skinTexture() })
  const orange = paint('#f4581a')
  const grey = paint('#c3c9ce')
  const white = paint('#f4f4f2')
  const dark = new THREE.MeshStandardMaterial({ color: '#0b0e12', roughness: 0.25, metalness: 0.6, side: THREE.DoubleSide })
  const steel = new THREE.MeshStandardMaterial({ color: '#cfd4d8', roughness: 0.22, metalness: 1, side: THREE.DoubleSide })

  const parts = new Parts()
  const profile = [[0.02, -27], [0.5, -26.6], [1.05, -24], [1.85, -19], [2.6, -14], [2.95, -10], [R, -6], [R, 0], [R, 14], [2.97, 17], [2.8, 19.4], [2.4, 21.4], [1.8, 23], [1.05, 24.1], [0.4, 24.65], [0.02, 24.75]]
  const curve = new THREE.CatmullRomCurve3(profile.map(([r, y]) => new THREE.Vector3(r, y, 0)))
  const body = new THREE.LatheGeometry(curve.getPoints(90).map((p) => new THREE.Vector2(Math.max(0.01, p.x), p.y)), 56)
  // belly of the tail rises, nose drops a little
  const bp = body.attributes.position
  const buv = body.attributes.uv
  for (let i = 0; i < bp.count; i++) buv.setY(i, (bp.getY(i) + 27) / 51.75) // the paint follows the length in metres
  for (let i = 0; i < bp.count; i++) {
    const y = bp.getY(i)
    const lift = y < -8 ? ((-8 - y) / 19) ** 1.6 * 1.9 : y > 17 ? -(((y - 17) / 8) ** 2) * 0.55 : 0
    bp.setZ(i, bp.getZ(i) + lift)
  }
  // lathe: u = 0 at +z; turned so +z becomes up and +y becomes forward
  body.computeVertexNormals()
  body.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)))
  parts.add(skin, body)

  for (const s of [1, -1]) {
    const flip = [1, 1, s]
    parts.add(grey, wing({ root: 10, tip: 2.7, span: 25, sweep: 13.5, thick: 0.12, rise: 2.4 }), { at: [6.5, -1.5, 1.4 * s], scale: flip })
    // winglet
    parts.add(orange, wing({ root: 2.6, tip: 1, span: 2.8, sweep: 1.9, thick: 0.08 }), { at: [-7, 0.9, 26.3 * s], rot: [-1.35 * s, 0, 0], scale: flip })
    // tailplane
    parts.add(white, wing({ root: 5, tip: 1.8, span: 9, sweep: 5.4, thick: 0.1, rise: 0.8 }), { at: [-18.6, 1.7, 0.8 * s], scale: flip })
    // engine
    const ez = 9 * s
    const shell = new THREE.LatheGeometry([[1.32, -3.2], [1.6, -1.6], [1.78, 0.6], [1.76, 1.8], [1.62, 2.3], [1.5, 2.2], [1.46, 1.4]].map(([r, y]) => new THREE.Vector2(r, y)), 40)
    parts.add(white, shell, { at: [5.6, -3.35, ez], rot: [0, 0, -Math.PI / 2] })
    parts.add(steel, new THREE.TorusGeometry(1.6, 0.13, 12, 44), { at: [7.8, -3.35, ez], rot: [0, Math.PI / 2, 0] })
    parts.add(orange, new THREE.CylinderGeometry(1.79, 1.77, 0.5, 40, 1, true), { at: [6.2, -3.35, ez], rot: [0, 0, -Math.PI / 2] })
    parts.add(dark, new THREE.CircleGeometry(1.5, 36), { at: [6.9, -3.35, ez], rot: [0, Math.PI / 2, 0] })
    parts.add(steel, new THREE.ConeGeometry(0.8, 2.4, 28, 1, true), { at: [1.6, -3.35, ez], rot: [0, 0, Math.PI / 2] })
    parts.box(grey, 5, 1.5, 0.32, 3.2, -1.75, ez, { r: 0.12, rot: [0, 0, -0.16] })
  }
  // fin
  parts.add(orange, wing({ root: 7.6, tip: 3, span: 9.4, sweep: 7.4, thick: 0.1 }), { at: [-17, 2.2, 0], rot: [-Math.PI / 2, 0, 0] })
  const group = parts.build({ castShadow: true })

  const fans = [9, -9].map((z) => {
    const fan = new THREE.Group()
    const blades = new Parts()
    for (let i = 0; i < 18; i++) {
      const g = new THREE.PlaneGeometry(0.3, 1.2)
      g.translate(0, 0.85, 0)
      g.rotateX(0)
      g.rotateZ((i / 18) * Math.PI * 2)
      g.rotateY(Math.PI / 2)
      blades.add(steel, g)
    }
    blades.add(dark, new THREE.ConeGeometry(0.42, 0.8, 20), { at: [0.3, 0, 0], rot: [0, 0, -Math.PI / 2] })
    fan.add(blades.build({ castShadow: false }))
    fan.position.set(7, -3.35, z)
    group.add(fan)
    return fan
  })
  const left = glow('#ff2a1c', 3)
  left.position.set(-8, 1.2, -26.4)
  const right = glow('#46ff8a', 3)
  right.position.set(-8, 1.2, 26.4)
  const beacon = glow('#ff3a2a', 5)
  beacon.position.set(-2, 3.3, 0)
  group.add(left, right, beacon)
  return { group, fans, beacon }
}

/** Soft puffs that drift past below the plane. */
function createClouds() {
  const rand = rng(17)
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    const r2 = rng(4)
    for (let i = 0; i < 70; i++) {
      const a = r2() * 6.28
      const d = r2() ** 0.7 * 74
      const r = 14 + r2() * 34 * (1 - d / 110)
      const x = w / 2 + Math.cos(a) * d
      const y = h / 2 + Math.sin(a) * d * 0.62
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(255,255,255,0.3)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    // shadow on the lower half gives the puffs volume
    c.globalCompositeOperation = 'source-atop'
    const shade = c.createLinearGradient(0, h * 0.25, 0, h * 0.8)
    shade.addColorStop(0, 'rgba(120,118,160,0)')
    shade.addColorStop(1, 'rgba(104,104,150,0.62)')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'source-over'
  })
  const group = new THREE.Group()
  const tones = ['#ffdcc2', '#fff0e6', '#ffe6da', '#e6e4f0']
  const mats = tones.map((color, i) => new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0.92 - i * 0.06, depthWrite: false, fog: true, toneMapped: false }))
  const SPAN = 900
  const items = []
  for (let i = 0; i < 190; i++) {
    const s = new THREE.Sprite(mats[Math.floor(rand() * mats.length)])
    const size = 44 + rand() * 90
    s.scale.set(size * 1.5, size * 0.75, 1)
    const item = { s, x: rand() * SPAN, y: -34 - rand() * 40, z: -430 + rand() * 520, k: 0.8 + rand() * 0.4 }
    s.position.set(0, item.y, item.z)
    items.push(item)
    group.add(s)
  }
  const update = (time) => items.forEach((it) => { it.s.position.x = (((it.x - time * 34 * it.k) % SPAN) + SPAN) % SPAN - SPAN / 2 })
  update(0)
  return { group, update }
}

export function createAirway() {
  const group = new THREE.Group()
  const sky = createSky({ sun: [-0.75, 0.1, -0.9], top: '#29456f', mid: '#7c9ac4', horizon: '#ffb48a', low: '#c79d92' })
  const plane = createPlane()
  const clouds = createClouds()
  const key = new THREE.DirectionalLight('#fff0dd', 1.7)
  key.position.set(26, 34, 34)
  key.castShadow = true
  key.shadow.mapSize.setScalar(1024)
  Object.assign(key.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 })
  key.shadow.normalBias = 0.1
  const sun = new THREE.DirectionalLight('#ffa36b', 3.2)
  sun.position.set(-40, 12, -46)
  group.add(sky.mesh, clouds.group, plane.group, key, sun, new THREE.HemisphereLight('#c4d2ea', '#d9a793', 1))
  const at = new THREE.Vector3(1.5, -5.5, 0)

  function update({ camera, time = 0, orbit = true }) {
    const a = 0.86 + (orbit ? Math.sin(time * 0.14) * 0.34 : 0)
    const r = 66 * Math.min(1.8, Math.max(1, 1.45 / camera.aspect))
    camera.position.set(at.x + Math.sin(a) * r, 11 + Math.sin(time * 0.21) * 2.5, at.z + Math.cos(a) * r)
    camera.lookAt(at)
    plane.group.position.y = Math.sin(time * 0.7) * 0.4
    plane.group.rotation.set(Math.sin(time * 0.45) * 0.045, 0, 0.035 + Math.sin(time * 0.6) * 0.008)
    plane.fans.forEach((f) => { f.rotation.x = time * 21 })
    plane.beacon.material.opacity = Math.max(0, Math.sin(time * 5)) ** 8
    clouds.update(time)
    sky.mesh.position.copy(camera.position)
    return { environment: 0.9 }
  }
  return { group, fog: new THREE.Fog('#d9b2a2', 300, 900), update, dispose: () => disposeTree(group), environment: { horizon: '#ffc19c', sky: '#a9bddd', ground: '#8f7469' } }
}
