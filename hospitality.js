import { mail, rank, affection, reserved } from './club.js'
export const orchard = [
  { name: 'فراولة', seconds: 16, color: 0xf64b73 },
  { name: 'عسل', seconds: 25, color: 0xfcb537 },
  { name: 'نعناع', seconds: 19, color: 0x4dbd85 },
]
export const recipes = [
  { name: 'رحيق الفراولة', parts: [2, 0, 1, 0, 0, 0], price: 47, shop: -1 },
  { name: 'تفاح بالعسل', parts: [1, 1, 0, 1, 0, 0], price: 83, shop: 0 },
  { name: 'كرواسون التوت', parts: [2, 1, 0, 0, 1, 0], price: 140, shop: 1 },
  { name: 'سلة النزهة', parts: [1, 2, 2, 1, 1, 0], price: 225, shop: 1 },
  { name: 'بوظة النعناع', parts: [0, 1, 2, 0, 0, 1], price: 435, shop: 3 },
  { name: 'كعكة الغروب', parts: [3, 2, 1, 1, 1, 1], price: 725, shop: 3 },
]
export const guests = [
  {
    id: 23,
    recipe: 0,
    gift: 0,
    x: -2.4,
    z: 59.7,
    theme: 'شرفة الفراولة',
    line: 'وجدتُ في مخبزي دفترًا بلا غلاف. أول صفحة فيه تقول إنّ للأماكن ذاكرة. لنجرب أول وصفة ونرى ما سيحدث!',
    reply:
      'عاد لون الحروف! هذه وصفات جدّتي الستّ لمائدة الغروب. أعطي الصفحة التالية لرشّة، فهي تعرف سرّ التفاح.',
  },
  {
    id: 24,
    recipe: 1,
    gift: 1,
    x: 3.35,
    z: 60.4,
    theme: 'ركن العسل',
    line: 'يقول الدفتر أن نضيف قطرة عسل عند آخر غليان. أنا عادةً أضيف ملعقة كاملة وأسمّيها قطرة كبيرة.',
    reply: 'ظهرت رسمة طاحونة وسط الصفحة! خذيها إلى سمسم، فقد كان يخبّئ وصفة في كل كيس طحين.',
  },
  {
    id: 25,
    recipe: 2,
    gift: 2,
    x: -9,
    z: 59.55,
    theme: 'حديقة البنفسج',
    line: 'خَبزتُ خمسين قطعة هذا الصباح، لكنني نسيتُ التوت. أريد واحدة فقط لأتذكّر رائحة بيتنا القديم.',
    reply: 'هذه هي الرائحة! وجدنا معها خريطة لمكان النزهة. جوري تنتظر منذ الصباح بحصيرة فارغة.',
  },
  {
    id: 26,
    recipe: 3,
    gift: 0,
    x: 9.25,
    z: 59.8,
    theme: 'بساط النزهة',
    line: 'دعوتُ الجميع لنزهة ولم أخبرهم أين نجتمع. لنجعل رائحة السلة تدلّهم على الطريق.',
    reply: 'جاء نصف الحي قبل أن أفتح السلة! بقي أن نبرّد الحلوى. أظنّ أن غيمة الصغيرة تحمل وصفة الثلج.',
  },
  {
    id: 27,
    recipe: 4,
    gift: 3,
    x: -5,
    z: 66.35,
    theme: 'مظلّة الثلج',
    line: 'عندما كان الثلج يذوب كانت جدتي تزرع نعناعًا مكانه. تقول إن البرد يختبئ في الورق.',
    reply: 'الثلج والنعناع معًا… صار للصيف شتاء صغير. الآن عثرنا على آخر صفحة، أخبري رنّة!',
  },
  {
    id: 28,
    recipe: 5,
    gift: 4,
    x: 5,
    z: 66.35,
    theme: 'عقد الأنوار',
    line: 'وصلتني ست دعوات لمائدة واحدة، وكلها بخط مختلف. هذه آخر وصفة، لنضع فوقها فراولة لكل صديق.',
    reply: 'الدفتر لم يفقد غلافه. كان ينتظر أن نكتب أسماءنا عليه. اليوم نفتح مائدة الغروب لكل عابر!',
  },
]
export const materialNames = ['فراولة', 'عسل', 'نعناع', 'عصير', 'كرواسون', 'مثلجات']
export const styles = [
  { name: 'ورد الكرز', color: 0xf76b94, fee: 0 },
  { name: 'نهر النعناع', color: 0x47c6b5, fee: 260 },
  { name: 'ليلة بنفسجية', color: 0x9779df, fee: 550 },
]
export const decor = [
  ['أحواض الزهور', 95],
  ['طاولات الشاي', 220],
  ['فوانيس الساحة', 490],
  ['نافورة التوت', 880],
]
export const upgrades = [160, 440, 1050, 2700, 5500]
export const staff = [
  ['بستاني', 380],
  ['طاهٍ', 1100],
  ['مضيف', 1850],
]
export function newInn(now = Date.now()) {
  return {
    stamp: now,
    buddies: {},
    request: 0,
    seek: 0,
    garden: [6, 4, 4],
    ready: [2, 2, 2],
    fractions: [0, 0, 0],
    dishes: Array.from({ length: 6 }, () => [0, 0, 0]),
    level: 1,
    team: [false, false, false],
    bond: [0, 0, 0, 0, 0, 0],
    served: 0,
    sales: 0,
    tips: 0,
    revenue: 0,
    investment: 0,
    chapter: 0,
    style: 0,
    skins: [true, false, false],
    decor: [false, false, false, false],
    track: -1,
    auto: 0,
    automation: 0,
    drawer: 0,
    produced: 0,
    best: 0,
    perfect: 0,
    streak: 0,
    day: -1,
    dailyCount: 0,
    dailyClaimed: false,
    party: false,
  }
}
export const gardenCap = (h) => 10 + h.level * 5
export const yieldCap = (h) => 3 + h.level
export const basket = (h) => 6 + h.level * 2
export const rating = (h) =>
  Math.min(
    5,
    1 +
      Math.floor(
        (h.bond.reduce((a, b) => a + b, 0) + h.decor.filter(Boolean).length * 2 + h.level - 1) / 8,
      ),
  )
export const unlocked = (s, i) => recipes[i].shop === -1 || s.levels[recipes[i].shop] > 0
export const pantry = (s) => [...s.inn.garden, s.stock[0], s.stock[1], s.stock[3]]
export const dishCount = (h, i) => h.dishes[i].reduce((a, b) => a + b, 0)
export const bonus = (h) =>
  1 +
  0.01 * affection(h) +
  0.08 * (h.level - 1) +
  0.05 * h.decor.filter(Boolean).length +
  0.04 * (rating(h) - 1)
export const dishPrice = (h, i, q = 0) => Math.round(recipes[i].price * bonus(h) * [1, 1.32, 1.7][q])
export const special = (h) => h.day % recipes.length
export const dayKey = (now) => Math.floor((now + 10800000) / 86400000)
export function harvest(h, i) {
  const n = Math.max(0, Math.min(h.ready[i], gardenCap(h) - h.garden[i]))
  h.ready[i] -= n
  h.garden[i] += n
  return n
}
export function canMake(s, i) {
  const p = pantry(s)
  return (
    unlocked(s, i) && dishCount(s.inn, i) < basket(s.inn) && recipes[i].parts.every((n, k) => p[k] >= n)
  )
}
function makeBatch(s, i, qty, quality) {
  recipes[i].parts.forEach((n, k) => {
    if (k < 3) s.inn.garden[k] -= n * qty
    else s.stock[[0, 1, 3][k - 3]] -= n * qty
  })
  s.inn.dishes[i][quality] += qty
  s.inn.produced += qty
}
export function cook(s, i, quality) {
  if (!Number.isInteger(quality) || quality < 0 || quality > 2 || !canMake(s, i)) return false
  makeBatch(s, i, 1, quality)
  const h = s.inn
  if (quality === 2) {
    h.perfect++
    h.streak++
    h.best = Math.max(h.streak, h.best)
  } else h.streak = 0
  if (i === special(h)) h.dailyCount++
  return true
}
export function collectCash(s) {
  const n = s.inn.drawer
  s.inn.drawer = 0
  s.coins += n
  s.earned += n
  return n
}
function consume(h, i, amount, preferHigh) {
  let total = 0
  for (const q of preferHigh ? [2, 1, 0] : [0, 1, 2]) {
    const n = Math.min(h.dishes[i][q], amount)
    h.dishes[i][q] -= n
    amount -= n
    total += n * dishPrice(h, i, q)
  }
  return total
}
export function sellDishes(s, i, reserve = 0) {
  const h = s.inn,
    n = Math.max(0, dishCount(h, i) - reserve)
  const cash = consume(h, i, n, false)
  h.sales += n
  h.revenue += cash
  s.coins += cash
  s.earned += cash
  return cash
}
export function serveGuest(s, i) {
  const h = s.inn
  if (!dishCount(h, i) || i > h.chapter) return null
  const first = i === h.chapter,
    perfect = h.dishes[i][2] > 0
  const tip = (first ? 65 : 16) * (i + 1)
  const money = consume(h, i, 1, true) + tip
  h.tips += tip
  h.revenue += money
  s.coins += money
  s.earned += money
  h.bond[i] = Math.min(5, h.bond[i] + (perfect ? 2 : 1))
  h.served++
  if (first) h.chapter++
  h.track = -1
  if (h.chapter === 6 && first) h.party = true
  return { money, first, perfect }
}
export function gift(s, i) {
  const k = guests[i].gift,
    h = s.inn
  if (i >= h.chapter || !s.stock[k] || h.bond[i] >= 5) return false
  s.stock[k]--
  h.bond[i]++
  return true
}
export function daily(s) {
  const h = s.inn
  if (h.dailyClaimed || h.dailyCount < 3) return 0
  const prize = 300 + special(h) * 100
  h.dailyClaimed = true
  s.coins += prize
  s.earned += prize
  return prize
}
export function purchase(s, type, i) {
  const h = s.inn
  let fee
  if (type === 'level' && h.level <= upgrades.length) fee = upgrades[h.level - 1]
  if (type === 'decor' && decor[i] && !h.decor[i]) fee = decor[i][1]
  if (type === 'staff' && staff[i] && !h.team[i]) fee = staff[i][1]
  if (type === 'skin' && styles[i]) fee = h.skins[i] ? 0 : styles[i].fee
  if (fee == null || s.coins < fee || (!s.levels[0] && s.coins - fee < 40)) return false
  s.coins -= fee
  h.investment += fee
  if (type === 'level') h.level++
  if (type === 'decor') h.decor[i] = true
  if (type === 'staff') h.team[i] = true
  if (type === 'skin') {
    h.skins[i] = true
    h.style = i
  }
  return true
}
export const cycleSeconds = (h) => 18 - 1.5 * (h.level - 1)
export const canSpare = (s, i, keep) =>
  [0, 1, 3].every((k, j) => s.stock[k] - recipes[i].parts[j + 3] >= Math.min(keep[k], s.stock[k]))
export function tickInn(s, now, keep, restock) {
  const h = s.inn
  if (!h) return
  const elapsed = Math.min(14400, Math.max(0, (now - h.stamp) / 1000))
  h.stamp = now
  if (h.day !== dayKey(now)) {
    h.day = dayKey(now)
    h.dailyClaimed = false
    h.dailyCount = 0
  }
  if (!elapsed) return
  const grow = (dt) => {
    for (let i = 0; i < 3; i++) {
      const f = h.fractions[i] + (dt * (1 + 0.18 * (h.level - 1))) / orchard[i].seconds
      h.fractions[i] = f % 1
      const units = Math.floor(f)
      if (h.team[0]) {
        const n = Math.min(gardenCap(h) - h.garden[i], h.ready[i] + units)
        h.garden[i] += n
        h.ready[i] = Math.min(yieldCap(h), h.ready[i] + units - n)
      } else h.ready[i] = Math.min(yieldCap(h), h.ready[i] + units)
    }
  }
  if (!h.team[1] && !h.team[2]) {
    grow(elapsed)
    return
  }
  const interval = cycleSeconds(h)
  let left = elapsed
  while (left > 0) {
    const dt = Math.min(left, (1 - h.automation) * interval)
    restock?.(dt)
    grow(dt)
    left -= dt
    h.automation += dt / interval
    if (h.automation < 0.9999999) break
    h.automation = 0
    const i = h.auto
    if (h.team[1] && canMake(s, i) && canSpare(s, i, keep)) makeBatch(s, i, 1, 0)
    if (h.team[2]) {
      for (let k = 0; k < 6; k++) {
        const held = reserved(h, k) + (k === h.track || k === h.chapter ? 1 : 0)
        if (dishCount(h, k) > held) {
          const cash = consume(h, k, 1, false)
          h.drawer += cash
          h.revenue += cash
          h.sales++
        }
      }
    }
  }
}

export function sendMeal(s, id) {
  const h = s.inn,
    n = rank(h, id) + 1
  if (!mail[id] || n < 1 || n > 3) return null
  const k = mail[id][1]
  if (dishCount(h, k) < n) return null
  const tip = n * 55
  const cash = consume(h, k, n, true) + tip
  h.buddies[id] = n
  h.tips += tip
  h.served += n
  h.revenue += cash
  s.coins += cash
  s.earned += cash
  if (h.request === id) h.request = 0
  return { cash, n }
}
