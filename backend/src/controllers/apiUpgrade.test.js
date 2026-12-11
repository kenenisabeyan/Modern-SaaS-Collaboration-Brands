import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import '../database/index.js';
import sequelize from '../database/sequelize.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Message from '../models/Message.js';
import { getMe, updateProfile, upgradePlan, changePassword } from './authController.js';
import { createRoom, planMaxParticipants } from './roomController.js';
import { createRoomSchema, updateProfileSchema, upgradePlanSchema } from '../middleware/validation.js';
import { normalizeReaction, canAdmitMore, getLiveStatsSnapshot } from '../sockets/index.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import config from '../config/config.js';

function createMockRes() {
  const headers = {};
  const res = {
    statusCode: 200,
    body: null,
    headers,
    setHeader(name, value) {
      headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('API Action Upgrades (Profile, Plan, Custom Rooms)', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await Message.destroy({ where: {} }).catch(() => {});
    await Room.destroy({ where: {} }).catch(() => {});
    await User.destroy({ where: {} });
  });

  describe('Validation Schemas', () => {
    it('accepts both auto-generated and custom room slugs', () => {
      expect(createRoomSchema.validate({ roomId: 'abc-defg-hij' }).error).toBeUndefined();
      expect(createRoomSchema.validate({ roomId: 'design-crit-q1', title: 'Design Crit' }).error).toBeUndefined();
      expect(createRoomSchema.validate({ roomId: 'kenenisa-room' }).error).toBeUndefined();
      expect(createRoomSchema.validate({ roomId: 'my-rooms' }).error).toBeDefined();
      expect(createRoomSchema.validate({ roomId: 'bad--slug' }).error).toBeDefined();
      expect(createRoomSchema.validate({ roomId: '-leading' }).error).toBeDefined();
    });

    it('validates updateProfile and upgradePlan schemas', () => {
      expect(updateProfileSchema.validate({ username: 'ken_host' }).error).toBeUndefined();
      expect(updateProfileSchema.validate({ username: 'ken_host', bio: 'Seminar instructor' }).error).toBeUndefined();
      expect(updateProfileSchema.validate({ username: 'ab' }).error).toBeDefined();
      expect(upgradePlanSchema.validate({ plan: 'Pro' }).error).toBeUndefined();
      expect(upgradePlanSchema.validate({ plan: 'invalid-tier' }).error).toBeDefined();
    });
  });

  describe('Auth Profile & Plan Actions', () => {
    it('updates username via updateProfile and rejects duplicates', async () => {
      const user1 = await User.create({
        username: 'hostone',
        email: 'hostone@example.com',
        password: 'password123',
      });
      await User.create({
        username: 'hosttwo',
        email: 'hosttwo@example.com',
        password: 'password123',
      });

      const resOk = createMockRes();
      await updateProfile(
        { user: user1, body: { username: 'hostone-updated' } },
        resOk,
        (err) => { throw err; }
      );
      expect(resOk.statusCode).toBe(200);
      expect(resOk.body.success).toBe(true);
      expect(resOk.body.data.username).toBe('hostone-updated');

      const resConflict = createMockRes();
      await updateProfile(
        { user: user1, body: { username: 'hosttwo' } },
        resConflict,
        (err) => { throw err; }
      );
      expect(resConflict.statusCode).toBe(409);
      expect(resConflict.body.success).toBe(false);
    });

    it('persists profile bio even when username stays unchanged and returns it from getMe', async () => {
      const user = await User.create({
        username: 'biouser',
        email: 'biouser@example.com',
        password: 'password123',
      });

      const updateRes = createMockRes();
      await updateProfile(
        { user, body: { username: 'biouser', bio: 'Leading weekly WebRTC seminars.' } },
        updateRes,
        (err) => { throw err; }
      );
      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.data.bio).toBe('Leading weekly WebRTC seminars.');

      const reloaded = await User.findByPk(user.id);
      const meRes = createMockRes();
      await getMe(
        { user: reloaded },
        meRes,
        (err) => { throw err; }
      );
      expect(meRes.body.data.bio).toBe('Leading weekly WebRTC seminars.');
    });

    it('supports OAuth users with null password and blocks direct password change', async () => {
      const oauthUser = await User.create({
        username: 'oauth_host',
        email: 'oauth@example.com',
        googleId: 'google-oauth-123',
        avatar: 'https://example.com/avatar.png',
        password: null,
      });

      expect(oauthUser.password).toBeNull();

      const res = createMockRes();
      await changePassword(
        { user: oauthUser, body: { currentPassword: '', newPassword: 'newpassword123' } },
        res,
        (err) => { throw err; }
      );
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('upgrades user plan and returns formatted plan in getMe', async () => {
      const user = await User.create({
        username: 'planuser',
        email: 'plan@example.com',
        password: 'password123',
      });

      const upgradeRes = createMockRes();
      await upgradePlan(
        { user, body: { plan: 'pro' } },
        upgradeRes,
        (err) => { throw err; }
      );
      expect(upgradeRes.statusCode).toBe(200);
      expect(upgradeRes.body.data.plan).toBe('Pro');

      const reloaded = await User.findByPk(user.id);
      const meRes = createMockRes();
      await getMe(
        { user: reloaded },
        meRes,
        (err) => { throw err; }
      );
      expect(meRes.body.data.plan).toBe('Pro');
    });
  });

  describe('Custom Room Creation Action', () => {
    it('reuses own existing custom room cleanly', async () => {
      const user = await User.create({
        username: 'roomowner',
        email: 'roomowner@example.com',
        password: 'password123',
      });

      const createRes = createMockRes();
      await createRoom(
        { user, body: { roomId: 'Design-Crit-Q1', title: 'Q1 Design Review' } },
        createRes,
        (err) => { throw err; }
      );
      expect(createRes.statusCode).toBe(201);
      expect(createRes.body.success).toBe(true);
      expect(createRes.body.data.roomId).toBe('design-crit-q1');
      expect(createRes.body.data.title).toBe('Q1 Design Review');

      const reuseRes = createMockRes();
      await createRoom(
        { user, body: { roomId: 'design-crit-q1' } },
        reuseRes,
        (err) => { throw err; }
      );
      expect(reuseRes.statusCode).toBe(200);
      expect(reuseRes.body.data.created).toBe(false);
    });

    it('sanitizes room reactions strictly to allowed emojis', () => {
      expect(normalizeReaction('👍')).toBe('👍');
      expect(normalizeReaction(' 🎉 ')).toBe('🎉');
      expect(normalizeReaction('<script>alert(1)</script>')).toBeNull();
      expect(normalizeReaction('')).toBeNull();
    });

    it('derives room participant limits from subscription tiers and enforces capacity', async () => {
      expect(planMaxParticipants('free')).toBe(10);
      expect(planMaxParticipants('Pro')).toBe(100);
      expect(planMaxParticipants('Enterprise')).toBe(1000);
      expect(planMaxParticipants('')).toBe(50);

      expect(canAdmitMore(9, 10)).toBe(true);
      expect(canAdmitMore(10, 10)).toBe(false);

      const snapshot = getLiveStatsSnapshot();
      expect(typeof snapshot.activeRooms).toBe('number');
      expect(typeof snapshot.activeParticipants).toBe('number');

      const proUser = await User.create({
        username: 'prohost',
        email: 'prohost@example.com',
        password: 'password123',
        plan: 'Pro',
      });
      const res = createMockRes();
      await createRoom(
        { user: proUser, body: { roomId: 'pro-tier-cap-test' } },
        res,
        (err) => { throw err; }
      );
      expect(res.statusCode).toBe(201);
      expect(res.body.data.maxParticipants).toBe(100);
    });

    it('enforces auth rate limits and provides default RTC ICE config', () => {
      expect(Array.isArray(config.rtc.iceServers)).toBe(true);
      expect(config.rtc.iceServers.length).toBeGreaterThan(0);

      const limiter = createRateLimiter({ windowMs: 60_000, max: 2, message: 'Slow down' });
      const req = { ip: '127.0.0.99', baseUrl: '/api/auth', path: '/login', headers: {} };

      let nextCalls = 0;
      const res1 = createMockRes();
      limiter(req, res1, () => { nextCalls += 1; });
      const res2 = createMockRes();
      limiter(req, res2, () => { nextCalls += 1; });
      const res3 = createMockRes();
      limiter(req, res3, () => { nextCalls += 1; });

      expect(nextCalls).toBe(2);
      expect(res2.headers['X-RateLimit-Remaining']).toBe('0');
      expect(res3.statusCode).toBe(429);
      expect(res3.body.code).toBe('RATE_LIMITED');
      expect(res3.headers['Retry-After']).toBeDefined();
    });
  });
});
