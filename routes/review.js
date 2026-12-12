const express = require("express");
const router = express.Router({ mergeParams: true });

const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn } = require("../middleware.js");


// REVIEW VALIDATION
const validateReview = (req, res, next) => {
    const review = req.body.review;

    if (!review) {
        return next(new ExpressError(400, "Review data is required."));
    }

    const rating = Number(review.rating);
    const comment = review.comment;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return next(new ExpressError(400, "Rating must be between 1 and 5."));
    }

    if (
        typeof comment !== "string" ||
        comment.trim().length < 3 ||
        comment.trim().length > 1000
    ) {
        return next(new ExpressError(400, "Review must contain 3 to 1000 characters."));
    }

    req.body.review.rating = rating;
    req.body.review.comment = comment.trim();

    next();
};


// REVIEW AUTHOR AUTHORIZATION
const isReviewAuthor = wrapAsync(async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listings/${id}`);
    }

    if (!req.user || !review.author || !review.author.equals(req.user._id)) {
        req.flash("error", "You do not have permission to delete this review!");
        return res.redirect(`/listings/${id}`);
    }

    req.review = review;
    next();
});


// UPDATE LISTING RATINGS
const updateListingRating = async (listingId, reviewIds) => {
    const validIds = Array.isArray(reviewIds) ? reviewIds : [];
    const reviews = await Review.find({
        _id: { $in: validIds }
    });

    const reviewCount = reviews.length;
    const totalRating = reviews.reduce(
        (sum, review) => sum + Number(review.rating || 0),
        0
    );
    const avgRating = reviewCount
        ? Number((totalRating / reviewCount).toFixed(2))
        : 0;

    await Listing.findByIdAndUpdate(listingId, {
        $set: {
            reviewCount,
            avgRating
        }
    });
};


// CREATE REVIEW
router.post("/", isLoggedIn, validateReview, wrapAsync(async (req, res) => {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    await newReview.save();

    listing.reviews.push(newReview._id);
    await listing.save();
    await updateListingRating(listing._id, listing.reviews);

    req.flash("success", "New Review Created Successfully!");
    res.redirect(`/listings/${listing._id}`);
}));


// DELETE REVIEW
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAsync(async (req, res) => {
    const { id, reviewId } = req.params;

    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    const reviewExists = listing.reviews.some(
        review => String(review) === String(reviewId)
    );
    if (!reviewExists) {
        throw new ExpressError(404, "Review not found!");
    }

    listing.reviews.pull(reviewId);
    await listing.save();
    await Review.findByIdAndDelete(reviewId);
    await updateListingRating(listing._id, listing.reviews);

    req.flash("success", "Review Deleted Successfully!");
    res.redirect(`/listings/${id}`);
}));


module.exports = router;
