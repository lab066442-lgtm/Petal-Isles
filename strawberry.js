import {
  T,
  PI,
  TAU,
  cos,
  sin,
  hypot,
  cream,
  white,
  lemon,
  mint,
  wood,
  ink,
  sky,
  lilac,
  group,
  ball,
  box,
  cyl,
  ring,
  tube,
  shape,
  flower,
  shadow,
  batch,
} from './art.js'
import { guests, styles, rating } from './hospitality.js'
import { actor } from './cast.js'

const coral = 0xf5617f,
  light = 0xffb4be,
  crust = 0xca7856
function strawberry(p, x, y, z, size) {
  const b = group(p, x, y, z)
  b.scale.setScalar(size)
  ball(b, 0xef3d61, 0, 0, 0, 0.77, 0.82, 0.77, 20)
  cyl(b, 0xef3d61, 0, -0.458, 0, 0.75, 0.67, 0.316)
  ball(b, 0xef3d61, 0, -0.767, 0, 0.33, 0.208, 0.32)
  for (let j = 0; j < 6; j++) {
    const k = group(b)
    k.rotation.y = (j * PI) / 3
    ball(k, 0x4fb67b, 0.289, 0.727, 0, 0.439, 0.119, 0.187, 10).rotation.z = -0.39
    for (let d = 0; d < 2; d++) ball(k, 0xffda89, 0, 0.245 - d * 0.58, 0.731, 0.046, 0.079, 0.049, 7)
  }
  return b
}
export function guestQuarter(
  scene,
  land,
  { wall, path, house, tree, garden, spawn, item, lamp, solids, walls },
) {
  const X = -33,
    Z = 54
  const canvas = group(land, X, 0, Z)
  const root = group(scene, X, 0, Z),
    accent = new T.MeshStandardMaterial({ color: coral })
  const facilities = [],
    floating = [],
    lights = [],
    badges = [],
    work = []
  path(-26, 52, -22, 61, 3)
  path(-22, 61, -45, 61, 4.25)
  path(X, 57, X, 71, 4.18)
  for (let j of [-1, 1]) {
    house(X + j * 10.45, Z + 0.001, j === 1 ? 0x48c9b7 : 0xd28cee, -j * 0.242, true, 'star', 0.84)
    for (let l = 0; l < 3; l++) {
      tree(X + j * (14.6 + l * 0.55), 54 + 5 * l, 1 + l * 0.104, l % 2 ? light : 0x93d686, l === 0)
      garden(X + j * (5.61 + 3 * l), 57.57, 0.947, j > 0 ? lemon : coral)
    }
    garden(X + 3.2 * j, 58.65, 1.11, light)
    lamp(X + 4.41 * j, 58.7)
    lamp(X + 4.32 * j, 69.45)
    for (let k = 0; k < 2; k++) item(k ? 'apple' : 'heart', X + j * (12.32 + k * 0.224), 61 + k * 4)
  }
  for (const g of guests) spawn(g.id, X + g.x, g.z)
  // Layer cake tearoom, glazed front and strawberry buttercream canopy.
  shadow(canvas, 0, 0, 0, 6.9)
  cyl(canvas, cream, 0, 2, 0, 4.69, 4, 4.69, 48)
  for (const y of [0.254, 3.78]) ring(canvas, crust, 0, y, 0, 4.648, 0.166, true)
  for (const j of [-2, -1, 1, 2]) {
    const frame = group(canvas)
    frame.rotation.y = j * 0.54
    shape(frame, crust, 'arch', 0, 0.793, 4.553, 0.892)
    shape(frame, 0xa4e7ee, 'arch', 0, 0.879, 4.63, 0.775)
    box(frame, cream, 0, 1.694, 4.83, 0.089, 1.68, 0.082)
    box(frame, cream, 0, 1.824, 4.835, 1.553, 0.081, 0.084)
    box(frame, coral, 0, 0.806, 4.728, 1.92, 0.258, 0.49)
    for (let i = -2; i <= 2; i++) flower(frame, i * 0.333, 1.077, 4.974, 0.185, i % 2 ? cream : lemon)
  }
  shape(canvas, crust, 'arch', 0, 0.126, 4.622, 1.168)
  shape(canvas, mint, 'arch', 0, 0.16, 4.758, 1.055)
  ring(canvas, white, 0, 1.988, 4.992, 0.4, 0.073)
  shape(canvas, white, 'heart', 0, 1.956, 5.019, 0.255)
  ball(canvas, lemon, 0.695, 1.081, 4.98, 0.127)
  for (let j = 0; j < 26; j++) {
    const a = (j * TAU) / 26
    ball(canvas, j % 2 ? light : white, 4.587 * sin(a), 3.765, 4.587 * cos(a), 0.703, 0.389, 0.717)
  }
  cyl(canvas, 0xffdeaa, 0, 4.684, 0, 3.66, 1.488, 3.66, 44)
  for (const y of [4.38, 4.98]) ring(canvas, white, 0, y, 0, 3.622, 0.117, true)
  ball(canvas, white, 0, 5.465, 0, 3.86, 0.594, 3.86, 40)
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    ball(canvas, white, sin(a) * 3.524, 5.312, cos(a) * 3.524, 0.491, 0.478, 0.483)
    if (i % 2 === 1) strawberry(canvas, 2.93 * sin(a), 5.951, 2.93 * cos(a), 0.49)
  }
  strawberry(canvas, 0, 6.82, 0, 1.63)
  ring(root, accent, 0, 4.644, 0, 3.67, 0.163, true)
  for (let i = -4; i <= 4; i++) {
    box(root, i % 2 ? white : accent, i * 0.53, 3.323, 4.905, 0.548, 0.175, 1.648, 0.081).rotation.x =
      0.297
    ball(root, i % 2 ? white : accent, i * 0.53, 3.029, 5.676, 0.28, 0.28, 0.144)
  }
  const crest = group(root, 0, 4.214, 4.911)
  ball(crest, cream, 0, 0, 0, 1.529, 0.861, 0.204)
  ring(crest, accent, 0, 0, 0.079, 0.804, 0.066).scale.x = 1.84
  strawberry(crest, 0, 0.08, 0.31, 0.707)
  for (let i of [-1, 1]) flower(crest, 0.92 * i, 0, 0.271, 0.275, lemon)
  wall(X, Z, 8.971, 8.966, 6.8)
  facilities.push({ facility: 'kitchen', name: 'المطبخ', x: X, z: 59.5, y: 0 })
  const rack = group(canvas, 0, 0, 5.461)
  box(rack, crust, 0, 0.581, 0, 2.755, 1.105, 0.664)
  box(rack, cream, 0, 1.173, 0, 2.935, 0.15, 0.825)
  for (let i = -1; i <= 1; i++) {
    cyl(rack, white, i * 0.81, 1.272, 0, 0.353, 0.054)
    for (let j = 0; j < 3; j++)
      ball(
        rack,
        [lemon, light, lilac][(i + 1 + j) % 3],
        i * 0.81,
        1.412 + 0.152 * j,
        0,
        0.298,
        0.103,
        0.298,
      )
    shape(rack, cream, 'heart', i * 0.81, 0.642, 0.36, 0.185)
  }
  wall(X, Z + 5.38, 2.72, 0.664, 1.2)
  // Harvest beds with visible, replenishing produce.
  for (let i = 0; i < 3; i++) {
    const x = [-9, -5.67, 9][i],
      z = [9.88, 9.88, 9.88][i]
    const g = group(canvas, x, 0, z)
    box(g, wood, 0, 0.354, 0, 2.884, 0.633, 1.739)
    box(g, 0x72443b, 0, 0.691, 0, 2.792, 0.101, 1.654)
    for (let d of [-1, 1]) box(g, cream, 0, 0.54, d * 0.854, 2.953, 0.108, 0.093)
    wall(X + x, Z + z, 2.88, 1.748, 0.756)
    facilities.push({
      facility: i,
      name: ['الفراولة', 'العسل', 'النعناع'][i],
      x: X + x,
      z: Z + z + 0.57,
      y: 0,
    })
    const produce = group(null)
    for (let k = -1; k <= 1; k++) {
      if (i === 1) {
        for (let l = 0; l < 5; l++)
          ball(
            produce,
            l % 2 ? 0xe69220 : lemon,
            k * 0.889,
            0.84 + l * 0.147,
            0,
            0.411 - 0.036 * l,
            0.135,
            0.403 - 0.028 * l,
          )
        ball(produce, ink, k * 0.889, 1, 0.338, 0.127, 0.143, 0.054)
      } else {
        for (let d of [-1, 1])
          ball(g, mint, k * 0.831 + d * 0.19, 0.881, 0, 0.303, 0.12, 0.179).rotation.z = d * 0.647
        if (!i) strawberry(produce, k * 0.842, 1.171, 0.038, 0.442)
        else
          for (let d of [-1, 1]) {
            ball(produce, 0x5ecc80, k * 0.831 + d * 0.18, 1.275, 0, 0.177, 0.418, 0.129).rotation.z =
              -d * 0.465
            flower(produce, k * 0.831, 1.277, 0.156, 0.133, white)
          }
      }
    }
    const bed = group(root, x, 0, z)
    batch(produce, bed)
    floating.push(bed)
  }
  // Display the actual installed upgrades and recruit the kitchen team.
  const features = Array.from({ length: 4 }, () => group(null))
  const rugs = features[0],
    tables = features[1],
    lamps = features[2],
    fountain = features[3]
  for (let k of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = k * (3.14 + j * 1.115)
      cyl(rugs, coral, x, 0.251, 14.9, 0.431, 0.51, 0.314)
      for (let d = -1; d <= 1; d++) {
        ball(rugs, mint, x + 0.213 * d, 0.619, 14.9, 0.206, 0.273, 0.203, 9)
        flower(
          rugs,
          x + 0.217 * d,
          0.899 + 0.151 * (1 - Math.abs(d)),
          15.01,
          0.229,
          j % 2 ? lemon : white,
        )
      }
    }
    for (let j = 0; j < 2; j++) {
      const x = k * (4.062 + 5.828 * j),
        z = 13.137
      wall(X + x, Z + z, 1.67, 1.61, 1.1)
      const desk = solids[solids.length - 1],
        deskWall = walls[walls.length - 1]
      desk.decor = 1
      deskWall.layers.mask = 0
      cyl(tables, wood, x, 0.499, z, 0.097, 0.998, 0.177)
      cyl(tables, white, x, 1.024, z, 0.896, 0.144)
      for (let d of [-1, 1]) {
        cyl(tables, cream, x + d * 1.13, 0.215, z, 0.19, 0.43)
        ball(tables, light, x + d * 1.13, 0.435, z, 0.38, 0.158, 0.38)
        cyl(tables, coral, x + d * 0.39, 1.224, z, 0.166, 0.271, 0.122)
      }
      strawberry(tables, x, 1.359, z, 0.279)
    }
    cyl(lamps, crust, k * 11, 2.846, 7, 0.105, 5.676)
  }
  tube(
    lamps,
    wood,
    [
      [-11, 5.63, 7],
      [-5, 4.563, 7],
      [0, 5.36, 7],
      [5, 4.563, 7],
      [11, 5.63, 7],
    ],
    0.037,
    35,
  )
  for (let j = -10; j <= 10; j++) {
    const y = 4.91 - 0.466 * sin(Math.abs(j) * 0.312) ** 2 - 0.15 + 0.44 * (Math.abs(j) / 10) ** 5
    const g = group(root, j, y, 7)
    ball(
      g,
      new T.MeshStandardMaterial({
        color: j % 2 ? lemon : light,
        emissive: j % 2 ? 0xffb131 : 0xff6e88,
        emissiveIntensity: 0.49,
      }),
      0,
      0,
      0,
      0.192,
      0.272,
      0.192,
      10,
    )
    cyl(g, wood, 0, 0.273, 0, 0.088, 0.131)
    lights.push(g)
  }
  cyl(fountain, cream, 0, 0.214, 15.9, 1.827, 0.417)
  ring(fountain, coral, 0, 0.447, 15.9, 1.749, 0.096, true)
  cyl(fountain, sky, 0, 0.432, 15.9, 1.638, 0.058)
  cyl(fountain, mint, 0, 1.077, 15.9, 0.32, 1.28, 0.68)
  strawberry(fountain, 0, 2.055, 15.9, 0.84)
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    tube(
      fountain,
      sky,
      [
        [0.38, 1.36],
        [0.932, 1.716],
        [1.317, 0.437],
      ].map(([r, y]) => [sin(a) * r, y, 15.9 + cos(a) * r]),
      0.056,
    )
  }
  fountain.position.set(12.77, 0, -5.35)
  wall(X + 12.77, Z + 10.55, 3.22, 3.22, 1.62)
  solids[solids.length - 1].decor = 3
  walls[walls.length - 1].layers.mask = 0
  const decorations = features.map((source) => {
    const g = group(root)
    batch(source, g)
    return g
  })
  for (let i = 0; i < 3; i++) {
    const worker = actor(root, [29, 30, 31][i], 0.638)
    worker.root.position.set([-7.31, 1.937, 6][i], 0, [8.09, 5.531, 10][i])
    work.push(worker)
  }
  const banner = group(root, 0, 5.711, 4.054)
  for (let i = 0; i < 5; i++) {
    const b = shape(banner, lemon, 'star', (i - 2) * 0.666, 0, 0, 0.31)
    badges.push(b)
  }
  const confetti = group(root)
  for (let j = 0; j < 14; j++) {
    const c = group(
      confetti,
      (j % 2 ? 1 : -1) * (3.977 + Math.floor(j / 2) * 1.36),
      3.28,
      10 + sin(j) * 1.73,
    )
    ball(c, [sky, lemon, light, mint, lilac][j % 5], 0, 0, 0, 0.449, 0.612, 0.449)
    tube(
      c,
      cream,
      [
        [0, -0.51, 0],
        [0.121, -1, 0],
        [0, -1.647, 0],
      ],
      0.021,
    )
  }
  const love = guests.map((g) => {
    const medal = group(root, g.x, 2.751, g.z - Z)
    shape(medal, coral, 'heart', 0, 0, 0, 0.196)
    return medal
  })
  let last = 0
  return {
    facilities,
    update(t, p, h) {
      const dt = Math.max(0, Math.min(0.08, t - last))
      last = t
      root.visible = hypot(p.x - X, p.z - Z) < 47
      if (!root.visible) return
      accent.color.setHex(styles[h.style].color)
      const level = rating(h)
      badges.forEach((b, i) => {
        b.visible = i < level
        b.position.y = 0.066 * sin(t * 3.2 + i)
      })
      floating.forEach((f, i) => (f.scale.y = 0.529 + 0.471 * Math.min(1, h.ready[i] / 2)))
      decorations.forEach((g, i) => (g.visible = h.decor[i]))
      lights.forEach((g, i) => {
        g.visible = h.decor[2] || h.party
        g.rotation.z = 0.174 * sin(t * 1.88 + i)
      })
      confetti.visible = h.party
      if (h.party) confetti.children.forEach((g, i) => (g.position.y = 3.34 + 0.283 * sin(t * 2 + i)))
      work.forEach((a, i) => {
        a.root.visible = h.team[i]
        if (!a.root.visible) return
        if (i !== 1) {
          a.root.position.x = (i === 0 ? -7.31 : 5.55) + 2.172 * sin(t * 0.842 + i)
          a.root.rotation.y = Math.atan2(cos(t * 0.842 + i), 0.255)
        }
        a.animate(dt, t + i, i === 1 ? 0 : 0.47, 0, false, false, false, i === 1)
      })
      love.forEach((g, i) => {
        g.visible = h.bond[i] === 5
        g.position.y = 2.487 + 0.095 * sin(t * 3 + i)
        g.rotation.y = t * 1.281
      })
    },
  }
}
