from rest_framework import serializers

from apartments.models import Property, Unit

class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = ['id', 'unit_number', 'bedrooms', 'bathrooms', 'square_feet', 'rent', 'available']

# Used for listing properties for the map view, so it only includes id, lat, and lon
class PropertyListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Property
        fields = ['id', 'lat', 'lon']

# Used for the property detail view, so it includes all property fields and a nested list of units
class PropertyDetailSerializer(serializers.ModelSerializer):
    units = UnitSerializer(many=True, read_only=True)

    class Meta:
        model = Property
        fields = ['id', 'address', 'city', 'state', 'zip_code', 'lat', 'lon', 'units']
        