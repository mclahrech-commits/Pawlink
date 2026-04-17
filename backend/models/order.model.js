const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    shippingAddress: {
      type: String,
      required: [true, "Shipping address is required"],
    },
    
    // ADD THESE HERE (root level):
    cancellationReason: { 
      type: String, 
      default: null 
    },
    cancelledBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      default: null 
    },
    
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: [true, "Product reference is required"],
        },
        quantity: {
          type: Number,
          required: [true, "Product quantity is required"],
          min: [1, "Quantity must be at least 1"],
        },
        unitPrice: {
          type: Number,
          required: [true, "Unit price is required"],
          min: [0, "Unit price cannot be negative"],
        },
      },
    ],
  },
  { timestamps: true },
);

orderSchema.pre("save", async function () {
  if (this.isNew) {
    const Product = require("./product.model");
    for (const item of this.products) {
      const product = await Product.findById(item.product);
      if (!product) throw new Error(`Product not found`);
      if (item.quantity > product.quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}". You requested ${item.quantity} but only ${product.quantity} is available.`
        );
      }
    }
  }
  this.totalPrice = this.products.reduce((sum, item) => {
    return sum + item.unitPrice * item.quantity;
  }, 0);
});

module.exports = mongoose.model("Order", orderSchema);
