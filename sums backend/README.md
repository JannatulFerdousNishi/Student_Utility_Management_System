# Basic Node.js Backend

A simple Node.js backend server using Express, CORS, and dotenv.

## Features

- Express.js server
- CORS enabled for cross-origin requests
- Environment variables support with dotenv
- Basic GET endpoint that returns "working....."
- Health check endpoint

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory with:
```
PORT=3000
NODE_ENV=development
```

3. Start the server:
```bash
# For development (with nodemon)
npm run dev

# For production
npm start
```

## API Endpoints

- `GET /` - Returns `{"message": "working....."}`
- `GET /health` - Returns server status and timestamp

## Usage

Once the server is running, you can:

- Visit `http://localhost:3000` in your browser
- Use tools like Postman or curl to test the API
- The server will respond with JSON data

## Dependencies

- express: Web framework
- cors: Cross-origin resource sharing
- dotenv: Environment variables management
- nodemon: Development server with auto-restart 