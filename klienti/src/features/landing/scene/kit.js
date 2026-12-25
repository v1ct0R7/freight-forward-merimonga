import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/*
 * Small toolbox shared by the truck, ship and plane scenes. Everything is built in code:
 * no downloaded models, textures or HDR files. Units are metres, vehicles face +x.
 */

export const COLORS = { signal: '#ff6a2b', ink: '#121416', fog: '#f3f4f4', nardo: '#686a6c' }

/** Deterministic random, so the world looks the same on every visit. */
export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export const lerp = (a, b, t) => a + (b - a) * t

/** Collects geometry per material and merges it, so a detailed vehicle is only a few draw calls. */
export class Parts {
  constructor() { this.byMaterial = new Map() }

  add(material, geometry, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    geometry.dispose()
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new THREE.Vector3(...scale),
    ))
    if (!this.byMaterial.has(material)) this.byMaterial.set(material, [])
    this.byMaterial.get(material).push(g)
    return this
  }

  /** Box with rounded edges, `at` is its centre. */
  box(material, w, h, d, x, y, z, { r = 0.03, ...opts } = {}) {
    const radius = Math.min(r, w / 2.01, h / 2.01, d / 2.01)
    const g = radius > 0.012 ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d)
    return this.add(material, g, { at: [x, y, z], ...opts })
  }

  /** The same box on both sides of the vehicle. */
  pair(material, w, h, d, x, y, z, opts) {
    return this.box(material, w, h, d, x, y, z, opts).box(material, w, h, d, x, y, -z, opts)
  }

  cyl(material, r, len, x, y, z, axis = 'z', seg = 24) {
    const rot = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0]
    return this.add(material, new THREE.CylinderGeometry(r, r, len, seg), { at: [x, y, z], rot })
  }

  build({ castShadow = true, receiveShadow = true } = {}) {
    const group = new THREE.Group()
    for (const [material, list] of this.byMaterial) {
      const mesh = new THREE.Mesh(mergeGeometries(list), material)
      list.forEach((g) => g.dispose())
      mesh.castShadow = castShadow && !material.transparent
      mesh.receiveShadow = receiveShadow
      group.add(mesh)
    }
    return group
  }
}

/** Side profile (x, y) pushed out over the width of the vehicle, with soft edges. */
export function extrudeSide(shape, width, bevel = 0.08, curveSegments = 16) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments })
  g.translate(0, 0, -(width - bevel * 2) / 2)
  return g
}

export function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y)
  return s
}

export function polygon(points) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}

export function canvasTexture(w, h, draw, { repeat, srgb = true } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(...repeat)
  }
  texture.redraw = () => { draw(canvas.getContext('2d'), w, h); texture.needsUpdate = true }
  texture.redraw()
  return texture
}

let glowMap = null
/** Soft additive light spot (lamps, sun). Cheaper than a bloom pass. */
export function glow(color, size, opacity = 1) {
  glowMap ??= canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.18, 'rgba(255,255,255,0.45)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.clearRect(0, 0, 128, 128)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  s.scale.setScalar(size)
  return s
}

/** Sky dome: gradient, sun glow and stars. `night` 0..1 darkens it. */
export function createSky({ sun = [-1, 0.05, -0.7], top = '#2b3a52', mid = '#76809a', horizon = '#ff9a5e', low = '#3a3430' } = {}) {
  const c = (v) => ({ value: new THREE.Color(v) })
  const material = new THREE.ShaderMaterial({
    uniforms: {
      top: c(top), mid: c(mid), horizon: c(horizon), low: c(low),
      nTop: c('#05070c'), nMid: c('#101826'), nHorizon: c('#3a2a2c'),
      sun: { value: new THREE.Vector3(...sun).normalize() }, night: { value: 0 },
    },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      uniform vec3 top, mid, horizon, low, nTop, nMid, nHorizon, sun; uniform float night;
      varying vec3 vDir;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(vec3(i, 1.0)), hash(vec3(i + vec2(1, 0), 1.0)), f.x), mix(hash(vec3(i + vec2(0, 1), 1.0)), hash(vec3(i + vec2(1, 1), 1.0)), f.x), f.y); }
      float fbm(vec2 p) { float a = 0.0, k = 0.5; for (int i = 0; i < 5; i++) { a += n2(p) * k; p = p * 2.03 + 11.7; k *= 0.5; } return a; }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        float toSun = max(dot(d, sun), 0.0);
        vec3 t = mix(top, nTop, night), m = mix(mid, nMid, night), z = mix(horizon, nHorizon, night);
        z = mix(mix(z, m, 0.55), z, smoothstep(0.0, 1.0, toSun * 0.75 + 0.25));
        vec3 col = mix(z, m, smoothstep(0.0, 0.2, h));
        col = mix(col, t, smoothstep(0.12, 0.65, h));
        col = mix(col, mix(low, nTop, night), smoothstep(0.0, -0.12, h));
        col += (1.0 - night) * (vec3(1.0, 0.78, 0.55) * smoothstep(0.99935, 0.9997, toSun) * 0.7 + vec3(1.0, 0.55, 0.28) * (pow(toSun, 260.0) * 0.45 + pow(toSun, 20.0) * 0.2));
        // thin evening clouds, lit from below by the sun
        vec2 q = d.xz / (h + 0.14);
        float cloud = smoothstep(0.5, 0.82, fbm(vec2(q.x * 0.55, q.y * 1.5) + 3.0)) * smoothstep(0.03, 0.2, h) * smoothstep(0.95, 0.4, h);
        col = mix(col, mix(mix(m, z, 0.5) + vec3(0.34, 0.17, 0.1) * (0.35 + toSun * 0.65), nMid * 1.6, night), cloud * (0.62 - night * 0.3));
        vec3 cell = floor(d * 190.0);
        float star = step(0.9972, hash(cell)) * smoothstep(0.55, 0.0, length(fract(d * 190.0) - 0.5));
        col += star * smoothstep(0.08, 0.4, h) * night * 0.9;
        col += (hash(d * 911.0) - 0.5) / 255.0;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: false,
  })
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), material)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, uniforms: material.uniforms }
}

/** Studio-like reflections for paint, glass and chrome: warm horizon, cool sky, two long soft lights. */
export function createEnvironment(gl, { horizon = '#ff9d66', sky = '#8fa3c4', ground = '#1b1a1a' } = {}) {
  const scene = new THREE.Scene()
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      uniforms: { a: { value: new THREE.Color(ground) }, b: { value: new THREE.Color(horizon) }, c: { value: new THREE.Color(sky) } },
      vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 v; void main() { float h = normalize(v).y; vec3 k = mix(b, c, smoothstep(0.02, 0.35, h)); k = mix(k, a, smoothstep(0.02, -0.06, h)); gl_FragColor = vec4(k * 0.9, 1.0); }',
      side: THREE.BackSide,
    }),
  )
  scene.add(dome)
  const strip = (w, h, power, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  strip(50, 5, 5, 0, 26, 22)
  strip(14, 9, 3.4, 30, 12, 14)
  strip(40, 4, 2.4, 0, 22, -26)
  const pmrem = new THREE.PMREMGenerator(gl)
  const target = pmrem.fromScene(scene, 0.03)
  pmrem.dispose()
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
  return target
}

export function disposeTree(root) {
  root.traverse((o) => {
    if (!o.isSprite) o.geometry?.dispose()
    for (const m of o.material ? [].concat(o.material) : []) {
      for (const v of Object.values(m)) if (v?.isTexture && v !== glowMap) v.dispose()
      m.dispose()
    }
    if (o.isInstancedMesh) o.dispose()
  })
}
