const User = require('../models/userModel')
const Wishlist = require('../models/wishlistModel')
const mongoose = require('mongoose')
const Product = require('../models/productModel')

const userUpdateController = async (req, res) => {
    try {
        const { id } = req.params
        if (!id) {
            return res.status(400).json({ status: false, message: 'User id required' })
        }
        const updatedUser = await User.findByIdAndUpdate(id, req.body, { returnDocument: 'after' })
        if (!updatedUser) {
            return res.status(400).json({ status: false, message: 'User not found' })
        }
        return res.status(200).json({ success: true, message: 'Updated successfully', data: updatedUser })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const addWishlistController = async (req, res) => {
    try {
        const { productId } = req.body || {}

        if (!mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            })
        }

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        const existingWishlist = await Wishlist.findOne({
            user: req.user.id,
            product: productId
        })

        if (existingWishlist) {
            return res.status(409).json({
                success: false,
                message: 'Product already in wishlist'
            })
        }

        const wishlist = new Wishlist({
            user: req.user.id,
            product: productId
        })

        await wishlist.save()

        return res.status(201).json({
            success: true,
            message: 'Product added to wishlist successfully',
            data: wishlist
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

const getWishlistController = async (req, res) => {
    try {
        const wishlist = await Wishlist.find({
            user: req.user.id
        }).populate('product')

        return res.status(200).json({
            success: true,
            message: 'Wishlist fetched successfully',
            data: wishlist
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

const removeWishlistController = async (req, res) => {
    try {
        const { productId } = req.params

        if (!mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            })
        }

        const wishlist = await Wishlist.findOneAndDelete({
            user: req.user.id,
            product: productId
        })

        if (!wishlist) {
            return res.status(404).json({
                success: false,
                message: 'Product not found in wishlist'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Product removed from wishlist successfully'
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

const checkWishlistController = async (req, res) => {
    try {
        const { productId } = req.params

        if (!mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            })
        }

        const wishlist = await Wishlist.findOne({
            user: req.user.id,
            product: productId
        })

        return res.status(200).json({
            success: true,
            isWishlisted: !!wishlist
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

module.exports = { userUpdateController, addWishlistController, getWishlistController, removeWishlistController , checkWishlistController}