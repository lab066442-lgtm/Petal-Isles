import { makeAlbum } from './album.js'
import { mail, rank } from './club.js'
import './style.css'
import './icons.js'
import { newInn, guests, recipes, dishCount } from './hospitality.js'
import { setupCafe } from './cafe.js'
import { setupMarket } from './market.js'
import { createMarket } from './economy.js'
import { controls, el, audio, fullscreen } from './controls.js'
import { engine } from './engine.js'
import { zones } from './world.js'
import { cast, costumes } from './cast.js'
import { PI, TAU, hypot, cos, sin, min, max } from './art.js'

const key = 'petal-isles-save-v1'
const state = {
  step: 0,
  market: createMarket(),
  route: null,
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
const h = (state.market.inn = Object.assign(newInn(), state.market.inn))
if (!state.open.includes(12)) state.open.push(12)
if (!state.open.includes(6)) state.open.push(6)
if (state.step === 3 && state.invited.length >= 3) state.step = 4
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
  const cacheKey = id || 'hero' + state.style
  if (!portraits.has(cacheKey)) portraits.set(cacheKey, game.portrait(id))
  return '<img class="portrait" alt="" src="' + portraits.get(cacheKey) + '">'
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
new ResizeObserver(() =>
  hud.style.setProperty('--underQuest', el('quest').offsetTop + el('quest').offsetHeight + 11 + 'px'),
).observe(el('quest'))
const market = setupMarket({
  state,
  game,
  panel,
  modal,
  button,
  add,
  save,
  close,
  travel,
  refresh,
  talk,
  portrait,
  toast,
  audioFX,
  npc,
  cafe: () => cafe.home(),
  friends: () => friends.album(),
})
const cafe = setupCafe({
  state,
  game,
  panel,
  modal,
  button,
  add,
  save,
  close,
  travel,
  refresh,
  talk,
  portrait,
  toast,
  audioFX,
  npc,
  market,
  friendCard: (id) => friends.card(id),
})
const friends = makeAlbum({
  state,
  game,
  modal,
  button,
  add,
  save,
  refresh,
  close,
  travel,
  portrait,
  talk,
  cafe,
  wardrobe,
  toast,
  audioFX,
  npc,
})
el('cafe').onclick = cafe.home
new ResizeObserver(() => hud.style.setProperty('--shopWidth', el('shop').offsetWidth + 'px')).observe(
  el('shop'),
)
const cafeTrack = () => h.track >= 0 && state.step !== 9 && state.route == null
game.sound = audioFX.play
game.checkpoint = (pad) => {
  if (pad.index >= 0) {
    audioFX.play('take')
    toast('نقطة الحفظ  ' + (pad.index + 1) + ' / 14')
  }
}
function travel(i) {
  if (state.step === 9) return toast('أكمل التوصيل قبل الانتقال')
  if (festive) disperse()
  state.route = null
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
  const chart = add('div', '', 'atlas')
  const lines = [
    [6, 12, 7, 8, 9, 11, 10, 6],
    [7, 1, 2, 5, 4, 3, 10],
    [8, 1, 0, 3, 11],
    [6, 0, 5, 9],
    [2, 9, 4],
  ]
  const drawRoute = (indices) =>
    indices
      .map((i) => {
        const [, x, z] = zones[i]
        return 50 + x * 0.415 + ',' + (50 + (z + 20) * 0.48)
      })
      .join(' ')
  chart.innerHTML =
    '<svg class="atlasRoads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    lines
      .map(
        (a) =>
          '<polyline points="' +
          drawRoute(a) +
          '" fill="none" stroke="#fffcde" stroke-width="1.4" stroke-linejoin="round" />',
      )
      .join('') +
    '</svg>'
  const pin = (x, z) => 'left:' + (50 + x * 0.415) + '%;top:' + (50 + (z + 20) * 0.48) + '%'
  const colors = [
    '#ffc9da',
    '#c5f1cd',
    '#b7e7ff',
    '#bcf7f1',
    '#ffdc96',
    '#ddc7ff',
    '#ffb59d',
    '#ffed92',
    '#d7b7ff',
    '#b8e8ff',
    '#ffc9f5',
    '#84e6d7',
    '#ffaec1',
  ]
  const goto = (i) => {
    if (state.open.includes(i)) return travel(i)
    state.route = i
    save()
    refresh()
    close()
    toast('اتبع المؤشر لفتح ' + zones[i][0])
  }
  zones.forEach(([name, x, z], i) => {
    const b = button(String(i + 1), () => goto(i), 'atlasPin', chart)
    b.style.cssText = pin(x, z) + ';background:' + colors[i]
    b.title = name
    b.setAttribute('aria-label', name)
  })
  add('i', '', 'here', chart).style.cssText = pin(pos.x, pos.z)
  if (state.route != null)
    button('إيقاف تتبّع المنطقة', () => {
      state.route = null
      close()
      refresh()
      save()
    })
  const row = add('div', '', 'split travel')
  zones.forEach(([name, x, z], i) => {
    const unlocked = state.open.includes(i)
    const b = button(
      i +
        1 +
        ' · ' +
        name +
        '<small>' +
        (unlocked
          ? region === i
            ? 'العودة إلى مدخل المنطقة'
            : 'انتقال سريع'
          : 'تتبّع سيرًا · ' + Math.round(hypot(pos.x - x, pos.z - z)) + ' م') +
        '</small>',
      () => goto(i),
      '',
      row,
    )
    b.style.setProperty('--tone', colors[i])
    b.classList.toggle('unseen', !unlocked)
  })
  add('small', 'تُفتح وجهات السفر السريع عند زيارتها لأول مرة.')
}
function wardrobe() {
  modal('هيلو كيتي')
  add('div', portrait(0), 'heroPortrait')
  button('ألبوم الأصدقاء والطلبات', friends.album, 'primary')
  add('p', 'لون الفيونكة')
  let sw = add('div', '', 'split')
  costumes.forEach((c, i) =>
    button(
      '<i class="dot" style="background:#' +
        c.toString(16) +
        '"></i>' +
        ['أحمر كلاسيكي', 'وردي', 'ذهبي', 'كورومي'][i],
      () => {
        state.style = i
        updateBow()
        save()
        wardrobe()
      },
      state.style === i ? 'selected' : '',
      sw,
    ),
  )
  if (state.market.mission >= 6)
    button(state.crown === false ? 'ارتداء تاج المرفأ' : 'خلع تاج المرفأ', () => {
      state.crown = state.crown === false
      save()
      wardrobe()
    })
  add('p', 'رفيق الرحلة')
  let row = add('div', '', 'split')
  for (let [id, cost] of [
    [0, 0],
    ...Object.keys(mail)
      .map(Number)
      .filter((id) => rank(h, id) > 0)
      .map((id) => [id, 0]),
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
function updateBow() {
  el('avatar').style.setProperty('--bow', '#' + costumes[state.style].toString(16))
}
updateBow()
el('wardrobe').onclick = wardrobe
el('avatar').onclick = friends.album
const deliveries = [9, 10, 5]
const titles = ['فطيرة الصداقة', 'مذكّرة كورومي', 'طلب فوق الغيم', 'نجمة الأمنيات', 'مهرجان البتلات']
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
    'تحدّث مع بوشاكو عند المخبز',
    'اجمع تفاح البستان الذهبي  ' + count('gold') + ' / 5',
    'اخبز الفطيرة مع بوشاكو',
    'وزّع دعوات المهرجان  ' + state.invited.length + ' / 3',
    'اجمع صفحات المذكّرة  ' + count('page') + ' / 3',
    'سلّم الصفحات إلى كورومي',
    'قابل سينامورول عند مقهى سينامورول',
    'اقفز لجمع نجوم القرفة  ' + count('spice') + ' / 5',
    'ارجع إلى سينامورول لاستلام الطلب',
    'أوصل الطلب إلى بوم بوم بورين · ' + Math.ceil(seconds) + ' ث',
    'تسلّق البرج وتحدّث مع كيكي',
    'اكتشف الجزر وأكمل المهام الجانبية',
  ][state.step]
function destination() {
  if (state.route != null && state.step !== 9) {
    const [, x, z] = zones[state.route]
    return { x, z, y: 0 }
  }
  if (friends.active()) return npc(h.seek)
  if (cafeTrack()) return npc(guests[h.track].id)
  if (market.track()) return market.objective()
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
function hudGoal() {
  if (friends.active()) {
    el('chapter').textContent = 'ألبوم الأصدقاء'
    el('goal').textContent = 'قابل ' + cast[h.seek][0] + ' · ' + zones[mail[h.seek][0]][0]
    el('meter').firstChild.style.width = '0%'
    return
  }
  if (cafeTrack()) {
    const i = h.track
    el('chapter').textContent = 'دفتر الغروب'
    el('goal').textContent =
      (dishCount(h, i) ? 'قدّم ' : 'حضّر ') + recipes[i].name + ' · ' + cast[guests[i].id][0]
    el('meter').firstChild.style.width = (h.chapter / 6) * 100 + '%'
    return
  }
  const route = state.route != null && state.step !== 9
  el('chapter').textContent = route
    ? 'استكشاف'
    : market.track()
      ? market.orderNow().title
      : titles[chapter()]
  el('goal').textContent = route
    ? 'اكتشف ' + zones[state.route][0]
    : market.track()
      ? market.text()
      : goals()
  el('meter').firstChild.style.width =
    (route ? 0 : market.track() ? market.progress() : progress()) * 100 + '%'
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
  hudGoal()
}
function advance(step) {
  h.track = -1
  h.seek = 0
  state.market.tracking = false
  state.route = null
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
  if (friends.active()) return friends.card(h.seek)
  if (cafeTrack()) return cafe.guest(h.track)
  if (market.track() && state.route == null) return market.orders()
  modal('دفتر الرحلة')
  button('ألبوم الأصدقاء', friends.album)
  button('دفتر الغروب · ' + h.chapter + ' / 6', cafe.home)
  button('قصة المنارة · ' + state.market.mission + ' / 6', market.orders, 'primary')
  add('p', titles[chapter()] + '<br>' + goals())
  add(
    'small',
    [
      'ابحث عن بوشاكو أمام النافورة. تجد التفاح الذهبي خلف شجرة الزهر قرب اللافتة. توزّع الدعوات على بوم بوم بورين في البحيرة وبادتز مارو في المدينة وماي ميلودي في الغابة.',
      'الصفحات بين بيوت الفطر. ابحث عن كورومي ذات القبعة السوداء بعد جمعها.',
      'ابدأ من الغيمة المنخفضة شرق المقهى واصعد بالتتابع. بعد جمع النجوم ارجع إلى سينامورول، ثم اركض عبر المدينة نحو البحيرة.',
      'اقفز من حافة كل منصة باتجاه التالية. إن تعثّرت استخدم زر الرجوع أو R. ينتظرك كيكي بجانب المرصد.',
      'تستطيع العودة إلى الساحة للاحتفال مرة أخرى.',
    ][chapter()],
  )
  add('p', 'مهام جانبية')
  add(
    'small',
    (state.side.includes(2) ? '✓ ' : '') + 'سلة تشوكوكات · اجمع ٣ تفاحات حمراء وتحدث معه عند البستان.',
  )
  add(
    'small',
    (state.side.includes(8) ? '✓ ' : '') + 'جسر كيروبي · اجمع ٨ قلوب وقابل كيروبي على جزيرة الدونات.',
  )
  if (state.step === 11) button('احتفال في القرية', celebrate, 'primary')
  button('العودة للّعب', close)
}
const greetings = [
  '',
  'رائحة التفاح تملأ المكان!',
  'كل ثمرة هنا لها حكاية.',
  'أغلقتُ دفتر الحسابات. حان وقت الغناء بأعلى صوت!',
  'كم أحبّ القفز بين الأزهار!',
  'أحاول صنع حلوى لا تذوب في الجيب.',
  'أكتب أسراري بالحبر الوردي. إياك أن تخبري ماي ميلودي!',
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
  if (nearby.facility != null) return cafe.facility(nearby.facility)
  if (nearby.id >= 23) return cafe.guest(nearby.id - 23)
  if (nearby.lot != null) return market.detail(nearby.lot)
  if (nearby.id >= 17) return market.visit(nearby.id)
  const id = nearby.id,
    s = state.step
  friends.meet(id)
  if (id === 1 && s === 0)
    return talk(
      id,
      'يا هيلو كيتي، وعدت القرية بفطيرة تكفي الجميع، ونسيت التفاح! اجمعي لي خمس تفاحات ذهبية من البستان وراء اللافتة.',
      'إلى البستان',
      () => advance(1),
    )
  if (id === 1 && s === 2)
    return talk(
      id,
      'تشمّين القرفة؟ بقي أن نفرد العجين ونزيّن الفطيرة. خذي معها دعوات بوم بوم بورين وبادتز مارو وماي ميلودي.',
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
        ? 'دعوة لي؟ شكرًا! كنت أهوّي الفطيرة بدفتر كورومي فطارت ثلاث صفحات. ساعديني قبل أن تكتشف الأمر!'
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
            'طارت ثلاث صفحات من دفتر كورومي بين بيوت الفطر. نحتاجها قبل أن يبدأ الحفل.',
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
      'ظننت أن ماي ميلودي قرأت سرّي! كنت أتدرّب على كتابة «آسفة» بعد أن أكلت معظم قطع الحلوى. سأتقاسم معها آخر قطعة. سينامورول ينتظرك فوق التل.',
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
      'طلب بوم بوم بورين جاهز! لديك ٦٠ ثانية قبل أن يبرد. اركضي إلى حديقة البحيرة، والسفر السريع متوقف أثناء السباق.',
      'ابدأ التوصيل',
      () => {
        seconds = 60
        advance(9)
      },
    )
  if (s === 9 && id === 9)
    return talk(
      id,
      'وصل دافئًا! بقيت أمنية واحدة. اصعدي برج النجوم عند نهاية الطريق الشمالي وقابلي كيكي ولالا.',
      'نحو النجوم',
      () => advance(10),
    )
  if (s === 10 && (id === 12 || id === 13) && game.checkpointPad?.index === 13)
    return talk(
      id,
      'أيقظتِ النجمة! نحن نعرف أمنيتك… أن يجتمع كل الأصدقاء على مائدة واحدة.',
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
  if (mail[id]) return talk(id, greetings[id], 'عرض بطاقة الصداقة', () => friends.card(id))
  talk(id, greetings[id])
}
function celebrate() {
  if (festive) disperse()
  travel(0)
  festive = true
  actors.forEach((a, j) => {
    const inner = j < 13
    const angle = inner ? (j * TAU) / 13 : ((j - 13) * TAU) / (actors.length - 13)
    a.home = [a.x, a.y, a.z]
    a.x = (inner ? 3.83 : 6.37) * sin(angle)
    a.z = 4.96 + (inner ? 2.34 : 3.91) * cos(angle)
    a.y = 0
    a.root.position.set(a.x, 0, a.z)
    a.shade.position.set(a.x, 0.08, a.z)
  })
  audioFX.play('win')
  toast('اكتمل المهرجان! افتح التايكون لبدء قصة المنارة')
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
  if (it.type === 'heart') {
    state.hearts++
    state.market.coins += 5
    state.market.earned += 5
  }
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
      toast('برد الطلب! تحدّث مع سينامورول للمحاولة مجددًا')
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
    if (state.route === index) {
      state.route = null
      refresh()
    }
    save()
    toast('فُتح السفر إلى ' + zones[index][0])
  }
  if (best < 9 && state.place !== index) {
    state.place = index
    save()
  }
  if (frame % 6 === 0 || state.step === 10) {
    target = destination()
    hudGoal()
  }
  const pad = nearest(map.plots.concat(map.facilities))
  const a = target?.id && dist(target) < 2.69 ? target : dist(pad) < 2.03 ? pad : nearest(actors)
  nearby = dist(a) < 2.69 ? a : null
  el('use').hidden = !nearby || baking > 0
  if (nearby)
    el('use').lastElementChild.textContent =
      nearby.facility != null
        ? nearby.facility === 'kitchen'
          ? 'افتح المطبخ'
          : 'اجمع ' + nearby.name
        : nearby.lot != null
          ? (state.market.levels[nearby.lot] ? 'إدارة ' : 'بناء ') + nearby.name
          : 'تحدّث مع ' + nearby.name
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
  if (overlay.hidden || (frame % 6 === 0 && !panel.querySelector('.cookTrack')))
    game.draw(dt, clock, target, festive)
  requestAnimationFrame(loop)
}
travel(state.step === 8 ? 2 : state.place)
el('toast').hidden = true
game.player.root.rotation.y = 0
game.react(false)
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
