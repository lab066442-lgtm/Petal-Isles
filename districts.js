import {
  T,
  PI,
  TAU,
  sin,
  cos,
  hypot,
  rand,
  pick,
  white,
  cream,
  wood,
  lemon,
  berry,
  lilac,
  mint,
  sky,
  ink,
  group,
  shape,
  ball,
  box,
  cyl,
  ring,
  tube,
  flower,
  fruit,
  shadow,
  batch,
} from './art.js'
import { guestQuarter } from './strawberry.js'
import { shops, available } from './economy.js'
export const newZones = [
  ['سوق البتلات', 0, 51],
  ['وادي الطواحين', -53, 41],
  ['حديقة اللافندر', -79, -11],
  ['قصر الثلج', 0, -92],
  ['كرنفال الحلوى', 52, 41],
  ['ساحل اللؤلؤ', 80, -11],
  ['حيّ الفراولة', -33, 64],
]
export function districts(
  scene,
  land,
  { wall, path, house, lamp, tree, fence, garden, sign, bunting, picnic, spawn, item, solids, walls },
) {
  const ticks = [],
    plots = []
  const pink = 0xff90b8,
    blue = 0x468ccb,
    purple = 0x7555b8
  for (const route of [
    [
      [0, 23],
      [0, 51],
      [0, 66],
    ],
    [
      [-61, 41],
      [-53, 41],
      [-26, 52],
      [0, 52],
      [25, 52],
      [52, 41],
      [62, 41],
    ],
    [
      [-53, 41],
      [-68, 19],
      [-79, -11],
      [-66, -58],
      [-38, -83],
      [0, -92],
      [37, -83],
      [67, -56],
      [80, -11],
      [70, 18],
      [52, 41],
    ],
    [
      [-43, 4],
      [-55, 1],
      [-79, -11],
    ],
    [
      [52, 13],
      [65, 0],
      [80, -11],
    ],
    [
      [0, -54],
      [0, -92],
    ],
    [
      [42, 21],
      [52, 41],
    ],
    [
      [-42, 7],
      [-53, 41],
    ],
    [
      [-35, -40],
      [-66, -58],
    ],
    [
      [35, -40],
      [67, -56],
    ],
  ]) {
    for (let i = 1; i < route.length; i++) path(...route[i - 1], ...route[i], 3.85)
  }
  for (let [x, z] of [
    [3, 26],
    [-23, 48],
    [35, 45],
    [60, 1],
    [-59, -4],
    [3, -68],
    [-43, 21],
    [44, 31],
  ])
    sign(x, z)
  for (let k = 0; k < 6; k++) {
    const [, x, z] = newZones[k]
    for (let i of [-1, 1]) {
      lamp(x + i * 4, z + 3.3)
      garden(x + i * 6, z + 3.5, 1.15, [berry, lemon, lilac, sky, pink, mint][k])
      tree(x + i * 10, z + 6, 1.26, [pink, 0x9ad46d, 0xc09afb, 0xdbf6ff, 0xffbd99, 0x5aca92][k])
    }
    spawn(17 + k, x - 2.5, z - 3)
    item('heart', x + 2.5, z - 2)
    item('apple', x - 3, z + 1)
  }
  for (let j = 0; j < 132; j++) {
    const a = j * 2.39996,
      r = 67 + rand() * 38,
      x = r * sin(a),
      z = (r * cos(a)) / 1.13 - 20
    if (
      (x > 88 && Math.abs(z + 10) < 17) ||
      Math.abs(x) < 6 ||
      newZones.some(([, u, v]) => hypot(x - u, z - v) < 18)
    )
      continue
    const ice = z < -66
    const c = ice ? 0xc6e9fc : x < -58 ? pick([lilac, pink, 0x98c5ee]) : pick([mint, 0x85c880, 0x8bcbb4])
    const g = group(land, x, 0, z)
    g.scale.setScalar(0.65 + rand() * 0.95)
    cyl(g, wood, 0, 1, 0, 0.16, 2, 0.31, 9)
    for (let k = 0; k < 3; k++) {
      let y = 1.45 + k * 0.81
      cyl(g, c, 0, y + 0.64, 0, 0.17, 1.75, 1.58 - k * 0.32, 12)
      ball(g, ice ? white : c, 0, y - 0.17, 0, 1.51 - k * 0.32, 0.4, 1.51 - k * 0.32, 12)
    }
    wall(x, z, 0.54, 0.54, 3.8)
    shadow(g, 0, 0, 0, 1.85)
  }
  for (let [x, z] of [
    [-32, 46],
    [30, 49],
    [-71, 7],
    [72, 9],
    [-56, -65],
    [57, -63],
    [0, -78],
    [-61, -40],
    [74, -31],
    [-17, -88],
    [17, -88],
  ]) {
    item('heart', x, z)
    garden(x + 3, z + 1, 1.3, lemon)
    garden(x - 3, z - 1, 1.2, pink)
  }
  // The market has a northern gateway and five buildable lots.
  function gate(x, z, width, color) {
    for (let i of [-1, 1]) {
      cyl(land, color, x + width * i, 2.25, z, 0.19, 4.5, 0.26)
      for (let y of [0.4, 4.4]) cyl(land, cream, x + width * i, y, z, 0.32, 0.32)
      ball(land, lemon, x + width * i, 4.88, z, 0.32)
    }
    tube(
      land,
      color,
      [
        [x - width, 4.34, z],
        [x, 5.84, z],
        [x + width, 4.34, z],
      ],
      0.21,
    )
    for (let i = -3; i <= 3; i++) {
      const g = group(land, x + (i * width) / 4, 5.81 - 0.105 * i * i, z)
      flower(g, 0, 0, 0, i === 0 ? 0.72 : 0.4, i % 2 ? cream : pink)
      ball(g, lemon, 0, 0, -0.14, i === 0 ? 0.28 : 0.16)
    }
  }
  gate(0, 29, 3.8, mint)
  gate(0, 61, 4.1, berry)
  for (let i of [-1, 1]) {
    house(i * 19, 50, i === 1 ? mint : pink, -i * 1.27, true, 'heart', 0.8)
    picnic(i * 11, 56, i === 1 ? lemon : pink)
    for (let j = 0; j < 4; j++) garden(i * (4.1 + j * 2.3), 34, 1.05, j % 2 ? berry : lemon)
  }
  path(-15, 45, 15, 45, 4.4)
  bunting(-15, 15, 43, 6, 27)
  for (let i of [-1, 1]) cyl(land, wood, 15 * i, 3, 43, 0.106, 6)
  function baked(g, i) {
    if (i === 0) {
      cyl(g, 0xff9340, 0, 0.2, 0, 0.153, 0.38, 0.12)
      cyl(g, white, 0, 0.4, 0, 0.169, 0.048)
      cyl(g, berry, 0.062, 0.497, 0, 0.021, 0.202).rotation.z = -0.29
      fruit(g, -0.12, 0.43, 0, 0.123)
    } else if (i === 1) {
      for (let k = -2; k <= 2; k++)
        ball(
          g,
          k % 2 ? 0xf2a352 : 0xce7137,
          k * 0.119,
          0.13,
          0.041 * k * k,
          0.118,
          0.15 - 0.032 * Math.abs(k),
          0.198 - 0.037 * Math.abs(k),
          12,
        ).rotation.y = k * 0.46
    } else if (i === 2) {
      ball(g, lilac, 0, 0.22, 0, 0.239, 0.223, 0.173)
      cyl(g, lemon, 0, 0.463, 0, 0.093, 0.117)
      ball(g, pink, 0, 0.58, 0, 0.126, 0.072, 0.1)
      flower(g, 0, 0.21, 0.163, 0.098, white)
    } else if (i === 3) {
      cyl(g, 0xe4a869, 0, 0.217, 0, 0.17, 0.446, 0.026)
      ball(g, pink, 0, 0.475, 0, 0.211)
      ball(g, white, 0, 0.674, 0, 0.141)
      ball(g, berry, 0, 0.818, 0, 0.069)
    } else {
      box(g, purple, 0, 0.117, 0, 0.638, 0.234, 0.486, 0.07)
      for (let j = 0; j < 12; j++)
        ball(
          g,
          cream,
          0.238 * sin((j * PI) / 6),
          0.272,
          0.164 * cos((j * PI) / 6),
          0.058,
          0.058,
          0.058,
          10,
        )
      shape(g, lemon, 'heart', 0, 0.267, 0.222, 0.091)
    }
  }
  shops.forEach(({ color }, i) => {
    const x = (i - 2) * 6,
      z = 40,
      point = { x, y: 0, z: 43.2, lot: i, name: shops[i].name }
    const shell = group(scene, x, 0, z),
      base = group(null),
      tiers = [],
      goods = []
    const pad = group(shell, 0, 0.108, 3.2)
    cyl(pad, cream, 0, 0, 0, 1.31, 0.137)
    cyl(pad, color, 0, 0.091, 0, 1.18, 0.07)
    ring(pad, white, 0, 0.141, 0, 1.039, 0.048, true)
    const plus = group(pad, 0, 1.12, 0)
    for (let j = 0; j < 2; j++)
      box(plus, white, 0, 0, 0, 0.691, 0.169, 0.137, 0.065).rotation.z = (j * PI) / 2
    cyl(base, cream, 0, 0.122, 0, 2.67, 0.234)
    for (let j = 0; j < 10; j++) {
      const a = (j * TAU) / 10
      ball(base, color, 2.38 * sin(a), 0.226, 2.38 * cos(a), 0.33, 0.11, 0.33, 10)
    }
    const stand = group(shell)
    const frame = group(null)
    for (let j of [-1, 1]) cyl(frame, wood, 2 * j, 1.79, 0, 0.102, 3.39)
    box(frame, color, 0, 0.826, 0.32, 4.48, 1.321, 1.88, 0.194)
    box(frame, cream, 0, 1.496, 0.32, 4.66, 0.196, 2.05, 0.093)
    box(frame, ink, 0, 1.595, 0.416, 3.82, 0.163, 0.833, 0.068)
    for (let j = -4; j <= 4; j++) {
      const c = j % 2 ? cream : color
      box(frame, c, j * 0.54, 3.31, 0.11, 0.556, 0.16, 2.94, 0.077).rotation.x = 0.19
      ball(frame, c, j * 0.54, 3, 1.551, 0.29, 0.283, 0.13)
      if (j % 2 === 0) shape(frame, cream, 'star', j * 0.45, 0.874, 1.276, 0.212)
    }
    const logo = group(frame, 0, 3.52, 0)
    logo.scale.setScalar(2.62)
    baked(logo, i)
    for (let j = 0; j < 3; j++) {
      let pkg = group(stand, 0, 1.681, 0.46)
      baked(pkg, i)
      goods.push(pkg)
    }
    for (let j = 0; j < 5; j++) {
      let badge = group(stand, (j - 2) * 0.414, 2.44, 1.245)
      shape(badge, lemon, 'star', 0, 0, 0, 0.175)
      tiers.push(badge)
    }
    batch(base, shell)
    batch(frame, stand)
    const banner = group(stand, 0, 0, -0.84)
    box(banner, cream, 0, 2.196, 0, 3.91, 1.307, 0.202)
    for (let k = -2; k <= 2; k++) {
      const b = group(banner, k * 0.666, 1.819, 0.155)
      baked(b, i)
    }
    const helper = group(stand, 1.84, 1.928, 1.02)
    box(helper, cream, 0, 0, 0, 0.626, 0.586, 0.587, 0.102)
    box(helper, ink, 0, 0.057, 0.273, 0.506, 0.309, 0.101)
    for (let k of [-1, 1]) ball(helper, mint, k * 0.112, 0.061, 0.331, 0.037, 0.071, 0.028)
    flower(helper, 0, 0.364, 0.103, 0.157, color)
    wall(x, z + 0.31, 4.48, 1.94, 3.69)
    let collider = solids[solids.length - 1],
      obstacle = walls[walls.length - 1]
    plots.push(point)
    ticks.push((t, pos, s) => {
      const level = s.levels[i]
      collider.disabled = !level
      obstacle.layers.mask = level ? 1 : 0
      shell.visible = hypot(pos.x - x, pos.z - z) < 49
      if (!shell.visible) return
      stand.visible = !!level
      plus.visible = !level && available(s, i)
      plus.position.y = 1.1 + 0.113 * sin(3 * t)
      plus.rotation.y = t * 1.5
      banner.visible = level >= 3
      helper.visible = s.staff[i]
      helper.rotation.y = sin(t * 2) * 0.47
      tiers.forEach((m, k) => (m.visible = k < level))
      goods.forEach((m, k) => {
        const f = (s.partial[i] + k) / 3
        m.position.x = f * 3.4 - 1.7
        m.visible = level >= 1 && k < level + 1
      })
    })
  })
  // Clockwork sails and wheat fields.
  function mill(x, z, c) {
    cyl(land, cream, x, 3, z, 2.18, 6, 3.191)
    cyl(land, c, x, 7.22, z, 0.176, 2.59, 2.68)
    ring(land, wood, x, 5.88, z, 2.382, 0.179, true)
    shape(land, wood, 'arch', x, 0, z + 3.034, 0.99)
    const rotor = group(scene, x, 5.428, z + 3.36)
    for (let k = 0; k < 4; k++) {
      const blade = group(rotor)
      blade.rotation.z = (k * PI) / 2
      box(blade, wood, 0, 2.21, 0, 0.164, 4.524, 0.164)
      box(blade, c, 0.47, 2.96, 0, 0.954, 3, 0.126)
      for (let h = 2; h < 4.6; h += 0.6) box(blade, cream, 0.46, h, 0.071, 0.94, 0.085, 0.075)
    }
    flower(rotor, 0, 0, 0.221, 0.713, lemon)
    wall(x, z, 5.6, 5.6, 7)
    ticks.push((t, p) => {
      rotor.visible = hypot(x - p.x, z - p.z) < 55
      rotor.rotation.z = t * 0.38
    })
  }
  mill(-54, 30, berry)
  mill(-68, 37, mint)
  house(-43, 33, 0xe89b41, -0.54, true)
  for (let r = 0; r < 5; r++)
    for (let j = 0; j < 20; j++) {
      const x = -61 + j * 0.72,
        z = 49 + r * 0.81
      const h = 0.54 + rand() * 0.38
      cyl(land, 0xb69e38, x, h / 2, z, 0.032, h, 0.041, 6)
      for (let k = -1; k <= 1; k++)
        ball(land, lemon, x + 0.09 * k, h + (k === 0 ? 0.15 : 0), z, 0.094, 0.21, 0.094, 8).rotation.z =
          -k * 0.36
    }
  // Fragrant glasshouse and rows of lavender.
  const dome = group(land, -79, 0, -23)
  cyl(dome, 0xb0edf0, 0, 2, 0, 5, 4)
  ball(dome, 0x91d9f6, 0, 4, 0, 5.03, 4.12, 5.03, 24)
  for (let k = 0; k < 12; k++) {
    const arch = group(dome)
    arch.rotation.y = (k * TAU) / 12
    tube(
      arch,
      cream,
      [
        [0, 0, 5],
        [0, 4, 5],
        [0, 6.74, 3.83],
        [0, 8, 1.68],
        [0, 8.15, 0],
      ],
      0.091,
      16,
    )
  }
  ring(dome, cream, 0, 4, 0, 5.027, 0.148, true)
  shape(dome, purple, 'arch', 0, 0, 5, 1.48)
  flower(dome, 0, 3.83, 5.178, 0.918, pink)
  wall(-79, -23, 9.31, 9.31, 7.5)
  for (let side of [-1, 1])
    for (let j = 0; j < 20; j++) {
      const x = -79 + side * (6 + rand() * 3),
        z = -19 + j * 0.71
      for (let k = -1; k <= 1; k++) {
        const y = 0.77 + rand() * 0.44
        cyl(land, mint, x + k * 0.184, y / 2, z, 0.034, y, 0.036, 6)
        for (let l = 0; l < 3; l++)
          ball(land, [purple, lilac, 0xe9c3ff][l], x + k * 0.184, y + l * 0.173, z, 0.13, 0.175, 0.128, 8)
      }
    }
  picnic(-91, -14, lilac)
  // Frost court.
  for (let k = -2; k <= 2; k++) {
    const x = k * 4.67,
      z = -102 + Math.abs(k) * 1.69,
      h = 10 - Math.abs(k) * 2
    cyl(land, 0xb6e6ff, x, h / 2, z, 2.45, h, 2.716, 12)
    cyl(land, blue, x, h + 2, z, 0.062, 4, 2.863, 12)
    ring(land, white, x, h, z, 2.53, 0.32, true)
    shape(land, lemon, 'star', x, h + 4.13, z, 0.559)
    shape(land, k ? purple : blue, 'arch', x, k ? 1.308 : 0, z + 2.665, k ? 0.79 : 1.579)
    flower(land, x, h - 1.2, z + 2.628, 0.696, white)
    wall(x, z, 4.99, 5, h + 2)
  }
  for (let j = 0; j < 38; j++) {
    const x = (j % 2 ? 1 : -1) * (8 + rand() * 12),
      z = -94 + rand() * 17
    cyl(land, pick([sky, lilac, white]), x, 0.959, z, 0.01, 1.9 + rand() * 2, 0.615, 6).rotation.z =
      rand() - 0.5
  }
  // Spinning ferris wheel. Cabins counter-rotate to keep their floors level.
  const wheel = group(scene, 53, 8.16, 29),
    cabins = []
  for (const i of [-1, 1]) {
    box(land, blue, 53 + i * 2.44, 4, 29 + 0.71, 1, 10, 1, 0.15).rotation.z = i * 0.56
    ring(wheel, pink, 0, 0, i * 0.417, 6.5, 0.184)
  }
  flower(wheel, 0, 0, 0.902, 1.622, lemon)
  for (let i = 0; i < 10; i++) {
    let a = (i * TAU) / 10,
      g = group(wheel, 6.5 * sin(a), 6.5 * cos(a), 0.5)
    box(wheel, cream, 3.25 * sin(a), 3.25 * cos(a), 0, 0.142, 6.5, 0.14).rotation.z = -a
    let c = [berry, mint, lilac, lemon, sky][i % 5]
    ball(g, c, 0, -0.886, 0, 1.116, 0.568, 0.834)
    ball(g, cream, 0, 0.238, 0, 1.097, 0.324, 0.862)
    for (let d of [-1, 1]) cyl(g, wood, d * 0.784, -0.277, 0, 0.052, 1.209)
    shape(g, white, 'heart', 0, -0.811, 0.846, 0.249)
    cabins.push(g)
  }
  wall(53, 29, 11, 2.45, 9)
  ticks.push((t, p) => {
    wheel.visible = hypot(p.x - 53, p.z - 29) < 65
    wheel.rotation.z = t * 0.19
    cabins.forEach((g) => (g.rotation.z = -t * 0.19))
  })
  gate(52, 36, 4.28, berry)
  picnic(66, 38, berry)
  house(41, 34, lilac, 0.5, true, 'star', 0.872)
  bunting(43, 61, 37, 6, 21)
  // Pearl harbour, lighthouse and a rotating beacon.
  const tower = group(land, 89, 0, -21)
  for (let k = 0; k < 6; k++)
    cyl(tower, k % 2 ? white : berry, 0, 1 + k * 2, 0, 3.27 - (k + 1) * 0.257, 2, 3.27 - k * 0.257)
  cyl(tower, ink, 0, 12, 0, 2.464, 0.34)
  cyl(tower, sky, 0, 13.5, 0, 1.49, 3)
  for (let j = 0; j < 8; j++)
    cyl(tower, ink, 1.54 * sin((j * PI) / 4), 13.5, 1.54 * cos((j * PI) / 4), 0.1, 3)
  cyl(tower, berry, 0, 15.73, 0, 0.071, 1.571, 2.242)
  ball(tower, lemon, 0, 16.6, 0, 0.32)
  shape(tower, wood, 'arch', 0, 0, 3.096, 1.21)
  wall(89, -21, 6, 6, 14)
  const beacon = group(scene, 89, 13.5, -21)
  ball(beacon, new T.MeshBasicMaterial({ color: 0xfffcad }), 0, 0, 0, 1.72, 1.394, 1.72)
  const cone = cyl(
    beacon,
    new T.MeshBasicMaterial({ color: 0xffef97, transparent: true, opacity: 0.24, depthWrite: false }),
    0,
    0,
    11,
    0.631,
    21,
    3.72,
  )
  cone.rotation.x = -PI / 2
  ticks.push((t, p, s) => {
    beacon.visible = s.mission >= 6 && hypot(p.x - 89, p.z + 21) < 58
    beacon.rotation.y = t * 0.864
  })
  for (let i = 0; i < 7; i++)
    ball(land, pink, 75 + (i - 3) * 0.65, 1.26, -20, 0.857, 2.743, 0.836).rotation.z = (3 - i) * 0.233
  ball(land, cream, 75, 1.171, -18.9, 1.313)
  for (let i = -2; i <= 2; i++) ball(land, pink, 75 + i * 0.891, 0.222, -18, 0.911, 0.282, 1.321)
  for (let i = 0; i < 33; i++) {
    const x = 87.5 + i * 0.59
    box(land, i % 2 ? 0xc38352 : 0xd79a67, x, 0.119, -10, 0.583, 0.228, 3.58, 0.059)
    if (i % 6 === 0)
      for (let j of [-1, 1]) {
        cyl(land, wood, x, -0.22, -10 + 1.687 * j, 0.15, 2.22)
        ring(land, cream, x, 0.72, -10 + 1.687 * j, 0.147, 0.041, true)
      }
  }
  for (let side of [-1, 1]) {
    const boat = group(scene, 99 + side * 2, 0, -10 + side * 5.8)
    const hull = group(null)
    ball(hull, wood, 0, 0, 0, 3.38, 0.844, 1.16)
    ball(hull, cream, 0, 0.34, 0, 3.32, 0.536, 1.122)
    cyl(hull, wood, 0, 3.18, 0, 0.086, 5.367)
    for (let i of [-1, 1]) {
      const sail = shape(
        hull,
        i === 1 ? white : side === 1 ? sky : berry,
        'gable',
        1.285 * i,
        0.943,
        0,
        1,
        0.032,
      )
      sail.scale.set(1.046, i === 1 ? 4.18 : 5.236, 0.47)
    }
    shape(hull, lemon, 'star', 0, 5.829, 0, 0.447)
    batch(hull, boat)
    boat.rotation.y = side * 1.17
    ticks.push((t, p) => {
      boat.visible = hypot(boat.position.x - p.x, boat.position.z - p.z) < 48
      boat.position.y = -0.34 + 0.152 * sin(t * 1.65 + side)
      boat.rotation.x = 0.082 * sin(t + side)
    })
  }
  item('heart', 104, -10)
  for (let k = 0; k < 7; k++) {
    const z = -34 + k * 6
    if (Math.abs(z + 10) < 12) continue
    const x = 97 + rand() * 4
    cyl(land, wood, x, 2.588, z, 0.195, 5.21, 0.452)
    for (let j = 0; j < 7; j++) {
      const a = (j * TAU) / 7
      let crown = group(land, x, 5.2, z)
      crown.rotation.y = a
      ball(crown, mint, 1.253, 0.449, 0, 1.95, 0.323, 0.586).rotation.z = 0.31
    }
  }
  const quarter = guestQuarter(scene, land, {
    wall,
    path,
    house,
    tree,
    garden,
    bunting,
    spawn,
    item,
    lamp,
    solids,
    walls,
  })
  return {
    facilities: quarter.facilities,
    plots,
    animate(t, p, s) {
      for (let tick of ticks) tick(t, p, s)
      quarter.update(t, p, s.inn)
    },
  }
}
