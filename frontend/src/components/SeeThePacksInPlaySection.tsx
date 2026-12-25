import { getPublicVideos } from '@/lib/serverApi';
import { PlayVideoCarousel, type PlayVideoItem } from './PlayVideoCarousel';

export async function SeeThePacksInPlaySection() {
  const videos = (await getPublicVideos()) as PlayVideoItem[];

  if (videos.length === 0) {
    return null;
  }

  return <PlayVideoCarousel videos={videos} />;
}
