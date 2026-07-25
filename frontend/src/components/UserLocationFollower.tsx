import { useEffect } from "react";
import { useMap } from "react-leaflet";

interface UserLocationFollowerProps {
  center: [number, number] | null;
}

// Invisible component that recenter the map on user's location
function UserLocationFollower({ center }: UserLocationFollowerProps) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);

  return null;
}

export default UserLocationFollower;
