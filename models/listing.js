const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const DEFAULT_IMAGE_URL = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6";
const DEFAULT_COORDINATES = [-71.06776, 42.35816];

const listingSchema = new Schema({

    // =================================
    // LISTING DETAILS
    // =================================

    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true,
        minlength: [3, "Title must be at least 3 characters"],
        maxlength: [100, "Title cannot exceed 100 characters"]
    },

    description: {
        type: String,
        required: [true, "Description is required"],
        trim: true,
        minlength: [10, "Description must be at least 10 characters"],
        maxlength: [1000, "Description cannot exceed 1000 characters"]
    },

    // =================================
    // LISTING IMAGE
    // =================================

    image: {
        filename: {
            type: String,
            default: "listingimage"
        },

        url: {
            type: String,

            default: DEFAULT_IMAGE_URL,

            set: (v) => {
                if (typeof v !== "string" || v.trim() === "") {
                    return DEFAULT_IMAGE_URL;
                }
                return v.trim();
            },

            validate: {
                validator: (value) => {
                    if (!value) return true;
                    return /^https?:\/\/.+\..+/i.test(value) || /^\/uploads\/[^\s]+$/i.test(value);
                },
                message: "Please enter a valid image URL"
            }
        }
    },

    // =================================
    // PRICE
    // =================================

    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [1, "Price must be at least ₹1"],
        max: [1000000, "Price cannot exceed ₹10,00,000"]
    },

    // =================================
    // LOCATION & GEOJSON COORDINATES
    // =================================

    location: {
        type: String,
        required: [true, "Location is required"],
        trim: true,
        minlength: [2, "Location must be at least 2 characters"],
        maxlength: [100, "Location cannot exceed 100 characters"]
    },

    country: {
        type: String,
        required: [true, "Country is required"],
        trim: true,
        minlength: [2, "Country must be at least 2 characters"],
        maxlength: [60, "Country cannot exceed 60 characters"]
    },

    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point",
            required: true
        },
        coordinates: {
            type: [Number],
            default: DEFAULT_COORDINATES,
            required: true,
            validate: {
                validator: (coords) => {
                    return Array.isArray(coords) &&
                        coords.length === 2 &&
                        Number.isFinite(coords[0]) &&
                        Number.isFinite(coords[1]) &&
                        coords[0] >= -180 && coords[0] <= 180 &&
                        coords[1] >= -90 && coords[1] <= 90;
                },
                message: "Coordinates must be a valid [longitude, latitude] pair"
            }
        }
    },

    // =================================
    // OWNER RELATIONSHIP
    // =================================

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Owner is required"]
    },

    // =================================
    // REVIEW RELATIONSHIP
    // =================================

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ],

    // =================================
    // AVERAGE RATING
    // =================================

    avgRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    // =================================
    // TOTAL REVIEW COUNT
    // =================================

    reviewCount: {
        type: Number,
        default: 0,
        min: 0
    }

}, { timestamps: true });


// =================================
// CASCADE DELETE ASSOCIATED REVIEWS
// =================================

listingSchema.post("findOneAndDelete", async function (listing) {
    if (listing && Array.isArray(listing.reviews) && listing.reviews.length > 0) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});


// =================================
// CREATE & EXPORT LISTING MODEL
// =================================

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;