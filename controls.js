import { clamp, hypot } from './art.js'
export const el = (k) => document.getElementById(k)
export function controls(actions) {
  const keys = new Set(),
    cams = new Map(),
    pad = el('pad'),
    game = el('game'),
    runs = new Set()
  let joy,
    ox,
    oy,
    gap = 0
  const state = {
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0.265,
    zoom: 7.75,
    jump: 0,
    touch: matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0,
  }
  const enabled = () => el('overlay').hidden
  function stick(dx, dy) {
    let r = Math.max(1, pad.clientWidth * 0.335),
      l = Math.max(r, hypot(dx, dy))
    state.x = dx / l
    state.y = dy / l
    pad.firstElementChild.style.transform = 'translate(' + state.x * r + 'px,' + state.y * r + 'px)'
  }
  function reset() {
    keys.clear()
    cams.clear()
    runs.clear()
    joy = null
    state.jump = 0
    stick(0, 0)
    pad.removeAttribute('style')
    el('run').classList.remove('pressed')
  }
  function touch(on) {
    reset()
    state.touch = on
    el('hud').classList.toggle('touch', on)
  }
  touch(state.touch)
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      actions.close()
      return
    }
    if (!enabled()) {
      if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat)
        el('panel').querySelector('.primary')?.click()
      return
    }
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    keys.add(e.code)
    if (e.code === 'Space') state.jump = 0.16
    if (['KeyE', 'KeyF'].includes(e.code)) actions.use()
    if (e.code === 'KeyM') actions.map()
    if (e.code === 'KeyR') actions.retry()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  function release(e) {
    if (e.pointerId === joy) {
      joy = null
      stick(0, 0)
      pad.removeAttribute('style')
    }
    cams.delete(e.pointerId)
    runs.delete(e.pointerId)
    gap = 0
    if (!runs.size) el('run').classList.remove('pressed')
  }
  for (let event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    addEventListener(event, release, true)
  addEventListener('blur', reset)
  document.addEventListener('visibilitychange', reset)
  game.onpointerdown = (e) => {
    if (!enabled()) return
    const { pointerId: id, clientX: x, clientY: y } = e
    game.setPointerCapture(id)
    if (state.touch && x < innerWidth * 0.43 && y > innerHeight * 0.43 && joy == null) {
      joy = id
      ox = x
      oy = y
      pad.style.left = x - pad.offsetWidth / 2 + 'px'
      pad.style.top = y - pad.offsetHeight / 2 + 'px'
    } else {
      cams.set(id, { x, y })
      gap = 0
    }
  }
  game.onpointermove = (e) => {
    let { pointerId: id, clientX: x, clientY: y } = e
    if (id === joy) {
      stick(x - ox, y - oy)
      return
    }
    let old = cams.get(id)
    if (!old) return
    cams.set(id, { x, y })
    if (cams.size >= 2) {
      let [a, b] = cams.values(),
        d = hypot(a.x - b.x, a.y - b.y)
      if (gap) state.zoom = clamp(state.zoom - (d - gap) * 0.028, 3.1, 15)
      gap = d
    } else {
      state.yaw -= (x - old.x) * 0.006
      state.pitch = clamp(state.pitch + (y - old.y) * 0.005, -0.07, 1.2)
    }
  }
  game.onwheel = (e) => {
    e.preventDefault()
    state.zoom = clamp(state.zoom + e.deltaY * 0.009, 3.1, 15)
  }
  game.oncontextmenu = (e) => e.preventDefault()
  el('jump').onpointerdown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    state.jump = 0.16
  }
  el('run').onpointerdown = (e) => {
    runs.add(e.pointerId)
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.classList.add('pressed')
  }
  el('use').onclick = actions.use
  el('retry').onclick = actions.retry
  const key = (a, b) => +(keys.has(a) || keys.has(b))
  return Object.assign(state, {
    reset,
    touchMode: touch,
    axis() {
      let x = state.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
        y = state.y + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
      let len = Math.max(1, hypot(x, y))
      return [x / len, y / len, runs.size || key('ShiftLeft', 'ShiftRight')]
    },
  })
}
export function audio() {
  let ac,
    volume,
    tick = 0,
    enabled = true
  function sound(on) {
    enabled = on
    el('sound').classList.toggle('off', !enabled)
    if (ac) volume.gain.setTargetAtTime(enabled ? 0.27 : 0, ac.currentTime, 0.023)
  }
  function note(f, delay = 0, duration = 0.23, l = 0.33, type = 'sine') {
    if (!ac || ac.state !== 'running' || !enabled || document.hidden) return
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + delay
    o.frequency.value = f
    o.type = type
    o.connect(g)
    g.connect(volume)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(l, t + 0.022)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.start(t)
    o.stop(t + duration + 0.01)
  }
  function unlock(event) {
    if (!event.isTrusted) return
    if (!ac) {
      let Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      ac = new Audio()
      volume = ac.createGain()
      volume.connect(ac.destination)
      sound(enabled)
      setInterval(() => {
        const tune = [
          523, 659, 784, 880, 784, 659, 587, 0, 440, 523, 659, 784, 659, 587, 523, 0, 349, 440, 523, 659,
          587, 523, 440, 0, 392, 494, 587, 784, 659, 523, 587, 0,
        ]
        if (tune[tick]) note(tune[tick], 0, 1.4, 0.115)
        if (tick % 4 === 0) note([131, 110, 87, 98][tick >> 3], 0, 2.2, 0.123, 'triangle')
        tick = (tick + 1) % 32
      }, 404)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  }
  addEventListener('pointerdown', unlock)
  addEventListener('keydown', unlock)
  return {
    sound,
    play(k) {
      ;({
        jump: [392, 659],
        take: [784, 1047, 1319],
        talk: [587, 698],
        win: [523, 659, 784, 1047, 1319],
        fail: [440, 330, 262],
      })[k].forEach((f, i) => note(f, i * (k === 'win' ? 0.126 : 0.069), 0.42))
    },
  }
}
export async function fullscreen(toast) {
  const s = el('stage')
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    else if (s.requestFullscreen || s.webkitRequestFullscreen)
      await (s.requestFullscreen || s.webkitRequestFullscreen).call(s)
    else throw Error()
  } catch {
    toast('لملء الشاشة، أضف اللعبة إلى الشاشة الرئيسية من قائمة المشاركة')
  }
}
