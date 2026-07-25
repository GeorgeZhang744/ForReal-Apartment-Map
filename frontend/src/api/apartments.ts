import type { PropertyListItem, PropertyDetail, BoundingBox } from "../types/apartments";

const URL = "http://localhost:8000/api/properties/";

async function fetchPropertiesList(boundingBox: BoundingBox): Promise<PropertyListItem[] | null> {
  const { minLat: min_lat, maxLat: max_lat, minLon: min_lon, maxLon: max_lon } = boundingBox;
  const response = await fetch(`${URL}?min_lat=${min_lat}&max_lat=${max_lat}&min_lon=${min_lon}&max_lon=${max_lon}`);
  const data = await response.json();
  return data;
}

async function fetchPropertyDetail(propertyId: number): Promise<PropertyDetail | null> {
  const response = await fetch(`${URL}${propertyId}/`);
  const data = await response.json();
  return data;
}

export { fetchPropertiesList, fetchPropertyDetail };
