const mongoose = require("mongoose");
const passportLocalMongooseRaw = require("passport-local-mongoose");

const { Schema } = mongoose;

const passportLocalMongoose =
  typeof passportLocalMongooseRaw === "function"
    ? passportLocalMongooseRaw
    : passportLocalMongooseRaw?.default;

if (typeof passportLocalMongoose !== "function") {
  throw new TypeError(
    "passport-local-mongoose did not export a valid plugin function."
  );
}

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required."],
      trim: true,
      minlength: [2, "Username must be at least 2 characters."],
      maxlength: [50, "Username cannot exceed 50 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address.",
      ],
    },
    role: {
      type: String,
      enum: ["user", "host", "admin"],
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.hash;
        delete ret.salt;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.hash;
        delete ret.salt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.plugin(passportLocalMongoose, {
  usernameField: "email",
  errorMessages: {
    UserExistsError: "An account with this email already exists.",
    IncorrectPasswordError: "Invalid email or password.",
    IncorrectUsernameError: "Invalid email or password.",
    MissingPasswordError: "Password is required.",
    MissingUsernameError: "Email is required.",
  },
});

module.exports = mongoose.model("User", userSchema);