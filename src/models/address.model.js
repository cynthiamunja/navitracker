import mongoose from 'mongoose';

// This is a Schema, not a Model (no mongoose.model() call here)
const addressSchema = new mongoose.Schema({
  label: String, // "Home", "Warehouse A"
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  // Using coordinates for the map
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  }
}, { _id: false }); // _id: false prevents Mongo from creating a unique ID for every sub-address

export default addressSchema;