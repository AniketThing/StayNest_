const express = require("express");
const router = express.Router();

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const mongoose = require("mongoose");
const multer = require("multer");
const { storage, cloudinary } = require("../cloudconfig");

const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const { isLoggedIn } = require("../middleware.js");
const { listingSchema } = require("../schema.js");

// ========================================
// MULTER + CLOUDINARY CONFIGURATION
// ========================================

const baseUpload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new ExpressError(400, "Only image files are allowed!"));
        }
    }
});

const uploadSingleImage = (req, res, next) => {
    baseUpload.single("image")(req, res, (err) => {
        if (!err) {
            return next();
        }
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new ExpressError(400, "Image size must be 5 MB or less!"));
        }
        return next(err instanceof ExpressError ? err : new ExpressError(400, err.message || "Image upload failed!"));
    });
};

const DEFAULT_IMAGE_URL =
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6";

const DEFAULT_GEOMETRY = {
    type: "Point",
    coordinates: [-71.06776, 42.35816]
};

const VALID_CATEGORIES = new Set([
    "trending",
    "rooms",
    "iconic-cities",
    "mountains",
    "castles",
    "pools",
    "camping",
    "farms",
    "arctic",
    "beachfront",
    "cabins"
]);

const normalizeCategory = (cat, fallback = "trending") => {
    if (typeof cat !== "string") return fallback;
    const clean = cat.trim().toLowerCase();
    return VALID_CATEGORIES.has(clean) ? clean : fallback;
};

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ========================================
// MAPBOX GEOCODING HELPER
// ========================================

async function geocodeLocation(location, country) {
    const query = [location, country]
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(Boolean)
        .join(", ");

    if (!query || !mapToken) {
        return DEFAULT_GEOMETRY;
    }

    try {
        const response = await geocodingClient
            .forwardGeocode({
                query,
                limit: 1
            })
            .send();

        const feature = response?.body?.features?.[0];
        const coords = feature?.geometry?.coordinates;

        if (
            Array.isArray(coords) &&
            coords.length === 2 &&
            Number.isFinite(Number(coords[0])) &&
            Number.isFinite(Number(coords[1]))
        ) {
            return {
                type: "Point",
                coordinates: [Number(coords[0]), Number(coords[1])]
            };
        }
    } catch (err) {
        console.error("Mapbox forwardGeocode failed:", err.message || err);
    }

    return DEFAULT_GEOMETRY;
}

// ========================================
// LISTING VALIDATION MIDDLEWARE
// ========================================

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const message = error.details
            .map(el => el.message)
            .join(", ");

        return next(new ExpressError(400, message));
    }

    next();
};

// ========================================
// OWNER AUTHORIZATION MIDDLEWARE
// ========================================

const isOwner = wrapAsync(async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/listings");
    }

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    if (
        !req.user ||
        !listing.owner ||
        !listing.owner.equals(req.user._id)
    ) {
        req.flash("error", "You do not have permission to modify this listing!");
        return res.redirect(`/listings/${id}`);
    }

    req.listing = listing;
    next();
});

// ========================================
// INDEX ROUTE
// GET /listings
// ========================================

router.get("/", wrapAsync(async (req, res) => {
    const searchQuery = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const rawCategory = typeof req.query.category === "string"
        ? req.query.category.trim().toLowerCase()
        : "";

    const conditions = [];

    if (searchQuery) {
        const safePattern = new RegExp(escapeRegex(searchQuery), "i");
        conditions.push({
            $or: [
                { title: safePattern },
                { location: safePattern },
                { country: safePattern },
                { category: safePattern }
            ]
        });
    }

    if (rawCategory && rawCategory !== "all" && VALID_CATEGORIES.has(rawCategory)) {
        conditions.push({ category: rawCategory });
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};
    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        searchQuery,
        selectedCategory: rawCategory || "all"
    });
}));

// ========================================
// NEW ROUTE
// GET /listings/new
// ========================================

router.get("/new", isLoggedIn, (req, res) => {
    res.render("listings/new.ejs");
});

// ========================================
// CREATE ROUTE
// POST /listings
// ========================================

router.post(
    "/",
    isLoggedIn,
    uploadSingleImage,
    validateListing,
    wrapAsync(async (req, res) => {
        if (!req.body || !req.body.listing) {
            req.flash("error", "Listing data is missing!");
            return res.redirect("/listings/new");
        }

        const {
            title,
            description,
            price,
            location,
            country,
            image,
            category
        } = req.body.listing;

        let imageData = {
            filename: "listingimage",
            url: DEFAULT_IMAGE_URL
        };

        if (req.file) {
            imageData = {
                filename: req.file.filename,
                url: req.file.path
            };
        } else if (typeof image === "string" && image.trim()) {
            imageData = {
                filename: "listingimage",
                url: image.trim()
            };
        }

        const geometry = await geocodeLocation(location, country);

        const newListing = new Listing({
            title,
            description,
            price,
            location,
            country,
            category: normalizeCategory(category, "trending"),
            owner: req.user._id,
            image: imageData,
            geometry
        });

        await newListing.save();

        req.flash("success", "Listing created successfully!");
        res.redirect(`/listings/${newListing._id}`);
    })
);

// ========================================
// EDIT FORM ROUTE
// GET /listings/:id/edit
// ========================================

router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        res.render("listings/edit.ejs", {
            listing: req.listing
        });
    })
);

// ========================================
// UPDATE ROUTE
// PUT /listings/:id
// ========================================

router.put(
    "/:id",
    isLoggedIn,
    isOwner,
    uploadSingleImage,
    validateListing,
    wrapAsync(async (req, res) => {
        const {
            title,
            description,
            price,
            location,
            country,
            image,
            category
        } = req.body.listing;

        const existingListing = req.listing;

        let imageData = existingListing.image || {
            filename: "listingimage",
            url: DEFAULT_IMAGE_URL
        };

        if (req.file) {
            if (
                imageData.filename &&
                imageData.filename.startsWith("StayNest/")
            ) {
                await cloudinary.uploader.destroy(imageData.filename);
            }

            imageData = {
                filename: req.file.filename,
                url: req.file.path
            };
        } else if (typeof image === "string" && image.trim()) {
            imageData = {
                filename: "listingimage",
                url: image.trim()
            };
        }

        const geometry = await geocodeLocation(location, country);

        const updatedListing = await Listing.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                price,
                location,
                country,
                category: normalizeCategory(category, existingListing.category || "trending"),
                image: imageData,
                geometry
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedListing) {
            throw new ExpressError(404, "Listing not found!");
        }

        req.flash("success", "Listing updated successfully!");
        res.redirect(`/listings/${req.params.id}`);
    })
);

// ========================================
// DELETE ROUTE
// DELETE /listings/:id
// ========================================

router.delete(
    "/:id",
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        const listing = req.listing;

        if (
            listing.image &&
            listing.image.filename &&
            listing.image.filename.startsWith("StayNest/")
        ) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }

        await Review.deleteMany({
            _id: {
                $in: listing.reviews || []
            }
        });

        await Listing.findByIdAndDelete(req.params.id);

        req.flash("success", "Listing deleted successfully!");
        res.redirect("/listings");
    })
);

// ========================================
// SHOW ROUTE
// GET /listings/:id
// ========================================

router.get(
    "/:id",
    wrapAsync(async (req, res) => {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            req.flash("error", "Invalid listing ID!");
            return res.redirect("/listings");
        }

        const listing = await Listing.findById(id)
            .populate({
                path: "reviews",
                populate: {
                    path: "author"
                }
            })
            .populate("owner");

        if (!listing) {
            req.flash("error", "Your Listing Request does not exist!");
            return res.redirect("/listings");
        }

        res.render("listings/show.ejs", {
            listing
        });
    })
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;
