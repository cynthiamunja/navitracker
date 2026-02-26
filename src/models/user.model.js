import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true,
        index:true,
        lowercase: true,
        trim:true
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 10,
      maxlength: 13
    },
    password:{
        type:String,
        required:true,
        max:60,
        min:8,
        trim:true,
        select: false
    },
    firstName:{
        type:String,
        required:true,
        trim:true

    },
    lastName:{
        type:String,
        required:true,
        trim:true
    },
    role:{
        type:String,
        enum:['ADMIN','DISPATCHER','DRIVER', 'WAREHOUSE_STAFF','CUSTOMER'],
        
    },

    isActive: {
      type: Boolean,
      default: true
    },
    passwordResetToken: String,
  passwordResetExpires: Date,

}, { timestamps: true })
userSchema.index({email:1, role:1})
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User= mongoose.model('User',userSchema)
export default User;