from django.shortcuts import render
from django.db.models import Q
from apartments.models import Property, Unit
from rest_framework import viewsets
from rest_framework.response import Response

from apartments.serializers import PropertyListSerializer, PropertyDetailSerializer

# Cap on how many properties a single list request can return
MAX_RESULTS = 500

class PropertyViewSet(viewsets.ReadOnlyModelViewSet):
  queryset = Property.objects.all()

  def get_serializer_class(self):
    if self.action == 'list':
      return PropertyListSerializer
    elif self.action == 'retrieve':
      return PropertyDetailSerializer
    return super().get_serializer_class()

  # Filtering logic
  def _filtered_queryset(self):
    queryset = super().get_queryset()
    min_lat = self.request.query_params.get('min_lat')
    max_lat = self.request.query_params.get('max_lat')
    min_lon = self.request.query_params.get('min_lon')
    max_lon = self.request.query_params.get('max_lon')
    search = self.request.query_params.get('search')

    # Only filter by bounding box if all four coordinates are provided
    if min_lat and max_lat and min_lon and max_lon:
      queryset = queryset.filter(lat__gte=min_lat, lat__lte=max_lat, lon__gte=min_lon, lon__lte=max_lon)

    # Match search term against city, address, or zip code
    if search:
      queryset = queryset.filter(Q(city__icontains=search) | Q(address__icontains=search) | Q(zip_code__icontains=search))

    # Sort the result to ensure consistent output
    return queryset.order_by('id')

  def get_queryset(self):
    return self._filtered_queryset()

  # Custom list implementation: returns both the total match count and a capped
  # set of results, so the frontend can show "Showing out X of Y results" when results are truncated
  def list(self, request, *args, **kwargs):
    queryset = self._filtered_queryset()
    total = queryset.count()
    limited = queryset[:MAX_RESULTS]
    serializer = self.get_serializer(limited, many=True)
    return Response({
      "total": total,
      "results": serializer.data,
    })
