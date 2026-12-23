# Airbnb Clone (MERN)

## Run
1. `cd Backend && cp .env.example .env` (fill MongoDB + Cloudinary values) → `npm install` → `npm run dev`
2. `cd Frontend && npm install && npm run dev` → open http://localhost:5173

## Upgrades in this version
- Date-based bookings: overlapping dates are rejected, price calculated on the server, can't book own listing
- Only the guest/host can cancel a booking; only the host can delete a listing (blocked while bookings are active)
- Real reviews (1-5 stars + comment, one per guest, only guests who booked); listing rating = average
- Wishlist (heart on cards), booked-dates display in the booking popup
- Live search: the top search bar filters listings as you type (city, landmark, title, category), combined with category tabs (`GET /api/listing/search` also supports price/rating/date filters)
- Validation on signup/login, password no longer returned, image-only uploads (5MB), `.env.example`
