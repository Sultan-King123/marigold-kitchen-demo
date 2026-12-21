# Marigold Kitchen Demo

A fictional restaurant website concept by Sultan, built to practise small-business web design.

> The restaurant, menu, prices, address, phone number and reviews are sample content. This demo does not take real bookings or orders.

## What is included

- Home page with hero image, featured dishes and a sample review
- Menu page with category filters: Mains, Breads and Sweets
- Visit page with sample opening hours and contact details
- Booking enquiry form that prepares a copy-ready message on the visitor's device
- Order list: add dishes, change quantities, see the total and copy an order message
- Mobile quick-action bar for Menu, Book a table and Visit
- Keyboard focus styles and reduced-motion support

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project files

- `index.html` — page shell
- `main.css` — original site styles
- `main.js` — bundled React app for Home, Menu and Visit pages
- `enhancements.css` — booking, order-list and mobile-action styles
- `enhancements.js` — booking form, order list and mobile quick actions
- `img-*.js` — bundled sample food and restaurant images

## Next ideas

1. Replace sample prices and contact details with a real client's details.
2. Add English/Arabic language switching.
3. Add a gallery and customer reviews section.
4. Connect the booking form to the restaurant's real email or WhatsApp number.
5. Publish the site with GitHub Pages.
