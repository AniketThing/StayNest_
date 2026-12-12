const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl } = require("../middleware.js");

const getSafeRedirectUrl = (url) => {
    if (typeof url === "string" && url.startsWith("/") && !url.startsWith("//")) {
        return url;
    }
    return "/listings";
};

// SIGNUP FORM
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// SIGNUP ROUTE
router.post("/signup", wrapAsync(async (req, res, next) => {
    try {
        const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if (!username || !email || !password) {
            req.flash("error", "Username, email, and password are required.");
            return res.redirect("/signup");
        }

        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);

        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "Welcome to StayNest!");
            return res.redirect("/listings");
        });
    } catch (e) {
        req.flash("error", e.message);
        return res.redirect("/signup");
    }
}));

// LOGIN FORM
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

// LOGIN ROUTE
router.post(
    "/login",
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
    (req, res) => {
        req.flash("success", "Welcome back to StayNest!");
        const redirectUrl = getSafeRedirectUrl(res.locals.redirectUrl);
        return res.redirect(redirectUrl);
    }
);

const handleLogout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You are logged out!");
        return res.redirect("/listings");
    });
};

router.post("/logout", handleLogout);
router.get("/logout", handleLogout);

module.exports = router;