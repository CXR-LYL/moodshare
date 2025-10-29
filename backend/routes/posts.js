const express = require('express');
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const router = express.Router();

// Helper: today in YYYY-MM-DD
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// Create post (authenticated) -- now enforces one post per user per dateFor
router.post('/', auth, async (req, res) => {
  try {
    let { mood, text, song, dateFor } = req.body;
    if (!mood) return res.status(400).json({ message: 'Mood required' });

    dateFor = dateFor || todayStr();

    // Check if the user already has a post for this date
    const existing = await Post.findOne({ author: req.user.userId, dateFor });
    if (existing) {
      return res.status(409).json({ message: '今日已发布心情（每天仅允许一条）。若要修改，请访问个人主页编辑。', existing });
    }

    const newPost = new Post({
      author: req.user.userId,
      mood,
      text,
      song,
      dateFor
    });
    await newPost.save();
    // populate author username for response
    await newPost.populate('author', 'username');
    res.status(201).json(newPost);
  } catch (err) {
    console.error('Create post error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get feed - latest posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('author', 'username');
    res.json(posts);
  } catch (err) {
    console.error('Get feed error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's post for a given date (authenticated)
router.get('/mine', auth, async (req, res) => {
  try {
    const dateQuery = req.query.date || todayStr();
    const post = await Post.findOne({ author: req.user.userId, dateFor: dateQuery }).populate('author', 'username');
    if (!post) return res.status(404).json({ message: '未找到当天的帖子' });
    res.json(post);
  } catch (err) {
    console.error('Get mine error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
