import datetime
from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from api.models import Bus, Route, Schedule, Seat, Booking, Passenger, Payment

User = get_user_model()


class BusReservationApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin user
        self.admin_user = User.objects.create_user(
            username='admin_test',
            password='adminpassword123',
            email='admin@test.com',
            role='admin',
            is_staff=True
        )

        # Passenger user
        self.passenger = User.objects.create_user(
            username='passenger_test',
            password='passengerpassword123',
            email='passenger@test.com',
            role='passenger'
        )

        # Create Bus, Route, Schedule, Seats
        self.bus = Bus.objects.create(
            bus_number='TEST-01',
            name='Test Express',
            bus_type='AC Sleeper',
            total_seats=10
        )

        self.route = Route.objects.create(
            source='CityA',
            destination='CityB',
            distance_km=200,
            estimated_duration='4h'
        )

        self.schedule = Schedule.objects.create(
            bus=self.bus,
            route=self.route,
            date=datetime.date.today() + datetime.timedelta(days=1),
            departure_time=datetime.time(10, 0),
            arrival_time=datetime.time(14, 0),
            fare=500.00
        )

        # Create 4 seats
        self.seat1 = Seat.objects.create(schedule=self.schedule, seat_number='S1', seat_type='lower_window', deck='lower')
        self.seat2 = Seat.objects.create(schedule=self.schedule, seat_number='S2', seat_type='lower_aisle', deck='lower')
        self.seat3 = Seat.objects.create(schedule=self.schedule, seat_number='S3', seat_type='upper_window', deck='upper')
        self.seat4 = Seat.objects.create(schedule=self.schedule, seat_number='S4', seat_type='upper_aisle', deck='upper')

    def test_user_registration_and_login(self):
        # Register
        reg_url = reverse('auth_register')
        reg_data = {
            'username': 'newuser',
            'password': 'newpassword123',
            'email': 'newuser@test.com',
            'first_name': 'New',
            'last_name': 'User',
            'role': 'passenger'
        }
        res = self.client.post(reg_url, reg_data)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        # Login
        login_url = reverse('token_obtain_pair')
        login_data = {
            'username': 'newuser',
            'password': 'newpassword123'
        }
        res = self.client.post(login_url, login_data)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)

    def test_schedule_search(self):
        url = reverse('schedule-list')
        res = self.client.get(url, {'source': 'CityA', 'destination': 'CityB'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        # Handle both paginated and list responses safely
        results = res.data.get('results', res.data)
        self.assertEqual(len(results), 1)

    def test_successful_booking_creation(self):
        self.client.force_authenticate(user=self.passenger)
        booking_url = reverse('booking-list')
        payload = {
            'schedule_id': self.schedule.id,
            'seat_numbers': ['S1', 'S2'],
            'passengers': [
                {'name': 'Passenger One', 'age': 25, 'gender': 'Male', 'seat_number': 'S1'},
                {'name': 'Passenger Two', 'age': 24, 'gender': 'Female', 'seat_number': 'S2'}
            ],
            'payment_method': 'UPI'
        }
        res = self.client.post(booking_url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['status'], 'CONFIRMED')
        self.assertEqual(float(res.data['total_amount']), 1000.00)

        # Check seats are marked booked
        self.seat1.refresh_from_db()
        self.seat2.refresh_from_db()
        self.assertTrue(self.seat1.is_booked)
        self.assertTrue(self.seat2.is_booked)

    def test_double_booking_prevention(self):
        # Book S1 first
        self.seat1.is_booked = True
        self.seat1.booked_by = self.admin_user
        self.seat1.save()

        # Try to book S1 again as passenger
        self.client.force_authenticate(user=self.passenger)
        booking_url = reverse('booking-list')
        payload = {
            'schedule_id': self.schedule.id,
            'seat_numbers': ['S1'],
            'passengers': [
                {'name': 'Late Passenger', 'age': 30, 'gender': 'Male', 'seat_number': 'S1'}
            ]
        }
        res = self.client.post(booking_url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_409_CONFLICT)
        self.assertIn('already booked', res.data['error'])

    def test_booking_cancellation_and_refund(self):
        self.client.force_authenticate(user=self.passenger)
        booking_url = reverse('booking-list')
        payload = {
            'schedule_id': self.schedule.id,
            'seat_numbers': ['S3'],
            'passengers': [
                {'name': 'Canceller', 'age': 28, 'gender': 'Other', 'seat_number': 'S3'}
            ]
        }
        create_res = self.client.post(booking_url, payload, format='json')
        booking_id = create_res.data['id']

        # Cancel booking
        cancel_url = reverse('booking-cancel', kwargs={'pk': booking_id})
        cancel_res = self.client.post(cancel_url)
        self.assertEqual(cancel_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_res.data['booking']['status'], 'CANCELLED')

        # Check seat is freed up
        self.seat3.refresh_from_db()
        self.assertFalse(self.seat3.is_booked)
