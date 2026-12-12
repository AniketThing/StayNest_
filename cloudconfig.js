const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const requiredEnvVars = ["CLOUD_NAME", "CLOUD_API_KEY", "CLOUD_API_SECRET"];
const missingVars = requiredEnvVars.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
    console.warn(
        `[Cloudinary Warning] Missing environment variables: ${missingVars.join(", ")}`
    );
}

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        const baseName = file.originalname
            ? file.originalname.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40)
            : "listing";

        return {
            folder: "StayNest",
            resource_type: "image",
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
            public_id: `${baseName}_${Date.now()}`
        };
    }
});

module.exports = {
    cloudinary,
    storage
};