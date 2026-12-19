import {
  shops,
  limit,
  cap,
  cost,
  period,
  price,
  storage,
  wage,
  total,
  available,
  value,
  buy,
  hire,
  expand,
  sell,
  supply,
  produce,
  order,
  ready,
  reward,
  accrue,
  franchise,
  scale,
} from './economy.js'
import { cast } from './cast.js'
import { zones } from './world.js'
import { el } from './controls.js'

const fmt = (n) => Math.round(n).toLocaleString('en-US')
const art = [
  '<path fill="#ffb650" d="m13 19 5 28h21l5-28Z"/><path d="m31 19 5-13h9" fill="none"/><path stroke="#fff5e4" stroke-width="6" d="m19 23 2 14"/><path fill="#fff7df" d="M10 16h37v7H10z"/><circle cx="14" cy="15" r="9" fill="#ff6173"/><path fill="#60cf8a" d="M14 7Q18-2 26 4 22 10 14 7Z"/>',
  '<path fill="#d57c37" d="M4 40C3 3 53 2 52 40L41 36q-12-14-26 0Z"/><path fill="#ffc95c" d="m7 23 9-9 9 15-9 5Zm42 0-9-9-9 15 9 5Z"/><path fill="#ffe19c" d="M17 11q11-5 22 0l-5 18H22Z"/>',
  '<rect fill="#ffd45b" x="19" y="3" height="12" width="18" rx="5"/><path fill="#cbb1ff" d="M20 14h16v5c23 7 14 31 4 31H16c-12 0-20-24 4-31Z"/><path fill="#fff9f3" d="M12 30h32v11H12Z"/><path fill="#ff8899" d="m28 27 6 8-6 9-6-9Z"/>',
  '<path fill="#ffc060" d="M14 24h28L28 52Z"/><path d="m19 31 12 11m6-11L25 42" stroke="#cc8244"/><path fill="#ff88ae" d="M12 20c0-19 32-19 32 0q9 12-6 9-4 7-11 0-7 8-11 0Q3 32 12 20Z"/><circle cx="30" cy="7" r="5" fill="#f44567"/>',
  '<path fill="#9286e5" d="M6 15h44v31H6Z"/><path d="M12 20q3 28 32 0" fill="none" stroke="#fffdf7" stroke-width="7" stroke-dasharray="1 6" stroke-linecap="round"/><path fill="#ffb3d2" d="m28 26 8 9-8 9-8-9Z"/>',
]
const icon = (i) =>
  '<svg class="merch" viewBox="0 0 56 56" fill="none" stroke="#814b56" stroke-width="2.5" stroke-linejoin="round">' +
  art[i] +
  '</svg>'
export function setupMarket({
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
  cafe,
  friends,
}) {
  const s = state.market,
    pads = game.map.plots,
    position = game.pos
  const orderNow = () => order(s)
  const distance = (p) => Math.hypot(position.x - p.x, position.z - p.z)
  const canTrack = () => state.step !== 9
  let bindings = [],
    lastRecord = 0,
    lastPanel = null,
    lastBoost = 0
  const badge = el('coins')
  const live = (fn) => {
    fn()
    bindings.push(fn)
  }
  function commit() {
    save()
    refresh()
    update()
    audioFX.play('take')
  }
  function update() {
    badge.textContent = fmt(s.coins)
    if (panel.contains(lastPanel) && !el('overlay').hidden) for (const fn of bindings) fn()
  }
  const away = s.coins
  accrue(s)
  const gained = s.coins - away
  if (gained > 0)
    setTimeout(() => toast('باع الموظفون بضائع بقيمة ' + fmt(gained) + ' أثناء غيابك'), 1300)
  function tick() {
    const now = Date.now()
    accrue(s, now)
    if (now - lastRecord >= 10000) {
      lastRecord = now
      save()
    }
    update()
  }
  const track = () => s.tracking && canTrack()
  function setTrack(next) {
    s.tracking = next
    if (next) {
      s.inn.track = -1
      s.inn.seek = 0
    }

    state.route = null
    refresh()
    save()
  }
  function objective() {
    const o = orderNow()
    if (ready(s, o)) return npc(o.id)
    let missing = o.need.findIndex((n, i) => n > s.stock[i])
    if (!s.levels[missing]) missing = s.levels.findIndex((l) => !l)
    return pads[missing]
  }
  function text() {
    const o = orderNow(),
      p = objective()
    if (p.id) return 'سلّم الطلب إلى ' + cast[p.id][0] + ' في ' + zones[o.zone][0]
    const i = p.lot
    return s.levels[i]
      ? 'جهّز ' + shops[i].good + ' · ' + s.stock[i] + ' / ' + o.need[i]
      : 'ابنِ ' + p.name + ' · ' + cost(s, i) + ' عملة'
  }
  function progress() {
    const o = orderNow()
    return o.need.reduce((a, v, i) => a + Math.min(s.stock[i], v), 0) / o.need.reduce((a, v) => a + v, 0)
  }
  function change(fn, yes, after) {
    accrue(s)
    if (!fn()) {
      toast('راجع الرصيد ومتطلبات الفتح')
      update()
      return
    }
    commit()
    if (yes) toast(yes)
    after?.()
  }
  function header(tab) {
    modal('تايكون هيلو كيتي')
    bindings = []
    const bar = add('div', '', 'bank')
    lastPanel = bar
    const balance = add('div', '', '', bar)
    const level = add('div', '', '', bar)
    live(() => {
      balance.innerHTML = '<small>رصيدك</small><b>' + fmt(s.coins) + ' <em>عملة</em></b>'
      level.innerHTML =
        '<small>قيمة المخزون</small><b>' + fmt(shops.reduce((a, _, i) => a + value(s, i), 0)) + '</b>'
    })
    const tabs = add('div', '', 'shopTabs')
    ;['المحلات', 'الطلبات', 'الإدارة', 'المقهى'].forEach((name, i) =>
      button(name, () => [list, orders, manage, cafe][i](), tab === i ? 'selected' : '', tabs),
    )
  }
  function action(label, cb, enabled = () => true, cls = 'primary', parent = panel) {
    const b = button('', cb, cls, parent)
    live(() => {
      b.disabled = !enabled()
      const t = label()
      if (b.textContent !== t) b.textContent = t
    })
    return b
  }
  function list() {
    header(0)
    button('طلبات أصدقاء هيلو كيتي', friends, 'friendOrders')
    const box = add('div', '', 'shopRows')
    shops.forEach((shop, i) => {
      const b = button(
        icon(i) +
          '<div><strong>' +
          shop.name +
          '</strong><small></small><div class="fill"><i></i></div></div><b></b>',
        () => detail(i),
        'shopRow',
        box,
      )
      const msg = b.querySelector('small'),
        num = b.querySelector('b'),
        fill = b.querySelector('.fill i')
      live(() => {
        const open = s.levels[i] > 0,
          can = available(s, i)
        msg.textContent = open
          ? 'مستوى ' +
            s.levels[i] +
            ' · ' +
            shop.good +
            ' ' +
            s.stock[i] +
            '/' +
            cap(s, i) +
            (s.staff[i] ? ' · موظف' : '')
          : can
            ? 'متاح للبناء'
            : 'افتح ' + shops[i - 1].name + ' أولاً'
        num.textContent = open ? fmt(value(s, i)) + ' للبيع' : fmt(shop.cost) + ' عملة'
        fill.style.width = (open ? (100 * s.stock[i]) / cap(s, i) : 0) + '%'
        b.classList.toggle('locked', !can)
      })
    })
    action(
      () => (s.levels.some(Boolean) ? 'بيع الفائض عن الطلب' : 'ابدأ بعربة التفاح · ٤٠ عملة'),
      () => {
        if (!s.levels.some(Boolean)) return construct(0)
        const o = orderNow()
        let n = 0
        s.stock.forEach((stock, i) => {
          const keep = Math.min(stock, o.need[i])
          s.stock[i] -= keep
          n += sell(s, i)
          s.stock[i] = keep
        })
        commit()
        toast('دخل المبيعات +' + fmt(n))
      },
      () => !s.levels[0] || s.stock.some((v, i) => v > orderNow().need[i]),
    )
    action(
      () => (distance(pads[2]) < 17 ? 'متابعة الطلب على الخريطة' : 'الانتقال إلى السوق'),
      () => {
        if (!canTrack()) return toast('أكمل سباق التوصيل أولًا')
        setTrack(true)
        if (distance(pads[2]) < 17) close()
        else travel(6)
      },
      canTrack,
      '',
    )
    add(
      'small',
      'الإنتاج مستمر أثناء اللعب وخلال غيابك حتى ٤ ساعات. البيع الجماعي يحفظ الكمية المطلوبة للشحنة الحالية.',
    )
  }
  function construct(i) {
    const built = s.levels[i] > 0
    change(
      () => buy(s, i),
      (built ? 'اكتملت ترقية ' : 'تم افتتاح ') + shops[i].name,
      () => {
        const p = pads[i]
        game.spray(p.x, 1.4, p.z, 23)
        if (!built && i === 0 && canTrack()) setTrack(true)
        if (!built && distance(p) > 17 && canTrack()) travel(6)
        else if (!built) close()
        else detail(i)
      },
    )
  }
  function detail(i) {
    header(0)
    const a = shops[i],
      l = s.levels[i]
    let card = add('div', icon(i) + '<strong>' + a.name + '</strong>', 'product')
    let read = add('small', '', '', card)
    const fill = add('div', '<i></i>', 'fill', card).firstElementChild
    if (!l) {
      read.textContent = 'إنتاج ' + a.good + ' كل ' + a.delay + ' ثوانٍ · القطعة بـ ' + a.price + ' عملات'
      if (!available(s, i)) add('p', 'تحتاج إلى افتتاح ' + shops[i - 1].name + ' أولًا.')
      action(
        () => 'بناء المحل · ' + fmt(cost(s, i)) + ' عملة',
        () => construct(i),
        () => s.coins >= cost(s, i) && available(s, i),
      )
    } else {
      live(() => {
        const full = s.stock[i] >= cap(s, i)
        read.textContent =
          'مستوى ' +
          l +
          ' / 5 · ' +
          a.good +
          ' ' +
          s.stock[i] +
          ' / ' +
          cap(s, i) +
          ' · ' +
          price(s, i) +
          ' للقطعة'
        fill.style.width = 100 * (full && !s.staff[i] ? 1 : s.partial[i]) + '%'
      })
      const desc = add('small', '')
      live(
        () =>
          (desc.textContent =
            s.stock[i] >= cap(s, i)
              ? s.staff[i]
                ? 'يبيع الموظف الإنتاج الزائد تلقائيًا'
                : 'امتلأ المخزن، بع البضاعة أو وظّف بائعًا'
              : 'القطعة التالية خلال ' + (period(s, i) * (1 - s.partial[i])).toFixed(1) + ' ث'),
      )
      action(
        () => 'بيع المخزون · ' + fmt(value(s, i)) + ' عملة',
        () => change(() => sell(s, i), 'تم البيع'),
        () => s.stock[i] > 0,
      )
      action(
        () => (distance(pads[i]) < 4 ? 'تحضير قطعة يدويًا' : 'اقترب من المنصة للتحضير اليدوي'),
        () => {
          if (Date.now() - lastBoost < 750) return
          lastBoost = Date.now()
          change(
            () => produce(s, i, 1),
            '',
            () => {
              game.react(true)
              game.spray(pads[i].x, 1.82, pads[i].z - 2.7, 6)
            },
          )
        },
        () => distance(pads[i]) < 4 && Date.now() - lastBoost >= 750 && s.stock[i] < cap(s, i),
        '',
      )
      action(
        () => (l === limit ? 'بلغت أعلى مستوى' : 'ترقية · ' + fmt(cost(s, i)) + ' عملة'),
        () => construct(i),
        () => l < limit && s.coins >= cost(s, i),
        '',
      )
      action(
        () => (s.staff[i] ? 'البائع يعمل الآن' : 'توظيف بائع · ' + fmt(wage(i)) + ' عملة'),
        () =>
          change(
            () => hire(s, i),
            'انضمّ البائع للفريق',
            () => detail(i),
          ),
        () => !s.staff[i] && s.coins >= wage(i),
        '',
      )
      add(
        'small',
        'تزيد الترقية سرعة الإنتاج وسعر القطعة والسعة. يبيع الموظف الفائض عندما يمتلئ مخزن المحل.',
      )
    }
    button('كل المحلات', list)
  }
  function orders() {
    header(1)
    const o = orderNow()
    add(
      'div',
      portrait(o.id) +
        '<strong>' +
        o.title +
        '</strong><small>' +
        cast[o.id][0] +
        ' · ' +
        zones[o.zone][0] +
        '</small>',
      'customer',
    )
    add('p', o.line, 'orderLine')
    let req = add('div', '', 'needs')
    o.need.forEach((n, i) => {
      if (n) {
        const b = button(
          icon(i) + '<span>' + shops[i].good + '</span><b></b>',
          () => detail(i),
          'need',
          req,
        )
        live(() => {
          b.lastChild.textContent = s.stock[i] + ' / ' + n
          b.classList.toggle('done', s.stock[i] >= n)
        })
      }
    })
    add('small', 'قيمة التسليم مع المكافأة · ' + fmt(reward(s, o)) + ' عملة')
    action(
      () =>
        ready(s)
          ? distance(npc(o.id)) < 2.69
            ? 'تسليم البضاعة'
            : 'تتبّع ' + cast[o.id][0]
          : 'تتبّع الطلب',
      () => {
        setTrack(true)
        close()
        if (ready(s) && distance(npc(o.id)) < 2.69) visit(o.id)
        else toast(text())
      },
      canTrack,
    )
    if (track())
      button('العودة إلى القصة الأساسية', () => {
        setTrack(false)
        close()
      })
  }
  function manage() {
    header(2)
    add('p', 'المستويات ' + total(s) + ' / 25 · الموظفون ' + s.staff.filter(Boolean).length + ' / 5')
    add(
      'small',
      'إجمالي الدخل ' + fmt(s.earned) + ' عملة · طلبات القصة ' + s.mission + ' / 6 · الشحنات ' + s.orders,
    )
    add('p', 'مستودع السوق · ' + s.store + ' / 3')
    action(
      () => (s.store === 3 ? 'المستودع بأقصى سعة' : 'زيادة السعة ٢٠ لكل محل · ' + fmt(storage(s))),
      () => change(() => expand(s), 'تم توسيع المخزن', manage),
      () => s.store < 3 && s.coins >= storage(s),
    )
    add('p', 'الفرع ' + (s.rank + 1) + ' · أسعار البيع ×' + scale(s).toFixed(2))
    add(
      'small',
      'أكمل طلبات المنارة وطوّر كل المحلات للمستوى الخامس وادّخر ٣٠ ألف عملة لفتح فرع جديد بمكافأة دائمة قدرها ٤٠٪.',
    )
    action(
      () => 'تأسيس فرع جديد',
      () => {
        modal('فتح فرع جديد؟')
        add(
          'p',
          'ستبدأ من جديد برصيد ٢٥٠ عملة وتُصفّر المحلات والموظفون والمخزون. تبقى القصة ومقتنياتك والأرباح التاريخية.',
        )
        button(
          'تأكيد فتح الفرع',
          () => change(() => franchise(s), 'افتتحت فرعًا جديدًا', list),
          'primary',
        )
        button('إلغاء', manage)
      },
      () => s.mission === 6 && total(s) === 25 && s.coins >= 30000,
      '',
    )
  }
  function visit(id) {
    const o = orderNow()
    if (id !== o.id)
      return talk(
        id,
        [
          'السوق يعود للحياة مع كل محل جديد.',
          'طحنت اليوم قمحًا يكفي لقرية كاملة!',
          'لكل لون من اللافندر رائحة مختلفة.',
          'القصر يلمع أكثر بعد تساقط الثلج.',
          'هل جرّبت عدّ العربات وهي تدور؟',
          s.mission >= 6 ? 'أرى شعاع المنارة حتى وأنا أغمض عيني!' : 'أنتظر عودة السفن كل مساء.',
        ][id - 17],
      )
    if (!ready(s)) return talk(id, o.line, 'عرض الطلب', orders)
    talk(id, 'وصلت البضاعة كاملة! سأعطيك ' + fmt(reward(s, o)) + ' عملة مقابلها.', 'تسليم الطلب', () => {
      const n = supply(s, id)
      if (!n) return
      if (s.mission === 6 && !s.orders) {
        state.crown = true
        for (let j = 0; j < 4; j++) game.spray(85 + j * 2, 11 + j, -20, 25, true)
      }
      if (canTrack()) setTrack(true)
      state.hearts += 3
      commit()
      game.react(true)
      game.spray(position.x, position.y + 2, position.z, 28, true)
      audioFX.play('win')
      talk(id, o.done, 'استلام ' + fmt(n) + ' عملة و٣ قلوب', () => {
        if (s.mission === 6 && !s.orders) setTrack(false)
      })
    })
  }
  el('shop').onclick = list
  window.addEventListener('pagehide', () => {
    accrue(s)
    save()
  })
  setInterval(tick, 250)
  update()
  return { track, text, progress, objective, orders, list, detail, visit, setTrack, orderNow }
}
