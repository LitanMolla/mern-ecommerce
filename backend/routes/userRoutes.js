const express = require('express')
const { userUpdateController } = require('../controllers/userControllers')
const { addtocartController, updateCartQuantityController, getallcarts } = require('../controllers/cartController')
const { paymentCreateController, paymentVerificationController, reOrderController } = require('../controllers/paymentControllers')
const router = express.Router()

/**
 * @swagger
 * /api/v1/user/update/{id}:
 *   post:
 *     summary: Update user
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *         example: 65a1b2c3d4e5f67890123456
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               fullName: Litan Molla
 *               email: litan@gmail.com
 *
 *     responses:
 *       200:
 *         description: User updated successfully
 *
 *       400:
 *         description: User ID required or User not found
 *
 *       500:
 *         description: Internal server error
 */
router.post('/update/:id', userUpdateController)

router.post('/cart/add', addtocartController)
router.post('/cart/update/quantity/:cartId', updateCartQuantityController)
router.get('/cart/all', getallcarts)

router.post('/payment/create', paymentCreateController)
router.get('/payment/verify/:tran_id', paymentVerificationController)
router.get('/reorder/:orderId', reOrderController)

module.exports = router