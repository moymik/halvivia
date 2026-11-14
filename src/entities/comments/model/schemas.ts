import { z } from 'zod';

export const CommentEntityTypeSchema = z.enum(['film', 'book', 'game']);

export const CreateCommentSchema = z
  .object({
    content: z.string().max(5000),
    imageUrl: z.string().startsWith('/comments/').nullable().optional(),

    entityType: CommentEntityTypeSchema,
    entityId: z.string().uuid(),

    parentId: z.string().uuid().nullable().optional(),
  })
  .superRefine(({ content, imageUrl }, ctx) => {
    if (content.trim().length < 2 && !imageUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['content'],
        message: 'Комментарий должен содержать текст или изображение',
      });
    }
  });
