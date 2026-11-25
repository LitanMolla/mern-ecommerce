const axios = require('axios')
const Cart = require('../models/cartModel')
const paymentCreateController = async (req, res) => {
    try {
        const { } = req.body
        const user = req.user
        const existingCarts = await Cart.find({ owner: user._id }).lean().populate('product')
        if (!existingCarts) {
            return res.status(404).json({ success: false, message: 'Cart not found' })
        }
        let total = 0
        existingCarts.map((cart) => {
            if (cart.product.discountType == 'percent') {
                const discountPrice = (cart.product.price - (cart.product.price * cart.product.discountPrice) / 100) * cart.quantity
                total += discountPrice
            } else if (cart.product.discountType == 'fixed'){
                const discountPrice = (cart.product.price - cart.product.discountPrice) * cart.quantity
                total += discountPrice
            } else if(!cart.product.discountPrice || !cart.product.discountType){
                total+=cart.product.price * cart.quantity
            }
        })
        console.log(total)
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

        return res.status(200).json({
            success: true,
            data: response.data,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.response?.data || error.message
        })
    }
}


module.exports = { paymentCreateController }