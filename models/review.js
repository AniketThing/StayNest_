const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        comment: {
            type: String,
            required: [true, "Review comment is required"],
            trim: true,
            minlength: [3, "Review must be at least 3 characters"],
            maxlength: [1000, "Review cannot exceed 1000 characters"]
        },
        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating cannot exceed 5"]
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Review author is required"]
        },
        listing: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Listing"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);