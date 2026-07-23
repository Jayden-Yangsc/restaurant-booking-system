User
-----------------
id
first_name
last_name
email
password_hash
phone
role

        │
        │ 1
        │
        │
        │ N
Booking
-----------------
id
user_id
restaurant_id
booking_date
booking_time
number_of_people
status

        │
        │ N
        │
        │
        │ 1

Restaurant
-----------------
id
name
address
phone
website
opening_time
closing_time
capacity