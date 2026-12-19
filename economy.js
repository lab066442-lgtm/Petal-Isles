import { tickInn } from './hospitality.js'
export const shops = [
  { name: 'عربة التفاح', good: 'عصير', color: 0xef5c71, cost: 40, delay: 5, price: 6 },
  { name: 'مخبز السنابل', good: 'كرواسون', color: 0xf4a03a, cost: 140, delay: 7, price: 16 },
  { name: 'بيت اللافندر', good: 'عطر', color: 0xab7ee7, cost: 460, delay: 10, price: 48 },
  { name: 'حلوى الثلج', good: 'مثلجات', color: 0x43b7c9, cost: 1450, delay: 13, price: 132 },
  { name: 'معرض اللؤلؤ', good: 'عقد', color: 0xeb79b5, cost: 4200, delay: 18, price: 390 },
]
export const clients = [
  {
    id: 17,
    zone: 6,
    title: 'السوق النائم',
    need: [3, 0, 0, 0, 0],
    bonus: 100,
    line: 'كان هذا الشارع يزدحم بالعربات حتى انطفأت منارة الميناء. لنفتح عربة تفاح ونسقِ البنّائين ثلاثة أكواب. ستجدين لوحة البناء عند كل قطعة أرض.',
    done: 'وصل البنّاؤون! وجدت في صندوق قديم نصف خريطة للمنارة. النصف الآخر مع سنبلة عند الطاحونة.',
  },
  {
    id: 18,
    zone: 7,
    title: 'ريشة الطاحونة',
    need: [2, 4, 0, 0, 0],
    bonus: 240,
    line: 'علقت الخريطة في شراع الطاحونة. خبزتُ سلّمًا من الكرواسون، لكن أحدهم أكل الدرجات! أحضري لي الفطور وسأصعد من الخلف.',
    done: 'انظري إلى الخريطة في الضوء… الحبر اختفى. ريحان في حديقة اللافندر يعرف سرّه.',
  },
  {
    id: 19,
    zone: 8,
    title: 'رسالة بلا حبر',
    need: [0, 3, 4, 0, 0],
    bonus: 720,
    line: 'هذا حبر من اللافندر، تظهر حروفه إذا مرّ فوقه العطر. والكرواسون؟ للفريق العلمي طبعًا.',
    done: 'ظهرت الكلمات! «مفتاح الضوء في قلب الثلج». اذهبي إلى بلّورة عند القصر الشمالي.',
  },
  {
    id: 20,
    zone: 9,
    title: 'قلب الثلج',
    need: [0, 0, 3, 4, 0],
    bonus: 1950,
    line: 'المفتاح داخل كرة ثلج. لا يمكننا إذابتها، فهي بيت صديقي! نستبدلها ببيت من المثلجات المعطّرة.',
    done: 'هذا هو المفتاح. بقيت عدسة المنارة، وآخر من رآها كان يبيع التذاكر في مدينة الملاهي.',
  },
  {
    id: 21,
    zone: 10,
    title: 'تذكرة في السماء',
    need: [4, 4, 0, 3, 0],
    bonus: 1700,
    line: 'وجدت العدسة في أعلى عربة. عرضتُ على الراكب وجبة كاملة مقابلها، ونسيت أنني لا أملك مطبخًا.',
    done: 'العدسة سليمة، لكن إطارها مكسور. ابحثي عن مرجان عند ساحل اللؤلؤ.',
  },
  {
    id: 22,
    zone: 11,
    title: 'عودة المنارة',
    need: [0, 0, 2, 2, 5],
    bonus: 6500,
    line: 'خمس قلائد تكفي لترميم الإطار. الليلة سترى السفن طريقها إلى السوق من جديد!',
    done: 'رجع النور! الآن تستقبلين طلبات الشحن من الجزر كلّها. أهديك تاج المرفأ ومكافأة على مبيعاتك.',
  },
]
export const limit = 5
export const cap = (s, i) => 12 + 6 * s.levels[i] + s.store * 20
export const scale = (s) => 1 + s.rank * 0.4 + (s.mission >= 6 ? 0.25 : 0)
export const price = (s, i) => Math.round(shops[i].price * scale(s) * (1 + 0.14 * (s.levels[i] - 1)))
export const period = (s, i) => shops[i].delay / (1 + 0.45 * (s.levels[i] - 1))
export const cost = (s, i) => Math.round(shops[i].cost * Math.pow(1.91, s.levels[i]))
export const wage = (i) => shops[i].cost * 2
export const storage = (s) => 220 * 3 ** s.store
export const total = (s) => s.levels.reduce((a, b) => a + b, 0)
export const value = (s, i) => s.stock[i] * price(s, i)
export const available = (s, i) => s.levels[i] > 0 || i === 0 || s.levels[i - 1] > 0
export function createMarket(now = Date.now()) {
  return {
    coins: 75,
    earned: 0,
    levels: [0, 0, 0, 0, 0],
    stock: [0, 0, 0, 0, 0],
    partial: [0, 0, 0, 0, 0],
    staff: [false, false, false, false, false],
    mission: 0,
    orders: 0,
    rank: 0,
    store: 0,
    stamp: now,
    tracking: false,
  }
}
export function income(s, n) {
  s.coins += n
  s.earned += n
}
export function produce(s, i, n) {
  const units = Math.min(n, cap(s, i) - s.stock[i])
  s.stock[i] += units
  if (s.staff[i]) income(s, (n - units) * price(s, i))
  return units
}
export function accrue(s, now = Date.now()) {
  const elapsed = Math.max(0, Math.min(14400, (now - s.stamp) / 1000))
  s.stamp = now
  let remaining = elapsed
  function restock(seconds) {
    const used = Math.min(seconds, remaining)
    remaining -= used
    if (used <= 0) return
    for (let i = 0; i < shops.length; i++) {
      if (!s.levels[i]) continue
      const f = s.partial[i] + used / period(s, i)
      s.partial[i] = f % 1
      produce(s, i, Math.floor(f))
    }
  }
  if (s.inn) tickInn(s, now, order(s).need, restock)
  restock(remaining)
}
export function buy(s, i) {
  const n = cost(s, i)
  if (!available(s, i) || s.levels[i] >= limit || s.coins < n) return false
  s.coins -= n
  s.levels[i]++
  if (s.levels[i] === 1) produce(s, i, 1)
  return true
}
export function hire(s, i) {
  if (!s.levels[i] || s.staff[i] || s.coins < wage(i)) return false
  s.coins -= wage(i)
  s.staff[i] = true
  return true
}
export function expand(s) {
  if (s.store >= 3 || s.coins < storage(s)) return false
  s.coins -= storage(s)
  s.store++
  return true
}
export function sell(s, i) {
  let n = value(s, i)
  s.stock[i] = 0
  income(s, n)
  return n
}
export function order(s) {
  if (s.mission < clients.length) return clients[s.mission]
  const j = (s.orders * 5 + 1) % clients.length,
    need = shops.map((_, i) => ((i + s.orders) % 3 === 1 ? 0 : 3 + ((s.orders * 7 + i * 3) % 9)))
  return {
    ...clients[j],
    need,
    title: 'شحنة تجارية ' + (s.orders + 1),
    line: 'وصل طلب جديد من الميناء. سلّم البضاعة هنا لتحصل على مكافأة الشحن.',
    done: 'وصلت الشحنة! الطلب التالي في سجل السوق.',
    bonus: 500 + s.rank * 100,
  }
}
export const ready = (s, o = order(s)) => o.need.every((n, i) => s.stock[i] >= n)
export const reward = (s, o = order(s)) =>
  o.bonus + o.need.reduce((sum, n, i) => sum + n * price(s, i), 0)
export function supply(s, id) {
  const o = order(s)
  if (id !== o.id || !ready(s, o)) return 0
  const n = reward(s, o)
  o.need.forEach((a, i) => (s.stock[i] -= a))
  if (s.mission < clients.length) s.mission++
  else s.orders++
  income(s, n)
  return n
}
export function franchise(s) {
  if (s.mission < 6 || total(s) < 25 || s.coins < 30000) return false
  const { rank, orders, mission, earned } = s
  Object.assign(s, createMarket(), {
    rank: rank + 1,
    mission,
    earned,
    orders,
    coins: 250,
    tracking: true,
  })
  return true
}
