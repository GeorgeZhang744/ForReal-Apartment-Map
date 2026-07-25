import { useEffect, useRef, useCallback } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { LatLngBounds } from "leaflet";
import type { BoundingBox } from "../types/apartments";

interface ViewportUpdaterProps {
  onBoundsChange: (box: BoundingBox) => void;
}

function boundsToBoundingBox(bounds: LatLngBounds): BoundingBox {
  return {
    minLat: bounds.getSouth(),
    maxLat: bounds.getNorth(),
    minLon: bounds.getWest(),
    maxLon: bounds.getEast(),
  };
}

// Invisible component that syncs Bounding Box with the map's current view (debounced 1s), triggering refetches on move/zoom
function ViewportUpdater({ onBoundsChange }: ViewportUpdaterProps) {
  const map = useMap();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleUpdate = useCallback(
    (bounds: LatLngBounds) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onBoundsChange(boundsToBoundingBox(bounds));
      }, 1000);
    },
    [onBoundsChange],
  );

  useEffect(() => {
    onBoundsChange(boundsToBoundingBox(map.getBounds()));
  }, [map, onBoundsChange]);

  useMapEvents({
    moveend: () => scheduleUpdate(map.getBounds()),
    zoomend: () => scheduleUpdate(map.getBounds()),
  });

  return null;
}

export default ViewportUpdater;
