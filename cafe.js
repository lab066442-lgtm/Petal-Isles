import { mail } from './club.js'
import {
  guests,
  orchard,
  recipes,
  styles,
  decor,
  staff,
  upgrades,
  materialNames,
  pantry,
  harvest,
  canMake,
  cook,
  serveGuest,
  gift,
  daily,
  purchase,
  dishPrice,
  dishCount,
  sellDishes,
  collectCash,
  basket,
  rating,
  gardenCap,
  yieldCap,
  special,
  cycleSeconds,
  canSpare,
  bonus,
} from './hospitality.js'
import { shops, accrue, order } from './economy.js'
import { cast } from './cast.js'
const fmt = (n) => n.toLocaleString('en-US')
const decals = [
  '<path fill="#f35c78" d="M6 21C3 11 12 6 23 10 38 4 46 14 40 26 31 48 17 50 6 21Z"/><path fill="#6ccc96" d="M23 11Q25-3 34 4L30 9Q43 6 40 15L28 14Q25 25 19 15 6 20 7 10L17 9Q8-1 22 5Z"/><path stroke="#ffdf96" stroke-width="3" d="M15 24v1m9-4v1m8 2v1m-10 7v1"/>',
  '<rect fill="#ffa828" x="9" y="12" width="30" height="32" rx="9"/><path fill="#ffe889" d="M7 19q-3 12 4 9l4-6q4 1 5 8t8-2l4-7q10 11 9-2l-5-7H12Z"/><rect fill="#ee8a66" x="9" y="5" width="30" height="9" rx="4"/>',
  '<path fill="#58d5ac" d="M22 33Q-1 32 7 5q24 5 15 28Q22 11 43 12q4 25-21 21Z"/><path d="M23 43Q23 28 13 16m10 20 12-14"/>',
  '<path fill="#f99c42" d="m9 18 4 25h22l4-25Z"/><path d="M24 20 28 5h12"/><rect x="6" y="13" width="36" height="7" rx="3" fill="#fff0b8"/><circle cx="24" cy="31" r="6" fill="#f75766"/>',
  '<path fill="#eea047" d="M4 37q-3-35 23-28 18 1 17 28L31 28q-6-5-14 0Z"/><path fill="#ffcc76" d="m13 12 10 13L32 9Q20 4 13 12Zm-4 6 7 12m22-14-7 13"/>',
  '<path fill="#ffbf77" d="M12 23h24L24 45Z"/><path fill="#75dbc8" d="M8 18c0-19 32-19 32 0q8 12-6 8-3 7-10 0-5 7-9 0Q2 31 8 18Z"/><circle cx="25" cy="6" r="4" fill="#ff6789"/>',
]
function icon(i) {
  return (
    '<svg class="ingredient" viewBox="0 0 48 48" fill="none" stroke="#73394b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' +
    decals[i] +
    '</svg>'
  )
}
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)
export function setupCafe({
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
  friendCard,
}) {
  const s = state.market,
    h = s.inn,
    near = (a) => game.pos.distanceTo(a.root.position) < 2.69
  let active,
    watch = []
  const bind = (fn) => {
    watch.push(fn)
    fn()
  }
  const run = () => {
    if (panel.contains(active)) for (const cb of watch) cb()
  }
  const change = (tone = 'take') => {
    save()
    refresh()
    audioFX.play(tone)
    run()
  }
  function go(i) {
    if (state.step === 9) return toast('أنهِ التوصيل أولًا')
    h.track = i
    h.seek = 0
    s.tracking = false
    state.route = null
    travel(12)
    if (i >= 0) toast('اتبع المؤشر إلى ' + cast[guests[i].id][0])
  }
  function top(tab) {
    modal('مقهى الفراولة')
    accrue(s)
    watch = []
    active = add('div', '', 'cafeHeader')
    bind(() => {
      const text = stars(rating(h)) + ' · ' + fmt(s.coins) + ' عملة'
      if (active.textContent !== text) active.textContent = text
    })
    const tabs = add('div', '', 'shopTabs cafeTabs')
    ;['المقهى', 'المطبخ', 'الضيوف', 'التطوير'].forEach((label, i) =>
      button(label, () => [home, kitchen, album, upgrade][i](), tab === i ? 'selected' : '', tabs),
    )
  }
  function action(label, fn, enabled = () => true, cls = '', p = panel) {
    const b = button('', fn, cls, p)
    bind(() => {
      b.disabled = !enabled()
      const t = label()
      if (b.textContent !== t) b.textContent = t
    })
    return b
  }
  function home() {
    top(0)
    const i = h.chapter < 6 ? h.chapter : Math.min(...guests.map((g, j) => (h.bond[j] < 5 ? j : 5)))
    const g = guests[i]
    button(
      portrait(g.id) +
        '<div><small>دفتر الغروب · ' +
        h.chapter +
        ' / 6</small><strong>' +
        (h.chapter >= 6 ? 'اكتملت مائدة الغروب' : 'طلب ' + cast[g.id][0] + ' · ' + recipes[i].name) +
        '</strong><small>افتح بطاقة الضيف</small></div>',
      () => guest(i),
      'storyCover',
    )
    action(
      () => (h.chapter === 6 ? 'زيارة حيّ الفراولة' : 'زيارة الحي وتتبّع الضيف'),
      () => go(h.chapter === 6 ? -1 : i),
      () => state.step !== 9,
      'primary visitCafe',
    )
    add('div', '<b>الحديقة</b><small>اضغط على المحصول للجمع</small>', 'gardenTitle')
    const row = add('div', '', 'harvest')
    for (let j = 0; j < 3; j++) {
      const b = button(
        icon(j) +
          '<strong>' +
          orchard[j].name +
          '</strong><small></small><div class="fill"><i></i></div><span></span>',
        () => {
          accrue(s)
          if (harvest(h, j)) {
            game.react(true)
            change()
          }
        },
        'crop',
        row,
      )
      bind(() => {
        b.disabled = !h.ready[j] || h.garden[j] >= gardenCap(h)
        b.querySelector('small').textContent = h.garden[j] + ' / ' + gardenCap(h)
        b.querySelector('i').style.width = (h.ready[j] >= yieldCap(h) ? 100 : h.fractions[j] * 100) + '%'
        b.querySelector('span').textContent =
          h.garden[j] >= gardenCap(h)
            ? 'ممتلئ'
            : h.ready[j]
              ? 'اجمع +' + Math.min(h.ready[j], gardenCap(h) - h.garden[j])
              : Math.ceil(((1 - h.fractions[j]) * orchard[j].seconds) / (1 + 0.18 * (h.level - 1))) + ' ث'
      })
    }
    const pair = add('div', '', 'cafePair')
    button('حضّر وصفة', kitchen, 'primary', pair)
    action(
      () => 'تحصيل ' + fmt(h.drawer),
      () => {
        collectCash(s)
        change()
      },
      () => !!h.drawer,
      '',
      pair,
    )
    add('small', 'المضيف يودع مبيعاته في الصندوق. يتحسن سعر الأطباق مع التقييم والديكور.', 'help')
    if (h.track >= 0)
      button('العودة إلى القصة الأساسية', () => {
        h.track = -1
        close()
        change()
      })
    if (h.request) button('طلب ' + cast[h.request][0], () => friendCard(h.request))
    button('إدارة سوق البتلات', market.list, 'softLink')
  }
  function kitchen() {
    top(1)
    let d = special(h)
    const banner = add('div', '<b></b>', 'special')
    bind(() => {
      d = special(h)
      const t = 'طبق اليوم · ' + recipes[d].name
      if (banner.firstChild.textContent !== t) banner.firstChild.textContent = t
    })
    action(
      () =>
        h.dailyClaimed
          ? 'استلمت المكافأة'
          : h.dailyCount >= 3
            ? 'استلام ' + (300 + 100 * d) + ' عملة'
            : 'حضّر يدويًا ' + h.dailyCount + ' / 3',
      () => {
        if (daily(s)) {
          state.hearts += 2
          change('win')
        }
      },
      () => !h.dailyClaimed && h.dailyCount >= 3,
      '',
      banner,
    )
    for (let i = 0; i < 6; i++) {
      const r = recipes[i],
        b = button(
          icon([0, 3, 4, 1, 5, 0][i]) +
            '<div><strong>' +
            r.name +
            '</strong><small></small></div><span></span>',
          () => recipe(i),
          'dishLine',
        )
      bind(() => {
        b.querySelector('small').textContent =
          dishCount(h, i) + ' جاهزة · من ' + fmt(dishPrice(h, i)) + ' عملة'
        b.querySelector('span').textContent = canMake(s, i)
          ? 'تحضير'
          : dishCount(h, i)
            ? 'تقديم'
            : 'المكوّنات'
      })
    }
    add(
      'small',
      'يبدأ يوم جديد عند منتصف الليل بتوقيت الرياض. يُحتسب الطبخ اليدوي فقط لتحدّي اليوم.',
      'help',
    )
  }
  function recipe(i) {
    top(1)
    const r = recipes[i]
    add('h3', r.name, 'cafeName')
    const req = add('div', '', 'materialGrid')
    r.parts.forEach((n, k) => {
      if (!n) return
      const b = button(
        icon(k) + '<b>' + materialNames[k] + '</b><small></small>',
        () => (k < 3 ? home() : market.detail([0, 1, 3][k - 3])),
        'ingredientBox',
        req,
      )
      bind(() => {
        const count = pantry(s)[k]
        b.querySelector('small').textContent = count + ' / ' + n
        b.classList.toggle('missing', count < n)
      })
    })
    const tip = add('small', '', 'help')
    bind(
      () =>
        (tip.textContent = canMake(s, i)
          ? 'الكمية تكفي. ثبّت المؤشر داخل الوسط لتحصل على أفضل جودة.'
          : dishCount(h, i) >= basket(h)
            ? 'امتلأ رفّ هذا الطبق. قدّم أو بع بعض القطع.'
            : 'اضغط على المكوّن الناقص لفتح مصدره.'),
    )
    action(
      () => 'ابدأ التحضير',
      () => prepare(i),
      () => canMake(s, i),
      'primary',
    )
    const inventory = add('div', '', 'qualityRow')
    bind(
      () =>
        (inventory.textContent = h.dishes[i]
          .map((n, k) => ['عادي', 'مميّز', 'ذهبي'][k] + ' × ' + n)
          .join('  ·  ')),
    )
    action(
      () => 'تقديم إلى ' + cast[guests[i].id][0],
      () => guest(i),
      () => i <= h.chapter && !!dishCount(h, i),
    )
    action(
      () => 'بيع الكل مقابل ' + fmt(h.dishes[i].reduce((a, n, k) => a + n * dishPrice(h, i, k), 0)),
      () => {
        const earnings = sellDishes(s, i)
        change()
        tip.textContent = 'أُضيفت ' + fmt(earnings) + ' عملة إلى رصيدك'
      },
      () => dishCount(h, i) > 0,
    )
    if (h.team[1])
      button(h.auto === i ? 'الوصفة الآلية الحالية' : 'تكليف الطاهي بهذه الوصفة', () => {
        h.auto = i
        change()
        recipe(i)
      })
  }
  function prepare(i) {
    if (!canMake(s, i)) return recipe(i)
    modal('تحضير ' + recipes[i].name)
    const dish = add('div', icon([0, 3, 4, 1, 5, 0][i]), 'mixBowl')
    const tip = add('p', 'ثبّت المؤشر في اللون الذهبي ثلاث مرات. لن تخسر الطبق إذا فاتك التوقيت.')
    const track = add('div', '<i></i><span></span>', 'cookTrack')
    const marks = add('div', '', 'timingMarks')
    const start = performance.now()
    let hits = 0,
      score = 0,
      finished = false
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
    const phase = () => 0.5 - 0.5 * Math.cos((performance.now() - start) / (reduced ? 674 : 375))
    function slide() {
      if (finished || !track.isConnected) return
      track.lastChild.style.left = phase() * 100 + '%'
      requestAnimationFrame(slide)
    }
    slide()
    const b = button(
      'ثبّت المؤشر',
      () => {
        if (finished) return
        const offset = Math.abs(parseFloat(track.lastChild.style.left) / 100 - 0.5)
        const points = offset <= 0.145 ? 2 : offset <= 0.293 ? 1 : 0
        add('span', ['جرّب ثانية', 'جيد', 'ممتاز'][points], 'hit' + points, marks)
        hits++
        score += points
        audioFX.play(points ? 'take' : 'talk')
        if (hits < 3) {
          b.textContent = 'ثبّت المؤشر · ' + hits + ' / 3'
          return
        }
        finished = true
        b.disabled = true
        const q = score >= 5 ? 2 : score >= 2 ? 1 : 0
        if (!cook(s, i, q)) {
          tip.textContent = 'تغيّرت الكمية أثناء التحضير. ارجع للمطبخ لتحديثها.'
          button('المطبخ', kitchen)
          return
        }
        game.react(true)
        change('win')
        dish.classList.add('cooked')
        tip.textContent =
          ['طبق عادي', 'طبق مميّز', 'طبق ذهبي'][q] + ' · القيمة ' + fmt(dishPrice(h, i, q)) + ' عملة'
        track.remove()
        b.remove()
        if (mail[h.request]?.[1] === i)
          button('طلب ' + cast[h.request][0], () => friendCard(h.request), 'primary')
        if (i <= h.chapter) button('تقديم إلى ' + cast[guests[i].id][0], () => guest(i), 'primary')
        button('العودة إلى الوصفة', () => recipe(i))
      },
      'primary timeButton',
    )
    button('إلغاء دون استهلاك المكوّنات', () => recipe(i), 'softLink')
  }
  function album() {
    top(2)
    add(
      'small',
      'أكمل وصفة كل ضيف لفتح الصفحة التالية، ثم قدّم هدايا لرفع الصداقة إلى خمسة قلوب.',
      'help',
    )
    const grid = add('div', '', 'guestGrid')
    guests.forEach((g, i) => {
      button(
        portrait(g.id) +
          '<b>' +
          cast[g.id][0] +
          '</b><span>' +
          ('♥'.repeat(h.bond[i]) + '♡'.repeat(5 - h.bond[i])) +
          '</span><small>' +
          (i > h.chapter ? 'الصفحة ' + (i + 1) : recipes[i].name) +
          '</small>',
        () => guest(i),
        i > h.chapter ? 'waiting' : '',
        grid,
      )
    })
  }
  function guest(i) {
    top(2)
    const g = guests[i],
      name = cast[g.id][0],
      local = near(npc(g.id))
    add(
      'div',
      portrait(g.id) +
        '<strong>' +
        name +
        '</strong><span>' +
        '♥'.repeat(h.bond[i]) +
        '♡'.repeat(5 - h.bond[i]) +
        '</span>',
      'friend',
    )
    if (i > h.chapter) {
      add(
        'p',
        'الصفحة مغلقة. قدّم ' +
          recipes[h.chapter].name +
          ' إلى ' +
          cast[guests[h.chapter].id][0] +
          ' أولًا.',
      )
      button('فتح الطلب الحالي', () => guest(h.chapter), 'primary')
      return
    }
    add('p', i === h.chapter ? g.line : g.reply, 'guestWords')
    action(
      () =>
        dishCount(h, i)
          ? local
            ? 'قدّم ' + recipes[i].name
            : 'زيارة الحي وتتبّع ' + name
          : 'حضّر ' + recipes[i].name,
      () => {
        if (!dishCount(h, i)) return recipe(i)
        if (!local) return go(i)
        const result = serveGuest(s, i)
        if (!result) return
        state.hearts += result.perfect ? 3 : 1
        change('win')
        game.react(true)
        game.spray(game.pos.x, game.pos.y + 1.65, game.pos.z, 22)
        talk(
          g.id,
          result.first ? g.reply : 'هذا طبقي المفضّل! أراك في المرة القادمة.',
          'استلام ' + fmt(result.money) + ' عملة',
          () => {
            if (result.first && h.chapter < 6) guest(h.chapter)
            else toast(h.chapter === 6 && result.first ? 'افتتحت مائدة الغروب!' : 'زادت أرباح المقهى')
          },
        )
      },
      () => state.step !== 9,
      'primary',
    )
    if (i < h.chapter && h.bond[i] < 5) {
      const k = g.gift
      action(
        () =>
          !s.stock[k]
            ? 'احصل على الهدية · ' + shops[k].good
            : local
              ? 'إهداء ' + shops[k].good
              : 'تتبّع الضيف لتقديم هدية',
        () => {
          if (!s.stock[k]) return market.detail(k)
          if (!local) return go(i)
          if (gift(s, i)) {
            state.hearts++
            game.react(false)
            change('win')
            guest(i)
          }
        },
        () => state.step !== 9,
      )
    }
    if (h.bond[i] >= 5) add('small', 'صداقة كاملة · ظهر قلب فوق الضيف في الحيّ.', 'help')
    if (h.track >= 0)
      button(
        'إلغاء التتبّع',
        () => {
          h.track = -1
          change()
          close()
        },
        'softLink',
      )
  }
  function report() {
    top(3)
    add('h3', 'منذ الافتتاح', 'cafeName')
    const grid = add('div', '', 'ledger')
    for (const [name, get] of [
      ['إيراد المقهى', () => h.revenue],
      ['منه إكراميات', () => h.tips],
      ['تكلفة التطوير', () => h.investment],
      ['بانتظار التحصيل', () => h.drawer],
      ['الأطباق المبيعة', () => h.sales + h.served],
      ['أطباق ذهبية', () => h.perfect],
    ]) {
      const b = add('div', '<small>' + name + '</small><b></b>', '', grid)
      bind(() => {
        const v = fmt(get())
        if (b.lastChild.textContent !== v) b.lastChild.textContent = v
      })
    }
    add('small', 'الإيراد يشمل الصندوق والإكراميات، ويستثني مكافآت التحديات ومبيعات السوق.', 'help')
    add('h3', 'فريق العمل', 'cafeName')
    const status = add('p', '', 'shiftStatus')
    bind(() => {
      const i = h.auto
      const reason =
        dishCount(h, i) >= basket(h)
          ? 'الرفّ ممتلئ'
          : !canMake(s, i)
            ? 'بانتظار المكوّنات'
            : !canSpare(s, i, order(s).need)
              ? 'محجوز لشحنة السوق'
              : 'جاهز'
      const t = [
        h.team[0] ? 'الحصاد تلقائي' : 'الحصاد يدوي',
        h.team[1] ? 'الطاهي · ' + recipes[i].name + ' · ' + reason : 'الطبخ يدوي',
        h.team[2] ? 'المضيف يبيع الفائض' : 'البيع يدوي',
        h.team[1] || h.team[2]
          ? 'الدورة التالية خلال ' + Math.ceil((1 - h.automation) * cycleSeconds(h)) + ' ثوانٍ'
          : '',
      ]
        .filter(Boolean)
        .join('\n')
      if (status.textContent !== t) status.textContent = t
    })
    add(
      'small',
      'زيادة أسعار الأطباق ' +
        Math.round((bonus(h) - 1) * 100) +
        '٪ · سعة كل رفّ ' +
        basket(h) +
        ' · أفضل سلسلة ذهبية ' +
        h.best,
      'help',
    )
    action(
      () => 'تحصيل ' + fmt(h.drawer),
      () => {
        collectCash(s)
        change()
      },
      () => h.drawer > 0,
      'primary',
    )
    button('العودة إلى التطوير', upgrade)
  }
  function upgrade() {
    top(3)
    add(
      'small',
      'المقهى · المستوى ' + h.level + ' / 6 · ' + h.produced + ' طبقًا · ' + h.served + ' ضيافة',
      'help',
    )
    button('تقرير المقهى ومتابعة الفريق', report, 'softLink')
    const msg = add('small', '', 'cafeMsg')
    function spend(type, i) {
      accrue(s)
      if (!purchase(s, type, i)) {
        msg.textContent = !s.levels[0] ? 'احتفظ بـ٤٠ عملة لبناء عربة التفاح.' : 'تحتاج إلى رصيد أكبر.'
        msg.scrollIntoView({ block: 'nearest' })
        return
      }
      const y = panel.scrollTop
      change('win')
      upgrade()
      panel.scrollTop = y
    }
    if (h.level < 6)
      button('تطوير المقهى · ' + fmt(upgrades[h.level - 1]), () => spend('level', 0), 'primary')
    add('small', 'كل مستوى يزيد سعة المخزن والرفوف وسرعة الحصاد وأسعار الأطباق.', 'help')
    const colors = add('div', '', 'palettes')
    styles.forEach((a, i) =>
      button(
        '<i style="background:#' +
          a.color.toString(16) +
          '"></i>' +
          a.name +
          '<small>' +
          (h.skins[i] ? (h.style === i ? 'مفعّل' : 'اختيار') : fmt(a.fee)) +
          '</small>',
        () => spend('skin', i),
        i === h.style ? 'selected' : '',
        colors,
      ),
    )
    for (let [type, list, owned] of [
      ['decor', decor, h.decor],
      ['staff', staff, h.team],
    ]) {
      add('h3', type === 'staff' ? 'فريق المقهى' : 'زينة الحيّ', 'cafeName')
      const grid = add('div', '', 'decorList')
      list.forEach(([name, fee], i) => {
        const b = button(
          name + '<small>' + (owned[i] ? 'تمّ' : fmt(fee) + ' عملة') + '</small>',
          () => spend(type, i),
          owned[i] ? 'purchased' : '',
          grid,
        )
        b.disabled = owned[i]
      })
    }
    add(
      'small',
      'البستاني يجمع المحصول. الطاهي يصنع وصفة تختارها من المطبخ مع حفظ مكوّنات شحنة السوق. يبيع المضيف الفائض ويحفظ طبقًا للضيف الحالي.',
      'help',
    )
    if (h.team[1]) button('وصفة الطاهي · ' + recipes[h.auto].name, kitchen)
    if (h.chapter === 6)
      button(h.party ? 'إيقاف احتفال الغروب' : 'إعادة احتفال الغروب', () => {
        h.party = !h.party
        change()
        upgrade()
      })
    button('مشاهدة الحيّ', () => go(-1), 'primary')
  }
  function facility(k) {
    if (k === 'kitchen') return kitchen()
    const n = harvest(h, k)
    if (n) {
      game.react(true)
      change()
      toast('جمعت ' + n + ' من ' + orchard[k].name)
    } else home()
  }
  setInterval(run, 260)
  return { home, guest, recipe, kitchen, upgrade, go, facility }
}
