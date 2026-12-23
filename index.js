require('dotenv').config()

const express = require('express')
const cors = require('cors')

const routes = require('./Routes/allRoutes')

const connectDB = require('./Config/db')

const errorMiddleware = require('./Middlewares/errorMiddleware')


// Create server
const server = express()


// Enable CORS
server.use(cors())


// Parse JSON request body
server.use(express.json())


// Use API routes
server.use(routes)


// Root API
server.get("/", (req, res) => {

    res.status(200).send(
        "<h1>Order Management Server Started</h1>"
    )

})


// Handle undefined routes
server.use((req, res, next) => {

    const error = new Error("API route not found")

    error.statusCode = 404

    next(error)

})


// Centralized error handling
server.use(errorMiddleware)


// Port number
const PORT = process.env.PORT || 3000


// Connect database and start server
connectDB().then(() => {

    server.listen(PORT, () => {

        console.log(`Server started on port ${PORT}`)

    })

})