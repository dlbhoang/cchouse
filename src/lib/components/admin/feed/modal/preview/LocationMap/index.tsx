import dynamic from "next/dynamic";
import { Empty } from "antd";
import type { IFeedResponse } from "@/services/api/feed/IFeed";
import { hasMapCoordinates } from "@/lib/core/utils/map-coordinates";

const ListingMap = dynamic(() => import("./map"), { ssr: false });
export default function FeedLocationMap({ data }: { data: IFeedResponse }) {
  return <section className="feed-location" aria-label="Bản đồ vị trí BĐS">
    <h3>Bản đồ vị trí BĐS</h3>
    <div className="feed-location-body">{hasMapCoordinates(data.Property)
      ? <ListingMap key={`${data.Id}-${data.Property.Lat}-${data.Property.Lng}`} data={data} position={{lat: data.Property.Lat, lng: data.Property.Lng}} />
      : <div className="feed-location-empty"><Empty description="Chưa có thông tin vị trí" /></div>}
    </div>
  </section>;
}
