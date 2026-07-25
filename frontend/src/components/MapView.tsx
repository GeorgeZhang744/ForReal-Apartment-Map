import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import SearchBar from "./SearchBar";
import UnitPopup from "./UnitPopup";
import CenterCoordinates from "./CenterCoordinates";
import UserLocationFollower from "./UserLocationFollower";
import ViewportUpdater from "./ViewportUpdater";
import TruncationBanner from "./TruncationBanner";
import { useUserLocation } from "../hooks/useUserLocation";
import { useProperties } from "../hooks/useProperties";
import type { PropertyListItem, BoundingBox } from "../types/apartments";

// Use the MA center point as default center of the map if the user refuses to share location
const DEFAULT_MA_CENTER: [number, number] = [42.37, -71.95];

const MapView = () => {
  const [userLocation, isUserLocationFound] = useUserLocation(); // Used for locating the user's location as the initial center of the map
  const [boundingBox, setBoundingBox] = useState<BoundingBox | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { properties, total } = useProperties(boundingBox, searchQuery);

  if (!isUserLocationFound) {
    return <div className="flex h-screen w-full items-center justify-center text-sm text-gray-500">Loading...</div>;
  }

  return (
    <div className="relative h-screen w-full">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-1000">
        <SearchBar onQueryChange={setSearchQuery} />
      </div>

      <TruncationBanner shown={properties.length} total={total} />

      <MapContainer center={DEFAULT_MA_CENTER} zoom={13} className="h-screen w-full">

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MarkerClusterGroup chunkedLoading>
          {properties.map((property: PropertyListItem) => (
            <Marker key={property.id} position={[property.lat, property.lon]}>
              <Popup maxWidth={280} maxHeight={320}>
                <UnitPopup propertyId={property.id} />
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        <CenterCoordinates />
        <UserLocationFollower center={userLocation} />
        <ViewportUpdater onBoundsChange={setBoundingBox} />

      </MapContainer>
    </div>
  );
};

export default MapView;
