import { useState, useEffect } from "react";

import type { PropertyDetail } from "../types/apartments";
import { fetchPropertyDetail } from "../api/apartments";

interface UnitPopupProps {
  propertyId: number;
}

const UnitPopup = ({ propertyId }: UnitPopupProps) => {
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch the units detail of the property
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const data = await fetchPropertyDetail(propertyId);
        setProperty(data);
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  // Show simple loading message before the data is retrieved
  if (loading) {
    return (
      <div className="w-64 flex items-center gap-2 px-1 py-2 text-sm text-slate-500">
        <span className="h-3 w-3 animate-pulse rounded-full bg-slate-300" />
        Loading property…
      </div>
    );
  }

  if (!property) {
    return <p className="px-1 py-2 text-sm text-slate-500">Property not found.</p>;
  }

  return (
    <div className="w-64 text-sm">
      <h2 className=" text-gray-900">{property.address}</h2>
      <p className="text-gray-500 mb-2">
        {property.city}, {property.state} {property.zip_code}
      </p>
      <div className="max-h-64 overflow-y-auto pr-1">
        {property.units.map((unit) => (
          <div key={unit.id} className="border-t border-gray-200 py-2">
            <p className="font-medium text-gray-800">Unit {unit.unit_number}</p>
            <p className="text-gray-600">
              {unit.bedrooms} bed · {unit.bathrooms} bath · {unit.square_feet} sqft
            </p>
            <p className="text-gray-900">
              ${unit.rent}/mo — {unit.available ? "Available" : "Not available"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UnitPopup;
