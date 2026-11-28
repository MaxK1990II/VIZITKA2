import type { Article } from '../lib/model'

const allowed: Record<string, (url: string) => boolean> = {
  youtube: (url) => url.startsWith('https://www.youtube-nocookie.com/embed/'),
  vk: (url) => url.startsWith('https://vk.com/video_ext.php'),
  rutube: (url) => url.startsWith('https://rutube.ru/play/embed/'),
  tiktok: (url) => url.startsWith('https://www.tiktok.com/embed/'),
  instagram: (url) => url.startsWith('https://www.instagram.com/'),
}

export function VideoFrame({
  video,
  title,
}: {
  video: NonNullable<Article['video']>
  title: string
}) {
  const embed = allowed[video.provider]?.(video.embedUrl) ? video.embedUrl : ''
  if (!embed) {
    return (
      <p className="video-fallback">
        <a href={video.watchUrl} target="_blank" rel="noreferrer">
          Смотреть в источнике
        </a>
      </p>
    )
  }
  return (
    <div className="video-frame">
      <iframe
        src={embed}
        title={title}
        allow="fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  )
}
