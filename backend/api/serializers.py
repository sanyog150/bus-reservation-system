from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Bus, Route, Schedule, Seat, Booking, Passenger, Payment

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role', 'is_staff')
        read_only_fields = ('id', 'is_staff')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'first_name', 'last_name', 'phone', 'role')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role=validated_data.get('role', 'passenger')
        )
        return user


class BusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bus
        fields = '__all__'


class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = '__all__'


class SeatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seat
        fields = '__all__'


class ScheduleSerializer(serializers.ModelSerializer):
    bus_details = BusSerializer(source='bus', read_only=True)
    route_details = RouteSerializer(source='route', read_only=True)
    available_seats = serializers.SerializerMethodField()

    class Meta:
        model = Schedule
        fields = '__all__'

    def get_available_seats(self, obj):
        return obj.available_seats_count()


class PassengerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Passenger
        fields = ('id', 'name', 'age', 'gender', 'seat_number')


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class BookingSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    schedule_details = ScheduleSerializer(source='schedule', read_only=True)
    passengers = PassengerSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    seats_list = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = ('id', 'pnr', 'user', 'user_details', 'schedule', 'schedule_details', 
                  'seats', 'seats_list', 'total_amount', 'status', 'booking_date', 
                  'passengers', 'payment')
        read_only_fields = ('id', 'pnr', 'user', 'booking_date', 'status')

    def get_seats_list(self, obj):
        return [seat.seat_number for seat in obj.seats.all()]


class BookingCreateSerializer(serializers.Serializer):
    schedule_id = serializers.IntegerField()
    seat_numbers = serializers.ListField(child=serializers.CharField(max_length=10))
    passengers = serializers.ListField(
        child=serializers.DictField()
    )
    payment_method = serializers.CharField(max_length=50, default='UPI')

    def validate_passengers(self, value):
        if not value:
            raise serializers.ValidationError("At least one passenger detail is required.")
        for p in value:
            if 'name' not in p or 'age' not in p or 'gender' not in p or 'seat_number' not in p:
                raise serializers.ValidationError("Each passenger must have name, age, gender, and seat_number.")
        return value
