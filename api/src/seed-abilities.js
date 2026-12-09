require('dotenv').config();
const mongoose = require('mongoose');
const Ability = require('./models/ability');

const get = (url) => fetch(url).then(r => r.json());
const en = (arr, key) => arr.find(x => x.language.name === 'en')?.[key];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const list = await get('https://pokeapi.co/api/v2/ability/?limit=100');

  for (const { url } of list.results) {
    const a = await get(url);
    await Ability.findOneAndUpdate(
      { pokeId: a.id },
      {
        pokeId: a.id,
        name: a.name,
        isMainSeries: a.is_main_series,
        generation: a.generation?.name,
        effect: en(a.effect_entries, 'effect'),
        shortEffect: en(a.effect_entries, 'short_effect'),
      },
      { upsert: true, new: true }
    );
    console.log('✔', a.name);
  }
  await mongoose.disconnect();
})();