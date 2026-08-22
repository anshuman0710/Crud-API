const { z } = require("zod");

const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;

const bookSchema = z.object({
    title: z.string().min(1),
    product_url: z.string().url().refine((url) => url.startsWith("https://"), {
        message: "product_url must start with https://"
    }),
    price_text: z.string().min(1),
    price_gbp: z.number().finite().positive(),
    availability_text: z.string(),
    rating_text: z.string(),
    description: z.string().nullable(),
    source_page: z.string().url(),
    fetched_at: z.string().refine((value) => isoDateRegex.test(value) && !Number.isNaN(Date.parse(value)), {
        message: "fetched_at must be a valid ISO date string"
    })
});

const validateRecord = (record) => {
    const result = bookSchema.safeParse(record);

    if (result.success) {
        return {
            success: true,
            data: result.data
        };
    }

    return {
        success: false,
        reason: result.error.issues.map((issue) => issue.message).join("; ")
    };
};

module.exports = {
    bookSchema,
    validateRecord
};
