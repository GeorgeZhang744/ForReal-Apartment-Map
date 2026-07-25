import { useState, useEffect } from "react";

// Fetch user's location on mount as the initial center of the map
export function useUserLocation() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isUserLocationFound, setIsUserLocationFound] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        setIsUserLocationFound(true);
      },
      (err) => {
        console.error("Failed to locate user", err);
        setIsUserLocationFound(true);
      },
    );
  }, []);

  return { userLocation, isUserLocationFound };
}
