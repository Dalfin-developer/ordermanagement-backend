const mongoose = require('mongoose')

const connectDB = async () => {

    try {

        await mongoose.connect(process.env.DBCONNECTIONSTRING)

        console.log("DB connection successful")

    }
    catch (error) {

        console.log("DB connection failed")
        console.log(error)

        process.exit(1)

    }

}

module.exports = connectDB