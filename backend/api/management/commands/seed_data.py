import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Bus, Route, Schedule, Seat, Booking, Passenger, Payment

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds sample buses, routes, schedules, seat maps, and demo users into database.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS("Starting database seeding..."))

        # 1. Create Admin & Passenger Demo Users
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@busres.com',
                'first_name': 'System',
                'last_name': 'Admin',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created demo admin user: admin / admin123"))

        passenger_user, created = User.objects.get_or_create(
            username='john_doe',
            defaults={
                'email': 'john@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'phone': '+91 9876543210',
                'role': 'passenger'
            }
        )
        if created:
            passenger_user.set_password('passenger123')
            passenger_user.save()
            self.stdout.write(self.style.SUCCESS("Created demo passenger user: john_doe / passenger123"))

        # 2. Create Sample Buses
        buses_data = [
            {
                'bus_number': 'MH-12-AB-1234',
                'name': 'IntrCity SmartBus Express',
                'bus_type': 'Volvo Multi-Axle AC',
                'total_seats': 30,
                'amenities': ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket', 'Live Tracking', 'CCTV']
            },
            {
                'bus_number': 'KA-01-XY-9876',
                'name': 'VRL Luxury Sleeper',
                'bus_type': 'AC Sleeper',
                'total_seats': 24,
                'amenities': ['AC', 'Reclining Sleeper', 'Charging Port', 'Reading Light', 'Pillow']
            },
            {
                'bus_number': 'DL-04-CD-4567',
                'name': 'Zingbus Platinum',
                'bus_type': 'AC Seater',
                'total_seats': 36,
                'amenities': ['WiFi', 'AC', 'Leg Rest', 'Emergency Button', 'Sanitized Seats']
            },
            {
                'bus_number': 'TN-07-EF-8899',
                'name': 'KPN Travels Semi-Sleeper',
                'bus_type': 'Non-AC Sleeper',
                'total_seats': 28,
                'amenities': ['Charging Port', 'Reading Lamp', 'Water Bottle']
            }
        ]

        buses = []
        for b_info in buses_data:
            bus, _ = Bus.objects.get_or_create(
                bus_number=b_info['bus_number'],
                defaults=b_info
            )
            buses.append(bus)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(buses)} buses."))

        # 3. Create Sample Routes
        routes_data = [
            {
                'source': 'Mumbai',
                'destination': 'Goa',
                'distance_km': 590.0,
                'estimated_duration': '10h 30m',
                'stops': ['Pune', 'Satara', 'Kolhapur', 'Mapusa']
            },
            {
                'source': 'Bangalore',
                'destination': 'Chennai',
                'distance_km': 348.0,
                'estimated_duration': '6h 15m',
                'stops': ['Hosur', 'Krishnagiri', 'Vellore', 'Sriperumbudur']
            },
            {
                'source': 'Delhi',
                'destination': 'Jaipur',
                'distance_km': 280.0,
                'estimated_duration': '5h 00m',
                'stops': ['Gurugram', 'Dharuhera', 'Kotputli', 'Shahpura']
            },
            {
                'source': 'Hyderabad',
                'destination': 'Bangalore',
                'distance_km': 575.0,
                'estimated_duration': '9h 45m',
                'stops': ['Kurnool', 'Anantapur', 'Chikkaballapur']
            }
        ]

        routes = []
        for r_info in routes_data:
            route, _ = Route.objects.get_or_create(
                source=r_info['source'],
                destination=r_info['destination'],
                defaults=r_info
            )
            routes.append(route)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(routes)} routes."))

        # 4. Create Schedules and Seats for Today, Tomorrow, & Day After
        today = datetime.date.today()
        dates = [today, today + datetime.timedelta(days=1), today + datetime.timedelta(days=2)]

        schedules = []
        for d in dates:
            # Schedule 1: Mumbai to Goa (Overnight)
            s1, _ = Schedule.objects.get_or_create(
                bus=buses[0],
                route=routes[0],
                date=d,
                defaults={
                    'departure_time': datetime.time(21, 0),
                    'arrival_time': datetime.time(7, 30),
                    'fare': 1250.00
                }
            )
            schedules.append(s1)

            # Schedule 2: Bangalore to Chennai
            s2, _ = Schedule.objects.get_or_create(
                bus=buses[1],
                route=routes[1],
                date=d,
                defaults={
                    'departure_time': datetime.time(6, 30),
                    'arrival_time': datetime.time(12, 45),
                    'fare': 850.00
                }
            )
            schedules.append(s2)

            # Schedule 3: Delhi to Jaipur
            s3, _ = Schedule.objects.get_or_create(
                bus=buses[2],
                route=routes[2],
                date=d,
                defaults={
                    'departure_time': datetime.time(14, 0),
                    'arrival_time': datetime.time(19, 0),
                    'fare': 650.00
                }
            )
            schedules.append(s3)

            # Schedule 4: Hyderabad to Bangalore
            s4, _ = Schedule.objects.get_or_create(
                bus=buses[3],
                route=routes[3],
                date=d,
                defaults={
                    'departure_time': datetime.time(22, 15),
                    'arrival_time': datetime.time(8, 0),
                    'fare': 950.00
                }
            )
            schedules.append(s4)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(schedules)} schedules across {len(dates)} dates."))

        # 5. Populate Seat Maps for Each Schedule
        for sched in schedules:
            if sched.seats.exists():
                continue

            total_seats = sched.bus.total_seats
            is_sleeper = 'Sleeper' in sched.bus.bus_type

            seats_to_create = []
            if is_sleeper:
                # 24/28 seats divided into Lower Deck & Upper Deck
                half = total_seats // 2
                for i in range(1, half + 1):
                    # Lower deck
                    seat_type = 'lower_window' if i % 2 != 0 else 'lower_aisle'
                    seats_to_create.append(Seat(
                        schedule=sched,
                        seat_number=f"L{i}",
                        seat_type=seat_type,
                        deck='lower'
                    ))
                for i in range(1, half + 1):
                    # Upper deck
                    seat_type = 'upper_window' if i % 2 != 0 else 'upper_aisle'
                    seats_to_create.append(Seat(
                        schedule=sched,
                        seat_number=f"U{i}",
                        seat_type=seat_type,
                        deck='upper'
                    ))
            else:
                # Seater Layout (e.g. A1, A2, B1, B2...)
                row_letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']
                count = 0
                for r in row_letters:
                    for col in [1, 2, 3, 4]:
                        count += 1
                        if count > total_seats:
                            break
                        seats_to_create.append(Seat(
                            schedule=sched,
                            seat_number=f"{r}{col}",
                            seat_type='seater',
                            deck='lower'
                        ))

            Seat.objects.bulk_create(seats_to_create)

        self.stdout.write(self.style.SUCCESS("Generated seat maps for all schedules successfully."))
        self.stdout.write(self.style.SUCCESS("Database seeding completed!"))
