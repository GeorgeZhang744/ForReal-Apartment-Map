import type { PropertiesResponse, PropertyDetail, BoundingBox } from "../types/apartments";

const URL = "http://localhost:8000/api/properties/";

async function fetchPropertiesList(boundingBox: BoundingBox, search?: string): Promise<PropertiesResponse | null> {
  const { minLat, maxLat, minLon, maxLon } = boundingBox;
  const params = new URLSearchParams({
    min_lat: String(minLat),
    max_lat: String(maxLat),
    min_lon: String(minLon),
    max_lon: String(maxLon),
  });
  if (search) params.set("search", search);

  const response = await fetch(`${URL}?${params.toString()}`);
  const data = await response.json();
  return data;
}

async function fetchPropertyDetail(propertyId: number): Promise<PropertyDetail | null> {
  const response = await fetch(`${URL}${propertyId}/`);
  const data = await response.json();
  return data;
}

export { fetchPropertiesList, fetchPropertyDetail };
