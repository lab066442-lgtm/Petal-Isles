import {
  T,
  V,
  PI,
  TAU,
  sin,
  cos,
  abs,
  min,
  max,
  hypot,
  clamp,
  damp,
  ball,
  shadow,
  group,
  shape,
  cream,
  white,
  berry,
  lemon,
  sky,
  lilac,
  pick,
  rand,
} from './art.js'
import { world, floor } from './world.js'
import { actor, costumes } from './cast.js'
import { el } from './controls.js'
export function engine(input, state, models) {
  const renderer = new T.WebGLRenderer({
    canvas: el('game'),
    antialias: true,
    powerPreference: 'high-performance',
    alpha: true,
  })
  const camera = new T.PerspectiveCamera(53, 1, 0.053, 220),
    scene = new T.Scene()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const skyDome = new T.Mesh(
    new T.SphereGeometry(177, 36, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying float h;void main(){h=position.y/177.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.94,.85),vec3(.21,.68,1.),smoothstep(-.12,.295,h)),1.);\n#include <colorspace_fragment>\n}',
    }),
  )
  scene.add(skyDome)
  scene.fog = new T.FogExp2(0xfff4ef, 0.0175)
  const sun = new T.DirectionalLight(0xfff1d8, 2.05),
    hemi = new T.HemisphereLight(0xfffaff, 0xffdece, 1.81)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 0.1, far: 80 })
  sun.shadow.normalBias = 0.031
  sun.shadow.bias = -0.00024
  sun.shadow.radius = 3
  scene.add(hemi, sun, sun.target)
  const map = world(scene, models),
    player = actor(scene, 0, 1, models[0]),
    pos = player.root.position,
    velocity = V(),
    q = new T.Quaternion(),
    up = V(0, 1, 0),
    shade = shadow(scene, 0, 0, 0, 0.847)
  const { actors, items, stages, batches, walls, solids } = map
  const ray = new T.Raycaster(),
    focus = V(),
    offset = V(),
    temp = V(),
    petGroup = group(scene)
  let yaw = 0,
    pitch = input.pitch,
    zoom = 8,
    arm = 8,
    grounded = true,
    coyote = 0.11,
    checkpoint = null,
    waving = 0,
    working = 0,
    arrive = false,
    run = false,
    pet = null,
    petId = -1,
    scale = 1,
    frames = 0,
    slow = 0
  function resize() {
    const { clientWidth: w, clientHeight: h } = el('stage')
    if (!h || !w) return
    camera.aspect = w / h
    camera.fov = w / h < 0.9 ? 63 : 53
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[9] = 0.225
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    renderer.setPixelRatio(min(window.devicePixelRatio, 2) * scale)
    renderer.setSize(w, h, false)
  }
  new ResizeObserver(resize).observe(el('stage'))
  resize()
  function travel(x, z, y = floor(x, z), angle = 0, keep = false) {
    pos.set(x, y, z)
    velocity.set(0, 0, 0)
    focus.copy(pos)
    focus.y += 1.18
    grounded = true
    coyote = 0.11
    yaw = input.yaw = angle
    pitch = input.pitch = keep ? 0.47 : 0.21
    arm = zoom = input.zoom = keep ? 6.1 : 8.17
    player.root.rotation.y = angle + PI
    input.reset()
    if (!keep) checkpoint = null
    petGroup.position.copy(pos)
    petGroup.position.x += 1.31
  }
  function retry() {
    if (!checkpoint) return
    const next = stages[stages.indexOf(checkpoint) + 1]
    let { x, y, z } = checkpoint
    travel(x, z, y, next ? Math.atan2(x - next.x, z - next.z) : 0, true)
  }
  function collide() {
    for (let { x, z, c, s, w, d, h, y, disabled, decor } of solids) {
      if (
        (decor != null && !state.market.inn.decor[decor]) ||
        disabled ||
        pos.y > h + y ||
        pos.y + 1.73 < y
      )
        continue
      let dx = pos.x - x,
        dz = pos.z - z,
        u = dx * c - dz * s,
        v = dx * s + dz * c
      if (abs(u) > w + 0.4 || abs(v) > d + 0.4) continue
      let ax = u - clamp(u, -w, w),
        az = v - clamp(v, -d, d),
        r = hypot(ax, az)
      if (r > 0.001 && r < 0.39) {
        pos.x += (ax * c + az * s) * (0.39 / r - 1)
        pos.z += (-ax * s + az * c) * (0.39 / r - 1)
      } else if (r < 0.001) {
        let l = w - abs(u) < d - abs(v) ? Math.sign(u || 1) * (w + 0.39 - abs(u)) : 0,
          k = l ? 0 : Math.sign(v || 1) * (d + 0.39 - abs(v))
        pos.x += l * c + k * s
        pos.z += -l * s + k * c
      }
    }
    let r = hypot(pos.x, (pos.z + 20) * 1.13)
    if (r > 110) {
      pos.x *= 110 / r
      pos.z = ((pos.z + 20) * 110) / r - 20
    }
  }
  const puffs = []
  function spray(x, y, z, n = 12, blast = false, dust = false) {
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        rad = (blast ? 4.7 : dust ? 0.41 : 1.43) * (0.5 + rand()),
        t = blast ? 1.56 : dust ? 0.39 : 0.72
      const m = dust
        ? ball(scene, cream, x, y, z, 0.12, 0.12, 0.12, 8)
        : shape(
            scene,
            pick([white, lemon, berry, sky, lilac]),
            i % 4 ? 'spark' : 'heart',
            x,
            y,
            z,
            blast ? 0.199 : 0.104,
          )
      m.castShadow = false
      puffs.push({
        m,
        t,
        left: t,
        v: V(rad * cos(a), blast ? rand() * 10 - 3 : dust ? 0.59 : rand() * 3 + 0.4, rad * sin(a)),
      })
    }
  }
  let dustTimer = 0,
    fireTimer = 0
  function physics(dt) {
    let [x, z, sprint] = input.axis(),
      speed = sprint ? 8.54 : 5.12
    run = !!sprint
    let f = grounded ? 23 : 12
    velocity.x = damp(velocity.x, (x * cos(yaw) + z * sin(yaw)) * speed, f, dt)
    velocity.z = damp(velocity.z, (z * cos(yaw) - x * sin(yaw)) * speed, f, dt)
    if (hypot(x, z) > 0.04)
      player.root.quaternion.slerp(q.setFromAxisAngle(up, Math.atan2(x, z) + yaw), 1 - Math.exp(-16 * dt))
    if (grounded) coyote = 0.116
    else coyote -= dt
    if (input.jump > 0 && coyote > 0) {
      velocity.y = 9.63
      grounded = false
      coyote = input.jump = 0
      api.sound('jump')
    }
    input.jump -= dt
    let oldY = pos.y
    velocity.y -= 22.6 * dt
    pos.addScaledVector(velocity, dt)
    collide()
    let ground = floor(pos.x, pos.z),
      pad = null
    for (let s of stages) {
      if (oldY >= s.y - 0.06 && hypot(pos.x - s.x, pos.z - s.z) < s.r + 0.117 && s.y > ground) {
        ground = s.y
        pad = s
      }
    }
    if (velocity.y <= 0 && pos.y <= ground + (grounded ? 0.135 : 0)) {
      if (!grounded && velocity.y < -4) {
        arrive = true
        spray(pos.x, ground + 0.1, pos.z, 6, false, true)
      }
      grounded = true
      pos.y = ground
      velocity.y = 0
      if (pad && pad !== checkpoint) {
        checkpoint = pad
        api.checkpoint(pad)
      }
    } else grounded = false
    if (
      checkpoint &&
      checkpoint.index >= 0 &&
      pos.y < checkpoint.y - 2.86 &&
      hypot(pos.x - checkpoint.x, pos.z - checkpoint.z) < 7.5
    )
      retry()
    if (checkpoint && grounded && !pad && hypot(pos.x - checkpoint.x, pos.z - checkpoint.z) > 6)
      checkpoint = null
    shade.position.set(pos.x, ground + 0.066, pos.z)
    if (grounded && run && hypot(x, z) > 0.4 && (dustTimer -= dt) <= 0) {
      dustTimer = 0.068
      spray(pos.x, pos.y + 0.08, pos.z, 2, false, true)
    }
  }
  function cameraStep(dt) {
    yaw = damp(yaw, input.yaw, 17, dt)
    pitch = damp(pitch, input.pitch, 16, dt)
    zoom = damp(zoom, input.zoom, 14, dt)
    focus.x = pos.x
    focus.z = pos.z
    focus.y = damp(focus.y, pos.y + 1.195, 18, dt)
    offset.set(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
    ray.set(focus, offset)
    ray.far = zoom + 0.4
    let limit = zoom
    for (let hit of ray.intersectObjects(walls, false)) {
      if (hit.distance < limit + 0.29) limit = max(0.33, hit.distance - 0.29)
    }
    for (let s = 0.25; s < limit; s += 0.25) {
      temp.copy(focus).addScaledVector(offset, s)
      if (temp.y < floor(temp.x, temp.z) + 0.22) {
        limit = max(0.4, s - 0.24)
        break
      }
    }
    arm = min(limit, damp(arm, limit, 7, dt))
    camera.position.copy(focus).addScaledVector(offset, arm)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    skyDome.position.copy(camera.position)
    player.root.visible = arm > 0.61
    sun.target.position.set(Math.round(pos.x), Math.round(pos.y), Math.round(pos.z))
    sun.position.copy(sun.target.position).add(temp.set(-14, 24, 10))
  }
  const particles = []
  for (let i = 0; i < 63; i++) {
    let p = shape(
      scene,
      [0xffaacb, 0xfff7ce, 0xffd986][i % 3],
      i % 3 ? 'spark' : 'heart',
      0,
      0,
      0,
      0.035 + rand() * 0.057,
    )
    p.castShadow = false
    particles.push(p)
  }
  const arrow = group(scene)
  const point = shape(arrow, lemon, 'gable', 0, 0, 0, 0.217)
  point.rotation.x = -PI / 2
  point.scale.y = 0.45
  ball(arrow, lemon, 0, 0, 0.126, 0.096, 0.065, 0.21).castShadow = false
  function guide(target, t) {
    const marker = el('marker')
    marker.hidden = !target
    arrow.visible = false
    if (!target) return
    const dx = target.x - pos.x,
      dz = target.z - pos.z,
      d = hypot(dx, dz)
    const v = temp
      .set(target.x, target.y + (target.id ? 2.43 : 1.68) + sin(t * 3) * 0.076, target.z)
      .project(camera)
    const w = el('stage').clientWidth,
      h = el('stage').clientHeight
    let x = ((v.x + 1) * w) / 2,
      y = ((1 - v.y) * h) / 2,
      edge = v.z > 1 || x < 35 || x > w - 35 || y < 94 || y > h - 56 || d > 32
    if (edge) {
      let a = Math.atan2(dx * sin(yaw) + dz * cos(yaw), dx * cos(yaw) - dz * sin(yaw))
      x = w / 2 + cos(a) * min(w * 0.32, 245)
      y = h * 0.55 + sin(a) * min(h * 0.29, 206)
      marker.style.setProperty('--angle', a + 'rad')
    }
    if (d > 3.85) {
      arrow.visible = true
      arrow.position.copy(pos)
      arrow.position.x += (dx / d) * 1.46
      arrow.position.z += (dz / d) * 1.46
      arrow.position.y += 0.28 + sin(t * 4) * 0.048
      arrow.rotation.y = Math.atan2(-dx, -dz)
    }
    marker.classList.toggle('edge', edge)
    marker.style.left = x + 'px'
    marker.style.top = y + 'px'
    marker.lastElementChild.textContent = Math.ceil(Math.hypot(d, target.y - pos.y)) + ' م'
  }
  const petModels = new Map()
  function draw(dt, t, target, festive) {
    map.animate(t, pos, state.market)
    cameraStep(dt)
    waving -= dt
    working -= dt
    player.tray.visible = state.step === 3 || state.step === 9 || (working > 0 && state.step === 2)
    player.diadem.visible = state.market.mission >= 6 && state.crown !== false
    player.trim.visible = true
    player.accent.color.set(costumes[state.style])
    player.animate(
      dt,
      t,
      hypot(velocity.x, velocity.z) / 8.54,
      velocity.y,
      !grounded,
      waving > 0,
      arrive,
      working > 0,
    )
    arrive = false
    if (petId !== state.pet) {
      petGroup.clear()
      petId = state.pet
      if (petId && !petModels.has(petId)) petModels.set(petId, actor(null, petId, 0.51))
      pet = petModels.get(petId)
      if (pet) petGroup.add(pet.root)
      petGroup.rotation.y = 0
      petGroup.position.copy(pos)
      petGroup.position.x += 1.31
    }
    if (pet) {
      const a = petGroup.position,
        d = a.distanceTo(pos)
      if (d > 1.48) {
        petGroup.rotation.y = Math.atan2(pos.x - a.x, pos.z - a.z)
        a.lerp(pos, min(1, (dt * 6 * (d - 1.46)) / d))
      }
      a.y = damp(a.y, max(floor(a.x, a.z), pos.y) + (petId === 7 ? 0.51 + 0.087 * sin(3 * t) : 0), 10, dt)
      pet.animate(dt, t, min(1, max(0, d - 1.4)))
    }
    const gardenFest = state.market.inn.party && hypot(pos.x + 33, pos.z - 61) < 22
    for (let a of actors) {
      let d = pos.distanceTo(a.root.position)
      a.root.visible = a.shade.visible = d < 27
      if (!a.root.visible) continue
      const dancing = festive || (gardenFest && a.id >= 23)
      a.root.position.y =
        a.y + (a.id === 7 ? 0.67 + 0.16 * sin(t * 3) : 0) + (dancing ? 0.33 * abs(sin(t * 4 + a.id)) : 0)
      a.root.rotation.y = dancing ? t * 2 + a.id : d < 9 ? Math.atan2(pos.x - a.x, pos.z - a.z) : 0
      a.animate(dt, t + a.id, dancing ? 0.6 : 0, 0, a.id === 7, d < 3.6 || dancing)
    }
    for (let it of items) {
      const show = it.active && hypot(pos.x - it.x, pos.z - it.z) < 29
      it.g.visible = it.shade.visible = show
      if (show) {
        it.g.rotation.y = it.type === 'page' ? yaw + 0.234 * sin(t * 2) : t * 1.65
        it.g.position.y = it.y + 0.96 + 0.129 * sin(t * 3 + it.z)
      }
    }
    for (let g of batches) {
      const d = g.boundingSphere.center.distanceTo(pos)
      g.visible = d < g.userData.limit
      if (g.visible && g.userData.lite)
        g.geometry =
          d > g.userData.near + g.boundingSphere.radius * 0.53 ? g.userData.lite : g.userData.full
    }
    for (const pad of stages) {
      const toward = temp.set(pad.x, pad.y - 0.35, pad.z).sub(focus)
      const depth = toward.dot(offset)
      const blocks =
        depth > 0 && depth < arm + 1 && toward.addScaledVector(offset, -depth).length() < pad.r + 0.42
      pad.g.visible = !(blocks && pad.y > pos.y + 1.65)
    }
    map.clouds.forEach(({ g, x }, j) => {
      g.position.x = x + sin(t * 0.057 + j) * 5
    })
    for (let g of map.movers) g.rotation.y = t * 0.66
    for (let [i, p] of particles.entries()) {
      p.position.set(
        pos.x + sin(i * 33 + t * 0.13) * 12,
        pos.y + ((i * 13.51 - ((t * 0.411) % 9) + 9) % 9),
        pos.z + cos(i * 14 + t * 0.076) * 12,
      )
      p.rotation.set(t + i, t * 0.681, i + t * 0.34)
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      let o = puffs[i]
      o.left -= dt
      o.v.y -= dt * 3.5
      o.m.position.addScaledVector(o.v, dt)
      o.m.rotation.y += dt * 4
      o.m.scale.multiplyScalar(max(0.01, o.left / (o.left + dt)))
      if (o.left <= 0) {
        o.m.removeFromParent()
        puffs.splice(i, 1)
      }
    }
    if (gardenFest && !festive && (fireTimer -= dt) < 0) {
      fireTimer = 1.2
      spray(-33 + (rand() - 0.5) * 20, 8 + rand() * 5, 53 + rand() * 4, 24, true)
    }
    if (festive && (fireTimer -= dt) < 0) {
      fireTimer = 0.64
      spray(rand() * 18 - 9, 7 + rand() * 6, -8 - rand() * 4, 35, true)
    }
    guide(target, t)
    renderer.render(scene, camera)
  }
  function portrait(id) {
    const stage = new T.Scene(),
      a = actor(stage, id),
      cam = new T.PerspectiveCamera(32, 1, 0.1, 8)
    cam.position.set(
      0,
      id === 11 ? 0.801 : id === 7 ? 1.328 : [1, 5, 6].includes(id) ? 1.23 : 1.115,
      id === 7 ? 6.835 : [1, 5, 6].includes(id) ? 4.98 : 4.695,
    )
    a.animate(0.01, 0.06)
    if (id === 0) a.accent.color.set(costumes[state.style])
    let light = new T.DirectionalLight(0xffefdd, 1.83)
    light.position.set(-3, 4, 5)
    stage.add(new T.HemisphereLight(0xffffff, 0xffe1cb, 2), light)
    const view = new T.WebGLRenderTarget(192, 192, { colorSpace: T.SRGBColorSpace })
    renderer.setRenderTarget(view)
    renderer.render(stage, cam)
    renderer.setRenderTarget(null)
    const pixels = new Uint8Array(192 * 192 * 4)
    renderer.readRenderTargetPixels(view, 0, 0, 192, 192, pixels)
    view.dispose()
    let canvas = document.createElement('canvas')
    canvas.width = canvas.height = 192
    let ctx = canvas.getContext('2d'),
      data = ctx.createImageData(192, 192)
    for (let j = 0; j < 192; j++)
      data.data.set(pixels.subarray((191 - j) * 768, (192 - j) * 768), j * 768)
    ctx.putImageData(data, 0, 0)
    return canvas.toDataURL()
  }
  function adaptive(ms) {
    if (!state.auto || document.hidden) return
    slow += min(ms, 100)
    frames++
    if (frames >= 60) {
      const n = clamp(scale + (slow > 1550 ? -0.12 : slow < 1060 ? 0.06 : 0), 0.58, 1)
      if (n !== scale) {
        scale = n
        resize()
      }
      frames = slow = 0
    }
  }
  const api = {
    map,
    player,
    pos,
    travel,
    retry,
    physics,
    draw,
    spray,
    portrait,
    adaptive,
    renderer,
    get checkpointPad() {
      return checkpoint
    },
    react(work) {
      if (work) working = 1.13
      else waving = 1.03
    },
    quality() {
      scale = 1
      renderer.shadowMap.enabled = state.shadows
      resize()
    },
  }
  api.quality()
  return api
}
