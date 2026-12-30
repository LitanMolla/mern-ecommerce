const axios = require('axios')
const Cart = require('../models/cartModel')
const Coupon = require('../models/couponModel')
const Order = require('../models/orderModel')
const Product = require('../models/productModel')
const crypto = require('crypto')
const paymentCreateController = async (req, res) => {
    try {
        const { coupon = null } = req.body || {}
        const user = req.user
        const existingCarts = await Cart.find({ owner: user._id }).lean().populate('product')
        if (!existingCarts.length) {
            return res.status(404).json({ success: false, message: 'Cart not found' })
        }
        let total = 0
        existingCarts.map((cart) => {
            if (cart.product.discountType == 'percent') {
                const discountPrice = (cart.product.price - (cart.product.price * cart.product.discountPrice) / 100) * cart.quantity
                total += discountPrice
            } else if (cart.product.discountType == 'fixed') {
                const discountPrice = (cart.product.price - cart.product.discountPrice) * cart.quantity
                total += discountPrice
            } else if (!cart.product.discountPrice || !cart.product.discountType) {
                total += cart.product.price * cart.quantity
            }
        })
        let couponDiscount = 0
        if (coupon) {
            const existingCoupon = await Coupon.findOne({ code: coupon.trim().toUpperCase() })
            if (!existingCoupon) {
                return res.status(404).json({ success: false, message: 'Invalid coupon code' })
            }
            if (existingCoupon.expireAt && existingCoupon.expireAt < new Date()) {
                return res.status(400).json({ success: false, message: 'Coupon has expired' })
            }
            if (existingCoupon.redeemedBy.includes(req.user._id)) {
                return res.status(400).json({ success: false, message: 'Coupon already used' })
            }
            if (total < existingCoupon.minPurchase) {
                return res.status(400).json({ success: false, message: `Minimum purchase amount is ${existingCoupon.minPurchase}` })
            }
            if (existingCoupon.discountType === 'percent') {
                couponDiscount = (total * existingCoupon.discountValue) / 100
            } else if (existingCoupon.discountType === 'fixed') {
                couponDiscount = existingCoupon.discountValue
            }
        }
        total -= couponDiscount
        const tran_id = `LM-${Date.now()}`
        const paymentData = {
            store_id: 'aamarpaytest',
            tran_id: tran_id,
            success_url: 'http://www.merchantdomain.com/successpage.html',
            fail_url: 'http://www.merchantdomain.com/failedpage.html',
            cancel_url: 'http://www.merchantdomain.com/cancelpage.html',
            amount: total,
            currency: 'BDT',
            signature_key: 'dbb74894e82415a2f7ff0ec3a97e4183',
            desc: 'Merchant Registration Payment',
            cus_name: 'Litan Molla',
            cus_email: 'payer@merchantcustomer.com',
            cus_add1: 'House B-158 Road 22',
            cus_add2: 'Mohakhali DOHS',
            cus_city: 'Dhaka',
            cus_state: 'Dhaka',
            cus_postcode: '1206',
            cus_country: 'Bangladesh',
            cus_phone: '+8801704',
            type: 'json'
        }

        const response = await axios.post(
            'https://sandbox.aamarpay.com/jsonpost.php',
            paymentData,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        )

        const order = new Order({
            tran_id: tran_id,
            owner: req.user._id,
            amount: total,
            coupon: coupon,
            // desc: desc,
            products: existingCarts
        })

        await order.save()

        return res.status(200).json({ success: true, data: response.data })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.response?.data || error.message })
    }
}

const paymentVerificationController = async (req, res) => {
    try {
        const { tran_id } = req.params

        const existingOrder = await Order.findOne({ tran_id })
        if (!existingOrder) {
            return res.status(404).json({ success: false, message: 'Order not found' })
        }
        if (existingOrder.status === 'PAID') {
            return res.status(200).json({ success: true, message: 'Payment already verified' })
        }
        const response = await axios.get(
            `https://sandbox.aamarpay.com/api/v1/trxcheck/request.php?request_id=${tran_id}&store_id=aamarpaytest&signature_key=dbb74894e82415a2f7ff0ec3a97e4183&type=json`,
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        )

        if (response.data.pay_status == "Successful") {
            await Order.findOneAndUpdate({ tran_id }, { status: "PAID" })
            await Cart.deleteMany({ owner: existingOrder.owner })
        } else if (response.data.pay_status == "Failed") {
            await Order.findOneAndUpdate({ tran_id }, { status: "FAILED" })
        } else if (response.data.pay_status === 'Not-Available') {
            return res.status(404).json({ success: false, message: 'Payment status is not available' })
        }
        return res.status(200).json({ success: true, message: "Payment verified successfully", data: response.data.pay_status })

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

const reOrderController = async (req, res) => {
    try {
        const { orderId } = req.params
        const existingOrder = await Order.findById(orderId)
        if (!existingOrder) {
            return res.status(404).json({ success: false, message: 'Order not found' })
        }
        existingOrder.products.map(async (cart) => {
            const existingCart = await Cart.findOne({ owner: req.user._id, product: cart.product._id })
            const existingProduct = await Product.findById(cart.product._id)
            if (existingProduct.stock >= cart.quantity) {
                if (existingCart) {
                    existingCart.quantity += cart.quantity
                    await existingCart.save()
                } else {
                    const newCart = new Cart({ owner: req.user._id, product: cart.product._id, quantity: cart.quantity })
                    await newCart.save()
                }
            } else {
                return res.status(400).json({ success: false, message: 'Stock out' })
            }
        })
        // need fix send response
        return res.status(200).json({ success: true, message: "Reorder added to cart successfully", data: existingOrder.products })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

const rePaymentController = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.orderId, owner: req.user._id })

        if (!order)
            return res.status(404).json({ success: false, message: 'Order not found' })

        if (!['PENDING', 'FAILED'].includes(order.status))
            return res.status(400).json({ success: false, message: 'Repayment not allowed' })

        // Verify previous payment
        const { data } = await axios.get(
            `https://sandbox.aamarpay.com/api/v1/trxcheck/request.php?request_id=${order.tran_id}&store_id=${process.env.AAMARPAY_STORE_ID}&signature_key=${process.env.AAMARPAY_SIGNATURE_KEY}&type=json`
        )

        if (!['3', '7'].includes(String(data.status_code)))
            return res.status(409).json({ success: false, message: 'Payment already paid or unconfirmed' })

        const tran_id = `LM-${require('crypto').randomBytes(12).toString('hex')}`

        const updatedOrder = await Order.findOneAndUpdate(
            { _id: order._id, tran_id: order.tran_id, status: { $in: ['PENDING', 'FAILED'] } },
            { $set: { tran_id, status: 'PENDING' } }
        )

        if (!updatedOrder)
            return res.status(409).json({ success: false, message: 'Payment already processing' })

        const response = await axios.post(
            'https://sandbox.aamarpay.com/jsonpost.php',
            {
                store_id: process.env.AAMARPAY_STORE_ID,
                signature_key: process.env.AAMARPAY_SIGNATURE_KEY,
                tran_id,
                amount: order.amount,
                currency: 'BDT',
                success_url: process.env.PAYMENT_SUCCESS_URL,
                fail_url: process.env.PAYMENT_FAIL_URL,
                cancel_url: process.env.PAYMENT_CANCEL_URL,
                desc: 'Order Repayment',
                cus_name: req.user.name,
                cus_email: req.user.email,
                cus_phone: req.user.phone,
                cus_add1: 'Dhaka',
                cus_city: 'Dhaka',
                cus_country: 'Bangladesh',
                type: 'json'
            }
        )

        if (!response.data.payment_url)
            return res.status(502).json({ success: false, message: 'Payment initiation unconfirmed' })

        return res.status(200).json({ success: true, data: response.data })

    } catch (error) {
        return res.status(500).json({ success: false, message: 'Repayment failed' })
    }
}

module.exports = { paymentCreateController, paymentVerificationController, reOrderController , rePaymentController}