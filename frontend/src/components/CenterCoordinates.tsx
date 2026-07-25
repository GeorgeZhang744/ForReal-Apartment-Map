import { useState } from "react";
import { useMapEvents } from "react-leaflet";

// Display the current map center coordinates
function CenterCoordinates() {
  const map = useMapEvents({
    move: () => setCenter([map.getCenter().lat, map.getCenter().lng]),
  });

  const [center, setCenter] = useState<[number, number]>(() => [map.getCenter().lat, map.getCenter().lng]);

  if (!center) return null;

  return (
    <div className="absolute bottom-2 left-2 z-1000 rounded bg-white px-2 py-1 text-xs text-gray-600 shadow">
      {center[0].toFixed(5)}, {center[1].toFixed(5)}
    </div>
  );
}

export default CenterCoordinates;
