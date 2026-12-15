import { describe, expect, it } from 'vitest';
import { courseListQuerySchema, lessonInputSchema, parseVideoUrl } from './index.ts';

describe('parseVideoUrl', () => {
  const youtube = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ';
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10', youtube],
    ['https://youtu.be/dQw4w9WgXcQ?si=abc', youtube],
    ['https://m.youtube.com/shorts/dQw4w9WgXcQ', youtube],
    ['https://vimeo.com/123456789', 'https://player.vimeo.com/video/123456789'],
  ])('accepts %s', (url, embed) => expect(parseVideoUrl(url)).toBe(embed));

  it.each([
    'javascript:alert(1)',
    'http://youtu.be/dQw4w9WgXcQ',
    'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v="><script>',
    'https://example.com/video.mp4',
    'not a link',
  ])('rejects %s', (url) => expect(parseVideoUrl(url)).toBeUndefined());
});

describe('lessonInputSchema', () => {
  const lesson = {
    title: 'Intro',
    content: 'Text',
    videoUrl: '',
    task: '',
    isAssignment: false,
    dueWeek: null,
    materials: [],
    durationMinutes: 5,
  };
  it('needs text or a video', () => {
    expect(lessonInputSchema.safeParse(lesson).success).toBe(true);
    const empty = lessonInputSchema.safeParse({ ...lesson, content: '  ' });
    expect(empty.error?.issues[0]?.path).toEqual(['content']);
    const video = { ...lesson, content: '', videoUrl: 'https://vimeo.com/123456789' };
    expect(lessonInputSchema.safeParse(video).success).toBe(true);
  });

  it('needs a task to hand in, and forgets the week of one that is not', () => {
    const assignment = { ...lesson, isAssignment: true, dueWeek: 2 };
    expect(lessonInputSchema.safeParse(assignment).error?.issues[0]?.path).toEqual(['task']);
    const complete = { ...assignment, task: 'Draw a grid.' };
    expect(lessonInputSchema.parse(complete).dueWeek).toBe(2);
    expect(lessonInputSchema.parse({ ...complete, isAssignment: false }).dueWeek).toBeNull();
  });

  it('accepts only complete links as materials', () => {
    const withUrl = (url: string) => ({ ...lesson, materials: [{ title: 'Guide', url }] });
    expect(lessonInputSchema.safeParse(withUrl('https://example.com/a.pdf')).success).toBe(true);
    for (const url of ['', 'javascript:alert(1)', 'http://example.com']) {
      expect(lessonInputSchema.safeParse(withUrl(url)).success).toBe(false);
    }
  });
});

it('the catalogue query has defaults and treats an empty search as none', () => {
  expect(courseListQuerySchema.parse({ search: ' ' })).toEqual({
    page: 1,
    pageSize: 12,
    sort: 'newest',
  });
  expect(courseListQuerySchema.safeParse({ level: 'EXPERT' }).success).toBe(false);
});
