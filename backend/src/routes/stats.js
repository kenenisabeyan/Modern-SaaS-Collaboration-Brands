import express from 'express';
import models from '../database/index.js';
import { getLiveStatsSnapshot } from '../sockets/index.js';

const { User, Room } = models;
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [userCount, roomCount] = await Promise.all([User.count(), Room.count()]);
    const liveStats = getLiveStatsSnapshot();

    res.json({
      success: true,
      data: {
        users: userCount,
        meetings: roomCount,
        minutes: roomCount * 45,
        activeRooms: liveStats.activeRooms,
        activeParticipants: liveStats.activeParticipants,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

export default router;
