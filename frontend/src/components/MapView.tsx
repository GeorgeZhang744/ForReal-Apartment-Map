import { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import SearchBar from "./SearchBar";
import UnitPopup from "./UnitPopup";
import CenterCoordinates from "./CenterCoordinates";
import { fetchPropertiesList } from "../api/apartments";

import type { PropertyListItem, BoundingBox } from "../types/apartments";
import type { LatLngBounds } from "leaflet";

const MapView = () => {
  const defaultMACenter: [number, number] = [42.37, -71.95]; // Use the MA center point as default center of the map if the user refuses to share location
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null); // Used for locating the initial center of the map
  const [properties, setProperties] = useState<PropertyListItem[] | null>([]);
  const [totalMatchedProperties, setTotalMatchedProperties] = useState<number>(0);
  const [boundingBox, setBoundingBox] = useState<BoundingBox | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Obtain user location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.error("Failed to locate user", err),
    );
  }, []);

  // Fetch the properties within current bounding box
  useEffect(() => {
    const fetchProperties = async () => {
      if (!boundingBox) return;

      try {
        const data = await fetchPropertiesList(boundingBox, searchQuery);
        if (data) {
          setTotalMatchedProperties(data.total);
          setProperties(data.results);
        }
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };

    fetchProperties();
  }, [boundingBox, searchQuery]);

  return (
    <div className="relative h-screen w-full">
      {/* Search Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-1000">
        <SearchBar onQueryChange={setSearchQuery} />
      </div>

      {/* Banner that shows only when results were truncated */}
      {properties && totalMatchedProperties > properties.length && (
        <div className="absolute top-4 right-4 z-1000 rounded bg-white px-3 py-1.5 text-xs text-gray-600 shadow">
          Showing {properties.length} out of {totalMatchedProperties} results
        </div>
      )}

      {/* Actual Map View */}
      <MapContainer center={defaultMACenter} zoom={13} className="h-screen w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MarkerClusterGroup chunkedLoading>
          {properties?.map((property: PropertyListItem) => (
            <Marker key={property.id} position={[property.lat, property.lon]}>
              <Popup maxWidth={280} maxHeight={320}>
                <UnitPopup propertyId={property.id} />
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
        <CenterCoordinates />
        <RecenterOnLocate center={userLocation} />
        <ViewportUpdater onBoundsChange={setBoundingBox} />
      </MapContainer>
    </div>
  );
};

// Locate the center of the map to current user's location
function RecenterOnLocate({ center }: { center: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);

  return null;
}

function boundsToBoundingBox(bounds: LatLngBounds): BoundingBox {
  return {
    minLat: bounds.getSouth(),
    maxLat: bounds.getNorth(),
    minLon: bounds.getWest(),
    maxLon: bounds.getEast(),
  };
}

// Syncs boundingBox with the map's current view (debounced), triggering property refetches on move/zoom
function ViewportUpdater({ onBoundsChange }: { onBoundsChange: (box: BoundingBox) => void }) {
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

  useMapEvents({
    moveend: () => scheduleUpdate(map.getBounds()),
    zoomend: () => scheduleUpdate(map.getBounds()),
  });

  return null;
}

export default MapView;
