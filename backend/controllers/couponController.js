const Coupon = require('../models/couponModel')

const createCouponController = async (req, res) => {
    try {
        const {code,discountType,minPurchase = 0,discountValue,expireAt} = req.body
        if (!code || !discountType || discountValue === undefined) {
            return res.status(400).json({success: false,message: 'Please provide all required fields'})
        }

        if (!['percent', 'fixed'].includes(discountType)) {
            return res.status(400).json({success: false,message: 'Invalid discount type'})
        }

        if (discountType === 'percent' && discountValue > 100) {
            return res.status(400).json({success: false,message: 'Percentage discount cannot exceed 100'})
        }

        if (discountValue < 0 || minPurchase < 0) {
            return res.status(400).json({success: false,message: 'Invalid discount value or minimum purchase'})
        }

        if (expireAt && new Date(expireAt) < new Date()) {
            return res.status(400).json({success: false,message: 'Expiry date must be in the future'})
        }

        const existingCoupon = await Coupon.findOne({code: code.trim().toUpperCase()})

        if (existingCoupon) {
            return res.status(400).json({success: false,message: 'Coupon already exists'})
        }

        const newCoupon = await Coupon.create({code: code.trim().toUpperCase(),discountType,minPurchase,discountValue,expireAt,owner: req.user._id})

        return res.status(201).json({success: true,message: 'Coupon created successfully',coupon: newCoupon})

    } catch (error) {
        return res.status(500).json({success: false,message: 'Internal server error'})
    }
}

module.exports = { createCouponController }