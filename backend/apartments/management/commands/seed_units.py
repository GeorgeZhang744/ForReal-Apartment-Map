from django.core.management.base import BaseCommand, CommandError
from apartments.models import Property, Unit

import random as rand
import time

# Estimated range of latitudes and longitudes for Massachusetts
MA_LAT_MIN, MA_LAT_MAX = 41.2, 42.9
MA_LON_MIN, MA_LON_MAX = -73.5, -69.9

MIN_BEDROOMS, MAX_BEDROOMS = 1, 4
MIN_BATHROOMS, MAX_BATHROOMS = 1, 2
MIN_SQUARE_FEET, MAX_SQUARE_FEET = 500, 2000
MIN_RENT, MAX_RENT = 1000, 5000

MA_CITIES = ["Boston", "Cambridge", "Worcester", "Springfield", "Lowell", "Brockton",
             "New Bedford", "Quincy", "Lynn", "Fall River", "Newton", "Somerville",
             "Framingham", "Haverhill", "Malden", "Waltham", "Brookline", "Plymouth",
             "Medford", "Taunton", "Chicopee", "Weymouth", "Revere", "Peabody",
             "Methuen", "Barnstable", "Pittsfield", "Attleboro", "Everett", "Salem"]
ADDRESS_PREFIXES = ["Main", "Oak", "Maple", "Pine", "Cedar", "Elm", "Washington", 
                    "Lake", "Hill", "Park", "River", "Sunset", "Forest", "Cherry", 
                    "Birch", "Willow", "Chestnut", "Highland", "Meadow", "Valley"]
ADDRESS_SUFFIXES = ["St", "Ave", "Blvd", "Rd", "Ln", "Dr", "Way", "Pl", "Ct"]

def gen_random_address():
  prefix = rand.choice(ADDRESS_PREFIXES)
  suffix = rand.choice(ADDRESS_SUFFIXES)
  number = rand.randint(1, 999)
  return f"{number} {prefix} {suffix}"

def gen_random_city():
  return rand.choice(MA_CITIES)

def gen_random_zip_code():
  return "".join([str(rand.randint(0, 9)) for _ in range(5)])

def create_property():
  address = gen_random_address()
  city = gen_random_city()
  zip_code = gen_random_zip_code()
  lat = rand.uniform(MA_LAT_MIN, MA_LAT_MAX)
  lon = rand.uniform(MA_LON_MIN, MA_LON_MAX)

  return Property(
    address=address,
    city=city,
    state="MA",
    zip_code=zip_code,
    lat=lat,
    lon=lon
  )

def create_unit(property_instance, unit_number):
  return Unit(
    property=property_instance,
    unit_number=str(unit_number),
    bedrooms=rand.randint(MIN_BEDROOMS, MAX_BEDROOMS),
    bathrooms=rand.randint(MIN_BATHROOMS, MAX_BATHROOMS),
    square_feet=rand.randint(MIN_SQUARE_FEET, MAX_SQUARE_FEET),
    rent=round(rand.uniform(MIN_RENT, MAX_RENT), 2),
    available=rand.choice([True, False])
  )

class Command(BaseCommand):
  help = "Seed the database with initial data for properties and units that resides within Massachusetts area"

  def add_arguments(self, parser):
    parser.add_argument("--num-properties", type=int, default=200000, help="Number of properties to create")
    parser.add_argument("--num-units-per-property", type=int, default=5, help="Number of units to create for each property")
    parser.add_argument("--property-batch-size", type=int, default=5000, help="Batch size for creating properties")
    parser.add_argument("--unit-batch-size", type=int, default=5000, help="Batch size for creating units")

  def handle(self, *args, **options):
    num_properties = options["num_properties"]
    num_units_per_property = options["num_units_per_property"]
    property_batch_size = options["property_batch_size"]
    unit_batch_size = options["unit_batch_size"]

    property_batch = []
    unit_batch = []
    total_units = num_properties * num_units_per_property
    created_units = 0

    start_time = time.time()

    for _ in range(num_properties):
      property_instance = create_property()
      property_batch.append(property_instance)

      # If the property batch size is reached, bulk create properties and their units
      if len(property_batch) == property_batch_size:
        Property.objects.bulk_create(property_batch)

        # Create units for each property in the batch
        for property_instance in property_batch:
          for unit_number in range(1, num_units_per_property + 1):
            unit_instance = create_unit(property_instance, unit_number)
            unit_batch.append(unit_instance)
            created_units += 1

            # If the unit batch size is reached, bulk create units
            if len(unit_batch) == unit_batch_size:
              Unit.objects.bulk_create(unit_batch)
              unit_batch = []
            
        property_batch = []
        self.stdout.write(self.style.SUCCESS(f"Created {created_units}/{total_units} units..."))

    # Create any remaining properties and their units
    if len(property_batch) > 0:
      Property.objects.bulk_create(property_batch)

      # Create units for each property in the remaining batch
      for property_instance in property_batch:
        for unit_number in range(1, num_units_per_property + 1):
          unit_instance = create_unit(property_instance, unit_number)
          unit_batch.append(unit_instance)
          created_units += 1

          if len(unit_batch) == unit_batch_size:
            Unit.objects.bulk_create(unit_batch)  
            unit_batch = []

    # Create any remaining units
    if len(unit_batch) > 0:
      Unit.objects.bulk_create(unit_batch)
      self.stdout.write(self.style.SUCCESS(f"Created {created_units}/{total_units} units..."))

    end_time = time.time()
    elapsed_time = end_time - start_time

    self.stdout.write(self.style.SUCCESS(f"Successfully seeded {num_properties} properties and {total_units} units in {elapsed_time:.2f} seconds."))
