import type { ListeningSource } from './listening';

/** Dirección pasiva y rótulos del catálogo. El navegador añade su propio origen al activar YouTube. */
export const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com';
const YOUTUBE_STANDARD_ORIGIN = 'https://www.youtube.com';
const standardEmbed = new Set(['FN5oLBXiNvM', 'LFMq0cV107A', 'C9ZYquB3zq0']);
const players = {
  media: (ref: string) => ref,
  youtube: (ref: string) => {
    const [id, query] = ref.split('?');
    const origin = standardEmbed.has(id) ? YOUTUBE_STANDARD_ORIGIN : YOUTUBE_ORIGIN;
    return `${origin}/embed/${id}?enablejsapi=1&autoplay=1&playsinline=1&controls=0&rel=0${query ? '&' + query : ''}`;
  },

};
export const providerNames = { media: 'Audio', youtube: 'YouTube' };
export function embedPresentation({provider, ref, title, artist}: ListeningSource) {
  if (provider === 'local') throw Error('Una pista local no usa un reproductor externo');
  const platform = providerNames[provider];
  return { 'data-platform': platform, 'data-player': players[provider](ref),
    'data-tip-text': `${title} · ${artist}` };
}
