from django.db import models

class Property(models.Model):
  address = models.CharField(max_length=100)
  city = models.CharField(max_length=50)
  state = models.CharField(max_length=2)
  zip_code = models.CharField(max_length=10)
  lat = models.FloatField()
  lon = models.FloatField()
  created_at = models.DateTimeField(auto_now_add=True)
  
  class Meta:
    indexes = [
      models.Index(fields=['lat', 'lon']),
    ]

  def __str__(self):
    return f"{self.address}, {self.city}, {self.state} {self.zip_code}"

class Unit(models.Model):
  property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='units')
  unit_number = models.CharField(max_length=10)
  bedrooms = models.IntegerField()
  bathrooms = models.FloatField()
  square_feet = models.IntegerField()
  rent = models.DecimalField(max_digits=10, decimal_places=2)
  available = models.BooleanField(default=True)
  created_at = models.DateTimeField(auto_now_add=True)

  class Meta:
    constraints = [
        models.UniqueConstraint(
            fields=['property', 'unit_number'],
            name='unique_unit_number_per_property'
        )
    ]

  def __str__(self):
    return f"{self.property.address}: Unit {self.unit_number}"
  