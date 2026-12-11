import Joi from 'joi';

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }
    
    next();
  };
};

export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(255).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const CUSTOM_ROOM_ID_REGEX = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,48}[a-z0-9]$/;
const RESERVED_ROOM_IDS = new Set(['my-rooms']);

export const createRoomSchema = Joi.object({
  roomId: Joi.string()
    .trim()
    .lowercase()
    .pattern(CUSTOM_ROOM_ID_REGEX)
    .invalid(...RESERVED_ROOM_IDS)
    .optional()
    .allow('', null)
    .messages({
      'string.pattern.base': 'Room ID must be 3-50 lowercase letters, numbers, or single hyphens.',
      'any.invalid': 'That room ID is reserved. Please choose another name.',
    }),
  title: Joi.string().trim().max(100).optional().allow('', null),
});

export const updateProfileSchema = Joi.object({
  username: Joi.string().trim().min(3).max(50).required(),
  bio: Joi.string().trim().max(500).allow('').optional(),
});

export const upgradePlanSchema = Joi.object({
  plan: Joi.string().trim().valid('Free', 'Pro', 'Enterprise', 'free', 'pro', 'enterprise').required(),
});
