const { z } = require("zod");

const createServerSchema = z.object({
  sku: z
    .string().regex(/^[^-]*-([^-]*-)[^-]*$/, 
        { message: "sku is invalid format"})
    .min(3, "name must be at least 3 characters")
    .max(100, "name too long")
});

const changePowerStage = z.object({
  action: z.string()
});

module.exports = {
  createServerSchema,
  changePowerStage
};
