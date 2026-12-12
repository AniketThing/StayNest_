const Joi = require("joi");

// ==================================
// LISTING VALIDATION SCHEMA
// ==================================

const listingSchema = Joi.object({

    listing: Joi.object({

        title: Joi.string()
            .trim()
            .min(3)
            .max(100)
            .required(),

        description: Joi.string()
            .trim()
            .min(10)
            .max(1000)
            .required(),

        image: Joi.alternatives().try(
            Joi.string().trim().allow("", null),
            Joi.object({
                filename: Joi.string().allow("", null),
                url: Joi.string().trim().allow("", null)
            }).unknown(true)
        ).optional(),

        price: Joi.number()
            .min(1)
            .max(1000000)
            .required(),

        location: Joi.string()
            .trim()
            .min(2)
            .max(100)
            .required(),

        country: Joi.string()
            .trim()
            .min(2)
            .max(60)
            .required(),

        geometry: Joi.object({
            type: Joi.string().valid("Point").default("Point"),
            coordinates: Joi.array()
                .items(Joi.number())
                .length(2)
        }).optional()

    }).required()

});

module.exports = { listingSchema };