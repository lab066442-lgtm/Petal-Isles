import { mail, circle, connect, affection, rank } from './club.js'
import { cast } from './cast.js'
import { sendMeal, dishCount, recipes } from './hospitality.js'
import { zones } from './world.js'

export function makeAlbum({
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
}) {
  const s = state.market,
    h = s.inn
  const hearts = (n) => '♥'.repeat(Math.max(n, 0)) + '♡'.repeat(3 - Math.max(n, 0))
  const active = () => h.seek && state.step !== 9 && state.route == null && !s.tracking && h.track < 0
  const colors = ['#ffe3d4', '#feefbb', '#dcf3ff', '#d5faed', '#f1ddff', '#e5e5ff']
  function album() {
    modal('أصدقاء هيلو كيتي')
    button(
      portrait(0) + '<div><b>هيلو كيتي</b><small>تغيير الفيونكة والرفيق</small></div><span>‹</span>',
      wardrobe,
      'kittyCard',
    )
    const n = circle.filter((id) => rank(h, id) >= 0).length
    add('div', '<b>' + n + ' من 12</b><span>أسعار المقهى +' + affection(h) + '٪</span>', 'clubTotal')
    const grid = add('div', '', 'clubGrid')
    for (const id of circle) {
      const l = rank(h, id),
        t = mail[id]
      const cell = button(
        portrait(id) +
          '<b>' +
          cast[id][0] +
          '</b><small>' +
          (l < 0 ? zones[t[0]][0] : hearts(l)) +
          '</small>',
        () => card(id),
        'clubTile',
        grid,
      )
      cell.style.setProperty('--paper', colors[t[0]])
      if (h.request === id || state.pet === id) cell.classList.add('marked')
    }
    add(
      'small',
      'تحدّث مع الأصدقاء في الجزر لفتح طلباتهم. كل قلب صداقة يزيد سعر أطباق المقهى ١٪.',
      'help',
    )
  }
  function card(id) {
    const [z, k, line, reply] = mail[id],
      l = rank(h, id)
    modal(cast[id][0])
    add(
      'div',
      portrait(id) + '<b dir="ltr">' + cast[id][1] + '</b><span>' + hearts(l) + '</span>',
      'clubHero',
    ).style.setProperty('--paper', colors[z])
    add(
      'p',
      l < 0
        ? 'تحدّث معي في ' + zones[z][0] + ' حتى تقدر ترسل لي طلباتي من المقهى.'
        : l === 3
          ? reply
          : line,
    )
    if (l < 0) {
      const near = game.pos.distanceTo(npc(id).root.position) < 2.69
      if (near)
        button(
          'تعارف',
          () => {
            meet(id)
            card(id)
          },
          'primary',
        )
      else {
        button(
          state.open.includes(z) ? 'زيارة ' + zones[z][0] + ' والتتبّع' : 'تتبّع على الخريطة',
          () => {
            if (state.step === 9) return
            h.seek = id
            h.track = -1
            s.tracking = false
            state.route = null
            if (state.open.includes(z)) travel(z)
            else {
              close()
              save()
              refresh()
            }
            toast('اتبع المؤشر وتحدّث مع ' + cast[id][0])
          },
          'primary',
        ).disabled = state.step === 9
        if (z === 5) add('small', 'اصعد منصّات البرج بالتتابع حتى تصل إلى المرصد.', 'help')
        if (state.step === 9) add('small', 'أكمل التوصيل المؤقت أولًا.', 'help')
      }
      if (h.seek === id)
        button('إلغاء التتبّع', () => {
          h.seek = 0
          save()
          refresh()
          close()
        })
    } else if (l < 3) {
      const need = l + 1,
        ok = dishCount(h, k) >= need
      add(
        'div',
        '<strong>' +
          recipes[k].name +
          ' × ' +
          need +
          '</strong><small>جاهز ' +
          dishCount(h, k) +
          ' · إكرامية ' +
          55 * need +
          ' عملة</small>',
        'cafeHeader',
      )
      button(
        ok ? 'إرسال الطلب' : 'تحضير الطلب في المطبخ',
        () => {
          if (dishCount(h, k) < need) {
            h.request = id
            save()
            return cafe.recipe(k)
          }
          const result = sendMeal(s, id)
          if (!result) return card(id)
          state.hearts += result.n
          save()
          refresh()
          talk(
            id,
            reply +
              ' ربحت ' +
              result.cash +
              ' عملة. ' +
              (result.n === 1
                ? 'صار بإمكانك اختياري رفيقًا!'
                : result.n === 3
                  ? 'اكتملت قلوب صداقتنا!'
                  : 'بقي قلب واحد!'),
            'عرض الصداقة',
            () => card(id),
          )
          audioFX.play('win')
        },
        'primary sendFriend',
      )
      if (h.request === id)
        button(
          'إلغاء حجز الأطباق',
          () => {
            h.request = 0
            save()
            card(id)
          },
          'softLink',
        )
      add('small', 'أول طلب يفتح الرفيق. كل طلب يرفع سعر الأطباق بنسبة ١٪.', 'help')
    } else add('div', 'اكتملت الصداقة · زيادة ٣٪ للمقهى', 'cafeHeader')
    if (l > 0)
      button(
        state.pet === id ? 'إيقاف المرافقة' : 'اختيار رفيق الرحلة',
        () => {
          state.pet = state.pet === id ? 0 : id
          save()
          close()
          audioFX.play('take')
        },
        'companion',
      )
    button('كل الأصدقاء', album, 'softLink')
  }
  function meet(id) {
    if (!mail[id]) return
    if (h.seek === id) h.seek = 0
    const first = connect(h, id)
    save()
    refresh()
    if (first) toast('انضمّ ' + cast[id][0] + ' إلى ألبوم الأصدقاء')
  }
  return { album, card, active, meet }
}
