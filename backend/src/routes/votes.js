import { Router } from 'express';
import { Poll } from '../models/Poll.js';
import { Vote } from '../models/Vote.js';
import { getOptionalUser } from '../middleware/auth.js';

const router = Router();

router.post('/:id/vote', getOptionalUser, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Not found' });
    const { optionIndex } = req.body;
    if (typeof optionIndex !== 'number' || optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: 'Invalid option' });
    }

    const anonId = String(req.header('x-anon-id') || '').trim();
    const voterKey = req.user?.id || (anonId ? `anon:${anonId}` : null);
    if (!voterKey) return res.status(400).json({ message: 'Missing anon id' });

    try {
      const vote = await Vote.create({ pollId: poll._id, userId: req.user?.id || null, voterKey, optionIndex });
      // Emit socket update
      req.app.get('io').to(String(poll._id)).emit('pollUpdated', { pollId: String(poll._id) });
      res.status(201).json({ message: 'Vote recorded', voteId: vote._id });
    } catch (e) {
      if (e.code === 11000) return res.status(400).json({ message: 'You have already voted' });
      throw e;
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
