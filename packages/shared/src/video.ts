/**
 * Turns a YouTube or Vimeo link into the address of its embedded player. Anything else is
 * undefined: only these two sites are allowed in frames by the Content-Security-Policy.
 */
export function parseVideoUrl(value: string): string | undefined {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:') return undefined;
  const host = url.hostname.replace(/^(www|m)\./, '');
  const path = url.pathname.split('/').filter(Boolean);

  let youtubeId: string | null | undefined;
  if (host === 'youtu.be') youtubeId = path[0];
  if (host === 'youtube.com') {
    youtubeId = path[0] === 'watch' ? url.searchParams.get('v') : path[1];
  }
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
    return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
  }
  if (host === 'vimeo.com' && /^\d{6,12}$/.test(path[0] ?? '')) {
    return `https://player.vimeo.com/video/${path[0]}`;
  }
  return undefined;
}
