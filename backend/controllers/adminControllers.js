const User = require('../models/userModel')
const Category = require('../models/categoryModel')
const Product = require('../models/productModel')
const Cart = require('../models/cartModel')
const mongoose = require('mongoose')

const userUpdateController = async (req, res) => {
    try {
        const { id } = req.params
        if (!id) {
            return res.status(400).json({ status: false, message: 'User id required' })
        }
        const updatedUser = await User.findByIdAndUpdate(id, req.body, { returnDocument: 'after', runValidators: true })
        if (!updatedUser) {
            return res.status(400).json({ status: false, message: 'User not found' })
        }
        return res.status(200).json({ success: true, message: 'Updated successfully', data: updatedUser })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const getAllUsersController = async (req, res) => {
    try {
        const users = await User.find()
        return res.status(200).json({
            success: true,
            message: `Total ${users.length} user found`,
            data: users
        })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}
const getAllActiveUsersController = async (req, res) => {
    try {
        const users = await User.find({ status: 'active' })
        return res.status(200).json({
            success: true,
            message: `Total ${users.length} active user found`,
            data: users
        })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}
const getAllDeactiveUsersController = async (req, res) => {
    try {
        const users = await User.find({ status: 'suspended' })
        return res.status(200).json({
            success: true,
            message: `Total ${users.length} suspended user found`,
            data: users
        })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const getUserController = async (req, res) => {
    try {
        const { id } = req.params
        if (!id) {
            return res.status(400).json({ status: false, message: 'User id required' })
        }
        const user = await User.findById(id)
        if (!user) {
            return res.status(400).json({ status: false, message: 'User not found' })
        }
        return res.status(200).json({ success: true, message: 'User find successfully', data: user })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const deleteUserController = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user id'
            })
        }

        const productIds = await Product.distinct('_id', { owner: id })

        const existingCart = await Cart.find({
            product: { $in: productIds }
        })

        if (existingCart.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete user because their products are in customer carts'
            })
        }

        const user = await User.findByIdAndDelete(id)

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params
        const { name } = req.body
        if (!id) {
            return res.status(400).json({ success: false, message: 'Category required' })
        }
        const updateName = name.trim().toLowerCase()
        if (!updateName) {
            return res.status(400).json({ success: false, message: 'Name required' })
        }
        const existingCategory = await Category.findById(id)
        if (!existingCategory) {
            return res.status(404).json({ success: false, message: 'Category not found' })
        }
        const updatedCategory = await Category.findByIdAndUpdate(id, { name: updateName }, { returnDocument: 'after' , runValidators: true})
        return res.status(200).json({ success: true, message: 'Category updated', data: updatedCategory })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const categoryDeleteController = async (req, res) => {
    try {
        const { id } = req.params
        if (!id) {
            return res.status(400).json({ success: false, message: 'Category id not found' })
        }
        const deletedCategory = await Category.findByIdAndDelete(id)
        if (!deletedCategory) {
            return res.status(404).json({ success: false, message: 'Category not found', data: deletedCategory })
        }
        return res.status(200).json({ success: true, message: 'Category deleted', data: deletedCategory })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find({}).populate('owner')
        return res.status(200).json({ success: true, message: `Total: ${categories.length} found`, data: categories })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}

const categoryStatusUpdateController = async (req, res) => {
    try {
        const { id } = req.params
        const { status } = req.body
        const data = await Category.findByIdAndUpdate(id, { status }, { returnDocument: 'after', runValidators: true })
        if (!data) {
            return res.status(404).json({ status: false, message: 'Category not found' })
        }
        return res.status(200).json({ success: true, message: 'Category updated successfully', data })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error' })
    }
}
const productStatusUpdateController = async (req, res) => {
    try {
        const { id } = req.params
        const { status } = req.body
        const data = await Product.findByIdAndUpdate(id, { status }, { returnDocument: 'after', runValidators: true })
        if (!data) {
            return res.status(404).json({ status: false, message: 'Product not found' })
        }
        return res.status(200).json({ success: true, message: 'Product updated successfully', data })
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Internal server error'})
    }
}

module.exports = {
    userUpdateController,
    getAllUsersController,
    getUserController,
    getAllActiveUsersController,
    getAllDeactiveUsersController,
    deleteUserController,
    updateCategory,
    categoryDeleteController,
    getAllCategories,
    categoryStatusUpdateController,
    productStatusUpdateController
}