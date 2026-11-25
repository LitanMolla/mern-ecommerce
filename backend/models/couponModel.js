const mongoose = require('mongoose')
const { Schema } = mongoose

const couponSchema = new Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    discountType: {
        type: String,
        enum: ["percent", "fixed"],
        required: true,
    },
    minPurchase: {
        type: Number,
        default: 0,
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0
    },
    expireAt: {
        type: Date,
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    redeemedBy: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ]
}, { timestamps: true })

module.exports = mongoose.model('Coupon', couponSchema)