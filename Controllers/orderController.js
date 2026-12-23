const orders = require("../Models/orderModel")

const allowedStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
]


// CREATE ORDER
exports.createOrderController = async (req, res, next) => {

    console.log("Inside Create Order Controller")
    console.log(req.body)

    try {

        const {
            customerName,
            productName,
            quantity,
            price
        } = req.body

        // Check required fields
        if (
            !customerName?.trim() ||
            !productName?.trim() ||
            quantity === undefined ||
            price === undefined
        ) {

            const error = new Error("Please provide all order details")
            error.statusCode = 400

            return next(error)

        }

        // Convert values into numbers
        const orderQuantity = Number(quantity)
        const productPrice = Number(price)

        // Validate quantity and price
        if (
            !Number.isFinite(orderQuantity) ||
            !Number.isFinite(productPrice) ||
            orderQuantity < 1 ||
            productPrice < 0
        ) {

            const error = new Error("Invalid quantity or price")
            error.statusCode = 400

            return next(error)

        }

        // Calculate total amount
        const totalAmount = orderQuantity * productPrice

        // Create new order
        const newOrder = await orders.create({

            customerName,
            productName,
            quantity: orderQuantity,
            price: productPrice,
            totalAmount

        })

        return res.status(201).json({

            success: true,
            message: "Order created successfully",
            data: newOrder

        })

    }
    catch (error) {

        next(error)

    }

}


// GET ALL ORDERS
exports.getOrdersController = async (req, res, next) => {

    console.log("Inside Get Orders Controller")

    try {

        // Fetch all orders
        const allOrders = await orders.find().sort({ createdAt: -1 })

        return res.status(200).json({

            success: true,
            message: "Orders fetched successfully",
            data: allOrders

        })

    }
    catch (error) {

        next(error)

    }

}


// UPDATE ORDER STATUS
exports.updateOrderStatusController = async (req, res, next) => {

    console.log("Inside Update Order Status Controller")

    try {

        const { status } = req.body

        const id = req.params.id

        // Validate status
        if (!allowedStatuses.includes(status)) {

            const error = new Error("Invalid order status")
            error.statusCode = 400

            return next(error)

        }

        // Update order status
        const updatedOrder = await orders.findByIdAndUpdate(

            id,

            { status },

            { new: true, runValidators: true }

        )

        // Check whether order exists
        if (!updatedOrder) {

            const error = new Error("Order not found")
            error.statusCode = 404

            return next(error)

        }

        return res.status(200).json({

            success: true,
            message: "Order status updated successfully",
            data: updatedOrder

        })

    }
    catch (error) {

        next(error)

    }

}


// DELETE ORDER
exports.deleteOrderController = async (req, res, next) => {

    console.log("Inside Delete Order Controller")

    try {

        const id = req.params.id

        // Delete order using ID
        const deletedOrder = await orders.findByIdAndDelete(id)

        if (!deletedOrder) {

            const error = new Error("Order not found")
            error.statusCode = 404

            return next(error)

        }

        return res.status(200).json({

            success: true,
            message: "Order deleted successfully",
            data: deletedOrder

        })

    }
    catch (error) {

        next(error)

    }

}


// ORDER SUMMARY USING AGGREGATION
exports.orderSummaryController = async (req, res, next) => {

    console.log("Inside Order Summary Controller")

    try {

        const summary = await orders.aggregate([

            {
                $group: {

                    _id: null,

                    totalOrders: {
                        $sum: 1
                    },

                    totalRevenue: {
                        $sum: "$totalAmount"
                    },

                    pendingOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Pending"] },
                                1,
                                0
                            ]
                        }
                    },

                    processingOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Processing"] },
                                1,
                                0
                            ]
                        }
                    },

                    shippedOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Shipped"] },
                                1,
                                0
                            ]
                        }
                    },

                    deliveredOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Delivered"] },
                                1,
                                0
                            ]
                        }
                    },

                    cancelledOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Cancelled"] },
                                1,
                                0
                            ]
                        }
                    }

                }
            },

            {
                $project: {
                    _id: 0,
                    totalOrders: 1,
                    totalRevenue: 1,
                    pendingOrders: 1,
                    processingOrders: 1,
                    shippedOrders: 1,
                    deliveredOrders: 1,
                    cancelledOrders: 1
                }
            }

        ])

        // Default values when there are no orders
        const result = summary[0] || {

            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            processingOrders: 0,
            shippedOrders: 0,
            deliveredOrders: 0,
            cancelledOrders: 0

        }

        return res.status(200).json({

            success: true,
            message: "Order summary fetched successfully",
            data: result

        })

    }
    catch (error) {

        next(error)

    }

}