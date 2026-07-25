interface Unit {
  id: number;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  square_feet: number;
  rent: number;
  available: boolean;
}

interface PropertyListItem {
  id: number;
  lat: number;
  lon: number;
}

interface PropertyDetail {
  id: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  lat: number;
  lon: number;
  units: Unit[];
}

interface PropertiesResponse {
  total: number;
  results: PropertyListItem[]
}

interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export type { Unit, PropertyListItem, PropertyDetail, PropertiesResponse, BoundingBox };
