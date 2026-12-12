const mongoose = require("mongoose");
const initData = require("./data");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/StayNest";

async function initDB() {
    const targetEmail = process.argv[2];

    const defaultOwner = targetEmail
        ? await User.findOne({ email: targetEmail.trim() })
        : await User.findOne({});

    if (!defaultOwner) {
        console.log(
            targetEmail
                ? `No user found with email: ${targetEmail}`
                : "No user found in DB! Please sign up at least one user first."
        );
        return;
    }

    await Listing.deleteMany({});

    const listingsWithOwner = initData.data.map((obj) => ({
        ...obj,
        owner: defaultOwner._id,
    }));

    await Listing.insertMany(listingsWithOwner);
    console.log(
        `Data was initialized with owner: ${defaultOwner.email || defaultOwner.username}`
    );
}

async function main() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to the DB");
        await initDB();
    } catch (err) {
        console.error("Seed error:", err);
    } finally {
        await mongoose.connection.close();
    }
}

main();
