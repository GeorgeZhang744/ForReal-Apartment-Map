import { useState, useEffect } from "react";

// Fetch user's location on mount as the initial center of the map
export function useUserLocation() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.error("Failed to locate user", err),
    );
  }, []);

  return userLocation;
}
