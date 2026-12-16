import type {
  CommentInput,
  ContentKind,
  NoteInput,
  PostInput,
  PostListQuery,
  ReportReason,
} from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';

export interface Range {
  page: number;
  pageSize: number;
}
const toRange = ({ page, pageSize }: Range) => ({ skip: (page - 1) * pageSize, take: pageSize });

/**
 * What members may read. Every query of this file starts from here, so hidden content cannot slip
 * out through a new one. Notes disappear together with an archived book.
 */
const visiblePost = {
  hiddenAt: null,
  OR: [{ bookId: null }, { book: { status: 'PUBLISHED' } }],
} satisfies Prisma.PostWhereInput;
const visibleComment = { hiddenAt: null, post: visiblePost } satisfies Prisma.CommentWhereInput;

const authorSelect = {
  id: true,
  role: true,
  profile: { select: { displayName: true, isPublic: true } },
} satisfies Prisma.UserSelect;
export type AuthorRow = Prisma.UserGetPayload<{ select: typeof authorSelect }>;

const postSelect = (viewerId: string) =>
  ({
    id: true,
    topic: true,
    chapter: true,
    title: true,
    body: true,
    tags: true,
    createdAt: true,
    editedAt: true,
    author: { select: authorSelect },
    book: { select: { slug: true, title: true } },
    likes: { where: { userId: viewerId }, select: { id: true } },
    _count: { select: { likes: true, comments: { where: { hiddenAt: null } } } },
  }) satisfies Prisma.PostSelect;
export type PostRow = Prisma.PostGetPayload<{ select: ReturnType<typeof postSelect> }>;

const commentSelect = (viewerId: string) =>
  ({
    id: true,
    postId: true,
    body: true,
    createdAt: true,
    author: { select: authorSelect },
    likes: { where: { userId: viewerId }, select: { id: true } },
    _count: { select: { likes: true } },
  }) satisfies Prisma.CommentSelect;
export type CommentRow = Prisma.CommentGetPayload<{ select: ReturnType<typeof commentSelect> }>;

const target = (kind: ContentKind, id: string) =>
  kind === 'posts' ? { postId: id } : { commentId: id };

/** A post as one text, for reports. */
export const joinText = ({ title, body }: { title: string; body: string }) =>
  title ? `${title}\n\n${body}` : body;

export function createCommunityRepository(db: Db) {
  const listPosts = (
    where: Prisma.PostWhereInput,
    viewerId: string,
    range: Range,
    orderBy: Prisma.PostOrderByWithRelationInput[] = [{ createdAt: 'desc' }, { id: 'desc' }],
  ) => {
    const visible = { AND: [visiblePost, where] };
    return db.$transaction([
      db.post.findMany({
        where: visible,
        select: postSelect(viewerId),
        orderBy,
        ...toRange(range),
      }),
      db.post.count({ where: visible }),
    ]);
  };

  return {
    countByTopic: () =>
      db.post.groupBy({
        by: ['topic'],
        where: { ...visiblePost, topic: { not: null } },
        _count: true,
      }),

    listBoard: ({ search, topic, tag, sort, ...range }: PostListQuery, viewerId: string) =>
      listPosts(
        {
          topic: topic ?? { not: null },
          tags: tag ? { has: tag } : undefined,
          OR: search
            ? [
                { title: { contains: search, mode: 'insensitive' } },
                { body: { contains: search, mode: 'insensitive' } },
              ]
            : undefined,
        },
        viewerId,
        range,
        sort === 'active' ? [{ lastActivityAt: 'desc' }, { id: 'desc' }] : undefined,
      ),

    listNotes: (bookId: string, viewerId: string, range: Range) =>
      listPosts({ bookId }, viewerId, range),

    listByAuthor: (authorId: string, viewerId: string, range: Range) =>
      listPosts({ authorId }, viewerId, range),

    findPost: (id: string, viewerId: string) =>
      db.post.findFirst({ where: { id, ...visiblePost }, select: postSelect(viewerId) }),

    /** The chapters of a book that takes notes. */
    findBook: (id: string) =>
      db.book.findFirst({ where: { id, status: 'PUBLISHED' }, select: { chapters: true } }),

    hasSamePost: async (
      authorId: string,
      { title, body }: { title: string; body: string },
      since: Date,
    ) => (await db.post.count({ where: { authorId, title, body, createdAt: { gt: since } } })) > 0,

    createPost: (authorId: string, input: PostInput) =>
      db.post.create({ data: { ...input, authorId }, select: postSelect(authorId) }),

    createNote: (authorId: string, bookId: string, input: NoteInput) =>
      db.post.create({ data: { ...input, bookId, authorId }, select: postSelect(authorId) }),

    /** Only the author's own posts on a board. Notes are short enough to write again. */
    updatePost: async (id: string, authorId: string, input: PostInput) =>
      (
        await db.post.updateMany({
          where: { id, authorId, topic: { not: null }, ...visiblePost },
          data: { ...input, editedAt: new Date() },
        })
      ).count > 0,

    removePost: async (id: string, authorId: string) =>
      (await db.post.deleteMany({ where: { id, authorId, ...visiblePost } })).count > 0,

    listComments(postId: string, viewerId: string, range: Range) {
      const where = { postId, ...visibleComment };
      return db.$transaction([
        db.comment.findMany({
          where,
          select: commentSelect(viewerId),
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          ...toRange(range),
        }),
        db.comment.count({ where }),
      ]);
    },

    hasSameComment: async (authorId: string, postId: string, body: string, since: Date) =>
      (await db.comment.count({ where: { authorId, postId, body, createdAt: { gt: since } } })) > 0,

    async createComment(authorId: string, postId: string, { body }: CommentInput) {
      const [comment] = await db.$transaction([
        db.comment.create({ data: { authorId, postId, body }, select: commentSelect(authorId) }),
        db.post.update({ where: { id: postId }, data: { lastActivityAt: new Date() } }),
      ]);
      return comment;
    },

    removeComment: async (id: string, authorId: string) =>
      (await db.comment.deleteMany({ where: { id, authorId, ...visibleComment } })).count > 0,

    /** Whom to tell about a new comment, and what it belongs to. */
    findThread: (id: string) =>
      db.post.findFirst({
        where: { id, ...visiblePost },
        select: { authorId: true, title: true, book: { select: { title: true } } },
      }),

    /** The author and the text of something members can see. */
    async findContent(kind: ContentKind, id: string) {
      if (kind === 'posts') {
        const post = await db.post.findFirst({
          where: { id, ...visiblePost },
          select: { authorId: true, title: true, body: true },
        });
        return post && { authorId: post.authorId, text: joinText(post) };
      }
      const comment = await db.comment.findFirst({
        where: { id, ...visibleComment },
        select: { authorId: true, body: true },
      });
      return comment && { authorId: comment.authorId, text: comment.body };
    },

    addLike: (userId: string, kind: ContentKind, id: string) =>
      db.like.createMany({ data: { userId, ...target(kind, id) }, skipDuplicates: true }),

    removeLike: (userId: string, kind: ContentKind, id: string) =>
      db.like.deleteMany({ where: { userId, ...target(kind, id) } }),

    /** A second report by the same person about the same content changes nothing. */
    addReport: (
      reporterId: string,
      kind: ContentKind,
      id: string,
      data: { authorId: string; text: string; reason: ReportReason; details: string },
    ) =>
      db.report.createMany({
        data: { ...data, reporterId, ...target(kind, id) },
        skipDuplicates: true,
      }),

    findMember: (id: string) =>
      db.user.findFirst({
        where: { id, status: 'ACTIVE' },
        select: {
          id: true,
          role: true,
          createdAt: true,
          profile: { select: { displayName: true, isPublic: true, about: true } },
        },
      }),
  };
}

export type CommunityRepository = ReturnType<typeof createCommunityRepository>;
