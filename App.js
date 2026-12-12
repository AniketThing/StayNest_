// ==========================================
// DOTENV CONFIGURATION
// ==========================================

if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}


// ==========================================
// DNS CONFIGURATION
// ==========================================

const dns = require("node:dns");

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);


// ==========================================
// IMPORT PACKAGES
// ==========================================

const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");

const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const MongoStore = require("connect-mongo");
const MongoStoreClass = MongoStore.default || MongoStore;
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");


// ==========================================
// IMPORT MODELS
// ==========================================

const Listing = require("./models/listing.js");
const User = require("./models/user.js");


// ==========================================
// IMPORT ROUTES
// ==========================================

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// ==========================================
// IMPORT UTILITIES
// ==========================================

const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");


// ==========================================
// ENVIRONMENT VARIABLES
// ==========================================

const dburl = process.env.ATLASDB_URL;
const sessionSecret = process.env.SECRET;

if (!dburl) {
    throw new Error("ATLASDB_URL is not defined!");
}

if (!sessionSecret) {
    throw new Error("SECRET is not defined!");
}


// ==========================================
// DATABASE CONNECTION (ONLY ATLAS)
// ==========================================

async function main() {
    await mongoose.connect(dburl);

    console.log("Connected to StayNest Atlas Database");
}


// ==========================================
// APP CONFIGURATION
// ==========================================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.engine("ejs", ejsMate);


// ==========================================
// FAVICON & WELL-KNOWN ROUTES
// ==========================================

app.get("/favicon.ico", (req, res) => {
    res.status(204).end();
});

app.use((req, res, next) => {
    if (req.path.startsWith("/.well-known/")) {
        return res.status(204).end();
    }

    next();
});


// ==========================================
// GENERAL MIDDLEWARE
// ==========================================

app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({
    extended: true
}));

app.use(methodOverride("_method"));


// ==========================================
// MONGO SESSION STORE
// ==========================================

const store = typeof MongoStoreClass.create === "function"
    ? MongoStoreClass.create({
        mongoUrl: dburl,
        collectionName: "sessions",
        touchAfter: 24 * 3600
    })
    : new MongoStoreClass({
        mongooseConnection: mongoose.connection,
        secret: sessionSecret,
        ttl: 24 * 3600
    });

store.on("error", (err) => {
    console.error("MONGO SESSION STORE ERROR:", err);
});


// ==========================================
// SESSION CONFIGURATION
// ==========================================

const sessionOptions = {
    store: store,

    secret: sessionSecret,

    resave: false,

    saveUninitialized: false,

    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }
};

app.use(session(sessionOptions));


// ==========================================
// FLASH MESSAGES
// ==========================================

app.use(flash());


// ==========================================
// PASSPORT AUTHENTICATION
// ==========================================

app.use(passport.initialize());

app.use(passport.session());

passport.use(
    new LocalStrategy(
        {
            usernameField: "email"
        },
        User.authenticate()
    )
);

passport.serializeUser(User.serializeUser());

passport.deserializeUser(User.deserializeUser());


// ==========================================
// GLOBAL LOCALS MIDDLEWARE
// ==========================================

app.use((req, res, next) => {

    res.locals.success = req.flash("success");

    res.locals.error = req.flash("error");

    res.locals.currUser = req.user || null;

    res.locals.mapToken = process.env.MAP_TOKEN || "";

    next();
});


// ==========================================
// ROOT ROUTE
// ==========================================

app.get("/", wrapAsync(async (req, res) => {

    const { search, category } = req.query;

    const filter = {};

    if (category && category.trim()) {
        filter.category = category.trim();
    }

    if (search && search.trim()) {

        const escaped = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const regex = new RegExp(escaped, "i");

        filter.$or = [
            { title: regex },
            { location: regex },
            { country: regex }
        ];
    }

    const allListings = await Listing.find(filter).populate("reviews");

    res.render("home.ejs", {
        allListings,
        featuredListings: allListings.slice(0, 6),
        selectedCategory: category || "",
        searchQuery: search || ""
    });

}));


// ==========================================
// SUPPORT ROUTE
// ==========================================

app.get("/support", (req, res) => {

    res.render("support.ejs", {
        activeSection: "all"
    });

});


// ==========================================
// CONTACT FORM
// ==========================================

app.post("/support/contact", (req, res) => {

    const { name, topic, message } = req.body || {};

    const cleanName =
        typeof name === "string" && name.trim()
            ? name.trim()
            : "there";

    const cleanTopic =
        typeof topic === "string" && topic.trim()
            ? topic.trim()
            : "Support";

    const cleanMsg =
        typeof message === "string"
            ? message.trim()
            : "";

    req.flash(
        "success",
        `Thanks ${cleanName}! Your ${cleanTopic} request was received${cleanMsg ? `: "${cleanMsg}"` : "."}`
    );

    res.redirect("/support#contact-us");

});


// ==========================================
// ABOUT ROUTE
// ==========================================

app.get("/about", (req, res) => {

    res.render("about.ejs", {
        activeSection: "all"
    });

});


// ==========================================
// FLASH TEST ROUTE
// ==========================================

app.get("/testflash", (req, res) => {

    req.flash("success", "Test message works!");

    res.redirect("/listings");

});


// ==========================================
// APPLICATION ROUTES
// ==========================================

app.use("/listings", listingRouter);

app.use("/listings/:id/reviews", reviewRouter);

app.use("/", userRouter);


// ==========================================
// 404 ERROR HANDLING
// ==========================================

app.use((req, res, next) => {

    console.log("Requested URL:", req.originalUrl);

    console.log("Request Method:", req.method);

    next(new ExpressError(404, "Page Not Found!"));

});


// ==========================================
// GENERAL ERROR HANDLING
// ==========================================

app.use((err, req, res, next) => {

    console.error(err);

    let statusCode = err.statusCode || 500;

    let message = err.message || "Something went wrong!";

    if (err.name === "ValidationError") {

        statusCode = 400;

        message = "Validation Error: " + err.message;

    }

    if (err.name === "CastError") {

        statusCode = 400;

        message = "Invalid ID!";

    }

    res.status(statusCode).render("error.ejs", {
        statusCode,
        message
    });

});


// ==========================================
// SERVER CONFIGURATION
// ==========================================

const PORT = process.env.PORT || 3000;


// ==========================================
// START SERVER
// ==========================================

main()
    .then(() => {

        app.listen(PORT, () => {

            console.log(`StayNest Server running on port ${PORT}`);

        });

    })
    .catch((err) => {

        console.error("Database Connection Failed:", err);

        process.exit(1);

    });