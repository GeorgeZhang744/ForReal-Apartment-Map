import { useState, useEffect } from "react";
import { fetchPropertiesList } from "../api/apartments";
import type { PropertyListItem, BoundingBox } from "../types/apartments";

// Fetches properties within the given bounding box (and optional search query)
export function useProperties(boundingBox: BoundingBox | null, searchQuery: string) {
  const [properties, setProperties] = useState<PropertyListItem[]>([]);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    if (!boundingBox) return;

    const fetchProperties = async () => {
      try {
        const data = await fetchPropertiesList(boundingBox, searchQuery);
        if (data) {
          setTotal(data.total);
          setProperties(data.results);
        }
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };

    fetchProperties();
  }, [boundingBox, searchQuery]);

  return { properties, total };
}
