import test from 'node:test'
import assert from 'node:assert/strict'
import { createMarket, accrue, franchise, buy } from './economy.js'
import {
  newInn,
  harvest,
  gardenCap,
  recipes,
  cook,
  sellDishes,
  gift,
  serveGuest,
  dishCount,
  collectCash,
  dayKey,
  daily,
  special,
  purchase,
  rating,
  tickInn,
} from './hospitality.js'

function start(now = 0) {
  const s = { ...createMarket(now), inn: newInn(now) }
  accrue(s, now)
  return s
}

test('Initial garden, quality, price and finite inventory', () => {
  const s = start(),
    h = s.inn
  assert.equal(harvest(h, 0), 2)
  assert.equal(harvest(h, 0), 0)
  for (const q of [-1, 1.1, 3, NaN]) assert.equal(cook(s, 0, q), false)
  assert.equal(cook(s, 1, 1), false)
  assert.equal(cook(s, 0, 2), true)
  assert.deepEqual(h.garden, [6, 4, 3])
  assert.equal(h.best, 1)
  assert.equal(sellDishes(s, 0), 80)
  assert.equal(sellDishes(s, 0), 0)
  assert.equal(s.coins, 155)
  accrue(s, 600000)
  h.garden[0] = gardenCap(h) - 1
  assert.equal(harvest(h, 0), 1)
  assert.equal(h.ready[0], 3)
})

test('Six different requests, friendship, decorations and the festival', () => {
  const s = start(),
    h = s.inn
  s.levels.fill(5)
  s.stock.fill(25)
  s.coins = 1e5
  assert.equal(gift(s, 0), false)
  assert.equal(serveGuest(s, 0), null)
  for (let i = 5; i >= 0; i--) {
    h.garden.fill(9)
    assert.ok(cook(s, i, 2))
  }
  assert.equal(serveGuest(s, 1), null)
  for (let i = 0; i < recipes.length; i++) {
    const r = serveGuest(s, i)
    assert.ok(r.first && r.perfect)
    assert.equal(h.chapter, i + 1)
    for (let j = 0; j < 3; j++) assert.ok(gift(s, i))
    assert.equal(gift(s, i), false)
  }
  assert.ok(h.party)
  assert.equal(purchase(s, 'decor', 2), true)
  assert.equal(purchase(s, 'decor', 2), false)
  assert.equal(rating(h), 5)
  s.mission = 6
  assert.ok(franchise(s))
  assert.equal(s.inn.chapter, 6)
})

test('Shop entry fee preserved, upgrades capped, bought styles can be reused', () => {
  const s = start()
  s.coins = 130
  assert.equal(purchase(s, 'decor', 0), false)
  assert.ok(buy(s, 0))
  s.coins = 1e5
  for (let i = 0; i < 5; i++) assert.ok(purchase(s, 'level'))
  assert.equal(purchase(s, 'level'), false)
  assert.ok(purchase(s, 'skin', 2))
  const left = s.coins
  assert.ok(purchase(s, 'skin', 0))
  assert.ok(purchase(s, 'skin', 2))
  assert.equal(s.coins, left)
})

test('Staff protect shipment and guest reservations and pay out once', () => {
  const s = start(),
    h = s.inn
  s.coins = 5000
  for (let i = 0; i < 3; i++) assert.ok(purchase(s, 'staff', i))
  s.levels[0] = 1
  h.auto = 1
  h.chapter = 1
  s.stock[0] = 6
  tickInn(s, 180000, [3, 0, 0, 0, 0])
  assert.equal(s.stock[0], 3)
  assert.equal(dishCount(h, 1), 1)
  assert.equal(h.sales, 2)
  assert.equal(collectCash(s), 166)
  assert.equal(collectCash(s), 0)
})

test('Four hour offline cap and no duplicate payout at the same instant', () => {
  function leave(ms) {
    const s = start()
    s.inn.team.fill(true)
    accrue(s, ms)
    const cash = s.inn.drawer
    accrue(s, ms)
    assert.equal(s.inn.drawer, cash)
    return cash
  }
  const capped = leave(14400000)
  assert.ok(capped > leave(200000))
  assert.equal(leave(86400000), capped)
})

test('Daily cooking bonus rolls over at Riyadh midnight', () => {
  const s = start(),
    h = s.inn
  assert.equal(special(h), 0)
  for (let i = 0; i < 3; i++) assert.ok(cook(s, 0, 0))
  assert.equal(daily(s), 300)
  assert.equal(daily(s), 0)
  const midnight = 21 * 3600000
  assert.equal(dayKey(midnight - 1), 0)
  accrue(s, midnight)
  assert.equal(special(h), 1)
  assert.equal(h.dailyCount, 0)
  assert.equal(h.dailyClaimed, false)
})
test('An hour away refills the bakery between chef cycles just like online play', () => {
  const bakery = () => {
    const s = start()
    s.levels[0] = 1
    s.inn.team.fill(true)
    s.inn.auto = 1
    return s
  }
  const live = bakery(),
    offline = bakery()
  accrue(offline, 3600000)
  for (let i = 1; i <= 200; i++) accrue(live, i * 18000)
  assert.ok(offline.inn.sales > 80)
  assert.deepEqual(live.stock, offline.stock)
  assert.equal(offline.inn.drawer, live.inn.drawer)
  assert.equal(offline.inn.drawer, offline.inn.revenue)
  collectCash(offline)
  assert.equal(offline.earned, offline.inn.revenue)
})

import { circle, mail, connect, affection, rank } from './club.js'
import { sendMeal, bonus } from './hospitality.js'

test('Meet all twelve, dispatch three orders each, cap repeat bonuses and keep rewards after a franchise', () => {
  const s = start(),
    h = s.inn
  for (const id of circle) {
    const k = mail[id][1]
    h.dishes[k] = [4, 1, 1]
    assert.equal(sendMeal(s, id), null)
    assert.ok(connect(h, id))
    assert.equal(connect(h, id), false)
    for (let n = 1; n <= 3; n++) {
      assert.equal(sendMeal(s, id).n, n)
      assert.equal(rank(h, id), n)
    }
    assert.equal(dishCount(h, k), 0)
    assert.equal(sendMeal(s, id), null)
  }
  assert.equal(affection(h), 36)
  assert.ok(Math.abs(bonus(h) - 1.36) < 1e-6)
  assert.equal(h.revenue, s.earned)
  s.mission = 6
  s.levels.fill(5)
  s.coins = 1e5
  assert.ok(franchise(s))
  assert.equal(affection(s.inn), 36)
})
test('Assistant locks both pending cafe guest and tracked friend portions', () => {
  const s = start(),
    h = s.inn
  connect(h, 1)
  h.request = 1
  h.team[2] = true
  h.dishes[0] = [3, 1, 1]
  accrue(s, 180000)
  assert.equal(dishCount(h, 0), 2)
  assert.equal(h.sales, 3)
  assert.ok(sendMeal(s, 1))
  assert.equal(h.request, 0)
  assert.equal(sendMeal(s, 1), null)
  assert.ok(serveGuest(s, 0))
  assert.equal(h.chapter, 1)
})
