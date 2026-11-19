const express = require('express');
const router = express.Router();
const db = require('./db');

/**
 * GET /api/stats
 * Get global video library statistics
 */
router.get('/stats', (req, res) => {
  try {
    const stats = db.getStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch library statistics'
    });
  }
});

/**
 * GET /api/discovery
 * Get structured sections for the Home/Discovery page
 */
router.get('/discovery', (req, res) => {
  try {
    const sections = db.getDiscoverySections();
    res.json({
      success: true,
      data: sections
    });
  } catch (error) {
    console.error('Error fetching discovery sections:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch discovery content'
    });
  }
});

/**
 * GET /api/videos
 * Paginated, searched, and filtered video catalog
 */
router.get('/videos', (req, res) => {
  try {
    const {
      page = 1,
      limit = 24,
      search = '',
      provider = '',
      username = '',
      sort = 'newest'
    } = req.query;

    const result = db.getVideos({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      search: String(search || ''),
      provider: String(provider || ''),
      username: String(username || ''),
      sort: String(sort || 'newest')
    });

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to query video library'
    });
  }
});

/**
 * GET /api/videos/:id
 * Get single video details with related suggestions
 */
router.get('/videos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid video ID parameter'
      });
    }

    const videoData = db.getVideoById(id);
    if (!videoData) {
      return res.status(404).json({
        success: false,
        error: 'Video not found'
      });
    }

    res.json({
      success: true,
      data: videoData
    });
  } catch (error) {
    console.error(`Error fetching video ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch video details'
    });
  }
});

/**
 * GET /api/providers
 * Get provider list with counts
 */
router.get('/providers', (req, res) => {
  try {
    const stats = db.getStats();
    res.json({
      success: true,
      data: stats.providers
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
