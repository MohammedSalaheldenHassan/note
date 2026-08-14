import z from 'zod';

const createProfileSchema = z.object({
  userName: z.string().min(1, 'userName is required'),
  profileImage: z.string().optional(),
  Bio: z.string().min(1, 'Bio is required'),
});

const updateProfileSchema = z.object({
  userName: z.string().min(1).optional(),
  profileImage: z.string().optional(),
  Bio: z.string().min(1).optional(),
});

export { createProfileSchema, updateProfileSchema };
