import express from "express";

const app = express();
const PORT = 4500;

const HOTEL_INFO = {
  name: "Sunrise Residency Hotel",
  checkIn: "12:00 PM",
  checkOut: "11:00 AM",
  facilities: [
    "Free Wi-Fi",
    "24/7 Front Desk",
    "Complimentary Breakfast",
    "Airport Shuttle",
    "Rooftop Dining"
  ]
};

let rooms = [
  {
    id: 1,
    name: "Cozy Standard",
    type: "Standard",
    view: "City View",
    pricePerNight: 2500,
    roomsLeft: 6
  },
  {
    id: 2,
    name: "Royal Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 4500,
    roomsLeft: 0
  },
  {
    id: 3,
    name: "Garden Suite",
    type: "Suite",
    view: "Garden View",
    pricePerNight: 7200,
    roomsLeft: 3
  }
];

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Parse JSON request bodies
app.use(express.json());

// Q1. HTML routes
app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${HOTEL_INFO.name}</title>
      </head>
      <body>
        <h1>Welcome to ${HOTEL_INFO.name}</h1>
        <p>Manage room types and check availability via our REST API.</p>
      </body>
    </html>
  `);
});

app.get("/facilities", (req, res) => {
  const facilityItems = HOTEL_INFO.facilities
    .map((item) => `<li>${item}</li>`)
    .join("");

  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Facilities - ${HOTEL_INFO.name}</title>
      </head>
      <body>
        <h1>${HOTEL_INFO.name} - Facilities</h1>
        <p><strong>Check-in Time:</strong> ${HOTEL_INFO.checkIn}</p>
        <p><strong>Check-out Time:</strong> ${HOTEL_INFO.checkOut}</p>
        <ul>${facilityItems}</ul>
      </body>
    </html>
  `);
});

// Q2. JSON routes (/rooms/available MUST come before /rooms/:id)
app.get("/rooms", (req, res) => {
  res.status(200).json(rooms);
});

app.get("/rooms/available", (req, res) => {
  const availableRooms = rooms.filter((room) => room.roomsLeft > 0);
  res.status(200).json(availableRooms);
});

app.get("/rooms/:id", (req, res) => {
  const roomId = Number(req.params.id);
  const room = rooms.find((r) => r.id === roomId);

  if (!room) {
    return res.status(404).json({ error: `Room with id ${roomId} not found` });
  }

  res.status(200).json(room);
});

// Q3. Create, update, delete rooms
app.post("/rooms", (req, res) => {
  const { id, name, type, view, pricePerNight, roomsLeft } = req.body ?? {};

  if (
    id === undefined ||
    !name ||
    !type ||
    !view ||
    pricePerNight === undefined ||
    roomsLeft === undefined
  ) {
    return res.status(400).json({
      error: "All fields (id, name, type, view, pricePerNight, roomsLeft) are required"
    });
  }

  if (typeof pricePerNight !== "number" || Number.isNaN(pricePerNight) || pricePerNight <= 0) {
    return res.status(400).json({
      error: "pricePerNight must be a positive number"
    });
  }

  const numericId = Number(id);
  if (rooms.some((r) => r.id === numericId)) {
    return res.status(409).json({
      error: `Room with id ${numericId} already exists`
    });
  }

  const newRoom = {
    id: numericId,
    name,
    type,
    view,
    pricePerNight,
    roomsLeft: Number(roomsLeft)
  };

  rooms.push(newRoom);

  res.status(201).json({
    message: "Room added successfully",
    room: newRoom
  });
});

app.put("/rooms/:id", (req, res) => {
  const roomId = Number(req.params.id);
  const index = rooms.findIndex((r) => r.id === roomId);

  if (index === -1) {
    return res.status(404).json({ error: `Room with id ${roomId} not found` });
  }

  const { name, type, view, pricePerNight, roomsLeft } = req.body ?? {};

  if (pricePerNight !== undefined && (typeof pricePerNight !== "number" || pricePerNight <= 0)) {
    return res.status(400).json({ error: "pricePerNight must be a positive number" });
  }

  rooms[index] = {
    ...rooms[index],
    ...(name !== undefined && { name }),
    ...(type !== undefined && { type }),
    ...(view !== undefined && { view }),
    ...(pricePerNight !== undefined && { pricePerNight }),
    ...(roomsLeft !== undefined && { roomsLeft: Number(roomsLeft) }),
    id: roomId // Preserve original id
  };

  res.status(200).json({
    message: "Room updated successfully",
    room: rooms[index]
  });
});

app.delete("/rooms/:id", (req, res) => {
  const roomId = Number(req.params.id);
  const index = rooms.findIndex((r) => r.id === roomId);

  if (index === -1) {
    return res.status(404).json({ error: `Room with id ${roomId} not found` });
  }

  const [deletedRoom] = rooms.splice(index, 1);

  res.status(200).json({
    message: "Room deleted successfully",
    room: deletedRoom
  });
});

// Q4. 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error-handling middleware (invalid JSON -> 400, others -> 500)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});