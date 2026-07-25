from django.shortcuts import render
from django.db.models import Q
from apartments.models import Property, Unit
from rest_framework import viewsets

from apartments.serializers import PropertyListSerializer, PropertyDetailSerializer

class PropertyViewSet(viewsets.ReadOnlyModelViewSet):
  queryset = Property.objects.all()

  def get_serializer_class(self):
    if self.action == 'list':
      return PropertyListSerializer
    elif self.action == 'retrieve':
      return PropertyDetailSerializer
    return super().get_serializer_class()

  def get_queryset(self):
    queryset = super().get_queryset()
    min_lat = self.request.query_params.get('min_lat')
    max_lat = self.request.query_params.get('max_lat')
    min_lon = self.request.query_params.get('min_lon')
    max_lon = self.request.query_params.get('max_lon')
    search = self.request.query_params.get('search')

    if min_lat and max_lat and min_lon and max_lon:
      queryset = queryset.filter(lat__gte=min_lat, lat__lte=max_lat, lon__gte=min_lon, lon__lte=max_lon)

    if search:
      queryset = queryset.filter(Q(city__icontains=search) | Q(address__icontains=search) | Q(zip_code__icontains=search))

    queryset = queryset.order_by('id')

    if self.action == "list":
      queryset = queryset[:500]

    return queryset
