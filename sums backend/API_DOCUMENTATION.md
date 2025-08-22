# SUMS API Documentation

## User Management

### Create User

**Endpoint:** `POST /create-user`

**Description:** Creates a new user account in the system.

**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)", 
  "email": "string (required, unique)",
  "studentId": "string (required, unique)",
  "phone": "string (required)",
  "password": "string (required, min 8 chars)",
  "department": "string (required)",
  "semester": "string (required, 1-8)",
  "gender": "string (required, male/female/other)"
}
```

**Field Validations:**
- `firstName`, `lastName`: Minimum 2 characters
- `email`: Valid email format, will be stored in lowercase
- `studentId`: Minimum 5 characters, must be unique
- `phone`: Valid phone number format
- `password`: Minimum 8 characters, must contain uppercase, lowercase, number, and special character
- `department`: Must be one of the predefined departments
- `semester`: Must be 1-8
- `gender`: Must be male, female, or other

**Success Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "_id": "ObjectId",
    "firstName": "string",
    "lastName": "string", 
    "fullName": "string",
    "email": "string",
    "studentId": "string",
    "phone": "string",
    "department": "string",
    "semester": "number",
    "gender": "string",
    "role": "user",
    "createdAt": "Date",
    "updatedAt": "Date",
    "isActive": true,
    "bookings": [],
    "payments": []
  }
}
```

**Error Responses:**

**400 Bad Request - Validation Error:**
```json
{
  "success": false,
  "message": "All fields are required"
}
```

**400 Bad Request - Invalid Email:**
```json
{
  "success": false,
  "message": "Please provide a valid email address"
}
```

**400 Bad Request - Invalid Phone:**
```json
{
  "success": false,
  "message": "Please provide a valid phone number"
}
```

**400 Bad Request - Weak Password:**
```json
{
  "success": false,
  "message": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
}
```

**409 Conflict - User Already Exists:**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal server error"
}
```

**Example Usage:**

```javascript
// Frontend JavaScript
const userData = {
  firstName: "John",
  lastName: "Doe", 
  email: "john.doe@iub.edu.bd",
  studentId: "2023001",
  phone: "01712345678",
  password: "SecurePass123!",
  department: "cse",
  semester: "3",
  gender: "male"
};

const response = await fetch('http://localhost:3000/create-user', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(userData)
});

const result = await response.json();
```

**Notes:**
- Passwords are currently stored in plain text (should be hashed in production)
- Email addresses are automatically converted to lowercase
- Student ID and email must be unique across all users
- The user is automatically assigned the "user" role
- Created users are active by default
- The endpoint includes comprehensive validation and error handling 