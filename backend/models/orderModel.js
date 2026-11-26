const mongoose = require('mongoose')
const { Schema } = mongoose

const orderSchema = new Schema({
    tran_id: {
        type: String,
        required: true,
        unique: true
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number
    },
    products: {
        type: Array
    },
    coupon: {
        type: String
    },
    desc: {
        type: String
    },
    status: {
        type: String,
        enum: ["PENDING", "PAID", "FAILED", "CANCELLED",],
        default: "PENDING",
    },
}, { timestamps: true })

module.exports = mongoose.model('Order', orderSchema)