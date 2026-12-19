import { T, ball, group, mesh, ring, shape, tube, PI, TAU, sin, cos } from './art.js'

const W = 0xfffefe,
  K = 0x201b26,
  red = 0xee0839,
  blue = 0x1088de,
  yellow = 0xffcf28,
  rose = 0xff8fab,
  dark = 0x252233,
  cocoa = 0x592c26,
  milk = 0xfff2ca
const ink = new T.MeshStandardMaterial({ color: 0x120f16, roughness: 0.24 })
const porcelain = new T.MeshStandardMaterial({ color: W, roughness: 0.69 })
const sides = [-1, 1]
const surfaces = new Map()
const power = (a, n) => Math.sign(a) * Math.abs(a) ** n
function plush(p, c, x, y, z, w, h, d, n = 0.83, taper = 0) {
  const key = n + ':' + taper
  if (!surfaces.has(key)) {
    const g = new T.SphereGeometry(1, 48, 32),
      a = g.attributes.position
    for (let j = 0; j < a.count; j++) {
      const v = power(a.getY(j), n),
        s = 1 - taper * v
      a.setXYZ(j, power(a.getX(j), n) * s, v, power(a.getZ(j), n) * s)
    }
    g.computeVertexNormals()
    g.computeBoundingSphere()
    surfaces.set(key, g)
  }
  return mesh(p, surfaces.get(key), c, x, y, z, w, h, d)
}
// Smooth rings along a curved centre line. Each section defines height, two radii and offsets.
function loft(p, c, sections) {
  const key = JSON.stringify(sections)
  if (!surfaces.has(key)) {
    const pts = [],
      faces = [],
      N = 32,
      M = 5 * (sections.length - 1)
    const tracks = [0, 1, 2, 3, 4].map(
      (k) =>
        new T.CatmullRomCurve3(
          sections.map((r, i) => new T.Vector3(i, r[k] || 0, 0)),
          false,
          'catmullrom',
          0.42,
        ),
    )
    for (let j = 0; j <= M; j++) {
      const [y, rx, rz, dx, dz] = tracks.map((a) => a.getPoint(j / M).y)
      for (let k = 0; k < N; k++) {
        const a = (k * TAU) / N
        pts.push(dx + Math.max(0, rx) * sin(a), y, dz + Math.max(0, rz) * cos(a))
        if (j === M) continue
        const b = j * N + k,
          e = j * N + ((k + 1) % N)
        faces.push(b, e, b + N, e, e + N, b + N)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    surfaces.set(key, g)
  }
  return mesh(p, surfaces.get(key), c, 0, 0, 0)
}
function stroke(g, c, pts, r = 0.014) {
  tube(g, c, pts, r, 18)
  for (const point of [pts[0], pts.at(-1)]) ball(g, c, ...point, r, r, r, 9)
}
export function ribbon(p, color, scale = 1, center = color) {
  const b = group(p)
  b.scale.setScalar(scale)
  for (const i of sides) {
    const l = loft(b, color, [
      [-0.105, 0, 0],
      [-0.02, 0.109, 0.075],
      [0.143, 0.189, 0.105],
      [0.278, 0.21, 0.118],
      [0.354, 0.176, 0.093],
      [0.398, 0.098, 0.056],
      [0.406, 0, 0],
    ])
    l.rotation.z = (-i * PI) / 2
    for (const k of [-1, 1]) {
      const fold = ball(b, color, i * 0.132, 0, 0.099 * k, 0.092, 0.064, 0.043, 22)
      fold.rotation.z = i * 0.22
    }
  }
  ball(b, center, 0, 0, 0, 0.149, 0.153, 0.164, 32)
  return b
}
function catEar(ear, i, color, inner) {
  loft(ear, color, [
    [-0.253, 0, 0],
    [-0.163, 0.214, 0.214],
    [-0.026, 0.222, 0.21],
    [0.112, 0.173, 0.153, 0.046 * i],
    [0.244, 0.088, 0.084, 0.094 * i],
    [0.276, 0.053, 0.054, 0.105 * i],
    [0.288, 0, 0, 0.107 * i],
  ])
  if (inner) {
    const g = group(ear, 0, 0, 0.112)
    g.scale.set(0.674, 0.741, 0.529)
    catEar(g, i, inner)
  }
}
function smile(g, y, z, c = K, r = 0.014, w = 0.088) {
  stroke(
    g,
    c,
    [
      [-w, y, z - 0.005],
      [0, y - 0.044, z],
      [w, y, z - 0.005],
    ],
    r,
  )
}
function whiskers(head, i, amount = 3) {
  for (let j = 0; j < amount; j++) {
    const k = j - (amount - 1) / 2
    stroke(
      head,
      K,
      [
        [0.593 * i, -0.131 + k * 0.12, 0.363],
        [0.75 * i, -0.138 + k * 0.159, 0.27],
        [i * (0.94 + 0.038 * k), -0.148 + k * 0.232, 0.204],
      ],
      0.019,
    )
  }
}
function eye(eyes, head, x, y, z, rx, ry, color = ink, dot = true) {
  const e = group(head, x, y, z)
  e.rotation.y = x * 0.68
  eyes.push(e)
  ball(e, color, 0, 0, 0, rx, ry, Math.min(0.053, rx * 0.74), 26)
  if (dot) ball(e, W, -rx * 0.22, ry * 0.39, Math.min(0.053, rx * 0.74) * 0.91, rx * 0.19)
  return e
}
function curl(g, y, z, w = 0.06, c = K) {
  for (const i of sides)
    stroke(
      g,
      c,
      [
        [0, y, z],
        [w * i, y - 0.051, z - 0.001],
        [1.69 * w * i, y - 0.027, z - 0.007],
        [1.72 * w * i, y + 0.005, z - 0.007],
      ],
      0.013,
    )
}
function kitty({ hips, chest, head, limbs, eyes, trim, accent }) {
  const denim = new T.MeshStandardMaterial({ color: blue, roughness: 0.78 })
  plush(hips, denim, 0, 0.029, 0, 0.463, 0.341, 0.358, 0.79)
  plush(chest, yellow, 0, -0.046, 0, 0.434, 0.285, 0.323, 0.9)
  plush(chest, denim, 0, -0.14, 0, 0.383, 0.191, 0.37, 0.71)
  plush(head, porcelain, 0, 0, 0, 0.809, 0.606, 0.598, 0.839, 0.046)
  ball(head, 0xec9610, 0, -0.184, 0.579, 0.086, 0.058, 0.042, 30)
  ball(head, yellow, 0, -0.179, 0.59, 0.076, 0.048, 0.043, 28)
  ball(hips, W, 0, -0.068, -0.371, 0.133, 0.136, 0.14, 24)
  for (const { ear, arm, leg, i } of limbs) {
    ear.position.set(0.537 * i, 0.403, 0)
    catEar(ear, i, porcelain)
    eye(eyes, head, 0.386 * i, -0.088, 0.551, 0.058, 0.081)
    whiskers(head, i)
    plush(arm, yellow, 0, -0.117, 0, 0.171, 0.195, 0.167, 0.82)
    plush(arm, W, 0, -0.322, 0.013, 0.161, 0.19, 0.172, 0.85)
    ball(arm, W, -0.079 * i, -0.302, 0.133, 0.071, 0.091, 0.068)
    plush(leg, W, 0, -0.225, 0.027, 0.211, 0.222, 0.243, 0.719)
    for (const front of [-1, 1]) {
      const strap = group(chest, 0.24 * i, 0.019, 0.302 * front)
      plush(strap, denim, 0, 0, 0, 0.082, 0.194, 0.062, 0.738).rotation.z = -i * 0.169
    }
    ball(chest, 0xfb9721, 0.218 * i, -0.071, 0.361, 0.07, 0.069, 0.046)
    ball(chest, 0xffdd69, 0.218 * i, -0.065, 0.381, 0.055, 0.055, 0.042)
    for (const x of [-0.014, 0.014]) ball(chest, 0xb86b35, 0.218 * i + x, -0.065, 0.422, 0.007)
  }
  trim.name = 'EarBow'
  trim.position.set(0.426, 0.449, 0.328)
  ball(trim, accent, 0, 0, -0.328, 0.123, 0.119, 0.342, 26)
  const b = ribbon(trim, accent, 0.952)
  b.rotation.y = 0.36
  b.rotation.z = -0.345
  const back = group(trim, 0, 0, -0.656)
  back.rotation.y = -0.36
  ribbon(back, accent, 0.927).rotation.z = -0.345
}
function tinyBody({ hips, chest, limbs }, fur, shirt = fur, foot = fur) {
  plush(hips, shirt, 0, 0.134, 0, 0.391, 0.425, 0.329, 0.877, 0.172)
  for (const { arm, leg, i } of limbs) {
    arm.position.x = -0.012 * i
    ball(arm, shirt, 0, -0.124, 0, 0.136, 0.191, 0.141, 24)
    ball(arm, fur, 0, -0.297, 0.029, 0.128, 0.174, 0.135, 22)
    ball(leg, fur, 0, -0.147, 0, 0.149, 0.224, 0.157, 22)
    plush(leg, foot, 0, -0.328, 0.067, 0.17, 0.121, 0.221, 0.81)
  }
  ball(hips, fur, 0, 0.034, -0.316, 0.133)
}
function pochacco(r) {
  const { head, eyes, limbs, chest } = r
  tinyBody(r, W, 0xf17b94)
  plush(head, W, 0, 0.018, 0, 0.613, 0.68, 0.54, 0.837, 0.065)
  ball(head, W, 0, -0.311, 0, 0.689, 0.339, 0.539, 34)
  for (const { ear, i } of limbs) {
    ear.position.set(0.411 * i, 0.461, 0)
    loft(ear, K, [
      [-0.067, 0, 0],
      [0.059, 0.062, 0.067, 0.025 * i],
      [0.258, 0.106, 0.08, 0.164 * i],
      [0.423, 0.069, 0.055, 0.284 * i],
      [0.441, 0, 0, 0.319 * i],
    ])
    eye(eyes, head, 0.254 * i, -0.202, 0.523, 0.044, 0.061)
  }
  for (let i = -1; i <= 1; i++)
    ball(head, K, 0.124 * i, 0.677, 0.01, 0.039, 0.113 - 0.034 * Math.abs(i), 0.049).rotation.z =
      -0.467 * i + 0.24
  ball(head, K, 0, -0.286, 0.542, 0.064, 0.042, 0.035)
  ring(chest, 0xb82354, 0, 0.085, 0, 0.301, 0.04, true)
  shape(chest, W, 'heart', 0, -0.145, 0.333, 0.114)
}
function chococat(r) {
  const { head, eyes, limbs, hips, chest } = r
  tinyBody(r, K)
  plush(head, K, 0, 0, 0, 0.759, 0.614, 0.558, 0.905)
  for (const { ear, i } of limbs) {
    catEar(ear, i, K, 0xffdd83)
    whiskers(head, i, 2)
    const e = eye(eyes, head, 0.308 * i, -0.066, 0.518, 0.18, 0.191, W, false)
    ball(e, ink, -0.042 * i, -0.006, 0.05, 0.079, 0.085, 0.032, 20)
    ball(e, W, -0.042 * i - 0.019, 0.022, 0.08, 0.013)
  }
  ball(head, 0x9f6554, 0, -0.219, 0.54, 0.067, 0.053, 0.039)
  ring(chest, 0xff888c, 0, 0.037, 0, 0.331, 0.059, true)
  stroke(
    hips,
    K,
    [
      [0, 0, -0.222],
      [0.539, -0.101, -0.391],
      [0.79, 0.051, -0.289],
      [0.925, 0.395, -0.18],
    ],
    0.036,
  )
}
function melody(r) {
  const { head, limbs, eyes, chest } = r
  tinyBody(r, W)
  plush(head, red, 0, 0.032, 0, 0.741, 0.614, 0.583, 0.845, 0.045)
  plush(head, W, 0, -0.166, 0.328, 0.595, 0.373, 0.321, 0.902)
  for (const { ear, i } of limbs) {
    eye(eyes, head, 0.334 * i, -0.145, 0.602, 0.057, 0.088)
    if (i < 0) {
      loft(ear, red, [
        [-0.165, 0, 0],
        [-0.03, 0.179, 0.137],
        [0.331, 0.167, 0.159, 0.077],
        [0.538, 0.121, 0.14, 0.141],
        [0.584, 0, 0, 0.176],
      ])
      ball(ear, red, 0.298, 0.324, 0.171, 0.154, 0.333, 0.161, 28).rotation.z = 0.511
      ribbon(group(ear, -0.011, 0.028, 0.335), yellow, 0.687).rotation.z = 0.231
    } else {
      ball(ear, red, 0.192, 0.102, -0.09, 0.493, 0.177, 0.181, 34).rotation.z = -0.349
    }
    ball(chest, red, 0.213 * i, 0.021, 0.135, 0.232, 0.127, 0.27).rotation.z = i * 0.267
  }
  ball(head, yellow, 0, -0.204, 0.658, 0.062, 0.037, 0.032)
  smile(head, -0.267, 0.648, cocoa)
}
function kuromi(r) {
  const { head, limbs, eyes, chest, hips } = r
  tinyBody(r, W)
  plush(head, dark, 0, 0.013, 0, 0.756, 0.617, 0.576, 0.85)
  plush(head, W, 0, -0.133, 0.304, 0.571, 0.434, 0.339, 0.868)
  for (const { ear, i } of limbs) {
    loft(ear, dark, [
      [-0.16, 0, 0],
      [-0.056, 0.16, 0.12, 0.094 * i],
      [0.074, 0.235, 0.146, 0.218 * i],
      [0.292, 0.136, 0.116, 0.335 * i],
      [0.517, 0, 0, 0.492 * i],
    ])
    ball(ear, dark, 0.494 * i, 0.526, 0, 0.083)
    const g = eye(eyes, head, 0.315 * i, -0.1, 0.596, 0.069, 0.093, ink, false)
    stroke(
      g,
      dark,
      [
        [-0.065 * i, 0.034, 0.05],
        [0.021 * i, 0.074, 0.049],
        [0.108 * i, 0.122, 0.016],
      ],
      0.023,
    )
    ball(g, W, 0.015 * i, 0.023, 0.051, 0.014)
    ball(chest, dark, 0.221 * i, -0.006, 0.091, 0.236, 0.139, 0.293).rotation.z = i * 0.58
    ball(chest, rose, i * 0.397, -0.123, 0.204, 0.056)
  }
  const skull = group(head, 0, 0.29, 0.536)
  ball(skull, rose, 0, 0, 0, 0.215, 0.166, 0.074, 26)
  for (const i of sides) ball(skull, K, 0.077 * i, -0.023, 0.064, 0.028, 0.041, 0.016)
  for (const i of [-1, 0, 1]) ball(skull, rose, 0.063 * i, -0.14, 0.023, 0.033, 0.053, 0.03)
  ball(head, rose, 0, -0.192, 0.646, 0.052, 0.033, 0.029)
  smile(head, -0.256, 0.638)
  stroke(
    hips,
    dark,
    [
      [0, 0, -0.255],
      [-0.452, -0.073, -0.347],
      [-0.756, 0.096, -0.207],
      [-0.687, 0.312, -0.141],
    ],
    0.034,
  )
  const tip = group(hips, -0.691, 0.311, -0.141)
  loft(tip, dark, [
    [-0.014, 0, 0],
    [0, 0.122, 0.054],
    [0.208, 0, 0],
  ]).rotation.z = -0.299
}

function cinnamon(r) {
  const { head, limbs, eyes, hips } = r
  tinyBody(r, W)
  plush(head, W, 0, 0, 0, 0.741, 0.534, 0.545, 0.846, 0.115)
  for (const { ear, i } of limbs) {
    ear.position.set(0.578 * i, 0.234, 0)
    const flap = group(ear)
    flap.rotation.z = -i * PI * 0.5
    loft(flap, W, [
      [-0.15, 0, 0],
      [0.008, 0.177, 0.173],
      [0.399, 0.203, 0.186, i * 0.178],
      [0.858, 0.269, 0.209, i * 0.248],
      [1.105, 0.239, 0.197, i * 0.21],
      [1.213, 0.137, 0.125, i * 0.191],
      [1.254, 0, 0, i * 0.178],
    ])
    eye(eyes, head, 0.371 * i, -0.061, 0.504, 0.056, 0.083, 0x3088c4)
    ball(head, 0xffb3bc, 0.479 * i, -0.2, 0.419, 0.111, 0.061, 0.05).rotation.y = 0.69 * i
  }
  curl(head, -0.126, 0.546, 0.071, 0x467ea3)
  const spiral = []
  for (let k = 0; k <= 50; k++) {
    const a = k * 0.178,
      u = 0.323 - 0.00565 * k
    spiral.push([0.325 + u * cos(a), 0.091 + u * sin(a), -0.436 - 0.0024 * k])
  }
  ball(hips, W, 0.333, 0.093, -0.432, 0.355, 0.367, 0.213, 30)
  stroke(hips, 0xebd7dc, spiral, 0.097)
}
function keroppi(r) {
  const { head, limbs, eyes, chest, hips } = r
  const lime = 0xb3dc44
  tinyBody(r, lime, W, lime)
  ball(head, lime, 0, -0.127, 0, 0.766, 0.47, 0.55, 36)
  for (const { i } of limbs) {
    ball(head, W, 0.349 * i, 0.354, 0.204, 0.357, 0.362, 0.327, 36)
    eye(eyes, head, 0.209 * i, 0.354, 0.509, 0.098, 0.111)
    ball(head, rose, 0.499 * i, -0.214, 0.408, 0.106, 0.088, 0.06)
    ball(hips, red, 0.24 * i, 0.111, 0.233, 0.092, 0.344, 0.078, 24).rotation.z = -0.136 * i
    for (let k = -1; k <= 1; k++)
      ball(hips, lime, 0.2 * i + k * 0.084, -0.423, 0.227, 0.062, 0.041, 0.081)
  }
  plush(hips, red, 0, 0.126, 0.293, 0.077, 0.295, 0.067, 0.74)
  ball(head, K, 0, -0.294, 0.51, 0.094, 0.118, 0.043)
  ball(head, W, 0, -0.291, 0.544, 0.058, 0.086, 0.027)
  ribbon(group(chest, 0, -0.04, 0.353), dark, 0.435)
}
function pudding(r) {
  const { hips, head, limbs, eyes } = r
  const butter = 0xffe58a
  plush(hips, butter, 0, 0.26, 0, 0.754, 0.723, 0.589, 0.854, 0.111)
  plush(head, butter, 0, -0.164, 0, 0.67, 0.605, 0.557, 0.919, 0.132)
  for (const { i, ear, arm, leg } of limbs) {
    leg.position.x = 0.394 * i
    plush(leg, butter, 0, -0.256, 0, 0.188, 0.19, 0.232)
    arm.position.set(0.289 * i, 0.145, 0.144)
    ball(arm, butter, 0, -0.244, 0, 0.145, 0.365, 0.186).rotation.z = -i * 0.032
    ear.position.set(0.476 * i, 0.182, 0)
    ball(ear, butter, 0.209 * i, -0.239, 0.017, 0.19, 0.394, 0.176, 30).rotation.z = 0.801 * i
    eye(eyes, head, 0.289 * i, -0.063, 0.515, 0.036, 0.039)
  }
  ball(head, cocoa, 0, -0.139, 0.556, 0.056, 0.044, 0.033)
  curl(head, -0.196, 0.568, 0.072, cocoa)
  ball(head, 0x81382b, 0, 0.421, 0, 0.371, 0.142, 0.351, 32)
  ball(head, 0x652920, 0.009, 0.555, 0, 0.029, 0.066, 0.031).rotation.z = -0.35
  ball(hips, butter, 0, 0.02, -0.603, 0.134)
}
function maru(r) {
  const { head, limbs, eyes, hips } = r
  tinyBody(r, K, K, yellow)
  plush(head, K, 0, 0, 0, 0.701, 0.621, 0.57, 0.852)
  ball(hips, W, 0, -0.061, 0.235, 0.347, 0.314, 0.148, 24)
  for (const { i } of limbs) {
    for (const outer of [0, 1]) {
      const spike = group(head, (outer ? 0.44 : 0.168) * i, 0.298, 0)
      loft(spike, K, [
        [-0.194, 0, 0],
        [-0.051, 0.188, 0.151],
        [0.208, 0.211, 0.165, 0.018 * i],
        [0.472, 0.091, 0.093, (outer ? 0.208 : 0.066) * i],
        [0.545, 0, 0, (outer ? 0.275 : 0.084) * i],
      ])
    }
    const e = eye(eyes, head, 0.299 * i, -0.023, 0.517, 0.231, 0.18, W, false)
    ball(e, K, -0.09 * i, 0.079, 0.051, 0.066, 0.071, 0.036)
    plush(e, K, 0, 0.158, 0.045, 0.25, 0.106, 0.054, 0.82).rotation.z = 0.037 * i
  }
  for (const i of sides) {
    ball(head, yellow, 0.065 * i, -0.269, 0.527, 0.106, 0.055, 0.086).rotation.z = -0.491 * i
    ball(head, 0xffb633, 0.044 * i, -0.347, 0.493, 0.081, 0.041, 0.077).rotation.z = -0.366 * i
  }
}
function twins(r, pink) {
  const { limbs, eyes, head, hips, chest } = r
  const hair = pink ? 0xf26a9f : 0x5cbff5,
    skin = 0xffdfc6
  tinyBody(r, skin, W, skin)
  loft(hips, W, [
    [-0.389, 0, 0],
    [-0.376, 0.529, 0.373],
    [-0.32, 0.539, 0.395],
    [0.224, 0.317, 0.297],
    [0.431, 0.261, 0.249],
    [0.51, 0, 0],
  ])
  plush(head, skin, 0, -0.067, 0.078, 0.633, 0.554, 0.519, 0.921)
  ball(head, hair, 0, 0.13, -0.086, 0.733, 0.609, 0.602, 36)
  for (const { i } of limbs) {
    eye(eyes, head, 0.244 * i, -0.158, 0.575, 0.045, 0.056)
    ball(head, rose, 0.361 * i, -0.252, 0.492, 0.079, 0.033, 0.044)
    for (let j = 0; j < (pink ? 5 : 2); j++) {
      ball(head, hair, i * (0.581 + 0.078 * sin(j)), -0.065 - j * 0.211, -0.048, 0.192, 0.221, 0.291, 24)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const k = i / 3
    ball(
      head,
      hair,
      k * 0.526,
      0.281 - 0.132 * k * k - 0.04 * k,
      0.407 - 0.18 * k * k,
      0.182,
      0.228,
      0.191,
      22,
    )
  }
  smile(head, -0.303, 0.549, cocoa, 0.011, 0.073)
  if (pink) shape(head, yellow, 'star', 0.591, -0.182, 0.326, 0.206)
  else {
    ribbon(group(chest, 0, -0.046, 0.325), rose, 0.476)
    for (let i of sides)
      ball(chest, rose, 0.074 * i, -0.18, 0.323, 0.049, 0.138, 0.036).rotation.z = 0.244 * i
    shape(chest, yellow, 'star', 0, 0.291, -0.385, 0.865)
  }
}
function egg(r) {
  const { hips, head, eyes, limbs, rig } = r
  const yolk = 0xffb128
  ball(rig, W, 0, 0.082, 0.008, 1.119, 0.104, 0.852, 36)
  for (let k = 0; k < 7; k++) {
    const a = (TAU * k) / 7
    ball(rig, W, 0.663 * sin(a), 0.083, 0.459 * cos(a), 0.478, 0.086, 0.388, 20)
  }
  head.position.y = -0.114
  plush(head, yolk, 0, -0.026, 0, 0.471, 0.596, 0.403, 0.852, 0.181)
  for (const { arm, leg, i } of limbs) {
    eye(eyes, head, 0.177 * i, 0.036, 0.386, 0.024, 0.034)
    leg.position.set(0.196 * i, -0.238, 0.24)
    ball(leg, yolk, 0, -0.02, 0.196, 0.112, 0.106, 0.269, 21)
    arm.position.set(-0.043 * i, -0.144, 0.206)
    ball(arm, yolk, -0.104 * i, -0.097, 0.077, 0.089, 0.21, 0.092).rotation.z = -0.701 * i
  }
  ball(hips, yolk, 0, 0.012, 0, 0.506, 0.401, 0.46, 31)
  ball(head, cocoa, 0, -0.043, 0.41, 0.101, 0.035, 0.019)
  ball(head, W, 0, -0.044, 0.424, 0.078, 0.02, 0.011)
  const cap = group(head, 0, 0.301, 0)
  ball(cap, W, 0, 0.091, 0, 0.472, 0.328, 0.42, 34)
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10
    const edge = group(cap, 0.416 * sin(a), 0.023, 0.375 * cos(a))
    edge.rotation.y = a
    loft(edge, W, [
      [-0.18, 0, 0],
      [-0.019, 0.141, 0.067],
      [0.109, 0.164, 0.065],
      [0.189, 0, 0],
    ])
  }
}
function retsuko(r) {
  const { head, limbs, eyes, chest, hips } = r
  const rust = 0xffae37,
    suit = 0x22578c
  tinyBody(r, cocoa, suit, K)
  plush(head, rust, 0, 0, 0, 0.742, 0.596, 0.541, 0.899, 0.21)
  for (const { ear, i } of limbs) {
    catEar(ear, i, W, 0xb87943)
    ball(head, W, i * 0.271, -0.255, 0.367, 0.229, 0.264, 0.162, 26).rotation.z = -0.48 * i
    ball(head, 0xbb6c2d, i * 0.332, -0.168, 0.462, 0.143, 0.169, 0.085)
    if (i > 0) eye(eyes, head, i * 0.316, -0.121, 0.536, 0.072, 0.091)
    else
      stroke(
        head,
        K,
        [
          [-0.387, -0.132, 0.544],
          [-0.319, -0.084, 0.558],
          [-0.247, -0.127, 0.56],
        ],
        0.021,
      )
    ball(head, W, i * 0.253, 0.113, 0.514, 0.061, 0.034, 0.044).rotation.z = -i * 0.562
    plush(chest, W, i * 0.087, -0.026, 0.282, 0.046, 0.141, 0.04).rotation.z = -i * 0.57
    ball(hips, cocoa, i * 0.307, -0.129, -0.291, 0.213, 0.119, 0.122).rotation.z = 0.507 * i
  }
  plush(head, W, 0, -0.322, 0.469, 0.229, 0.166, 0.123)
  ball(head, K, 0, -0.241, 0.591, 0.047, 0.033, 0.027)
  smile(head, -0.358, 0.591, K, 0.014, 0.096)
  ring(hips, K, 0, 0.069, 0, 0.342, 0.029, true).scale.z = 0.921
}
export const makers = {
  0: kitty,
  1: pochacco,
  2: chococat,
  3: retsuko,
  5: melody,
  6: kuromi,
  7: cinnamon,
  8: keroppi,
  9: pudding,
  10: maru,
  11: egg,
  12: (r) => twins(r, false),
  13: (r) => twins(r, true),
}
