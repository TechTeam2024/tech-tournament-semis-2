const express = require("express");
const app = express();

app.use(express.json());

// ===============================
// In-memory data stores
// ===============================
let events = [];
let bookings = [];
let nextEventId = 1;
let nextBookingId = 1;

// ===============================
// Routes
// ===============================

// 1️⃣ Create a new event
app.post("/events", (req, res) => {
  const { name, date, totalTickets } = req.body;
  if (!name || !date || !totalTickets)
    return res.status(400).json({ message: "Missing required fields" });

  const event = {
    id: nextEventId++,
    name,
    date,
    totalTickets,
    ticketsAvailable: totalTickets,
  };
  events.push(event);
  res.status(201).json(event);
});

// 2️⃣ Get all events
app.get("/events", (req, res) => {
  res.json(events);
});

// 3️⃣ Book tickets for an event
app.post("/book", (req, res) => {
  const { eventId, userName, numberOfTickets } = req.body;

  if (!eventId || !userName || !numberOfTickets)
    return res.status(400).json({ message: "Missing required fields" });

  const event = events.find((e) => e.id === eventId);
  if (!event) return res.status(404).json({ message: "Event not found" });

  if (event.ticketsAvailable < numberOfTickets)
    return res.status(400).json({ message: "Not enough tickets available" });

  event.ticketsAvailable -= numberOfTickets;

  const booking = {
    id: nextBookingId++,
    eventId,
    userName,
    numberOfTickets,
    isValid: true,
  };
  bookings.push(booking);

  res.status(201).json({
    message: "Booking successful",
    bookingId: booking.id,
    eventId: event.id,
    remainingTickets: event.ticketsAvailable,
  });
});

// 4️⃣ Validate a booking (ticket validation)
app.post("/validate", (req, res) => {
  const { bookingId } = req.body;

  if (!bookingId)
    return res.status(400).json({ message: "Booking ID required" });

  const booking = bookings.find((b) => b.id === bookingId);

  if (!booking) return res.status(404).json({ message: "Booking not found" });

  if (!booking.isValid)
    return res.status(400).json({ message: "Ticket already used" });

  booking.isValid = false;

  res.json({
    message: "Ticket validated successfully",
    bookingId: booking.id,
    userName: booking.userName,
  });
});

// 5️⃣ Get all bookings (for debugging/admin)
app.get("/bookings", (req, res) => {
  res.json(bookings);
});

module.exports = app;
