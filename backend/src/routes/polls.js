import { Router } from 'express';
import { Poll } from '../models/Poll.js';
import { Vote } from '../models/Vote.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/', authRequired, async (req, res) => {
  try {
    const { question, options, isPublic = true } = req.body;
    if (!question || !Array.isArray(options) || options.length < 2 || options.length > 10) {
      return res.status(400).json({ message: 'Invalid poll data' });
    }
    const cleanOptions = options.map(t => ({ text: String(t).trim() })).filter(o => o.text);
    if (cleanOptions.length < 2) return res.status(400).json({ message: 'Need at least 2 non-empty options' });

    const poll = await Poll.create({ question: question.trim(), options: cleanOptions, createdBy: req.user.id, isPublic });
    res.status(201).json(poll);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', authRequired, async (req, res) => {
  try {
    const polls = await Poll.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(polls);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Not found' });

    // Aggregate results
    const votes = await Vote.find({ pollId: poll._id });
    const counts = Array(poll.options.length).fill(0);
    votes.forEach(v => { if (counts[v.optionIndex] !== undefined) counts[v.optionIndex]++; });
    res.json({ poll, counts, total: votes.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
