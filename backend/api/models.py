import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ('passenger', 'Passenger'),
        ('admin', 'Admin / Operator'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='passenger')
    phone = models.CharField(max_length=15, blank=True, null=True)

    def is_admin_user(self):
        return self.role == 'admin' or self.is_superuser or self.is_staff

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Bus(models.Model):
    BUS_TYPE_CHOICES = (
        ('AC Sleeper', 'AC Sleeper'),
        ('Non-AC Sleeper', 'Non-AC Sleeper'),
        ('AC Seater', 'AC Seater'),
        ('Non-AC Seater', 'Non-AC Seater'),
        ('Volvo Multi-Axle AC', 'Volvo Multi-Axle AC'),
    )
    bus_number = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    bus_type = models.CharField(max_length=50, choices=BUS_TYPE_CHOICES, default='AC Seater')
    total_seats = models.IntegerField(default=36)
    amenities = models.JSONField(default=list, blank=True, help_text="List of amenities like WiFi, Charging Port, Water Bottle")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Buses"

    def __str__(self):
        return f"{self.name} ({self.bus_number}) - {self.bus_type}"


class Route(models.Model):
    source = models.CharField(max_length=100)
    destination = models.CharField(max_length=100)
    distance_km = models.DecimalField(max_digits=7, decimal_places=2, help_text="Distance in KM")
    estimated_duration = models.CharField(max_length=50, help_text="e.g. 8h 30m")
    stops = models.JSONField(default=list, blank=True, help_text="List of intermediate stops")

    def __str__(self):
        return f"{self.source} -> {self.destination} ({self.distance_km} km)"


class Schedule(models.Model):
    bus = models.ForeignKey(Bus, on_delete=models.CASCADE, related_name='schedules')
    route = models.ForeignKey(Route, on_delete=models.CASCADE, related_name='schedules')
    date = models.DateField()
    departure_time = models.TimeField()
    arrival_time = models.TimeField()
    fare = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)

    def available_seats_count(self):
        return self.seats.filter(is_booked=False).count()

    def __str__(self):
        return f"{self.bus.name} | {self.route.source} to {self.route.destination} on {self.date} @ {self.departure_time}"


class Seat(models.Model):
    SEAT_TYPE_CHOICES = (
        ('lower_window', 'Lower Window'),
        ('lower_aisle', 'Lower Aisle'),
        ('upper_window', 'Upper Window'),
        ('upper_aisle', 'Upper Aisle'),
        ('seater', 'Seater'),
    )
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, related_name='seats')
    seat_number = models.CharField(max_length=10)
    seat_type = models.CharField(max_length=30, choices=SEAT_TYPE_CHOICES, default='seater')
    deck = models.CharField(max_length=10, choices=(('lower', 'Lower'), ('upper', 'Upper')), default='lower')
    is_booked = models.BooleanField(default=False)
    booked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reserved_seats')

    class Meta:
        unique_together = ('schedule', 'seat_number')

    def __str__(self):
        return f"Seat {self.seat_number} ({self.schedule})"


class Booking(models.Model):
    STATUS_CHOICES = (
        ('CONFIRMED', 'Confirmed'),
        ('CANCELLED', 'Cancelled'),
        ('PENDING', 'Pending'),
    )
    pnr = models.CharField(max_length=12, unique=True, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, related_name='bookings')
    seats = models.ManyToManyField(Seat, related_name='bookings')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='CONFIRMED')
    booking_date = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.pnr:
            self.pnr = 'PNR' + uuid.uuid4().hex[:8].upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Booking {self.pnr} by {self.user.username} ({self.status})"


class Passenger(models.Model):
    GENDER_CHOICES = (
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    )
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='passengers')
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    seat_number = models.CharField(max_length=10)

    def __str__(self):
        return f"{self.name} - Seat {self.seat_number}"


class Payment(models.Model):
    PAYMENT_STATUS_CHOICES = (
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
        ('REFUNDED', 'Refunded'),
    )
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='payment')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='SUCCESS')
    transaction_id = models.CharField(max_length=100, unique=True)
    payment_method = models.CharField(max_length=50, default='UPI')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.transaction_id} - {self.payment_status}"
