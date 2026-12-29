import { Fragment, useEffect, useState } from 'react';
import {
  CircleMarker,
  Pane,
  Polygon,
  Rectangle,
  Tooltip,
  useMap,
} from 'react-leaflet';
import shapes from './archipelagos.json';

type Point = [number, number];
type Area = { hull: Point[]; outer: Point[]; shapes: Point[][] };
type Island = [name: string, lat: number, lng: number];

const ARCHIPELAGOS: {
  name: string;
  /** Đường bao minh hoạ, không phải đường cơ sở chính thức; hình đảo và rạn rút gọn từ OpenStreetMap. */
  area: Area;
  /** Tên đặt xen kẽ trái, phải theo thứ tự để hai đảo gần nhau không đè chữ. */
  islands: Island[];
  /** Vùng biển che tên và đường ranh của nền OSM; không chạm Hải Nam, Palawan, Borneo. */
  cover: [[number, number], [number, number]];
}[] = [
  {
    name: 'Quần đảo Hoàng Sa',
    area: shapes.hoangSa as unknown as Area,
    islands: [
      ['Phú Lâm', 16.83, 112.33],
      ['Linh Côn', 16.67, 112.72],
      ['Hoàng Sa', 16.54, 111.6],
      ['Quang Hòa', 16.45, 111.71],
      ['Tri Tôn', 15.78, 111.2],
    ],
    cover: [
      [14.9, 110.6],
      [17.9, 115.7],
    ],
  },
  {
    name: 'Quần đảo Trường Sa',
    area: shapes.truongSa as unknown as Area,
    islands: [
      ['Song Tử Tây', 11.43, 114.33],
      ['Thị Tứ', 11.05, 114.28],
      ['Ba Bình', 10.38, 114.37],
      ['Nam Yết', 10.18, 114.37],
      ['Sinh Tồn', 9.89, 114.33],
      ['Đá Tây', 8.86, 112.22],
      ['Trường Sa', 8.64, 111.92],
      ['An Bang', 7.89, 112.92],
    ],
    cover: [
      [7.2, 111.2],
      [12, 116.4],
    ],
  },
];

const ISLAND_NAME_ZOOM = 7;

/** Giữa cạnh trên của đường bao. */
const labelPosition = ({ outer }: Area): Point => {
  const lngs = outer.map(([, lng]) => lng);
  return [
    Math.max(...outer.map(([lat]) => lat)),
    (Math.min(...lngs) + Math.max(...lngs)) / 2,
  ];
};

/** Màu biển của nền OSM. */
const seaFill = { stroke: false, fillColor: '#aad3df', fillOpacity: 1 };

/** coverBasemap: bật khi bản đồ hiện nguyên nền OSM, vì nền ghi tên Trung Quốc (西沙区, 南沙区). */
const Archipelagos = ({ coverBasemap = false }: { coverBasemap?: boolean }) => {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useEffect(() => {
    const update = () => setZoom(map.getZoom());
    map.on('zoomend', update);
    update();
    return () => {
      map.off('zoomend', update);
    };
  }, [map]);

  return (
    <>
      {coverBasemap && (
        // 250: trên ô nền (200), dưới ranh giới và ghim (400 trở lên)
        <Pane name="archipelago-cover" style={{ zIndex: 250 }}>
          {ARCHIPELAGOS.map(({ name, cover, area }) => (
            <Fragment key={name}>
              <Rectangle
                bounds={cover}
                interactive={false}
                pathOptions={seaFill}
              />
              <Polygon
                positions={area.outer}
                interactive={false}
                pathOptions={seaFill}
              />
            </Fragment>
          ))}
        </Pane>
      )}
      {ARCHIPELAGOS.map(({ name, area, islands }) => (
        <Fragment key={name}>
          <Polygon
            positions={area.outer}
            interactive={false}
            pathOptions={{ color: '#2563eb', weight: 1.5, fill: false }}
          />
          <Polygon
            positions={area.hull}
            interactive={false}
            pathOptions={{
              color: '#dc2626',
              weight: 2,
              fillColor: '#60a5fa',
              fillOpacity: 0.2,
            }}
          >
            <Tooltip
              position={labelPosition(area)}
              permanent
              direction="top"
              opacity={1}
              className="admin-map-archipelago-label"
            >
              <strong style={{ fontSize: 14, color: '#075b68' }}>
                {name} (Việt Nam)
              </strong>
            </Tooltip>
          </Polygon>
          <Polygon
            positions={area.shapes.map((ring) => [ring])}
            interactive={false}
            pathOptions={{
              color: '#1d4ed8',
              weight: 1.5,
              fillColor: '#1d4ed8',
              fillOpacity: 0.9,
            }}
          />
          {area.hull.map((point) => (
            <CircleMarker
              key={point.join()}
              center={point}
              radius={zoom < 6 ? 3 : 6}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: '#f15a2e', fillOpacity: 1 }}
            />
          ))}
          {zoom >= ISLAND_NAME_ZOOM &&
            islands.map(([island, lat, lng], index) => (
              <CircleMarker
                key={island}
                center={[lat, lng]}
                radius={3}
                interactive={false}
                pathOptions={{
                  color: '#fff',
                  weight: 1,
                  fillColor: '#1e3a8a',
                  fillOpacity: 1,
                }}
              >
                <Tooltip
                  permanent
                  direction={index % 2 ? 'right' : 'left'}
                  offset={[index % 2 ? 6 : -6, 0]}
                  opacity={1}
                >
                  {island}
                </Tooltip>
              </CircleMarker>
            ))}
        </Fragment>
      ))}
    </>
  );
};

export default Archipelagos;
