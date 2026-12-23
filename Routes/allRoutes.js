const express = require('express')

const orderController = require('../Controllers/orderController')

const router = new express.Router()


router.post('/orders', orderController.createOrderController)

router.get('/orders', orderController.getOrdersController)

router.get('/orders/summary', orderController.orderSummaryController)

router.patch('/orders/:id/status', orderController.updateOrderStatusController)

router.delete('/orders/:id', orderController.deleteOrderController)


module.exports = router