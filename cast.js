import {
  T,
  PI,
  TAU,
  ball,
  box,
  cyl,
  tube,
  ring,
  group,
  shape,
  flower,
  cream,
  white,
  berry,
  lemon,
  mint,
  wood,
  ink,
  sky,
  lilac,
  sin,
  cos,
  damp,
  max,
  min,
  abs,
  loadActor,
} from './art.js'
export const costumes = [0xff4969, 0xff93c9, 0xffb717, 0x583957]
export const cast = [
  ['لوزة', 'bun', 0xffe2bb, 0x33b6b2],
  ['توتة', 'bear', 0xd78c62, 0xf26078, 'chef'],
  ['بندق', 'mouse', 0xc4a4ed, 0xffa24b, 'specs'],
  ['مشمش', 'fox', 0xffaa66, 0x57b68d, 'leaf'],
  ['لولو', 'bun', 0xffbcbd, 0xd589ed, 'petal'],
  ['سُكّر', 'deer', 0xffce8b, 0xeb80b4, 'petal'],
  ['حِبر', 'owl', 0x7466aa, 0x47345f, 'mage'],
  ['نسمة', 'bird', 0x89cfee, 0x4c87d6, 'pilot'],
  ['ندى', 'axolotl', 0xffb3c4, 0x4ac9b2, 'leaf'],
  ['قشطة', 'panda', 0xff956c, 0xffbb40, 'chef'],
  ['نبض', 'bear', 0x87dacc, 0x7263be, 'phones'],
  ['غفوة', 'mouse', 0xf8b688, 0x8d75df, 'night'],
  ['شهاب', 'fox', 0xad94f2, 0x665ab1, 'crown'],
  ['وهج', 'deer', 0xff9ba1, 0xed5881, 'crown'],
  ['نُقطة', 'panda', 0xd87f51, 0x55bea5, 'specs'],
  ['فلفل', 'owl', 0x8fd59e, 0x387ab1, 'pilot'],
  ['موزة', 'axolotl', 0xffde7e, 0xf67563, 'phones'],
  ['تمرة', 'fox', 0xda935c, 0x38ac97, 'specs'],
  ['سنبلة', 'deer', 0xf8c483, 0xd45737, 'leaf'],
  ['ريحان', 'mouse', 0x92e5be, 0x865fd1, 'petal'],
  ['بلّورة', 'owl', 0xaedcf7, 0x4e60bd, 'crown'],
  ['كراميل', 'panda', 0xffb482, 0xea5295, 'phones'],
  ['مرجان', 'axolotl', 0x85dcdd, 0x426aba, 'pilot'],
  ['فريز', 'bear', 0xe7a16b, 0xd8456e, 'strawberry'],
  ['رشّة', 'bird', 0xffcc56, 0x5dbdb5, 'honey'],
  ['سمسم', 'mouse', 0xdeb8e7, 0xb25da6, 'chef'],
  ['جوري', 'deer', 0xffbd98, 0x56a96c, 'daisy'],
  ['غيمة', 'axolotl', 0xadbef7, 0x6486d8, 'snow'],
  ['رنّة', 'fox', 0xc58361, 0xcd5470, 'bell'],
  ['حبق', 'mouse', 0xb7c99d, 0x489a74, 'leaf'],
  ['زعفران', 'panda', 0xeeb26b, 0xdb7b43, 'chef'],
  ['قمر', 'owl', 0xd4b3fc, 0x704d9d, 'specs'],
]
function bone(parent, name, x = 0, y = 0, z = 0) {
  let b = group(parent, x, y, z, new T.Bone())
  b.name = name
  return b
}
export function actor(parent, id, scale = 1, url) {
  const [name, kind, fur, coat, hat] = cast[id],
    root = group(parent),
    rig = bone(root, 'Root'),
    hips = bone(rig, 'Hips', 0, 0.54),
    spine = bone(hips, 'Spine', 0, 0.16),
    chest = bone(spine, 'Chest', 0, 0.18),
    neck = bone(chest, 'Neck', 0, 0.21),
    head = bone(neck, 'Head', 0, 0.39),
    eyes = [],
    limbs = []
  const main = id === 0,
    bird = kind === 'bird' || kind === 'owl',
    soft = kind === 'bun'
  const accent = new T.MeshStandardMaterial({ color: costumes[0] })
  root.scale.setScalar(scale)
  ball(hips, coat, 0, 0.12, 0, 0.455, 0.48, 0.39, 28)
  ball(chest, cream, 0, 0.005, 0.02, 0.42, 0.275, 0.34, 24)
  ball(hips, coat, 0, 0.23, 0.292, 0.32, 0.26, 0.108)
  ring(chest, coat, 0, 0.117, 0, 0.32, 0.069, true)
  for (let i of [-1, 1]) {
    let side = i < 0 ? 'R' : 'L',
      leg = bone(hips, 'Leg_' + side, i * 0.213, -0.095),
      shoulder = bone(chest, 'Shoulder_' + side, i * 0.389, 0.035),
      arm = bone(shoulder, 'Arm_' + side),
      ear = bone(head, 'Ear_' + side, i * 0.493, 0.395)
    ball(leg, fur, 0, -0.19, 0, 0.191, 0.263, 0.19)
    ball(leg, coat, 0, -0.295, 0.052, 0.205, 0.15, 0.25)
    ball(leg, cream, 0, -0.374, 0.046, 0.201, 0.077, 0.252)
    ball(arm, cream, 0, -0.135, 0, 0.174, 0.21, 0.18)
    ball(arm, fur, 0, -0.325, 0.01, 0.159, 0.215, 0.166)
    ball(chest, coat, i * 0.223, 0.032, 0.283, 0.066, 0.19, 0.055).rotation.z = -i * 0.2
    ball(chest, lemon, i * 0.217, -0.046, 0.359, 0.058)
    if (soft) {
      ball(ear, fur, i * 0.196, -0.27, -0.012, 0.26, 0.57, 0.235, 32).rotation.z = i * 0.25
      ball(ear, 0xffac9d, i * 0.218, -0.31, 0.158, 0.154, 0.395, 0.088, 26).rotation.z = i * 0.25
      ball(ear, cream, i * 0.275, -0.64, -0.008, 0.215, 0.226, 0.192, 24)
    } else if (kind === 'fox' || kind === 'deer') {
      ball(ear, fur, 0, 0.07, 0, 0.21, 0.365, 0.178, 24).rotation.z = -i * 0.46
      ball(ear, 0xff9f98, 0, 0.088, 0.09, 0.133, 0.252, 0.12).rotation.z = -i * 0.46
      if (kind === 'deer') {
        tube(
          head,
          wood,
          [
            [0.25 * i, 0.45, 0],
            [0.29 * i, 0.77, 0],
            [0.22 * i, 0.89, 0],
          ],
          0.053,
        )
        tube(
          head,
          wood,
          [
            [0.28 * i, 0.71, 0],
            [0.4 * i, 0.78, 0],
          ],
          0.042,
        )
        for (let k = 0; k < 3; k++)
          ball(head, cream, i * (0.11 + 0.085 * k), 0.282 + 0.053 * (k % 2), 0.464 - k * 0.032, 0.045)
      }
    } else if (kind === 'axolotl') {
      for (let j = -1; j <= 1; j++)
        ball(ear, coat, 0.186 * i, -0.372 + 0.222 * j, 0, 0.29, 0.094, 0.11).rotation.z = i * j * 0.52
    } else if (!bird) {
      const r = kind === 'mouse' ? 0.327 : 0.213
      ball(ear, kind === 'panda' ? ink : fur, 0, 0, 0, r, r, 0.157, 26)
      ball(ear, 0xffaa97, 0, 0, 0.069, r * 0.69, r * 0.68, 0.103, 20)
    } else {
      for (let j = 0; j < 3; j++)
        ball(ear, coat, i * 0.04, 0.069 * j - 0.1, 0, 0.15, 0.2, 0.13).rotation.z = -i * 0.61
    }
    if (bird || kind === 'panda' || kind === 'fox')
      ball(head, kind === 'panda' ? wood : cream, 0.267 * i, -0.03, 0.418, 0.251, 0.263, 0.112, 26)
    const eye = group(head, i * 0.275, -0.028, 0.522)
    eye.rotation.y = i * 0.29
    ball(eye, ink, 0, 0, 0, 0.079, 0.118, 0.058, 26)
    ball(eye, white, -0.017, 0.048, 0.052, 0.027)
    ball(eye, white, 0.022, -0.052, 0.05, 0.012)
    eyes.push(eye)
    ball(head, 0xff8a91, i * 0.439, -0.16, 0.419, 0.106, 0.053, 0.033).rotation.y = i * 0.6
    if (hat === 'specs') ring(head, ink, i * 0.237, -0.036, 0.585, 0.204, 0.023)
    if (hat === 'phones') ball(head, ink, i * 0.675, 0, 0, 0.148, 0.25, 0.235)
    limbs.push({ leg, arm, ear, i })
  }
  ball(head, fur, 0, 0, 0, 0.699, 0.603, 0.56, 40)
  ball(head, cream, 0, -0.155, 0.507, 0.199, 0.149, 0.072, 24)
  ball(head, bird ? lemon : ink, 0, -0.105, 0.576, bird ? 0.118 : 0.059, 0.044, 0.047)
  if (!bird)
    for (let s of [-1, 1])
      tube(
        head,
        ink,
        [
          [0, -0.129, 0.578],
          [s * 0.04, -0.188, 0.582],
          [s * 0.101, -0.159, 0.569],
        ],
        0.012,
      )
  ball(hips, cream, 0, 0.025, -0.386, 0.166)
  const tray = group(chest, 0, -0.171, 0.671)
  if (main) {
    cyl(tray, cream, 0, 0, 0, 0.488, 0.049, 0.39, 32)
    cyl(tray, 0xbc633b, 0, 0.092, 0, 0.397, 0.13, 0.327, 32)
    ball(tray, 0xe89335, 0, 0.156, 0, 0.373, 0.096, 0.373, 24)
    for (let j = 0; j < 19; j++) {
      const a = (j * TAU) / 19
      ball(tray, 0xffcb6f, 0.364 * sin(a), 0.171, 0.364 * cos(a), 0.077, 0.051, 0.074, 10)
    }
    for (let k = -2; k <= 2; k++) {
      const length = Math.sqrt(0.353 ** 2 - (k * 0.113) ** 2) * 2
      for (let i = 0; i < 2; i++)
        box(
          tray,
          0xffdb88,
          i ? 0 : k * 0.113,
          0.245 - 0.012 * k * k + i * 0.008,
          i ? k * 0.113 : 0,
          0.056,
          0.026,
          length,
          0.012,
        ).rotation.y = (i * PI) / 2
    }
    ball(tray, berry, 0, 0.31, 0, 0.078)
    ball(tray, mint, 0.07, 0.363, 0, 0.08, 0.032, 0.043).rotation.z = 0.45
  }
  tray.visible = false
  const trim = bone(head, 'Petal', 0, 0.52, -0.03)
  if (main || hat === 'petal' || hat === 'leaf') {
    for (let j of [-1, 1])
      ball(trim, mint, j * 0.158, 0.119, 0, 0.119, 0.246, 0.08).rotation.z = -j * 0.92
    if (hat !== 'leaf') {
      const bloom = flower(trim, 0, 0.086, 0.018, 0.256, main ? accent : white)
      ball(bloom, lemon, 0, 0, -0.066, 0.104, 0.104, 0.064)
    }
  }
  if (hat === 'strawberry') {
    ball(trim, berry, 0, 0.06, 0, 0.469, 0.208, 0.429, 28)
    for (let j = 0; j < 5; j++) {
      const a = (j * TAU) / 5
      ball(trim, mint, 0.134 * sin(a), 0.253, 0.134 * cos(a), 0.088, 0.046, 0.182).rotation.y = a
      ball(trim, lemon, 0.315 * sin(a), 0.149, 0.276 * cos(a), 0.041, 0.061, 0.041)
    }
    flower(trim, -0.245, 0.087, 0.359, 0.126, cream)
  }
  if (hat === 'honey') {
    for (let j of [-1, 1]) {
      tube(
        trim,
        wood,
        [
          [0.061 * j, 0, 0],
          [j * 0.131, 0.21, 0],
          [j * 0.26, 0.29, 0],
        ],
        0.028,
      )
      ball(trim, lemon, j * 0.26, 0.29, 0, 0.093)
      ball(chest, white, 0.283 * j, 0.042, -0.379, 0.191, 0.352, 0.096).rotation.z = -j * 0.72
    }
  }
  if (hat === 'daisy')
    for (let i = -2; i <= 2; i++)
      flower(trim, i * 0.143, -0.044 - 0.017 * i * i, 0.32, 0.119, i % 2 ? cream : berry)
  if (hat === 'snow') {
    ball(trim, sky, 0, -0.012, 0, 0.51, 0.318, 0.491)
    ring(trim, cream, 0, -0.073, 0, 0.509, 0.076, true)
    ball(trim, white, 0, 0.347, 0, 0.146)
    shape(trim, white, 'spark', 0, 0.07, 0.479, 0.135)
  }
  if (hat === 'bell') {
    ring(chest, berry, 0, 0.104, 0, 0.402, 0.058, true)
    ball(chest, lemon, 0, -0.039, 0.418, 0.124)
    ring(chest, wood, 0, -0.087, 0.418, 0.118, 0.016, true)
    for (let j of [-1, 1]) shape(head, lemon, 'star', j * 0.573, 0.146, 0.29, 0.102)
  }
  if (hat === 'chef') {
    cyl(trim, white, 0, 0.052, 0, 0.33, 0.237)
    for (let j = -1; j < 2; j++) ball(trim, white, j * 0.21, 0.211, 0, 0.216, 0.24, 0.29)
    ring(trim, coat, 0, -0.023, 0, 0.342, 0.042, true)
  }
  if (hat === 'mage' || hat === 'night') {
    ball(trim, coat, 0, 0, 0, 0.697, 0.12, 0.61)
    cyl(trim, coat, 0, 0.256, 0, 0.051, 0.69, 0.467)
    shape(trim, lemon, 'star', 0, 0.2, 0.347, 0.121)
    ball(trim, cream, 0, 0.598, 0, 0.102)
  }
  if (hat === 'pilot' || hat === 'phones') {
    tube(
      head,
      ink,
      [
        [-0.66, 0, 0],
        [-0.475, 0.496, 0],
        [0, 0.62, 0],
        [0.475, 0.496, 0],
        [0.66, 0, 0],
      ],
      0.052,
      24,
    )
    if (hat === 'pilot')
      for (let i of [-1, 1]) {
        ball(head, sky, i * 0.197, 0.375, 0.395, 0.19, 0.146, 0.104)
        ring(head, wood, i * 0.197, 0.375, 0.463, 0.169, 0.036)
      }
  }
  const diadem = group(head, 0, 0.53, 0)
  diadem.visible = false
  if (main) {
    cyl(diadem, lemon, 0, 0.085, 0, 0.355, 0.185, 0.308)
    ring(diadem, cream, 0, 0.045, 0, 0.324, 0.024, true)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      const point = group(diadem, 0.306 * sin(a), 0.188, 0.306 * cos(a))
      point.rotation.y = a
      shape(point, lemon, 'star', 0, 0.056, 0, 0.124)
      ball(point, i % 2 ? white : sky, 0, 0.146, 0, 0.049)
      if (i % 2 === 0) shape(point, berry, 'heart', 0, -0.047, 0.05, 0.063)
    }
  }
  if (hat === 'crown') {
    cyl(trim, lemon, 0, 0.067, 0, 0.302, 0.187, 0.245)
    for (let j = 0; j < 6; j++)
      shape(
        trim,
        lemon,
        'star',
        0.243 * sin((j * PI) / 3),
        0.2,
        0.243 * cos((j * PI) / 3),
        0.108,
      ).rotation.y = (j * PI) / 3
  }
  if (main) {
    box(chest, wood, 0, -0.108, -0.35, 0.638, 0.565, 0.292, 0.132)
    box(chest, accent, 0, -0.108, -0.394, 0.605, 0.52, 0.265, 0.118)
    box(chest, cream, 0, -0.031, -0.464, 0.568, 0.294, 0.155, 0.072)
    shape(chest, lemon, 'star', 0, -0.089, -0.569, 0.139)
    for (let i of [-1, 1]) ball(chest, wood, i * 0.246, 0.078, -0.221, 0.051, 0.159, 0.125)
  }
  let pace = 0,
    speed = 0,
    air = 0,
    wave = 0,
    land = 0,
    external
  if (url)
    loadActor(url)
      .then((a) => {
        root.add(a.root)
        rig.visible = false
        external = a
      })
      .catch(() => {
        rig.visible = true
      })
  function animate(dt, t, move = 0, vy = 0, flying = false, hi = false, landing = false, work = false) {
    speed = damp(speed, move, 13, dt)
    air = damp(air, +flying, 17, dt)
    wave = damp(wave, +hi, 11, dt)
    if (landing) land = 0.19
    land = damp(land, 0, 14, dt)
    if (external) {
      external.play(
        work
          ? 'interact'
          : hi
            ? 'wave'
            : flying
              ? vy > 0
                ? 'jump'
                : 'fall'
              : move > 0.7
                ? 'run'
                : move > 0.02
                  ? 'walk'
                  : 'idle',
      )
      external.update(dt)
      return
    }
    const swing = speed * (1 - air),
      breath = sin(t * 2.63),
      greet = sin(t * 11),
      bounce = abs(sin(pace))
    pace += dt * (4 + speed * 9)
    let stretch = air * min(0.104, abs(vy) * 0.011) - land
    rig.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5)
    hips.position.y = 0.557 + 0.122 * bounce * swing + 0.018 * breath + 0.105 * wave * abs(greet)
    spine.rotation.x = speed * 0.23 + 0.046 * breath + air * 0.09 + (work ? 0.27 + 0.18 * greet : 0)
    chest.rotation.y = 0.13 * sin(pace) * swing
    head.rotation.z = 0.054 * sin(t * 1.87) + wave * 0.123
    head.rotation.x = -speed * 0.19 - 0.047 * breath
    trim.rotation.z = 0.16 * sin(t * 3.67) + 0.222 * swing * sin(pace)
    for (let eye of eyes) eye.scale.y = 1 - 0.965 * max(0, 1 - abs((t % 4.08) - 3.8) * 10)
    for (let { arm, leg, ear, i } of limbs) {
      arm.rotation.x = i * sin(pace) * swing * 1.01 - (work ? 1.1 + 0.51 * greet : 0)
      arm.rotation.z =
        i *
        (0.19 + 0.06 * breath + 0.22 * speed + air * 1.28 + (i === 1 ? wave * (1.97 + 0.37 * greet) : 0))
      if (tray.visible) {
        arm.rotation.x = -1.07 - 0.06 * sin(pace)
        arm.rotation.z = i * 0.06
        tray.rotation.x = -spine.rotation.x
      }
      leg.rotation.x = -i * sin(pace) * swing * 0.99 + air * (0.28 + i * 0.57)
      ear.rotation.z = i * (0.068 * breath + 0.17 * swing * sin(2 * pace) + 0.39 * air)
    }
  }
  return { root, animate, accent, name, tray, diadem, trim }
}
