const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB connection URI
const uri =
  "mongodb+srv://2231385:DzY7wngwnEiZyGIE@cluster0.wcshabz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Create MongoDB client
const client = new MongoClient(uri);

// Connect to MongoDB
async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB successfully!");

    // Test the connection
    const db = client.db();
    const collections = await db.listCollections().toArray();
    console.log(`📊 Database has ${collections.length} collections`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
  }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get("/", (req, res) => {
  res.json({ message: "working....." });
});

// MongoDB test route
app.get("/db-test", async (req, res) => {
  try {
    const db = client.db();
    const collections = await db.listCollections().toArray();
    res.json({
      message: "MongoDB connection test",
      connected: client.topology?.isConnected(),
      database: db.databaseName,
      collections: collections.map((col) => col.name),
    });
  } catch (error) {
    res.status(500).json({
      error: "Database test failed",
      message: error.message,
    });
  }
});


app.post('/api/login', (req, res) => {
  const { email, password, group } = req.body;
  // Validate credentials from your database
  // If valid:
  res.json({
    success: true,
    user: { email, group },
    token: "SOME_JWT_OR_SESSION_TOKEN"
  });
  // If invalid:
  // res.status(401).json({ success: false, message: "Invalid credentials" });
});

// Create user endpoint with validation
app.post("/create-user", async (req, res) => {
  try {
    const db = client.db("sums");
    // Extract user data from request body
    const {
      firstName,
      lastName,
      email,
      studentId,
      phone,
      password,
      department,
      semester,
      gender
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !studentId || !phone || !password || !department || !semester || !gender) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    // Only require at least 4 characters for password
    if (password.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 4 characters long"
      });
    }

    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ 
      $or: [
        { email: email.toLowerCase() },
        { studentId: studentId }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.email === email.toLowerCase() 
          ? "Email already registered" 
          : "Student ID already registered"
      });
    }

    // Create new user
    const newUser = {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      studentId,
      phone,
      password,
      department,
      semester,
      gender,
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);

    if (result.insertedId) {
      // Remove password from response
      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({
        success: true,
        message: 'Account created successfully!',
        user: userWithoutPassword
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to create account'
      });
    }
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Login endpoint
app.post("/login", async (req, res) => {
  try {
    const db = client.db("sums");
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }
    const user = await db.collection("users").findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }
    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      success: true,
      message: "Login successful",
      user: userWithoutPassword
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Book Gym Slot endpoint
app.post('/api/book-gym-slot', async (req, res) => {
  try {
    const db = client.db("sums");
    const { email, group, day, time, packageType, paymentMethod, paymentDetails } = req.body;

    if (!email || !day || !time || !packageType || !paymentMethod) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }
    // Validate payment details
    if (paymentMethod === 'card') {
      if (!paymentDetails || !paymentDetails.cardNumber || !paymentDetails.expiry || !paymentDetails.cvv) {
        return res.status(400).json({ success: false, message: "Missing card payment details." });
      }
    } else if (paymentMethod === 'mobile') {
      if (!paymentDetails || !paymentDetails.mobileNumber || !paymentDetails.txnNumber) {
        return res.status(400).json({ success: false, message: "Missing mobile payment details." });
      }
    }

    // Optionally: Check if user exists
    const user = await db.collection("users").findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Optionally: Check for double booking
    const existingBooking = await db.collection("gym_bookings").findOne({ email: email.toLowerCase(), day, time });
    if (existingBooking) {
      return res.status(409).json({ success: false, message: "You have already booked this slot." });
    }

    // Save booking
    const booking = {
      email: email.toLowerCase(),
      group,
      day,
      time,
      packageType,
      paymentMethod,
      paymentDetails,
      bookedAt: new Date()
    };
    await db.collection("gym_bookings").insertOne(booking);

    res.json({ success: true, message: "Booking successful!", booking });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Gym Payment endpoint
app.post('/api/gym-payment', async (req, res) => {
  try {
    const db = client.db("sums");
    const {
      email,         // email from form
      userEmail,     // email from localStorage (logged in user)
      group,
      packageType,
      paymentMethod,
      paymentDetails,
      amount,
      day,
      time
    } = req.body;

    if (!email || !userEmail || !group || !packageType || !paymentMethod || !amount) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }

    // Optionally: Check if user exists
    const user = await db.collection("users").findOne({ email: userEmail.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Save payment
    const payment = {
      email: email.toLowerCase(),
      userEmail: userEmail.toLowerCase(),
      group,
      packageType,
      paymentMethod,
      paymentDetails,
      amount,
      day,
      time,
      paidAt: new Date(),
      transactionId: Math.random().toString(36).substr(2, 9) // simple random ID
    };
    await db.collection("gym_payments").insertOne(payment);

    // Update booking with payment info if exists
    if (day && time) {
      await db.collection("gym_bookings").updateOne(
        { email: email.toLowerCase(), day, time },
        { $set: { packageType, paymentMethod, paymentDetails } }
      );
    }

    res.json({ success: true, message: "Payment successful!", transactionId: payment.transactionId });
  } catch (error) {
    console.error("Payment error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Shuttle Payment endpoint
app.post('/api/shuttle-payment', async (req, res) => {
  try {
    const db = client.db("sums");
    const {
      email,         // email from form
      userEmail,     // email from localStorage (logged in user)
      group,
      packageType,
      paymentMethod,
      paymentDetails,
      amount
    } = req.body;

    if (!email || !userEmail || !group || !packageType || !paymentMethod || !amount) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }

    // Optionally: Check if user exists
    const user = await db.collection("users").findOne({ email: userEmail.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Save payment
    const payment = {
      email: email.toLowerCase(),
      userEmail: userEmail.toLowerCase(),
      group,
      packageType,
      paymentMethod,
      paymentDetails,
      amount,
      paidAt: new Date(),
      transactionId: Math.random().toString(36).substr(2, 9) // simple random ID
    };
    await db.collection("shuttle_payments").insertOne(payment);

    res.json({ success: true, message: "Payment successful!", transactionId: payment.transactionId });
  } catch (error) {
    console.error("Shuttle payment error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Shuttle Seat Booking endpoint
app.post('/api/book-shuttle-seat', async (req, res) => {
  try {
    const db = client.db("sums");
    const { email, group, route, date, time, packageType, paymentMethod, paymentDetails } = req.body;
    if (!email || !route || !date || !time || !packageType || !paymentMethod) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }
    // Validate payment details
    if (paymentMethod === 'card') {
      if (!paymentDetails || !paymentDetails.cardNumber || !paymentDetails.expiry || !paymentDetails.cvv) {
        return res.status(400).json({ success: false, message: "Missing card payment details." });
      }
    } else if (paymentMethod === 'mobile') {
      if (!paymentDetails || !paymentDetails.mobileNumber || !paymentDetails.txnNumber) {
        return res.status(400).json({ success: false, message: "Missing mobile payment details." });
      }
    }
    // Optionally: Check if user exists
    const user = await db.collection("users").findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    // Prevent double booking for same user, route, date, and time
    const existingBooking = await db.collection("shuttle_bookings").findOne({ email: email.toLowerCase(), route, date, time });
    if (existingBooking) {
      return res.status(409).json({ success: false, message: "You have already booked this seat." });
    }
    // Save booking
    const booking = {
      email: email.toLowerCase(),
      group,
      route,
      date,
      time,
      packageType,
      paymentMethod,
      paymentDetails,
      bookedAt: new Date()
    };
    await db.collection("shuttle_bookings").insertOne(booking);
    res.json({ success: true, message: "Booking successful!", booking });
  } catch (error) {
    console.error("Shuttle seat booking error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Get all gym bookings with user name and payment status
app.get('/api/admin/gym-bookings', async (req, res) => {
  try {
    const db = client.db("sums");
    const bookings = await db.collection("gym_bookings").find({}).toArray();
    const users = await db.collection("users").find({}).toArray();
    const payments = await db.collection("gym_payments").find({}).toArray();
    const bookingsWithDetails = bookings.map(b => {
      const user = users.find(u => u.email === b.email);
      const payment = payments.find(p => p.email === b.email && p.day === b.day && p.time === b.time);
      return {
        ...b,
        name: user ? (user.fullName || user.firstName + ' ' + user.lastName) : '',
        packageType: b.packageType || (payment ? payment.packageType : ''),
        paymentMethod: b.paymentMethod || (payment ? payment.paymentMethod : ''),
        paymentDetails: b.paymentDetails || (payment ? payment.paymentDetails : ''),
        paymentStatus: payment ? 'Paid' : 'Unpaid'
      };
    });
    res.json({ success: true, bookings: bookingsWithDetails });
  } catch (error) {
    console.error("Admin gym bookings error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Get all shuttle bookings with user name and payment status
app.get('/api/admin/shuttle-bookings', async (req, res) => {
  try {
    const db = client.db("sums");
    const bookings = await db.collection("shuttle_bookings").find({}).toArray();
    const users = await db.collection("users").find({}).toArray();
    const payments = await db.collection("shuttle_payments").find({}).toArray();
    const bookingsWithDetails = bookings.map(b => {
      const user = users.find(u => u.email === b.email);
      const payment = payments.find(p => p.email === b.email && p.route === b.route && p.date === b.date && p.time === b.time);
      return {
        ...b,
        name: user ? (user.fullName || user.firstName + ' ' + user.lastName) : '',
        packageType: b.packageType || (payment ? payment.packageType : ''),
        paymentMethod: b.paymentMethod || (payment ? payment.paymentMethod : ''),
        paymentDetails: b.paymentDetails || (payment ? payment.paymentDetails : ''),
        paymentStatus: payment ? 'Paid' : 'Unpaid'
      };
    });
    res.json({ success: true, bookings: bookingsWithDetails });
  } catch (error) {
    console.error("Admin shuttle bookings error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Get all gym payments
app.get('/api/admin/gym-payments', async (req, res) => {
  try {
    const db = client.db("sums");
    const payments = await db.collection("gym_payments").find({}).toArray();
    res.json({ success: true, payments });
  } catch (error) {
    console.error("Admin gym payments error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Approve a gym booking
app.post('/api/admin/gym-booking/approve/:id', async (req, res) => {
  try {
    const db = client.db("sums");
    const { id } = req.params;
    const { ObjectId } = require('mongodb');
    const result = await db.collection("gym_bookings").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'Approved' } }
    );
    if (result.modifiedCount === 1) {
      res.json({ success: true, message: 'Booking approved.' });
    } else {
      res.status(404).json({ success: false, message: 'Booking not found.' });
    }
  } catch (error) {
    console.error("Admin approve gym booking error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Get all shuttle payments
app.get('/api/admin/shuttle-payments', async (req, res) => {
  try {
    const db = client.db("sums");
    const payments = await db.collection("shuttle_payments").find({}).toArray();
    res.json({ success: true, payments });
  } catch (error) {
    console.error("Admin shuttle payments error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Approve a shuttle booking
app.post('/api/admin/shuttle-booking/approve/:id', async (req, res) => {
  try {
    const db = client.db("sums");
    const { id } = req.params;
    const { ObjectId } = require('mongodb');
    const result = await db.collection("shuttle_bookings").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'Approved' } }
    );
    if (result.modifiedCount === 1) {
      res.json({ success: true, message: 'Booking approved.' });
    } else {
      res.status(404).json({ success: false, message: 'Booking not found.' });
    }
  } catch (error) {
    console.error("Admin approve shuttle booking error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Admin: Dashboard stats endpoint
app.get('/api/admin/dashboard-stats', async (req, res) => {
  try {
    console.log('Dashboard stats request received');
    const db = client.db("sums");
    
    // Check if collections exist
    const collections = await db.listCollections().toArray();
    console.log('Available collections:', collections.map(c => c.name));
    
    const [gymBookings, shuttleBookings, gymPayments, shuttlePayments, students] = await Promise.all([
      db.collection("gym_bookings").countDocuments(),
      db.collection("shuttle_bookings").countDocuments(),
      db.collection("gym_payments").countDocuments(),
      db.collection("shuttle_payments").countDocuments(),
      db.collection("users").countDocuments()
    ]);
    
    const stats = {
      success: true,
      gymBookings,
      shuttleBookings,
      gymPayments,
      shuttlePayments,
      students
    };
    
    console.log('Dashboard stats calculated:', stats);
    res.json(stats);
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Get user profile, booking, and payment history by email
app.get('/api/user/profile', async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }
    const db = client.db('sums');
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    // Get booking and payment history
    const gymBookingsRaw = await db.collection('gym_bookings').find({ email: email.toLowerCase() }).toArray();
    const shuttleBookingsRaw = await db.collection('shuttle_bookings').find({ email: email.toLowerCase() }).toArray();
    const gymPayments = await db.collection('gym_payments').find({ email: email.toLowerCase() }).toArray();
    const shuttlePayments = await db.collection('shuttle_payments').find({ email: email.toLowerCase() }).toArray();

    // Attach status and paymentStatus to each booking
    const gymBookings = gymBookingsRaw.map(b => {
      let status = b.status || 'Booked';
      let paymentStatus = 'Unpaid';
      if (status === 'Approved') {
        paymentStatus = 'Paid';
      } else {
        const payment = gymPayments.find(p => p.email === b.email && p.day === b.day && p.time === b.time);
        if (payment) paymentStatus = 'Paid';
      }
      return {
        ...b,
        status,
        paymentStatus
      };
    });
    const shuttleBookings = shuttleBookingsRaw.map(b => {
      let status = b.status || 'Booked';
      let paymentStatus = 'Unpaid';
      if (status === 'Approved') {
        paymentStatus = 'Paid';
      } else {
        const payment = shuttlePayments.find(p => p.email === b.email && p.route === b.route && p.date === b.date && p.time === b.time);
        if (payment) paymentStatus = 'Paid';
      }
      return {
        ...b,
        status,
        paymentStatus
      };
    });

    res.json({
      success: true,
      user: {
        name: user.fullName || user.firstName + ' ' + user.lastName,
        email: user.email,
        studentId: user.studentId,
        role: user.role,
        department: user.department,
        semester: user.semester,
        phone: user.phone,
        gender: user.gender
      },
      gymBookings,
      shuttleBookings,
      gymPayments,
      shuttlePayments
    });
  } catch (error) {
    console.error('User profile fetch error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Update user name by email
app.post('/api/user/update-name', async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email || !name) {
      return res.status(400).json({ success: false, message: 'Email and name are required.' });
    }
    const db = client.db('sums');
    // Optionally split name into first/last
    const [firstName, ...rest] = name.trim().split(' ');
    const lastName = rest.join(' ');
    const update = {
      fullName: name.trim(),
      firstName: firstName || name.trim(),
      lastName: lastName || ''
    };
    const result = await db.collection('users').updateOne(
      { email: email.toLowerCase() },
      { $set: update }
    );
    if (result.modifiedCount === 1) {
      res.json({ success: true });
    } else {
      res.status(404).json({ success: false, message: 'User not found.' });
    }
  } catch (error) {
    console.error('Update name error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Change user password
app.post('/api/user/change-password', async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;
    if (!email || !currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const db = client.db('sums');
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.password !== currentPassword) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }
    // Only require at least 4 characters
    if (newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters long.' });
    }
    // Update password
    const result = await db.collection('users').updateOne(
      { email: email.toLowerCase() },
      { $set: { password: newPassword, updatedAt: new Date() } }
    );
    if (result.modifiedCount === 1) {
      res.json({ success: true, message: 'Password changed successfully.' });
    } else {
      res.status(500).json({ success: false, message: 'Failed to update password.' });
    }
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`server is running at http://localhost:${PORT}`);
  // Connect to MongoDB after server starts
  await connectToMongoDB();
});

module.exports = app;
