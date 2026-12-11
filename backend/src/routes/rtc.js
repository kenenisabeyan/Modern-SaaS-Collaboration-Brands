import express from 'express';
import config from '../config/config.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/rtc/ice-servers
 * Exposes configured STUN/TURN ICE server list cleanly without bundling TURN credentials in client code.
 */
router.get('/ice-servers', optionalAuth, (_req, res) => {
  res.json({
    success: true,
    data: {
      iceServers: config.rtc.iceServers,
    },
  });
});

export default router;
