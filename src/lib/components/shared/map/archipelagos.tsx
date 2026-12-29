import { CircleMarker, Pane, Rectangle, Tooltip } from 'react-leaflet';

type MapPosition = [number, number];

const vietnameseArchipelagoes: {
  name: string;
  islands: MapPosition[];
  labelAt: MapPosition;
  /** Vùng biển che tên và đường ranh của nền OSM; không chạm Hải Nam, Palawan, Borneo. */
  cover: [MapPosition, MapPosition];
}[] = [
  {
    name: 'Quần đảo Hoàng Sa (Việt Nam)',
    islands: [
      [16.83, 112.33],
      [16.67, 112.72],
      [16.54, 111.6],
      [16.47, 111.73],
      [15.78, 111.2],
    ],
    labelAt: [16.83, 112.33],
    cover: [
      [14.9, 110.6],
      [17.9, 115.7],
    ],
  },
  {
    name: 'Quần đảo Trường Sa (Việt Nam)',
    islands: [
      [11.43, 114.36],
      [11.05, 114.28],
      [10.38, 114.37],
      [10.18, 114.37],
      [9.89, 114.33],
      [8.86, 112.22],
      [8.64, 111.92],
      [7.89, 112.92],
    ],
    labelAt: [11.05, 114.28],
    cover: [
      [7.2, 111.2],
      [12, 116.4],
    ],
  },
];

/** coverBasemap: bật khi bản đồ hiện nguyên nền OSM, vì nền ghi tên Trung Quốc (西沙区, 南沙区). */
const Archipelagos = ({ coverBasemap = false }: { coverBasemap?: boolean }) => (
  <>
    {coverBasemap && (
      // 250: trên ô nền (200), dưới ranh giới và ghim (400 trở lên)
      <Pane name="archipelago-cover" style={{ zIndex: 250 }}>
        {vietnameseArchipelagoes.map(({ name, cover }) => (
          <Rectangle
            key={name}
            bounds={cover}
            interactive={false}
            // màu biển của nền OSM
            pathOptions={{
              stroke: false,
              fillColor: '#aad3df',
              fillOpacity: 1,
            }}
          />
        ))}
      </Pane>
    )}
    {vietnameseArchipelagoes.map(({ name, islands, labelAt }) =>
      islands.map((position) => (
        <CircleMarker
          key={position.join()}
          center={position}
          radius={4}
          interactive={false}
          pathOptions={{
            color: '#075b68',
            weight: 1.5,
            fillColor: '#13b7c5',
            fillOpacity: 0.95,
          }}
        >
          {position.join() === labelAt.join() && (
            <Tooltip
              permanent
              direction="right"
              offset={[8, 0]}
              opacity={1}
              className="admin-map-archipelago-label"
            >
              {name}
            </Tooltip>
          )}
        </CircleMarker>
      ))
    )}
  </>
);

export default Archipelagos;
