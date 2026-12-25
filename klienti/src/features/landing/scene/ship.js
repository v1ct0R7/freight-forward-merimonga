import * as THREE from 'three'
import { COLORS, Parts, canvasTexture, createSky, disposeTree, glow, rng } from './kit'

const L = 150 // ship length
const HALF = 12 // half of its width

/** Moving sea: sine waves, sky reflection and sun glitter, foam along the hull. */
function createSea() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 }, eye: { value: new THREE.Vector3() },
      deep: { value: new THREE.Color('#0a2233') }, sky: { value: new THREE.Color('#7f8ba6') }, warm: { value: new THREE.Color('#ff9f68') },
      haze: { value: new THREE.Color('#c79078') }, sun: { value: new THREE.Vector3(-0.8, 0.12, -0.9).normalize() },
    },
    vertexShader: `
      uniform float time; varying vec3 vP;
      float w(vec2 p) { return sin(p.x * 0.08 + time * 0.9) * 0.42 + sin(p.x * 0.05 + p.y * 0.11 - time * 0.7) * 0.36 + sin(p.y * 0.19 + time * 1.1) * 0.14; }
      void main() { vec4 p = modelMatrix * vec4(position, 1.0); p.y += w(p.xz + vec2(time * 7.0, 0.0)); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `
      uniform float time; uniform vec3 eye, deep, sky, warm, haze, sun; varying vec3 vP;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float h(vec2 p) { float a = 0.0, k = 1.0; for (int i = 0; i < 5; i++) { a += noise(p + time * 0.35 * float(i + 1) * 0.6) * k; p = mat2(1.7, 1.1, -1.1, 1.7) * p; k *= 0.5; } return a; }
      void main() {
        vec2 p = vP.xz + vec2(time * 7.0, 0.0);
        float dist = length(eye - vP);
        float e = 0.12 + dist * 0.002;
        float n0 = h(p * 0.32);
        vec3 n = normalize(vec3(n0 - h((p + vec2(e, 0)) * 0.32), e * (1.0 + dist * 0.012), n0 - h((p + vec2(0, e)) * 0.32)));
        vec3 v = normalize(eye - vP);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 r = reflect(-v, n);
        vec3 refl = mix(warm, sky, smoothstep(0.0, 0.35, r.y));
        vec3 c = mix(deep, refl, clamp(fres, 0.0, 0.85));
        c += vec3(1.0, 0.7, 0.45) * pow(max(dot(r, sun), 0.0), 180.0) * 2.2;
        // foam at the bow, along the hull and in the wake behind the ship
        float along = vP.x, side = abs(vP.z);
        float hull = ${HALF.toFixed(1)} * smoothstep(${(L / 2 + 3).toFixed(1)}, ${(L / 2 - 30).toFixed(1)}, along);
        float gap = side - hull;
        float edge = smoothstep(4.5, 0.0, gap) * step(-1.5, gap) * smoothstep(${(-L / 2).toFixed(1)}, ${(-L / 2 + 6).toFixed(1)}, along) * step(along, ${(L / 2 + 4).toFixed(1)});
        float spread = (${(L / 2).toFixed(1)} - along) * 0.2;
        float arm = smoothstep(3.6, 0.0, abs(side - 2.0 - spread)) * smoothstep(-160.0, 60.0, along) * step(along, ${(L / 2).toFixed(1)}) * 0.55;
        float wake = smoothstep(14.0, 2.0, side) * smoothstep(-260.0, -80.0, along) * step(along, ${(-L / 2 + 1).toFixed(1)}) * 0.8;
        float foam = max(max(edge, arm), wake) * smoothstep(0.55, 1.15, h(p * 0.55) );
        c = mix(c, vec3(0.93, 0.9, 0.88), clamp(foam, 0.0, 0.9));
        c = mix(c, haze, smoothstep(180.0, 780.0, dist));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 220, 220).rotateX(-Math.PI / 2), material)
  mesh.frustumCulled = false
  return { mesh, uniforms: material.uniforms }
}

/** Deck outline (x, z) with a pointed bow. */
function deck(inset = 0, bow = 0) {
  const h = HALF - inset
  const s = new THREE.Shape()
  s.moveTo(-L / 2 + inset, -h + 2)
  s.quadraticCurveTo(-L / 2 + inset, -h, -L / 2 + 3, -h)
  s.lineTo(L / 2 - 34, -h)
  s.bezierCurveTo(L / 2 - 14, -h, L / 2 - 3 + bow, -4, L / 2 + bow - inset, 0)
  s.bezierCurveTo(L / 2 - 3 + bow, 4, L / 2 - 14, h, L / 2 - 34, h)
  s.lineTo(-L / 2 + 3, h)
  s.quadraticCurveTo(-L / 2 + inset, h, -L / 2 + inset, h - 2)
  s.closePath()
  return s
}

function slab(shape, height, y, flare = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 40, steps: 6 })
  g.rotateX(-Math.PI / 2)
  if (flare) {
    // the bow leans forward and out as it rises
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const f = Math.max(0, (p.getX(i) - (L / 2 - 40)) / 40) * (p.getY(i) / height)
      p.setX(i, p.getX(i) + f * f * flare)
    }
    g.computeVertexNormals()
  }
  g.translate(0, y, 0)
  return g
}

function containerTexture() {
  return canvasTexture(256, 64, (c, w, h) => {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, w, h)
    for (let x = 6; x < w - 6; x += 7) {
      c.fillStyle = 'rgba(0,0,0,0.26)'; c.fillRect(x, 5, 2.5, h - 10)
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(x + 3, 5, 1.5, h - 10)
    }
    c.strokeStyle = 'rgba(0,0,0,0.45)'
    c.lineWidth = 4
    c.strokeRect(1, 1, w - 2, h - 2)
  })
}

function createShip() {
  const std = (o) => new THREE.MeshStandardMaterial(o)
  const hull = std({ color: '#18202a', roughness: 0.45, metalness: 0.25 })
  const boot = std({ color: '#8c2f1d', roughness: 0.6 })
  const deckMat = std({ color: '#5a3a30', roughness: 0.9 })
  const white = std({ color: '#eceeee', roughness: 0.5 })
  const dark = std({ color: '#14181d', roughness: 0.4, metalness: 0.4 })
  const orange = std({ color: COLORS.signal, roughness: 0.5 })
  const windows = std({ color: '#0b1017', roughness: 0.12, metalness: 0.6, emissive: '#ffb86b', emissiveIntensity: 0.55 })
  const parts = new Parts()
  parts.add(boot, slab(deck(0.6, -4), 3, -2.4, 2))
  parts.add(hull, slab(deck(0, -1), 7.4, 0.4, 6))
  parts.add(orange, slab(deck(-0.06, 4.9), 0.5, 7.1))
  parts.add(deckMat, slab(deck(0.7, 4), 0.2, 7.75))
  // forecastle
  const bow = new THREE.Shape()
  bow.moveTo(L / 2 - 20, -9.4)
  bow.bezierCurveTo(L / 2 - 8, -8, L / 2 + 1, -3, L / 2 + 5, 0)
  bow.bezierCurveTo(L / 2 + 1, 3, L / 2 - 8, 8, L / 2 - 20, 9.4)
  bow.closePath()
  parts.add(hull, slab(bow, 2.6, 7.6))
  parts.cyl(white, 0.3, 9, L / 2 - 8, 14, 0, 'y', 12)
  // bridge, wings, funnel, masts
  const bx = -48
  parts.box(white, 11, 22, 20, bx, 18.6, 0, { r: 0.4 })
  parts.box(white, 7, 3.4, 25, bx + 1.6, 30, 0, { r: 0.4 })
  parts.box(windows, 7.1, 1.3, 24.4, bx + 1.65, 30.5, 0, { r: 0 })
  for (let i = 0; i < 6; i++) parts.box(windows, 11.06, 0.8, 17.5, bx, 11.5 + i * 2.9, 0, { r: 0 })
  parts.box(white, 7.6, 0.4, 25.6, bx + 1.6, 31.9, 0)
  parts.cyl(white, 0.25, 7, bx, 35, 0, 'y', 10)
  parts.box(white, 0.3, 0.3, 6, bx, 36.4, 0, { r: 0 })
  parts.box(orange, 6.5, 12, 7, bx - 13, 16, 0, { r: 1.2 })
  parts.box(dark, 6.6, 2.4, 7.1, bx - 13, 20.4, 0, { r: 1.1 })
  for (const z of [-1.4, 1.4]) parts.cyl(dark, 0.6, 3, bx - 13, 23, z, 'y', 14)
  // lifeboats
  for (const s of [1, -1]) parts.cyl(orange, 1.1, 6, bx, 14.5, 11 * s, 'x', 16)
  const group = parts.build()

  // containers
  const rand = rng(1309)
  const boxes = []
  const bays = [-69.5, -34, -20.6, -7.2, 6.2, 19.6, 33, 46.4]
  bays.forEach((x, b) => {
    const rows = b === 7 ? 3 : 4
    const max = b === 0 ? 3 : b === 7 ? 4 : 6
    for (let r = -rows; r <= rows; r++) {
      const height = Math.max(2, max - Math.floor(rand() * 2.4))
      for (let l = 0; l < height; l++) boxes.push([x, 9.3 + l * 2.62, r * 2.52])
    }
  })
  const palette = ['#ff6a2b', '#1f3f5c', '#e8e6e0', '#7b2f24', '#2d5b57', '#c98f3c', '#54616d', '#a7adb1', '#143049'].map((c) => new THREE.Color(c))
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(12.6, 2.56, 2.44), new THREE.MeshStandardMaterial({ map: containerTexture(), roughness: 0.6, metalness: 0.15 }), boxes.length)
  const d = new THREE.Object3D()
  boxes.forEach((p, i) => {
    d.position.set(...p)
    d.updateMatrix()
    mesh.setMatrixAt(i, d.matrix)
    mesh.setColorAt(i, palette[Math.floor(rand() * palette.length)])
  })
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  group.add(mesh)
  const mast = glow('#fff1d6', 5, 0.8)
  mast.position.set(bx, 38.6, 0)
  group.add(mast)
  return group
}

export function createOcean() {
  const group = new THREE.Group()
  const sky = createSky({ sun: [-0.8, 0.09, -0.9], top: '#3a4d6b', mid: '#8d93a8', horizon: '#ffab78', low: '#8a6a5c' })
  const sea = createSea()
  const ship = createShip()
  const key = new THREE.DirectionalLight('#ffe0c4', 2.6)
  key.position.set(70, 80, 90)
  key.castShadow = true
  key.shadow.mapSize.setScalar(2048)
  Object.assign(key.shadow.camera, { left: -95, right: 95, top: 70, bottom: -70, near: 1, far: 320 })
  key.shadow.normalBias = 0.3
  const sun = new THREE.DirectionalLight('#ff9d62', 3)
  sun.position.set(-80, 18, -90)
  group.add(sky.mesh, sea.mesh, ship, key, sun, new THREE.HemisphereLight('#b6c2da', '#2b3a44', 0.8))
  const at = new THREE.Vector3(4, 0, 0)

  function update({ camera, time = 0, orbit = true }) {
    const a = 0.72 + (orbit ? Math.sin(time * 0.13) * 0.3 : 0)
    const r = 172 * Math.min(1.8, Math.max(1, 1.45 / camera.aspect))
    camera.position.set(at.x + Math.sin(a) * r, 21 + Math.sin(time * 0.2) * 2, at.z + Math.cos(a) * r)
    camera.lookAt(at)
    ship.position.y = Math.sin(time * 0.6) * 0.35
    ship.rotation.set(Math.sin(time * 0.5) * 0.008, 0, Math.sin(time * 0.42) * 0.006)
    sea.uniforms.time.value = time
    sea.uniforms.eye.value.copy(camera.position)
    sky.mesh.position.copy(camera.position)
    return { environment: 0.8 }
  }
  return { group, fog: new THREE.Fog('#c79078', 260, 1300), update, dispose: () => disposeTree(group), environment: { horizon: '#ffb184' } }
}
