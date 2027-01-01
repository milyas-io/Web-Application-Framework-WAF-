import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const ObjectId = Schema.Types.ObjectId;

// Common Schema Options.
const schemaOptions = {
  timestamps: true
};

// Common Field Definitions.
const requiredString = {
  type: String,
  required: true,
  trim: true
};

const requiredNumber = {
  type: Number,
  required: true,
  min: 0
};

const uniqueString = {
  type: String,
  unique: true,
  sparse: true,
  trim: true
};

// User Schema.
const userSchema = new Schema(
  {
    name: requiredString,

    email: {
      ...uniqueString,
      lowercase: true
    },

    phone: uniqueString,

    password: {
      type: String,
      select: false
    },

    birthday: Date,
    gender: String,
    address: String,
    promotions: Boolean,

    googleId: uniqueString,
    facebookId: uniqueString,

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  schemaOptions
);

export const User = model('User', userSchema);

// OTP Schema.
const otpSchema = new Schema({
  target: requiredString,
  hash: requiredString,

  tries: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300
  }
});

export const Otp = model('Otp', otpSchema);

// Category Schema.
const categorySchema = new Schema(
  {
    name: requiredString,

    slug: {
      ...requiredString,
      unique: true
    },

    image: String
  },
  schemaOptions
);

export const Category = model('Category', categorySchema);

// Product Schema.
const productSchema = new Schema(
  {
    title: {
      ...requiredString,
      index: true
    },

    description: String,
    brand: String,

    category: {
      type: ObjectId,
      ref: 'Category',
      required: true,
      index: true
    },

    images: [String],

    price: requiredNumber,
    originalPrice: requiredNumber,
    stock: requiredNumber,

    rating: {
      ...requiredNumber,
      max: 5
    },

    ratingCount: {
      type: Number,
      default: 0
    }
  },
  schemaOptions
);

export const Product = model('Product', productSchema);

// Advertisement Schema.
const advertisementSchema = new Schema(
  {
    company: requiredString,
    headline: requiredString,
    image: requiredString,
    link: requiredString
  },
  schemaOptions
);

export const Advertisement = model(
  'Advertisement',
  advertisementSchema
);

// Order Schema.
const orderSchema = new Schema(
  {
    user: {
      type: ObjectId,
      ref: 'User',
      index: true
    },

    items: [
      {
        product: {
          type: ObjectId,
          ref: 'Product'
        },

        title: String,
        image: String,
        price: Number,
        qty: Number
      }
    ],

    total: requiredNumber,
    address: requiredString,
    phone: requiredString,

    payment: {
      type: String,
      default: 'Demo: cash on delivery'
    },

    status: {
      type: String,
      enum: ['Placed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed'
    }
  },
  schemaOptions
);

export const Order = model('Order', orderSchema);

// Review Schema.
const reviewSchema = new Schema(
  {
    product: {
      type: ObjectId,
      ref: 'Product'
    },

    user: {
      type: ObjectId,
      ref: 'User'
    },

    name: String,

    stars: {
      ...requiredNumber,
      min: 1,
      max: 5
    },

    text: requiredString
  },
  schemaOptions
);

// A user can submit only one review for each product.
reviewSchema.index(
  { product: 1, user: 1 },
  { unique: true }
);

export const Review = model('Review', reviewSchema);