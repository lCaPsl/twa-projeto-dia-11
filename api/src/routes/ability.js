const router = require('express').Router();
const Ability = require('../models/ability');

// Lista (com pesquisa e paginação simples)
router.get('/', async (req, res) => {
  try {
    const { name, limit = 20, page = 1 } = req.query;
    const filter = name ? { name: new RegExp(name, 'i') } : {};
    const items = await Ability.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort('pokeId');
    const total = await Ability.countDocuments(filter);
    res.json({ total, page: Number(page), results: items });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Um item
router.get('/:id', async (req, res) => {
  try {
    const a = await Ability.findById(req.params.id);
    a ? res.json(a) : res.status(404).json({ error: 'Not found' });
  } catch (e) { res.status(400).json({ error: 'Invalid id' }); }
});

router.post('/', async (req, res) => {
  try { res.status(201).json(await Ability.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const a = await Ability.findByIdAndUpdate(req.params.id, req.body,
      { new: true, runValidators: true });
    a ? res.json(a) : res.status(404).json({ error: 'Not found' });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const a = await Ability.findByIdAndDelete(req.params.id);
    a ? res.status(204).end() : res.status(404).json({ error: 'Not found' });
  } catch (e) { res.status(400).json({ error: 'Invalid id' }); }
});

module.exports = router;