import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { COLORS, canvasTexture, createSky, disposeTree, glow, lerp, rng } from './kit'
import { createTruck } from './truck'
import { smooth, span } from './progress'

/*
 * An endless road at dusk. The truck stays at the origin and the road, trees and posts
 * move past it, so it can drive for as long as the page is open.
 */

const SPEED = 6 // m/s, a calm drive: change only this to make the truck slower or faster
const START = { time: 12, distance: 276 } // the moment shown in the still pictures, the 3D scene continues from it
const LOOP = 480 // everything beside the road repeats after this many metres
const ROAD_TILE = 24

function roadTexture() {
  const rand = rng(5)
  return canvasTexture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#26282b'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 26000; i++) {
      const v = rand()
      c.fillStyle = v > 0.5 ? `rgba(255,255,255,${rand() * 0.07})` : `rgba(0,0,0,${rand() * 0.22})`
      c.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 1.5)
    }
    // Canvas x runs along the road (24 m), canvas y across it (z from -9 to 5).
    const z = (m) => ((m + 9) / 14) * h
    const line = (at, width, from = 0, to = w) => { c.fillStyle = 'rgba(236,236,228,0.9)'; c.fillRect(from, z(at) - (width / 14) * h / 2, to - from, (width / 14) * h) }
    // darker, polished wheel tracks
    for (const m of [-1.05, 1.05, -4.85, -2.75]) {
      const g = c.createLinearGradient(0, z(m - 0.5), 0, z(m + 0.5))
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = g
      c.fillRect(0, z(m - 0.5), w, z(m + 0.5) - z(m - 0.5))
    }
    line(1.98, 0.16)
    line(-5.75, 0.16)
    line(-1.88, 0.14, 0, w * 0.18)
    line(-1.88, 0.14, w * 0.5, w * 0.68)
  }, { repeat: [1200 / ROAD_TILE, 1] })
}

function groundTexture() {
  const rand = rng(9)
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#555236'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      const r = 6 + rand() * 42
      const x = rand() * w
      const y = rand() * h
      c.fillStyle = ['rgba(98,92,58,0.10)', 'rgba(34,40,28,0.12)', 'rgba(120,104,66,0.07)', 'rgba(52,62,40,0.12)'][Math.floor(rand() * 4)]
      // drawn on every side so the texture has no seams
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill() }
    }
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rand() > 0.5 ? 'rgba(150,138,92,0.16)' : 'rgba(12,16,10,0.2)'
      c.fillRect(rand() * w, rand() * h, 1.5, 1.5)
    }
  }, { repeat: [60, 60] })
}

/** A ring of mountains; three rings give the layered look of the Albanian Alps. */
function ridge(seed, radius, height, base) {
  const rand = rng(seed)
  const waves = Array.from({ length: 9 }, (_, i) => ({ f: [3, 5, 8, 13, 21, 34, 55, 89, 144][i], a: 1 / (i * 0.75 + 1) ** 1.25, o: rand() * 6.28 }))
  const total = waves.reduce((s, k) => s + k.a, 0)
  const N = 900
  const pos = []
  const col = []
  const idx = []
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const n = waves.reduce((s, k) => s + Math.abs(Math.sin(a * k.f * 0.5 + k.o)) * k.a, 0) / total
    const y = base + height * n ** 1.5
    pos.push(Math.cos(a) * radius, -6, Math.sin(a) * radius, Math.cos(a) * radius, y, Math.sin(a) * radius)
    col.push(0, 1)
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('high', new THREE.Float32BufferAttribute(col, 1))
  g.setIndex(idx)
  return g
}

function createMountains() {
  const layers = [
    [ridge(3, 900, 250, 20), '#8d7f8b', '#1b2130'],
    [ridge(12, 760, 150, 8), '#62606c', '#131823'],
    [ridge(29, 620, 72, 3), '#3f4148', '#0b0f16'],
  ]
  const group = new THREE.Group()
  const uniforms = layers.map(([geometry, day, night], i) => {
    const u = { day: { value: new THREE.Color(day) }, dark: { value: new THREE.Color(night) }, mist: { value: new THREE.Color('#c98a66') }, nMist: { value: new THREE.Color('#1c2230') }, night: { value: 0 } }
    const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: 'attribute float high; varying float vY; varying float vH; void main() { vY = position.y; vH = high; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 day, dark, mist, nMist; uniform float night; varying float vY;
        void main() { vec3 c = mix(day, dark, night); c = mix(mix(mist, nMist, night), c, smoothstep(-4.0, 70.0, vY)); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide, toneMapped: false,
    }))
    m.frustumCulled = false
    m.renderOrder = -9 + i
    group.add(m)
    return u
  })
  return { group, setNight: (n) => uniforms.forEach((u) => { u.night.value = n }) }
}

/** Crossed cards with a painted picture: many natural-looking trees for almost no cost. */
function cards(w, h, count) {
  const list = Array.from({ length: count }, (_, i) => new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY((i / count) * Math.PI))
  const g = mergeGeometries(list)
  // light them like the round shape they stand for, not like flat paper
  const n = g.attributes.normal
  const p = g.attributes.position
  const d = new THREE.Vector3()
  for (let i = 0; i < n.count; i++) {
    d.set(p.getX(i), 0.35 * w, p.getZ(i)).normalize()
    n.setXYZ(i, d.x, d.y, d.z)
  }
  return g
}

function pineTexture() {
  const rand = rng(8)
  return canvasTexture(512, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#2c2119'
    c.beginPath(); c.moveTo(w / 2 - 11, h); c.lineTo(w / 2 + 11, h); c.lineTo(w / 2 + 2, 60); c.lineTo(w / 2 - 2, 60); c.fill()
    for (let y = 34; y < h - 70; y += 7) {
      const k = (y - 20) / (h - 90)
      const reach = w * 0.47 * k ** 0.82 * (0.72 + rand() * 0.34)
      for (const side of [-1, 1]) {
        const len = reach * (0.75 + rand() * 0.3)
        const drop = 16 + len * 0.3
        const steps = Math.ceil(len / 3.2)
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          const x = w / 2 + side * len * t
          const yy = y + drop * t ** 1.5
          const light = 15 + t * 9 + rand() * 9
          c.strokeStyle = `hsl(${104 + rand() * 26}, ${20 + rand() * 14}%, ${light}%)`
          c.lineWidth = 1.6
          c.beginPath()
          c.moveTo(x, yy)
          c.lineTo(x + side * (3 + rand() * 9), yy + 7 + rand() * 13 * (1 - t * 0.5))
          c.stroke()
        }
      }
    }
  })
}

function grassTexture() {
  const rand = rng(14)
  return canvasTexture(256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    for (let i = 0; i < 190; i++) {
      const x = 16 + rand() * (w - 32)
      const tall = (0.35 + rand() * 0.62) * h * (1 - Math.abs(x / w - 0.5) * 0.9)
      c.strokeStyle = `hsl(${44 + rand() * 30}, ${22 + rand() * 12}%, ${22 + rand() * 13}%)`
      c.lineWidth = 1 + rand() * 1.4
      c.beginPath()
      c.moveTo(x, h)
      c.quadraticCurveTo(x + (rand() - 0.5) * 8, h - tall * 0.6, x + (rand() - 0.5) * 34, h - tall)
      c.stroke()
    }
  })
}

/** Cards are lit from both sides the same way, otherwise every second one turns black. */
function cardMaterial(map, alphaTest) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.45, color: '#c3ccba' })
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
  }
  return m
}

/**
 * Objects beside the road that repeat every LOOP metres. They are placed twice, one loop
 * after the other, so moving them is one number per frame and not one per object.
 */
function scroller(geometry, material, items) {
  const mesh = new THREE.InstancedMesh(geometry, material, items.length * 2)
  mesh.frustumCulled = false
  const d = new THREE.Object3D()
  items.forEach((it, i) => {
    d.rotation.y = it.r ?? 0
    d.scale.setScalar(it.s ?? 1)
    for (const copy of [0, 1]) {
      d.position.set(it.x + copy * LOOP, it.y ?? 0, it.z)
      d.updateMatrix()
      mesh.setMatrixAt(i * 2 + copy, d.matrix)
    }
  })
  const update = (distance) => { mesh.position.x = -LOOP / 2 - (distance % LOOP) }
  update(0)
  return { mesh, update }
}

function every(step, z, extra = {}) {
  return Array.from({ length: Math.round(LOOP / step) }, (_, i) => ({ x: i * step, z, ...extra }))
}

function createRoadside(quality) {
  const group = new THREE.Group()
  const rand = rng(21)
  const trees = []
  for (let i = 0; i < 340; i++) {
    const side = rand() > 0.42 ? -1 : 1
    const far = rand() ** 1.6 * 120
    trees.push({ x: rand() * LOOP, z: side < 0 ? -16 - far : 38 + far, s: 0.7 + rand() * 0.8, r: rand() * 6 })
  }
  const grass = Array.from({ length: Math.round(3200 * quality) }, () => {
    const right = rand() > 0.35
    const off = rand() ** 1.8 * (right ? 30 : 22)
    return { x: rand() * LOOP, z: right ? 5.3 + off : -9.6 - off, s: 0.3 + rand() * 0.5, r: rand() * 6, y: -0.05 }
  })
  const steel = new THREE.MeshStandardMaterial({ color: '#8e9498', roughness: 0.45, metalness: 0.8 })
  const pole = mergeGeometries([
    new THREE.CylinderGeometry(0.07, 0.11, 9, 10).translate(0, 4.5, 0),
    new THREE.BoxGeometry(0.07, 0.07, 2.6).translate(0, 9, 1.2),
    new THREE.BoxGeometry(0.28, 0.09, 0.7).translate(0, 8.98, 2.5),
  ])
  const scrollers = [
    scroller(cards(5.4, 11, 3), cardMaterial(pineTexture(), 0.42), trees),
    scroller(cards(1.9, 0.75, 2), cardMaterial(grassTexture(), 0.3), grass),
    scroller(new THREE.BoxGeometry(0.07, 0.75, 0.12).translate(0, 0.37, 0), steel, every(4, -8.5)),
    scroller(new THREE.BoxGeometry(0.06, 0.95, 0.1).translate(0, 0.47, 0), new THREE.MeshStandardMaterial({ color: '#e9e9e4', roughness: 0.7 }), every(48, 4.3)),
    scroller(new THREE.BoxGeometry(0.07, 0.14, 0.11).translate(0, 0.8, 0), new THREE.MeshBasicMaterial({ color: COLORS.signal }), every(48, 4.3)),
    scroller(pole, steel, every(60, -9.3)),
  ]
  scrollers.forEach((s) => group.add(s.mesh))

  // Lamp heads: they glow at night and leave a pool of light on the road.
  const lampMat = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })
  const lamps = scroller(new THREE.BoxGeometry(0.24, 0.02, 0.6).translate(0, 8.92, 2.5), lampMat, every(60, -9.3))
  const poolMat = new THREE.ShaderMaterial({
    uniforms: { power: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float power; varying vec2 vUv; void main() { float d = 1.0 - smoothstep(0.0, 0.5, length(vUv - 0.5)); gl_FragColor = vec4(vec3(1.0, 0.7, 0.4), d * d * power); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  })
  const pools = scroller(new THREE.PlaneGeometry(26, 15).rotateX(-Math.PI / 2), poolMat, every(60, -4.8, { y: 0.03 }))
  group.add(lamps.mesh, pools.mesh)
  scrollers.push(lamps, pools)

  // The rail itself is continuous, so it can stand still.
  const profile = new THREE.Shape([[0, 0], [0.05, 0.04], [0.05, 0.1], [0, 0.15], [0.05, 0.2], [0.05, 0.26], [0, 0.3], [-0.02, 0.3], [-0.02, 0]].map(([x, y]) => new THREE.Vector2(x, y)))
  const rail = new THREE.Mesh(new THREE.ExtrudeGeometry(profile, { depth: 900, bevelEnabled: false }), steel)
  rail.rotation.y = Math.PI / 2
  rail.scale.x = -1
  rail.position.set(-450, 0.45, -8.42)
  group.add(rail)

  return {
    group,
    update(distance, night) {
      scrollers.forEach((s) => s.update(distance))
      lampMat.color.set('#6b625a').lerp(new THREE.Color('#ffdca8'), night)
      poolMat.uniforms.power.value = night * 0.34
    },
  }
}

/** The lights of the destination, far down the road. */
function createCity() {
  const rand = rng(55)
  const pos = []
  const col = []
  for (let i = 0; i < 520; i++) {
    const a = (rand() - 0.5) * 0.85 + (rand() - 0.5) * 0.35
    const r = 480 + rand() * 90
    pos.push(Math.cos(a) * r, 1 + rand() ** 3 * 26 * Math.max(0, 1 - Math.abs(a) * 1.8), Math.sin(a) * r)
    const c = new THREE.Color(rand() > 0.25 ? '#ffb066' : '#fff0d8').multiplyScalar(0.5 + rand() * 0.9)
    col.push(c.r, c.g, c.b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  const m = new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })
  const points = new THREE.Points(g, m)
  points.frustumCulled = false
  return points
}

/** Glowing route drawn on the lane in front of the truck. */
function createRoute() {
  const material = new THREE.ShaderMaterial({
    uniforms: { power: { value: 0 }, flow: { value: 0 }, color: { value: new THREE.Color(COLORS.signal) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float power, flow; uniform vec3 color; varying vec2 vUv;
      void main() {
        float across = abs(vUv.y - 0.5) * 2.0;
        float core = smoothstep(0.24, 0.12, across), halo = pow(1.0 - across, 2.5) * 0.4;
        float pulse = 0.65 + 0.35 * smoothstep(0.55, 1.0, fract(vUv.x * 22.0 - flow));
        float drawn = smoothstep(power, power - 0.08, vUv.x) * smoothstep(0.0, 0.012, vUv.x);
        gl_FragColor = vec4(color * 1.5, (core + halo) * pulse * drawn * min(1.0, power * 4.0));
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(520, 1.9).rotateX(-Math.PI / 2).translate(260, 0, 0), material)
  mesh.position.set(9, 0.05, 0)
  return { mesh, uniforms: material.uniforms }
}

const v = (x, y, z) => new THREE.Vector3(x, y, z)

/** Camera path of the hero: front corner, side with the cargo, chase, high view of the route. */
const KEYS = [
  { p: 0, pos: v(19.5, 1.7, 10), at: v(2.6, 1.35, 0.2) },
  { p: 0.1, pos: v(19, 1.8, 10.8), at: v(2.4, 1.35, 0.2) },
  { p: 0.36, pos: v(1.2, 2.7, 22.5), at: v(0.9, 1.1, 0) },
  { p: 0.54, pos: v(-5.2, 3.6, 20.5), at: v(0.3, 1.1, 0) },
  { p: 0.74, pos: v(-25, 6.2, 9.5), at: v(4, 2.4, -0.4) },
  { p: 1, pos: v(-33, 11, 9), at: v(14, 0.9, -7) },
]

/** Fixed views for the still images. */
const VIEWS = {
  front: { pos: v(18.5, 1.75, 9.6), at: v(3.4, 2.35, 0.2) },
  road: { pos: v(18, 3, 12), at: v(1.4, 0.3, 0) },
  load: { pos: v(-13.5, 4.4, 9.5), at: v(-3.4, 2.1, 0), glass: 1 },
  route: { pos: v(-30, 13, 7), at: v(14, 1.5, -0.5), night: 1, route: 1 },
  night: { pos: v(17, 2.6, 15), at: v(1.5, 2.2, 0), night: 1 },
}

export function createHighway({ quality = 1 } = {}) {
  const group = new THREE.Group()
  const sky = createSky()
  const mountains = createMountains()
  const roadside = createRoadside(quality)
  const city = createCity()
  const route = createRoute()
  const truck = createTruck()

  const roadMap = roadTexture()
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1200, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: roadMap, roughness: 0.7, metalness: 0.05, envMapIntensity: 0.55 }))
  road.position.z = -2
  road.receiveShadow = true
  const groundMap = groundTexture()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: groundMap, roughness: 1, envMapIntensity: 0.35 }))
  ground.position.y = -0.06
  ground.receiveShadow = true

  const sunGlow = glow('#ffb27a', 260, 0.5)
  sunGlow.position.set(-1, 0.05, -0.7).normalize().multiplyScalar(850)

  const sun = new THREE.DirectionalLight('#ffb584', 3)
  sun.position.set(-34, 13, -24)
  // the light that shapes the side the camera sees; it also throws the shadow
  const key = new THREE.DirectionalLight('#ffe2c8', 2.1)
  key.position.set(22, 26, 20)
  key.castShadow = true
  key.shadow.mapSize.setScalar(quality > 0.8 ? 2048 : 1024)
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 80 })
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.03
  const hemi = new THREE.HemisphereLight('#aebcd6', '#4a3a30', 0.7)

  // Dark, soft patch under the truck so it sits on the road even at night.
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(19, 5).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main() { vec2 e = smoothstep(vec2(0.0), vec2(0.07, 0.36), vUv) * smoothstep(vec2(0.0), vec2(0.07, 0.36), 1.0 - vUv); gl_FragColor = vec4(0.0, 0.0, 0.0, e.x * e.y * 0.8); }',
      transparent: true, depthWrite: false,
    }),
  )
  contact.position.set(0, 0.02, 0)

  group.add(sky.mesh, mountains.group, sunGlow, ground, road, contact, roadside.group, city, route.mesh, truck.group, sun, key, key.target, hemi)

  const fog = new THREE.FogExp2('#c08a6c', 0.0034)
  const dayFog = new THREE.Color('#b98a72')
  const nightFog = new THREE.Color('#10151f')

  const pos = new THREE.Vector3()
  const at = new THREE.Vector3()

  function heroCamera(p) {
    let i = 0
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
    const a = KEYS[i]
    const b = KEYS[i + 1]
    const t = smooth(span(p, a.p, b.p))
    // turn around the truck instead of cutting through it
    const ca = new THREE.Spherical().setFromVector3(a.pos.clone().sub(a.at))
    const cb = new THREE.Spherical().setFromVector3(b.pos.clone().sub(b.at))
    const c = new THREE.Spherical(lerp(ca.radius, cb.radius, t), lerp(ca.phi, cb.phi, t), lerp(ca.theta, cb.theta, t))
    at.lerpVectors(a.at, b.at, t)
    pos.setFromSpherical(c).add(at)
  }

  /** p: hero progress 0..1, or `view` for a still; time in seconds. */
  function update({ camera, p = 0, view, orbit = false, time = 0 }) {
    const fixed = VIEWS[view]
    let night
    let glass
    let routeT
    if (fixed) {
      pos.copy(fixed.pos)
      at.copy(fixed.at)
      night = fixed.night ?? 0
      glass = fixed.glass ?? 0
      routeT = fixed.route ?? 0
      if (orbit) {
        const a = Math.sin(time * 0.16) * 0.5
        pos.sub(at).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -a).add(at)
      }
    } else {
      heroCamera(p)
      night = smooth(span(p, 0.5, 0.86))
      glass = smooth(span(p, 0.22, 0.36)) * (1 - smooth(span(p, 0.54, 0.64)))
      routeT = span(p, 0.72, 0.98)
    }
    // tall screens: step back so the truck still fits
    const back = Math.min(1.75, Math.max(1, 1.45 / camera.aspect))
    pos.sub(at).multiplyScalar(back).add(at)
    pos.x += Math.sin(time * 0.6) * 0.05
    pos.y += Math.sin(time * 0.83) * 0.03
    camera.position.copy(pos)
    camera.lookAt(at)

    const distance = START.distance + (time - START.time) * SPEED
    truck.update({ distance, time, glass, night })
    roadside.update(distance, night)
    roadMap.offset.x = (distance / ROAD_TILE) % 1
    groundMap.offset.x = (distance / 30) % 1
    sky.uniforms.night.value = night
    mountains.setNight(night)
    city.material.opacity = night
    route.uniforms.power.value = routeT
    route.uniforms.flow.value = (time * 1.4) % 1
    sky.mesh.position.copy(camera.position)
    sun.intensity = lerp(3, 0, night)
    key.intensity = lerp(2.1, 0.95, night)
    key.color.set('#ffe2c8').lerp(new THREE.Color('#8fa8d8'), night)
    hemi.intensity = lerp(0.7, 0.42, night)
    sunGlow.material.opacity = 0.5 * (1 - night)
    fog.color.copy(dayFog).lerp(nightFog, night)
    return { environment: lerp(0.85, 0.34, night) }
  }

  return { group, fog, update, dispose: () => disposeTree(group), environment: {} }
}
