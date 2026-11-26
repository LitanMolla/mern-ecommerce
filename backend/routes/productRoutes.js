const express = require('express')
const { getAllProductsController, getSingleProductsController } = require('../controllers/productControllers')
const router = express.Router()

router.get('/', getAllProductsController)


router.get('/:id', getSingleProductsController)

module.exports=router