import mongoose from "mongoose"

const vehicleSchema= new mongoose.Schema({
    make:{
        type:String,
        required:true,
        trim:true
    },
    model:{
        type:String,
        required:true,
        trim:true
    },
    
  year: { 
    type: Number, 
    required: true 
  },
  plateNumber: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true,
    trim: true 
  },
  vin: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true,
    trim: true 
  },
  status: {
    type: String,
    enum: ['AVAILABLE', 'IN_USE', 'MAINTENANCE', 'RETIRED'],
    default: 'AVAILABLE'
  },
  
  // Relationship: References the User ID of the driver
  // We point to 'User' because DriverProfile is linked to a User
  currentDriverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    unique: true, // Ensures one driver per vehicle and vice versa
    sparse: true  // Allows multiple null values (when vehicle is available)
  }
}, { 
  timestamps: true // Automatically creates createdAt and updatedAt
})

// Create an index for quick status lookups (e.g., "Find all available vans")
vehicleSchema.index({ status: 1 });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;