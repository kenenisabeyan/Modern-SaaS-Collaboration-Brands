import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import '../database/index.js';
import sequelize from '../database/sequelize.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Message from '../models/Message.js';
import { getMe, updateProfile, upgradePlan } from './authController.js';
import { createRoom } from './roomController.js';
import { createRoomSchema, updateProfileSchema, upgradePlanSchema } from '../middleware/validation.js';
import { normalizeReaction } from '../sockets/index.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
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
  });
});
