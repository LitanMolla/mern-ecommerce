const express = require('express')
const upload = require('../middlewares/uploadMiddleware')
const { userUpdateController, addWishlistController, getWishlistController, removeWishlistController, checkWishlistController } = require('../controllers/userControllers')
const { addtocartController, updateCartQuantityController, getallcarts } = require('../controllers/cartController')
const { paymentCreateController, paymentVerificationController, reOrderController, rePaymentController } = require('../controllers/paymentControllers')
const { reviewController } = require('../controllers/productControllers')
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

/**
 * @swagger
 * /api/v1/user/cart/add:
 *   post:
 *     summary: Add product to cart
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product MongoDB ObjectId
 *                 example: 65a1b2c3d4e5f67890123456
 *               quantity:
 *                 type: number
 *                 default: 1
 *                 example: 1
 *     responses:
 *       200:
 *         description: Quantity updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quantity updated successfully
 *                 data:
 *                   type: object
 *       201:
 *         description: Added to cart successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Added to cart successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Quantity must be greater than 0 or insufficient product stock
 *       404:
 *         description: Product not found
 *       500:
 *         description: Internal server error
 */
router.post('/cart/add', addtocartController)

/**
 * @swagger
 * /api/v1/user/cart/update/quantity/{cartId}:
 *   post:
 *     summary: Increment or decrement cart item quantity
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cartId
 *         required: true
 *         schema:
 *           type: string
 *         description: Cart MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum:
 *                   - inc
 *                   - dec
 *                 example: inc
 *     responses:
 *       200:
 *         description: Cart quantity updated successfully or cart item removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Cart quantity updated successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Invalid type (use inc or dec) or insufficient product stock
 *       404:
 *         description: Cart not found
 *       500:
 *         description: Internal server error
 */
router.post('/cart/update/quantity/:cartId', updateCartQuantityController)

/**
 * @swagger
 * /api/v1/user/cart/all:
 *   get:
 *     summary: Get all cart items for the logged-in user
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All cart found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: All cart found successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 */
router.get('/cart/all', getallcarts)

/**
 * @swagger
 * /api/v1/user/payment/create:
 *   post:
 *     summary: Create a payment and place an order from user cart
 *     tags:
 *       - Payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               coupon:
 *                 type: string
 *                 nullable: true
 *                 example: SAVE10
 *     responses:
 *       200:
 *         description: Payment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *       400:
 *         description: Coupon expired, already used, or minimum purchase amount not met
 *       404:
 *         description: Cart not found or invalid coupon code
 *       500:
 *         description: Internal server error
 */
router.post('/payment/create', paymentCreateController)

/**
 * @swagger
 * /api/v1/user/payment/verify/{tran_id}:
 *   get:
 *     summary: Verify payment status by transaction ID
 *     tags:
 *       - Payment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tran_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *         example: LM-1700000000000
 *     responses:
 *       200:
 *         description: Payment verified successfully or already verified
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Payment verified successfully
 *                 data:
 *                   type: string
 *                   example: Successful
 *       404:
 *         description: Order not found or payment status is not available
 *       500:
 *         description: Internal server error
 */
router.get('/payment/verify/:tran_id', paymentVerificationController)

/**
 * @swagger
 * /api/v1/user/repayment/{orderId}:
 *   post:
 *     summary: Retry payment for a pending or failed order
 *     tags:
 *       - Payment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       200:
 *         description: Repayment initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *       400:
 *         description: Repayment not allowed
 *       404:
 *         description: Order not found
 *       409:
 *         description: Payment already paid, unconfirmed, or already processing
 *       502:
 *         description: Payment initiation unconfirmed
 *       500:
 *         description: Repayment failed
 */
router.post('/repayment/:orderId', rePaymentController)

/**
 * @swagger
 * /api/v1/user/reorder/{orderId}:
 *   get:
 *     summary: Reorder products from an existing order into the cart
 *     tags:
 *       - Payment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       200:
 *         description: Reorder added to cart successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reorder added to cart successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       400:
 *         description: Stock out
 *       404:
 *         description: Order not found
 *       500:
 *         description: Internal server error
 */
router.get('/reorder/:orderId', reOrderController)

/**
 * @swagger
 * /api/v1/user/wishlist:
 *   post:
 *     summary: Add a product to wishlist
 *     tags:
 *       - Wishlist
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product MongoDB ObjectId
 *                 example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       201:
 *         description: Product added to wishlist successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Product added to wishlist successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Invalid product id
 *       404:
 *         description: Product not found
 *       409:
 *         description: Product already in wishlist
 *       500:
 *         description: Internal server error
 */
router.post('/wishlist', addWishlistController)

/**
 * @swagger
 * /api/v1/user/wishlist:
 *   get:
 *     summary: Get all wishlist items for the logged-in user
 *     tags:
 *       - Wishlist
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Wishlist fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Internal server error
 */
router.get('/wishlist', getWishlistController)

/**
 * @swagger
 * /api/v1/user/wishlist/{productId}:
 *   delete:
 *     summary: Remove a product from wishlist
 *     tags:
 *       - Wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       200:
 *         description: Product removed from wishlist successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Product removed from wishlist successfully
 *       400:
 *         description: Invalid product id
 *       404:
 *         description: Product not found in wishlist
 *       500:
 *         description: Internal server error
 */
router.delete('/wishlist/:productId', removeWishlistController)

/**
 * @swagger
 * /api/v1/user/wishlist/check/{productId}:
 *   get:
 *     summary: Check if a product is in the user's wishlist
 *     tags:
 *       - Wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       200:
 *         description: Wishlist status fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 isWishlisted:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Invalid product id
 *       500:
 *         description: Internal server error
 */
router.get('/wishlist/check/:productId', checkWishlistController)

/**
 * @swagger
 * /api/v1/user/review/{productId}:
 *   post:
 *     summary: Submit a review for a purchased product
 *     tags:
 *       - Review
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *         example: 65a1b2c3d4e5f67890123456
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: Great quality product!
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Optional review images
 *     responses:
 *       201:
 *         description: Review submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Review submitted successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Invalid product id or rating must be between 1 and 5
 *       403:
 *         description: You can only review purchased products
 *       409:
 *         description: You have already reviewed this product
 *       500:
 *         description: Internal server error
 */
router.post('/review/:productId',upload.array('images'), reviewController)

module.exports = router