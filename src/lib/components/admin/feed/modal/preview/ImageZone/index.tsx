import { Empty, Image } from "antd";
import dynamic from "next/dynamic";
import { ReactNode, useState } from "react";
import ReactPlayer from "react-player";
import "./styles.css";

const BaseMap = dynamic(() => import("@/lib/components/shared/map"), { ssr: false });
type Props = { actions?: ReactNode; images: string[]; video?: string; position?: { lat: number; lng: number } };

export default function ImageZone({ images, video, position, actions }: Props) {
  const [index, setIndex] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [duration, setDuration] = useState(0);
  const imageUrls = images.filter(url => url.trim());
  const media = [
    ...imageUrls.map(url => ({ type: "image" as const, url })),
    ...(video?.trim() ? [{ type: "video" as const, url: video }] : []),
  ];
  const activeIndex = Math.min(index, Math.max(0, media.length - 1));
  const current = media[activeIndex];
  const select = (next: number) => { setIndex(next); setMapOpen(false); };
  const move = (step: number) => { if (media.length) select((activeIndex + step + media.length) % media.length); };
  const videoTime = Number.isFinite(duration) && duration > 0 ? `${Math.floor(duration / 60)}:${String(Math.floor(duration) % 60).padStart(2, "0")}` : "Video";
  return <section className="feed-gallery" aria-label="Hình ảnh và video bất động sản" tabIndex={0} onKeyDown={event => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1); }
  }}>
    <div className="feed-gallery-stage" data-kind={mapOpen ? "map" : current?.type}>
      {mapOpen ? position ? <BaseMap position={position} /> : <Empty description="Chưa có thông tin vị trí" /> : current?.type === "video" ?
        <ReactPlayer key={current.url} url={current.url} controls width="100%" height="100%" onDuration={setDuration} /> : current ?
          <Image.PreviewGroup items={imageUrls}><Image src={current.url} alt={`Ảnh bất động sản ${activeIndex + 1}`} width="100%" height="100%" preview={{ mask: false }} style={{ objectFit: "contain" }} /></Image.PreviewGroup> :
          <Empty description="Chưa có hình ảnh / video" />}
      {!mapOpen && media.length > 0 && <>
        <button type="button" className="feed-gallery-prev" aria-label="Ảnh hoặc video trước" disabled={media.length < 2} onClick={() => move(-1)}><img src="/images/feed-detail/previous.svg" alt="" /></button>
        <button type="button" className="feed-gallery-next" aria-label="Ảnh hoặc video tiếp theo" disabled={media.length < 2} onClick={() => move(1)}><img src="/images/feed-detail/next.svg" alt="" /></button>
        <span className="feed-gallery-counter" aria-live="polite">{activeIndex + 1} / {media.length}</span>
      </>}
      {!mapOpen && actions}
    </div>
    <div className="feed-gallery-thumbnails" aria-label="Chọn ảnh hoặc video">
      {media.map((item, itemIndex) => <button type="button" key={`${itemIndex}-${item.url}`} className="feed-gallery-thumbnail" aria-label={item.type === "video" ? "Xem video bất động sản" : `Xem ảnh bất động sản ${itemIndex + 1}`} aria-pressed={!mapOpen && activeIndex === itemIndex} onClick={() => select(itemIndex)}>
        {item.type === "image" ? <img src={item.url} alt="" /> : <><video src={item.url} muted preload="metadata" onLoadedMetadata={event => setDuration(event.currentTarget.duration)} /><span>{videoTime}</span></>}
      </button>)}
      <button type="button" className="feed-gallery-map" aria-pressed={mapOpen} onClick={() => setMapOpen(value => !value)}>Bản đồ</button>
    </div>
  </section>;
}
