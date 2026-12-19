import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createMarket,
  buy,
  cap,
  price,
  accrue,
  hire,
  expand,
  franchise,
  order,
  supply,
  ready,
  produce,
  total,
  sell,
  reward,
} from './economy.js'
test('New players can complete the first delivery and afford the bakery', () => {
  const s = createMarket(1000)
  assert.equal(buy(s, 1), false)
  assert.equal(buy(s, 0), true)
  assert.equal(s.coins, 35)
  assert.equal(supply(s, 17), 0)
  accrue(s, 11000)
  assert.equal(s.stock[0], 3)
  assert.equal(supply(s, 18), 0)
  assert.equal(supply(s, 17), 118)
  assert.equal(supply(s, 17), 0)
  assert.equal(s.stock[0], 0)
  assert.equal(buy(s, 1), true)
  assert.equal(s.coins, 13)
})
test('Offline profits cap at four hours and do not repeat after restore', () => {
  const s = createMarket(0)
  buy(s, 0)
  accrue(s, 1800000)
  assert.equal(s.stock[0], cap(s, 0))
  assert.equal(s.coins, 35)
  assert.equal(sell(s, 0), 108)
  assert.ok(hire(s, 0))
  assert.equal(hire(s, 0), false)
  const before = s.coins
  accrue(s, 86400000)
  assert.equal(s.coins - before, price(s, 0) * (14400 / 5 - cap(s, 0)))
  const restored = JSON.parse(JSON.stringify(s))
  accrue(restored, 86400000)
  assert.deepEqual(restored, s)
})
test('Storage and upgrade limits, harbour story, shipping and franchise', () => {
  const s = createMarket(0)
  assert.equal(franchise(s), false)
  s.coins = 1e6
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) assert.ok(buy(s, i))
    assert.equal(buy(s, i), false)
  }
  for (let j = 0; j < 3; j++) assert.ok(expand(s))
  assert.equal(expand(s), false)
  for (let j = 0; j < 12; j++) {
    const o = order(s)
    assert.equal(ready(s), false)
    o.need.forEach((n, i) => produce(s, i, n))
    assert.ok(ready(s))
    const due = reward(s, o)
    assert.equal(supply(s, o.id), due)
  }
  assert.equal(s.mission, 6)
  assert.equal(s.orders, 6)
  assert.equal(total(s), 25)
  assert.ok(franchise(s))
  assert.equal(total(s), 0)
  assert.equal(s.coins, 250)
  assert.equal(s.rank, 1)
  assert.equal(s.mission, 6)
})
