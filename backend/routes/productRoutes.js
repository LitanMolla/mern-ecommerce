const express = require('express')
const { getAllProductsController, getSingleProductsController, getProductReviewsController } = require('../controllers/productControllers')
const router = express.Router()

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get all approved products
 *     description: Retrieve all approved products with populated owner, category, and subcategory information.
 *     tags:
 *       - Products
 *     responses:
 *       200:
 *         description: Products retrieved successfully.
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
 *                   example: Products get successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 65a1b2c3d4e5f67890123456
 *                       title:
 *                         type: string
 *                         example: Wireless Headphone
 *                       slug:
 *                         type: string
 *                         example: wireless-headphone
 *                       sku:
 *                         type: string
 *                         example: LM-AbCdEf1234
 *                       description:
 *                         type: string
 *                         example: High quality wireless headphone
 *                       shortDescription:
 *                         type: string
 *                         example: Premium wireless headphone
 *                       price:
 *                         type: number
 *                         example: 2500
 *                       discountPrice:
 *                         type: number
 *                         example: 2000
 *                       discountType:
 *                         type: string
 *                         example: percentage
 *                       stock:
 *                         type: number
 *                         example: 50
 *                       status:
 *                         type: string
 *                         example: approved
 *                       images:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             url:
 *                               type: string
 *                               example: uploads/products/image-123.jpg
 *                             isMain:
 *                               type: boolean
 *                               example: true
 *                       owner:
 *                         type: object
 *                         description: Populated product owner information
 *                       category:
 *                         type: object
 *                         description: Populated category information
 *                       subCategory:
 *                         type: object
 *                         description: Populated subcategory information
 *
 *       500:
 *         description: Internal server error.
 */
router.get('/', getAllProductsController)


/**
 * @swagger
 * /api/v1/products/{id}:
 *   get:
 *     summary: Get a single product by ID
 *     description: Retrieve product details by product ID with populated owner, category, and subcategory information.
 *     tags:
 *       - Products
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product ID
 *         schema:
 *           type: string
 *         example: 65a1b2c3d4e5f67890123456
 *
 *     responses:
 *       200:
 *         description: Product retrieved successfully.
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
 *                   example: Product get successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: 65a1b2c3d4e5f67890123456
 *                     title:
 *                       type: string
 *                       example: Wireless Headphone
 *                     slug:
 *                       type: string
 *                       example: wireless-headphone
 *                     sku:
 *                       type: string
 *                       example: LM-AbCdEf1234
 *                     description:
 *                       type: string
 *                       example: High quality wireless headphone
 *                     shortDescription:
 *                       type: string
 *                       example: Premium wireless headphone
 *                     price:
 *                       type: number
 *                       example: 2500
 *                     discountPrice:
 *                       type: number
 *                       example: 2000
 *                     discountType:
 *                       type: string
 *                       example: percentage
 *                     stock:
 *                       type: number
 *                       example: 50
 *                     status:
 *                       type: string
 *                       example: approved
 *                     images:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           url:
 *                             type: string
 *                             example: uploads/products/image-123.jpg
 *                           isMain:
 *                             type: boolean
 *                             example: true
 *                     owner:
 *                       type: object
 *                       description: Populated product owner information
 *                     category:
 *                       type: object
 *                       description: Populated category information
 *                     subCategory:
 *                       type: object
 *                       description: Populated subcategory information
 *
 *       404:
 *         description: Product not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Product not found
 *
 *       500:
 *         description: Internal server error.
 */
router.get('/:id', getSingleProductsController)

/**
 * @swagger
 * /api/v1/products/reviews/{productId}:
 *   get:
 *     summary: Get all reviews for a product
 *     description: Retrieve all reviews for a specific product by product ID with populated user fullName.
 *     tags:
 *       - Products
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         description: Product MongoDB ObjectId
 *         schema:
 *           type: string
 *         example: 65a1b2c3d4e5f67890123456
 *     responses:
 *       200:
 *         description: Reviews fetched successfully.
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
 *                   example: Reviews fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 65a1b2c3d4e5f67890123456
 *                       user:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: 65a1b2c3d4e5f67890123457
 *                           fullName:
 *                             type: string
 *                             example: Litan Molla
 *                       product:
 *                         type: string
 *                         example: 65a1b2c3d4e5f67890123458
 *                       rating:
 *                         type: number
 *                         example: 5
 *                       comment:
 *                         type: string
 *                         example: Great product!
 *                       images:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             url:
 *                               type: string
 *                               example: uploads/review-image.jpg
 *       400:
 *         description: Invalid product id.
 *       500:
 *         description: Internal server error.
 */
router.get('/reviews/:productId', getProductReviewsController)

module.exports=router