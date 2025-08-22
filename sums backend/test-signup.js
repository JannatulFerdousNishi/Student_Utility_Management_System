const { MongoClient } = require('mongodb');

// Test the MongoDB connection and create-user endpoint
async function testSignup() {
  const uri = "mongodb+srv://2231385:DzY7wngwnEiZyGIE@cluster0.wcshabz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB successfully!");
    
    const db = client.db("sums");
    
    // Test if users collection exists
    const collections = await db.listCollections().toArray();
    console.log("📊 Collections:", collections.map(col => col.name));
    
    // Test creating a user
    const testUser = {
      firstName: "Test",
      lastName: "User",
      fullName: "Test User",
      email: "test.user@iub.edu.bd",
      studentId: "1234567",
      phone: "01712345678",
      password: "test123",
      department: "cse",
      semester: "1",
      gender: "male",
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ 
      $or: [
        { email: testUser.email.toLowerCase() },
        { studentId: testUser.studentId }
      ]
    });
    
    if (existingUser) {
      console.log("⚠️ Test user already exists, skipping insertion");
    } else {
      const result = await db.collection('users').insertOne(testUser);
      console.log("✅ Test user created successfully:", result.insertedId);
    }
    
    // Count total users
    const userCount = await db.collection('users').countDocuments();
    console.log("👥 Total users in database:", userCount);
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await client.close();
  }
}

testSignup(); 