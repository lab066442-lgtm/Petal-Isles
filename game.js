import './style.css'
import './icons.js'
import { controls, el, audio, fullscreen } from './controls.js'
import { engine } from './engine.js'
import { zones } from './world.js'
import { cast, costumes } from './cast.js'
import { PI, TAU, hypot, cos, sin, min, max } from './art.js'

const key = 'petal-isles-save-v1'
const state = {
  step: 0,
  hearts: 0,
  apples: 0,
  found: [],
  invited: [],
  side: [],
  open: [0],
  style: 0,
  pet: 0,
  auto: true,
  shadows: true,
  sound: true,
  place: 0,
}
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}'))
} catch {}
if (state.step === 9) state.step = 8
const overlay = el('overlay'),
  panel = el('panel'),
  hud = el('hud'),
  audioFX = audio(),
  portraits = new Map()
let nearby,
  target,
  baking = 0,
  seconds = 0,
  region = 0,
  festive = false,
  hideToast,
  clock = 0,
  last = 0,
  frame = 0,
  game
function toast(s) {
  clearTimeout(hideToast)
  el('toast').textContent = s
  el('toast').hidden = false
  hideToast = setTimeout(() => (el('toast').hidden = true), 2900)
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    toast('الحفظ المحلي غير متاح في هذا المتصفح')
  }
}
function close() {
  overlay.hidden = true
  overlay.className = ''
  panel.replaceChildren()
  input.reset()
}
function modal(title, dialog = false) {
  input.reset()
  overlay.hidden = false
  overlay.className = dialog ? 'dialog' : ''
  panel.innerHTML = '<button class="close" aria-label="إغلاق">×</button><h2>' + title + '</h2>'
  panel.querySelector('button').onclick = close
  panel.scrollTop = 0
}
function add(tag, html, cls = '', p = panel) {
  let e = document.createElement(tag)
  e.className = cls
  e.innerHTML = html
  p.append(e)
  return e
}
function button(label, cb, cls = '', p = panel) {
  const b = add('button', label, cls, p)
  b.onclick = cb
  return b
}
function portrait(id) {
  if (!portraits.has(id)) portraits.set(id, game.portrait(id))
  return '<img class="portrait" alt="" src="' + portraits.get(id) + '">'
}
function talk(id, line, label = 'إلى اللقاء', cb = () => {}) {
  modal(cast[id][0], true)
  panel.insertAdjacentHTML('afterbegin', portrait(id))
  add('p', line)
  button(
    label,
    () => {
      close()
      cb()
    },
    'primary',
  )
  audioFX.play('talk')
  game.react()
}
const input = controls({ close, use, map: travelMenu, retry: () => game?.retry() })
if (state.touch != null) input.touchMode(state.touch)
audioFX.sound(state.sound)
try {
  game = engine(input, state, window.PETAL_MODELS || {})
} catch (err) {
  el('loading').innerHTML =
    '<small>تعذّر تشغيل الرسوم ثلاثية الأبعاد. فعّل WebGL 2 في متصفحك ثم أعد التحميل.</small>'
  throw err
}
const { map, pos } = game,
  { items, actors, stages } = map,
  npc = (id) => actors.find((a) => a.id === id)
game.sound = audioFX.play
game.checkpoint = (pad) => {
  if (pad.index >= 0) {
    audioFX.play('take')
    toast('نقطة الحفظ  ' + (pad.index + 1) + ' / 14')
  }
}
function travel(i) {
  close()
  region = state.place = i
  game.travel(zones[i][1], zones[i][2])
  save()
  refresh()
}
function travelMenu() {
  if (baking > 0) return toast('لحظة، الفطيرة في الفرن')
  if (state.step === 9) return toast('السفر السريع متوقف أثناء التوصيل')
  modal('خريطة جزر البتلات')
  const row = add('div', '', 'split travel')
  zones.forEach(([name, x, z], i) => {
    const unlocked = state.open.includes(i)
    const b = button(
      name +
        '<small>' +
        (unlocked
          ? region === i
            ? 'العودة إلى مدخل المنطقة'
            : 'انتقال سريع'
          : 'اكتشفها سيرًا · ' + Math.round(hypot(pos.x - x, pos.z - z)) + ' م') +
        '</small>',
      () => travel(i),
      '',
      row,
    )
    b.style.setProperty('--tone', ['#ffc9da', '#c5f1cd', '#b7e7ff', '#bcf7f1', '#ffdc96', '#ddc7ff'][i])
    b.disabled = !unlocked
  })
  add('small', 'تُفتح وجهات السفر السريع عند زيارتها لأول مرة.')
}
function wardrobe() {
  modal('حقيبة لوزة')
  add('p', 'لون الزهرة والحقيبة')
  let sw = add('div', '', 'split')
  costumes.forEach((c, i) =>
    button(
      '<i class="dot" style="background:#' +
        c.toString(16) +
        '"></i>' +
        ['توتي', 'وردي', 'ذهبي', 'برقوقي'][i],
      () => {
        state.style = i
        save()
        wardrobe()
      },
      state.style === i ? 'selected' : '',
      sw,
    ),
  )
  add('p', 'رفيق الرحلة')
  let row = add('div', '', 'split')
  for (let [id, cost] of [
    [0, 0],
    [4, 3],
    [15, 8],
    [16, 14],
  ]) {
    const label = id ? cast[id][0] : 'بلا رفيق',
      locked = state.hearts < cost
    const b = button(
      (id ? portrait(id) : '') + label + (locked ? '<small>اجمع ' + cost + ' قلوب</small>' : ''),
      () => {
        state.pet = id
        save()
        wardrobe()
      },
      state.pet === id ? 'selected' : '',
      row,
    )
    b.disabled = locked
  }
}
function settings() {
  modal('الإعدادات')
  for (let [k, label] of [
    ['touch', 'أزرار اللمس'],
    ['sound', 'الموسيقى والمؤثرات'],
    ['auto', 'دقّة تلقائية'],
    ['shadows', 'الظلال المتحركة'],
  ]) {
    const on = k === 'touch' ? input.touch : state[k]
    button(label + ' · ' + (on ? 'مفعّل' : 'متوقف'), () => {
      state[k] = !on
      if (k === 'touch') input.touchMode(!on)
      if (k === 'sound') audioFX.sound(!on)
      game.quality()
      save()
      settings()
    })
  }
  add(
    'p',
    'حرّك الكاميرا بالسحب وقرّب بإصبعين أو بعجلة الماوس. تحرّك بالأسهم أو WASD، واقفز بالمسافة. اضغط Shift للركض و E أو F للتفاعل و R للرجوع لآخر منصة.',
  )
  button('بدء مغامرة جديدة', () => {
    modal('مسح التقدّم؟')
    add('p', 'ستُحذف القلوب والمهام المحفوظة في هذا المتصفح.')
    button(
      'نعم، ابدأ من جديد',
      () => {
        localStorage.removeItem(key)
        location.reload()
      },
      'primary',
    )
    button('إلغاء', settings)
  })
}
overlay.onclick = (e) => {
  if (e.target === overlay) close()
}
el('settings').onclick = settings
el('full').onclick = () => fullscreen(toast)
el('sound').onclick = () => {
  audioFX.sound((state.sound = !state.sound))
  save()
}
el('map').onclick = el('location').onclick = travelMenu
el('avatar').onclick = el('wardrobe').onclick = wardrobe
const deliveries = [9, 10, 5]
const titles = ['فطيرة الصداقة', 'مذكّرة حِبر', 'طلب فوق الغيم', 'نجمة الأمنيات', 'مهرجان البتلات']
const chapter = () =>
  state.step <= 3 ? 0 : state.step <= 5 ? 1 : state.step <= 9 ? 2 : state.step === 10 ? 3 : 4
const count = (type) => items.filter((o) => o.type === type && state.found.includes(o.key)).length
const pending = () => deliveries.filter((id) => !state.invited.includes(id))
const dist = (o) => hypot(pos.x - o.x, pos.z - o.z, pos.y - o.y)
const nearest = (list) => list.reduce((best, a) => (!best || dist(a) < dist(best) ? a : best), null)
const progress = () =>
  [
    0,
    0.15 + count('gold') * 0.075,
    0.54,
    0.61 + state.invited.length * 0.13,
    count('page') * 0.24,
    0.82,
    0.11,
    0.19 + count('spice') * 0.114,
    0.8,
    0.9,
    ((game.checkpointPad?.index ?? -1) + 1) / 14,
    1,
  ][state.step]
const goals = () =>
  [
    'تحدّث مع توتة عند المخبز',
    'اجمع تفاح البستان الذهبي  ' + count('gold') + ' / 5',
    'اخبز الفطيرة مع توتة',
    'وزّع دعوات المهرجان  ' + state.invited.length + ' / 3',
    'اجمع صفحات المذكّرة  ' + count('page') + ' / 3',
    'سلّم الصفحات إلى حِبر',
    'قابل نسمة عند مقهى الغيم',
    'اقفز لجمع نجوم القرفة  ' + count('spice') + ' / 5',
    'ارجع إلى نسمة لاستلام الطلب',
    'أوصل الطلب إلى قشطة · ' + Math.ceil(seconds) + ' ث',
    'تسلّق البرج وتحدّث مع شهاب',
    'اكتشف الجزر وأكمل المهام الجانبية',
  ][state.step]
function destination() {
  const next = game.checkpointPad?.index ?? -1
  switch (state.step) {
    case 0:
    case 2:
      return npc(1)
    case 1:
      return nearest(items.filter((i) => i.active && i.type === 'gold'))
    case 3:
      return nearest(pending().map(npc))
    case 4:
      return nearest(items.filter((i) => i.active && i.type === 'page'))
    case 5:
      return npc(6)
    case 6:
    case 8:
      return npc(7)
    case 7:
      return items.find((i) => i.active && i.type === 'spice')
    case 9:
      return npc(9)
    case 10:
      return next >= 13 ? npc(12) : stages.find((s) => s.index === next + 1)
    default:
      return null
  }
}
function refresh() {
  for (let it of items)
    it.active =
      !state.found.includes(it.key) &&
      (it.type === 'heart' ||
        it.type === 'apple' ||
        { gold: 1, page: 4, spice: 7 }[it.type] === state.step)
  target = destination()
  el('region').textContent = zones[region][0]
  el('hearts').textContent = state.hearts
  el('apples').textContent = state.apples
  el('chapter').textContent = titles[chapter()]
  el('goal').textContent = goals()
  el('meter').firstChild.style.width = progress() * 100 + '%'
}
function advance(step) {
  state.step = step
  audioFX.play('win')
  game.spray(pos.x, pos.y + 1, pos.z, 18)
  refresh()
  save()
  toast(goals())
}
function sideDone(id) {
  state.side.push(id)
  state.hearts += 4
  save()
  refresh()
  audioFX.play('win')
  toast('أنهيت مهمة جانبية وربحت ٤ قلوب')
}
el('quest').onclick = () => {
  modal('دفتر الرحلة')
  add('p', titles[chapter()] + '<br>' + goals())
  add(
    'small',
    [
      'ابحث عن توتة أمام النافورة. تجد التفاح الذهبي خلف شجرة الزهر قرب اللافتة. توزّع الدعوات على قشطة في البحيرة ونبض في المدينة وسُكّر في الغابة.',
      'الصفحات بين بيوت الفطر. ابحث عن صاحب القبعة البنفسجية بعد جمعها.',
      'ابدأ من الغيمة المنخفضة شرق المقهى واصعد بالتتابع. بعد جمع النجوم ارجع إلى نسمة، ثم اركض عبر المدينة نحو البحيرة.',
      'اقفز من حافة كل منصة باتجاه التالية. إن تعثّرت استخدم زر الرجوع أو R. ينتظرك شهاب بجانب المرصد.',
      'تستطيع العودة إلى الساحة للاحتفال مرة أخرى.',
    ][chapter()],
  )
  add('p', 'مهام جانبية')
  add(
    'small',
    (state.side.includes(2) ? '✓ ' : '') + 'سلة بندق · اجمع ٣ تفاحات حمراء وتحدث معه عند البستان.',
  )
  add(
    'small',
    (state.side.includes(8) ? '✓ ' : '') + 'جسر ندى · اجمع ٨ قلوب وقابل ندى على جزيرة الدونات.',
  )
  if (state.step === 11) button('احتفال في القرية', celebrate, 'primary')
  button('العودة للّعب', close)
}
const greetings = [
  '',
  'رائحة التفاح تملأ المكان!',
  'كل ثمرة هنا لها حكاية.',
  'تتساقط البتلات حتى عندما تنام الأشجار.',
  'كم أحبّ القفز بين الأزهار!',
  'أحاول صنع حلوى لا تذوب في الجيب.',
  'أكتب مذكراتي بريشة من جناحي.',
  'الغيوم اليوم مثالية للقفز.',
  'هل تظنّ أن الجزيرة صالحة للأكل؟',
  'تحت المظلّة مكان لك دائمًا.',
  'تحدّيت آلة الألعاب ففازت عليّ بالصدفة… سبع مرّات.',
  'خمس دقائق أخرى فقط…',
  'تضيء النجوم حين يجتمع الأصدقاء.',
  'ستجدنا عند القمّة وقت الأمنيات.',
  'تفاحة واحدة تكفي لعصير صغير.',
  'الغابة تحفظ أسرارك، باستثناء الببغاء.',
  'أحب الأضواء قبل الغروب.',
]
function use() {
  if (!overlay.hidden || !nearby || baking > 0) return
  const id = nearby.id,
    s = state.step
  if (id === 1 && s === 0)
    return talk(
      id,
      'يا لوزة، وعدت القرية بفطيرة تكفي الجميع، ونسيت التفاح! اجمعي لي خمس تفاحات ذهبية من البستان وراء اللافتة.',
      'إلى البستان',
      () => advance(1),
    )
  if (id === 1 && s === 2)
    return talk(
      id,
      'تشمّين القرفة؟ بقي أن نفرد العجين ونزيّن الفطيرة. خذي معها دعوات قشطة ونبض وسُكّر.',
      'نخبز سويًا',
      () => {
        baking = 1.65
        game.react(true)
        toast('نضع التفاح ونزيّن الفطيرة…')
      },
    )
  if (s === 3 && pending().includes(id))
    return talk(
      id,
      id === 5
        ? 'دعوة لي؟ شكرًا! كنت أهوّي الفطيرة بدفتر حِبر فطارت ثلاث صفحات. ساعديني قبل أن يكتشف الأمر!'
        : id === 9
          ? 'فطيرة؟ سآتي ومعي عصير التفاح. اتركي لي قطعة من الطرف!'
          : 'سأحضر مكبّرات الصوت! هل تفضّلون رقصة التفاحة أم رقصة الملعقة؟',
      'تسليم الدعوة',
      () => {
        state.invited.push(id)
        game.react(true)
        if (!pending().length)
          talk(
            5,
            'طارت ثلاث صفحات من دفتر حِبر بين بيوت الفطر. نحتاجها قبل أن يبدأ الحفل.',
            'لنبحث عنها',
            () => advance(4),
          )
        else {
          refresh()
          save()
          toast('وصلت الدعوة!')
        }
      },
    )
  if (s === 5 && id === 6)
    return talk(
      id,
      'ظننت أن سُكّر قرأت سرّي! كنت أتدرّب على كتابة «آسف» بعد أن أكلت قطع الحلوى كلها. سأتقاسم معها آخر قطعة. نسمة تنتظرك فوق التل.',
      'نحو المقهى',
      () => advance(6),
    )
  if (s === 6 && id === 7)
    return talk(
      id,
      'نسيت إغلاق نافذة المطبخ فصارت القرفة نجومًا! ابدئي بأقرب غيمة يمين المقهى واجمعي الخمس.',
      'هيا نقفز',
      () => advance(7),
    )
  if (s === 8 && id === 7)
    return talk(
      id,
      'طلب قشطة جاهز! لديك ٦٠ ثانية قبل أن يبرد. اركضي إلى حديقة البحيرة، والسفر السريع متوقف أثناء السباق.',
      'ابدأ التوصيل',
      () => {
        seconds = 60
        advance(9)
      },
    )
  if (s === 9 && id === 9)
    return talk(
      id,
      'وصل دافئًا! بقيت أمنية واحدة. اصعدي برج النجوم عند نهاية الطريق الشمالي وقابلي شهاب ووهج.',
      'نحو النجوم',
      () => advance(10),
    )
  if (s === 10 && (id === 12 || id === 13) && game.checkpointPad?.index === 13)
    return talk(
      id,
      'أيقظتِ النجمة! أنا ووهج نعرف أمنيتك… أن يجتمع كل الأصدقاء على مائدة واحدة.',
      'أطلِق الألعاب النارية',
      () => {
        state.hearts += 15
        advance(11)
        celebrate()
      },
    )
  if (id === 2 && !state.side.includes(2))
    return state.apples >= 3
      ? talk(id, 'ثلاث تفاحات تكفي لصنع عصير للجميع. لك أربعة قلوب!', 'تسليم ٣ تفاحات', () => {
          state.apples -= 3
          sideDone(2)
        })
      : talk(id, 'اجمعي ٣ تفاحات حمراء من الطرق وأحضريها لي لتحصلي على ٤ قلوب.')
  if (id === 8 && !state.side.includes(8))
    return state.hearts >= 8
      ? talk(id, 'جمعتِ ثمانية قلوب ووصلتِ إلى الجزيرة! تستحقّين أربعة أخرى.', 'استلام المكافأة', () =>
          sideDone(8),
        )
      : talk(id, 'عودي ومعك ثمانية قلوب لتفوزي بجائزة الجسر.')
  talk(id, greetings[id])
}
function celebrate() {
  if (festive) disperse()
  travel(0)
  festive = true
  actors.forEach((a, j) => {
    const angle = (j * TAU) / actors.length
    a.home = [a.x, a.y, a.z]
    a.x = 3.72 * sin(angle)
    a.z = 4.66 + 2.07 * cos(angle)
    a.y = 0
    a.root.position.set(a.x, 0, a.z)
    a.shade.position.set(a.x, 0.08, a.z)
  })
  audioFX.play('win')
  toast('اكتمل المهرجان! شكرًا يا لوزة')
}
function disperse() {
  festive = false
  actors.forEach((a) => {
    ;[a.x, a.y, a.z] = a.home
    a.root.position.set(...a.home)
    a.shade.position.set(a.x, a.y + 0.056, a.z)
  })
}
function collect(it) {
  state.found.push(it.key)
  it.active = false
  game.spray(it.x, it.y + 1, it.z)
  game.react(true)
  audioFX.play('take')
  if (it.type === 'heart') state.hearts++
  if (it.type === 'apple') state.apples++
  if (it.type === 'gold' && count('gold') === 5) return advance(2)
  if (it.type === 'page' && count('page') === 3) return advance(5)
  if (it.type === 'spice' && count('spice') === 5) return advance(8)
  save()
  refresh()
}
function update(dt) {
  if (baking > 0) {
    baking -= dt
    if (baking <= 0) advance(3)
  }
  if (festive && hypot(pos.x, pos.z - 5) > 16) disperse()
  if (state.step === 9) {
    seconds -= dt
    if (seconds <= 0) {
      state.step = 8
      travel(2)
      toast('برد الطلب! تحدّث مع نسمة للمحاولة مجددًا')
      audioFX.play('fail')
    }
  }
  for (const it of items)
    if (it.active && hypot(pos.x - it.x, pos.z - it.z) < 1.09 && Math.abs(pos.y - it.y) < 1.11)
      collect(it)
  let best = Infinity,
    index = 0
  zones.forEach(([, x, z], i) => {
    let d = hypot(x - pos.x, z - pos.z)
    if (d < best) {
      best = d
      index = i
    }
  })
  if (index !== region) {
    region = index
    el('region').textContent = zones[index][0]
  }
  if (best < 13 && !state.open.includes(index)) {
    state.open.push(index)
    save()
    toast('فُتح السفر إلى ' + zones[index][0])
  }
  if (best < 9 && state.place !== index) {
    state.place = index
    save()
  }
  if (frame % 6 === 0 || state.step === 10) {
    target = destination()
    el('goal').textContent = goals()
    el('meter').firstChild.style.width = progress() * 100 + '%'
  }
  const a = target?.id && dist(target) < 2.69 ? target : nearest(actors)
  nearby = dist(a) < 2.69 ? a : null
  el('use').hidden = !nearby || baking > 0
  if (nearby) el('use').lastElementChild.textContent = 'تحدّث مع ' + nearby.name
  el('retry').hidden = !game.checkpointPad
}
function loop(now) {
  const ms = last ? now - last : 16
  last = now
  frame++
  let dt = min(0.085, ms / 1000)
  if (overlay.hidden) {
    for (let t = dt; t > 0; t -= 1 / 120) game.physics(min(1 / 120, t))
    update(dt)
    game.adaptive(ms)
  }
  clock += dt
  game.draw(dt, clock, target, festive)
  requestAnimationFrame(loop)
}
travel(state.step === 8 ? 2 : state.place)
el('toast').hidden = true
game.draw(0.016, 0, target, false)
el('loading').hidden = true
hud.hidden = false
document.addEventListener('visibilitychange', () => (last = 0))
el('game').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  save()
  toast('توقفت الرسوم مؤقتًا، حفظنا تقدّمك')
})
el('game').addEventListener('webglcontextrestored', () => location.reload())
if ('serviceWorker' in navigator && location.protocol === 'https:')
  navigator.serviceWorker.register('./sw.js').catch(() => {})
requestAnimationFrame(loop)
