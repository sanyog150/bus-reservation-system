import uuid
from io import BytesIO
from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, generics, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from .models import User, Bus, Route, Schedule, Seat, Booking, Passenger, Payment
from .serializers import (
    UserSerializer, RegisterSerializer, BusSerializer, RouteSerializer,
    ScheduleSerializer, SeatSerializer, BookingSerializer, BookingCreateSerializer,
    PassengerSerializer, PaymentSerializer
)
from .permissions import IsAdminUserRole, IsBookingOwnerOrAdmin



# AUTH VIEWS
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# BUS VIEWSET
class BusViewSet(viewsets.ModelViewSet):
    queryset = Bus.objects.all().order_by('-created_at')
    serializer_class = BusSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['bus_number', 'name', 'bus_type']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsAdminUserRole()]


# ROUTE VIEWSET
class RouteViewSet(viewsets.ModelViewSet):
    queryset = Route.objects.all().order_by('source', 'destination')
    serializer_class = RouteSerializer
    filter_backends = [SearchFilter]
    search_fields = ['source', 'destination']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsAdminUserRole()]


# SCHEDULE VIEWSET
class ScheduleViewSet(viewsets.ModelViewSet):
    queryset = Schedule.objects.select_related('bus', 'route').all().order_by('date', 'departure_time')
    serializer_class = ScheduleSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['bus', 'route', 'date']
    search_fields = ['route__source', 'route__destination', 'bus__name']

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'seats', 'search']:
            return [permissions.AllowAny()]
        return [IsAdminUserRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        source = self.request.query_params.get('source', None)
        destination = self.request.query_params.get('destination', None)
        date = self.request.query_params.get('date', None)

        if source:
            qs = qs.filter(route__source__icontains=source)
        if destination:
            qs = qs.filter(route__destination__icontains=destination)
        if date:
            qs = qs.filter(date=date)

        return qs

    @action(detail=True, methods=['get'])
    def seats(self, request, pk=None):
        schedule = self.get_object()
        seats = Seat.objects.filter(schedule=schedule).order_by('seat_number')
        serializer = SeatSerializer(seats, many=True)
        return Response({
            "schedule": ScheduleSerializer(schedule).data,
            "seats": serializer.data
        })


# BOOKING VIEWSET
class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.select_related('user', 'schedule').prefetch_related('seats', 'passengers', 'payment').all().order_by('-booking_date')
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin' or user.is_staff or user.is_superuser:
            return super().get_queryset()
        return super().get_queryset().filter(user=user)

    def create(self, request, *args, **kwargs):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        schedule_id = data['schedule_id']
        requested_seat_numbers = data['seat_numbers']
        passengers_data = data['passengers']
        payment_method = data.get('payment_method', 'UPI')

        # Atomic transaction with select_for_update to prevent double-booking race condition
        try:
            with transaction.atomic():
                schedule = get_object_or_404(Schedule, id=schedule_id)

                # Lock the requested seat rows for update
                seats_to_book = list(
                    Seat.objects.select_for_update().filter(
                        schedule=schedule,
                        seat_number__in=requested_seat_numbers
                    )
                )

                if len(seats_to_book) != len(requested_seat_numbers):
                    return Response(
                        {"error": "One or more requested seats do not exist for this schedule."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Check if any seat is already booked
                already_booked = [s.seat_number for s in seats_to_book if s.is_booked]
                if already_booked:
                    return Response(
                        {"error": f"Seats {', '.join(already_booked)} are already booked. Please select different seats."},
                        status=status.HTTP_409_CONFLICT
                    )

                # Calculate total amount
                total_amount = schedule.fare * len(seats_to_book)

                # Create Booking
                booking = Booking.objects.create(
                    user=request.user,
                    schedule=schedule,
                    total_amount=total_amount,
                    status='CONFIRMED'
                )

                # Mark seats as booked
                for seat in seats_to_book:
                    seat.is_booked = True
                    seat.booked_by = request.user
                    seat.save()
                    booking.seats.add(seat)

                # Create Passenger records
                for p_data in passengers_data:
                    Passenger.objects.create(
                        booking=booking,
                        name=p_data['name'],
                        age=p_data['age'],
                        gender=p_data['gender'],
                        seat_number=p_data['seat_number']
                    )

                # Create Payment record
                Payment.objects.create(
                    booking=booking,
                    amount=total_amount,
                    payment_status='SUCCESS',
                    transaction_id='TXN' + uuid.uuid4().hex[:10].upper(),
                    payment_method=payment_method
                )

                return Response(
                    BookingSerializer(booking).data,
                    status=status.HTTP_201_CREATED
                )

        except Exception as e:
            return Response(
                {"error": f"Booking failed due to server error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsBookingOwnerOrAdmin])
    def cancel(self, request, pk=None):
        booking = self.get_object()

        if booking.status == 'CANCELLED':
            return Response({"message": "Booking is already cancelled."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            booking.status = 'CANCELLED'
            booking.save()

            # Free up seats
            for seat in booking.seats.all():
                seat.is_booked = False
                seat.booked_by = None
                seat.save()

            # Refund Payment
            if hasattr(booking, 'payment'):
                booking.payment.payment_status = 'REFUNDED'
                booking.payment.save()

        return Response({
            "message": "Booking cancelled successfully. Refund initiated.",
            "booking": BookingSerializer(booking).data
        })


# PDF TICKET GENERATION
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def download_ticket_pdf(request, booking_id):
    booking = get_object_or_404(Booking, id=booking_id)

    # Check permission
    if booking.user != request.user and not (request.user.role == 'admin' or request.user.is_staff):
        return Response({"error": "Unauthorized access to ticket."}, status=status.HTTP_403_FORBIDDEN)

    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib import colors
    except Exception as err:
        return Response(
            {"error": f"PDF ticket generator package error: {str(err)}. Please ensure ReportLab and Pillow are installed."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontSize=22,
        textColor=colors.HexColor('#1E293B'),
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'SubTitleStyle',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=15
    )

    story = []

    # Header
    story.append(Paragraph("<b>BUS RESERVATION SYSTEM - E-TICKET</b>", title_style))
    story.append(Paragraph(f"PNR: <b>{booking.pnr}</b> | Booking Date: {booking.booking_date.strftime('%Y-%m-%d %H:%M')}", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#2563EB'), spaceAfter=15))

    # Journey Details Table
    schedule = booking.schedule
    bus = schedule.bus
    route = schedule.route

    journey_data = [
        [Paragraph("<b>Bus Operator & Details</b>", styles['Normal']), Paragraph(f"{bus.name} ({bus.bus_type})", styles['Normal'])],
        [Paragraph("<b>Bus Number</b>", styles['Normal']), Paragraph(f"{bus.bus_number}", styles['Normal'])],
        [Paragraph("<b>Route</b>", styles['Normal']), Paragraph(f"{route.source} → {route.destination}", styles['Normal'])],
        [Paragraph("<b>Travel Date</b>", styles['Normal']), Paragraph(f"{schedule.date}", styles['Normal'])],
        [Paragraph("<b>Departure Time</b>", styles['Normal']), Paragraph(f"{schedule.departure_time}", styles['Normal'])],
        [Paragraph("<b>Arrival Time</b>", styles['Normal']), Paragraph(f"{schedule.arrival_time}", styles['Normal'])],
        [Paragraph("<b>Booking Status</b>", styles['Normal']), Paragraph(f"<font color='{'green' if booking.status == 'CONFIRMED' else 'red'}'><b>{booking.status}</b></font>", styles['Normal'])],
    ]

    t_journey = Table(journey_data, colWidths=[160, 360])
    t_journey.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_journey)
    story.append(Spacer(1, 15))

    # Passenger Details Table
    story.append(Paragraph("<b>PASSENGER DETAILS</b>", styles['Heading2']))
    p_data = [["#", "Passenger Name", "Age", "Gender", "Seat Number"]]
    for i, p in enumerate(booking.passengers.all(), 1):
        p_data.append([str(i), p.name, str(p.age), p.gender, p.seat_number])

    t_passengers = Table(p_data, colWidths=[40, 200, 70, 90, 120])
    t_passengers.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2563EB')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_passengers)
    story.append(Spacer(1, 15))

    # Payment Summary
    payment_txn = booking.payment.transaction_id if hasattr(booking, 'payment') else 'N/A'
    payment_method = booking.payment.payment_method if hasattr(booking, 'payment') else 'N/A'
    pay_data = [
        [Paragraph("<b>Total Amount Paid</b>", styles['Normal']), Paragraph(f"<b>₹{booking.total_amount}</b>", styles['Normal'])],
        [Paragraph("<b>Transaction ID</b>", styles['Normal']), Paragraph(payment_txn, styles['Normal'])],
        [Paragraph("<b>Payment Method</b>", styles['Normal']), Paragraph(payment_method, styles['Normal'])],
    ]
    t_pay = Table(pay_data, colWidths=[160, 360])
    t_pay.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F1F5F9')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_pay)
    story.append(Spacer(1, 20))

    story.append(Paragraph("<font size=9 color='#64748B'>Thank you for booking with Bus Reservation System. Please present this ticket along with a valid Government ID proof during travel.</font>", styles['Normal']))

    doc.build(story)
    pdf_value = buffer.getvalue()
    buffer.close()

    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="E-Ticket_{booking.pnr}.pdf"'
    response.write(pdf_value)
    return response


# ADMIN DASHBOARD STATS VIEW
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUserRole])
def admin_dashboard_stats(request):
    total_buses = Bus.objects.count()
    total_routes = Route.objects.count()
    total_schedules = Schedule.objects.count()
    total_bookings = Booking.objects.count()
    confirmed_bookings = Booking.objects.filter(status='CONFIRMED').count()
    cancelled_bookings = Booking.objects.filter(status='CANCELLED').count()

    total_revenue = sum(b.total_amount for b in Booking.objects.filter(status='CONFIRMED'))
    
    recent_bookings = BookingSerializer(
        Booking.objects.select_related('user', 'schedule').order_by('-booking_date')[:10],
        many=True
    ).data

    return Response({
        "total_buses": total_buses,
        "total_routes": total_routes,
        "total_schedules": total_schedules,
        "total_bookings": total_bookings,
        "confirmed_bookings": confirmed_bookings,
        "cancelled_bookings": cancelled_bookings,
        "total_revenue": total_revenue,
        "recent_bookings": recent_bookings
    })
