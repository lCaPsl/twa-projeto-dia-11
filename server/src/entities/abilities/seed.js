import { Ability } from './model.js'

const get = (url) => fetch(url).then((r) => r.json())
const en = (arr, key) => arr.find((x) => x.language.name === 'en')?.[key] ?? ''

export async function seedAbilities() {
  const list = await get('https://pokeapi.co/api/v2/ability/?limit=100')
  let count = 0
  for (const { url } of list.results) {
    const a = await get(url)
    await Ability.findOneAndUpdate(
      { name: a.name },
      {
        $set: {
          name: a.name,
          abilityNumber: a.id,
          generation: a.generation?.name ?? '',
          isMainSeries: a.is_main_series,
          effect: en(a.effect_entries, 'effect'),
          shortEffect: en(a.effect_entries, 'short_effect'),
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
    count += 1
  }
  return count
}