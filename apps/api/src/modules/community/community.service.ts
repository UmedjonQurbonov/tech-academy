import type {
  Comment,
  CommentInput,
  ContentKind,
  Member,
  NoteInput,
  Paginated,
  Post,
  PostAuthor,
  PostInput,
  PostListQuery,
  ReportInput,
  TopicSummary,
} from '@wta/shared';
import { POST_TOPICS } from '@wta/shared';
import { conflict, invalid, notFound } from '../../lib/errors.ts';
import type { Notify } from '../notifications/notifications.service.ts';
import type {
  AuthorRow,
  CommentRow,
  CommunityRepository,
  PostRow,
  Range,
} from './community.repository.ts';

const REPEAT_MS = 3_600_000;

const toAuthor = ({ id, role, profile }: AuthorRow, viewerId: string): PostAuthor => ({
  id: profile?.isPublic || id === viewerId ? id : null,
  name: profile?.displayName ?? '',
  role,
});

const toPost = (
  { author, likes, _count, createdAt, editedAt, ...post }: PostRow,
  viewerId: string,
): Post => ({
  ...post,
  author: toAuthor(author, viewerId),
  createdAt: createdAt.toISOString(),
  editedAt: editedAt?.toISOString() ?? null,
  likeCount: _count.likes,
  commentCount: _count.comments,
  liked: likes.length > 0,
  isMine: author.id === viewerId,
});

const toComment = (
  { author, likes, _count, createdAt, ...comment }: CommentRow,
  viewerId: string,
): Comment => ({
  ...comment,
  author: toAuthor(author, viewerId),
  createdAt: createdAt.toISOString(),
  likeCount: _count.likes,
  liked: likes.length > 0,
  isMine: author.id === viewerId,
});

export function createCommunityService(repository: CommunityRepository, notify: Notify) {
  const toPosts = (
    [posts, total]: [PostRow[], number],
    { page, pageSize }: Range,
    viewerId: string,
  ): Paginated<Post> => ({
    items: posts.map((post) => toPost(post, viewerId)),
    page,
    pageSize,
    total,
  });

  async function getPost(viewerId: string, postId: string): Promise<Post> {
    const post = await repository.findPost(postId, viewerId);
    if (!post) throw notFound('Post');
    return toPost(post, viewerId);
  }

  async function findContent(kind: ContentKind, id: string) {
    const content = await repository.findContent(kind, id);
    if (!content) throw notFound(kind === 'posts' ? 'Post' : 'Comment');
    return content;
  }

  async function findBook(bookId: string) {
    const book = await repository.findBook(bookId);
    if (!book) throw notFound('Book');
    return book;
  }

  async function getMember(viewerId: string, memberId: string): Promise<Member> {
    const member = await repository.findMember(memberId);
    const isPublic = member?.profile?.isPublic ?? false;
    if (!member || (!isPublic && memberId !== viewerId)) throw notFound('Member');
    return {
      id: member.id,
      name: member.profile?.displayName ?? '',
      role: member.role,
      about: member.profile?.about ?? '',
      joinedAt: member.createdAt.toISOString(),
      isPublic,
    };
  }

  /** Stops a double click as well as the simplest spam. */
  const refuseRepeat = (repeated: boolean) => {
    if (repeated) throw conflict('You have already posted this.');
  };
  const recently = () => new Date(Date.now() - REPEAT_MS);

  return {
    getPost,
    getMember,

    /** The only numbers about the community that visitors without an account see. */
    async listTopics(): Promise<TopicSummary[]> {
      const counts = new Map(
        (await repository.countByTopic()).map(({ topic, _count }) => [topic, _count]),
      );
      return POST_TOPICS.map((topic) => ({ topic, postCount: counts.get(topic) ?? 0 }));
    },

    list: async (viewerId: string, query: PostListQuery) =>
      toPosts(await repository.listBoard(query, viewerId), query, viewerId),

    listMine: async (userId: string, range: Range) =>
      toPosts(await repository.listByAuthor(userId, userId, range), range, userId),

    async listByMember(viewerId: string, memberId: string, range: Range): Promise<Paginated<Post>> {
      await getMember(viewerId, memberId);
      return toPosts(await repository.listByAuthor(memberId, viewerId, range), range, viewerId);
    },

    async listNotes(viewerId: string, bookId: string, range: Range): Promise<Paginated<Post>> {
      await findBook(bookId);
      return toPosts(await repository.listNotes(bookId, viewerId, range), range, viewerId);
    },

    async createPost(userId: string, input: PostInput): Promise<Post> {
      refuseRepeat(await repository.hasSamePost(userId, input, recently()));
      return toPost(await repository.createPost(userId, input), userId);
    },

    async createNote(userId: string, bookId: string, input: NoteInput): Promise<Post> {
      const { chapters } = await findBook(bookId);
      if (input.chapter !== null && input.chapter > chapters) {
        throw invalid('chapter', `This book has ${chapters} chapters.`);
      }
      const note = { title: '', body: input.body };
      refuseRepeat(await repository.hasSamePost(userId, note, recently()));
      return toPost(await repository.createNote(userId, bookId, input), userId);
    },

    async updatePost(userId: string, postId: string, input: PostInput): Promise<Post> {
      if (!(await repository.updatePost(postId, userId, input))) throw notFound('Post');
      return getPost(userId, postId);
    },

    async removePost(userId: string, postId: string): Promise<void> {
      if (!(await repository.removePost(postId, userId))) throw notFound('Post');
    },

    async listComments(
      viewerId: string,
      postId: string,
      range: Range,
    ): Promise<Paginated<Comment>> {
      await findContent('posts', postId);
      const [comments, total] = await repository.listComments(postId, viewerId, range);
      const items = comments.map((comment) => toComment(comment, viewerId));
      return { items, page: range.page, pageSize: range.pageSize, total };
    },

    async createComment(userId: string, postId: string, input: CommentInput): Promise<Comment> {
      const post = await repository.findThread(postId);
      if (!post) throw notFound('Post');
      refuseRepeat(await repository.hasSameComment(userId, postId, input.body, recently()));
      const comment = await repository.createComment(userId, postId, input);
      if (post.authorId !== userId) {
        await notify([post.authorId], {
          type: 'POST_COMMENTED',
          subject: post.book?.title ?? post.title,
          link: `/community/posts/${postId}`,
        });
      }
      return toComment(comment, userId);
    },

    async removeComment(userId: string, commentId: string): Promise<void> {
      if (!(await repository.removeComment(commentId, userId))) throw notFound('Comment');
    },

    async like(userId: string, kind: ContentKind, id: string): Promise<void> {
      await findContent(kind, id);
      await repository.addLike(userId, kind, id);
    },

    async unlike(userId: string, kind: ContentKind, id: string): Promise<void> {
      await repository.removeLike(userId, kind, id);
    },

    async report(userId: string, { kind, id, reason, details }: ReportInput): Promise<void> {
      const { authorId, text } = await findContent(kind, id);
      if (authorId === userId) throw conflict('This is your own text. You can delete it.');
      await repository.addReport(userId, kind, id, { authorId, text, reason, details });
    },
  };
}

export type CommunityService = ReturnType<typeof createCommunityService>;
