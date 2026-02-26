import User from '../models/user.model.js'
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/constants.js";
import { sendTempPasswordEmail , sendResetEmail} from '../utils/email.service.js';
import crypto from "crypto";
import { send } from 'process';


const normalizeEmail = (email) => email.trim().toLowerCase();

export const  registerCustomer= async(req, res)=>{
    try {
        const {email, password, firstName, lastName}= req.body;
        if(!email || !password || !firstName || !lastName){
            return res.status(400).json({message: "all fields required"})
        }
        const existingUser= await User.findOne({email})
        if (existingUser){
            return res.status(400).json({message:"user already exists"})

        }
        const passwordHash= await bcrypt.hash(password, 10)

        const user= await User.create({
            email,
            password:passwordHash,
            firstName,
            lastName,
            role: 'CUSTOMER'
        })
        
res.status(201).json({ message: "Customer registered successfully", userId: user._id });

    } catch (error) {
        res.status(500).json({ message: "Server error during registration", error: error.message });
    }
}
export const adminCreateStaff = async (req, res) => {
    try {
        const { email, firstName, lastName, role, phoneNumber } = req.body;

        // Validate required fields
        if (!email || !firstName || !lastName || !role || !phoneNumber) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const existingPhoneNumber = await User.findOne({ phoneNumber });
        if (existingPhoneNumber) {
            return res.status(400).json({ message: "Phone number already exists" });
        }

        // Allowed roles
        const allowedRoles = ["DISPATCHER", "DRIVER", "WAREHOUSE_STAFF"];
        const normalizedRole = role.toUpperCase();

        if (!allowedRoles.includes(normalizedRole)) {
            return res.status(400).json({
                message: "Invalid role. Only DISPATCHER, DRIVER, or WAREHOUSE_STAFF can be created."
            });
        }

        // Generate temporary password
        const tempPassword = crypto.randomBytes(8).toString("hex");
        const passwordHash = await bcrypt.hash(tempPassword, 10);

        const newUser = await User.create({
            email,
            password: passwordHash,
            firstName,
            lastName,
            phoneNumber,
            role: normalizedRole
        });

        try {
            await sendTempPasswordEmail(email, tempPassword);
            return res.status(201).json({
                message: `Staff member ${firstName} (${normalizedRole}) created. Temporary password sent to email.`
            });
        } catch (emailError) {
            console.error("Email sending failed:", emailError);
            return res.status(201).json({
                message: `Staff member ${firstName} (${normalizedRole}) created, but email could not be sent.`
            });
        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const login= async(req, res)=>{
    try {
        const {email, password}=req.body;
        if(!email || !password){
            return res.status(400).json({message:"all fields are required"}) 
          }

          const normalizedEmail= normalizeEmail(email)
          const user= await User.findOne({email:normalizedEmail})
          if(!user || !user.isActive){
            return res.status(400).json({message:"invalid email or pssword"})
          }

          const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({message:"invalid email or pssword"})
    }

    const token =jwt.sign(
        {
            sub:user._id.toString(),
            role:user.role
        },
        JWT_SECRET,
        {expiresIn:JWT_EXPIRES_IN }
    )
    res.status(200).json({
success:true,
message:"login successful",
data:{
    token,
    id:user._id,
    role:user.role
}
    })   
 } catch (error) {
    console.error("Login Error:", error);
        res.status(400).json({message:"internal server error"})
    }
}
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      // For security, don't tell the hacker if the email exists. 
      // Just send a 200 "If an account exists, email sent" message.
      return res.status(200).json({ message: "If an account exists, a reset link has been sent." });
    }

    // 1. Create a random reset token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // 2. Hash it and save to DB (to prevent token theft from DB)
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    // 3. Set expiration (e.g., 10 minutes)
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    // 4. Send the email
    const resetURL = `${req.protocol}://${req.get('host')}/users/reset-password/${resetToken}`;
    
    try {
      await sendResetEmail(user.email, resetURL);
      res.status(200).json({ message: "Reset link sent to email." });
    } catch (err) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      console.error("forgot password Error:", err);
      return res.status(500).json({ message: "Error sending email. Try again later." });
    }

  } catch (error) {
     console.error("forgot password Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
export const resetPassword= async(req, res)=>{
    try {
        const hashedToken= crypto.createHash('sha256').update(req.params.token).digest('hex')

        const user= await User.findOne({
            passwordResetToken:hashedToken,
            passwordResetExpires:{$gt:Date.now()}
        });
        if (!user){
            return res.status(400).json({message:"token is invalid"})

        }

        user.password= await bcrypt.hash(req.body.password, 12);
        user.passwordResetToken=undefined;
        user.passwordResetExpires= undefined;
        await user.save()
        res.status(200).json({message:"password updated successfully. you can now login"})
    } catch (error) {
         console.error("reset password Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
}
export const adminActivateStaff= async (req, res)=>{
    try {
        const {userId}=req.params;
        const user= await User.findById(userId)
        if (!user){
            return res.status(404).json({message:"user not found"})
        }
        if(user.isActive){
            return res.status(403).json({message:"user is already active"})

        }
        user.isActive=true
        await user.save()

        res.status(200).json({
            success:true,
            message:"user activated successfully"
        })
    } catch (error) {
        console.log(`activation error:  ${error}`)
        res.status(400).json({message:"internal server error"})
    }
}

export const adminDeactivateStaff = async (req, res) => {
  try {
    const {userId} = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }

    

    if (!user.isActive) {
      return res.status(400).json({
        message: "user is already inactive"
      });
    }

    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: "user deactivated successfully"
    });

  } catch (error) {
      console.log(`deactivation error:  ${error}`)
        res.status(400).json({message:"internal server error"})
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phoneNumber } = req.body;

    // 1️⃣ Get user ID from token (set by auth middleware)
    const userId = req.user.id;

    // 2️⃣ Find the authenticated user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 3️⃣ Check if email is being changed & ensure it's unique
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
      user.email = email;
    }

    // 4️⃣ Check if phone number is being changed & ensure it's unique
    if (phoneNumber && phoneNumber !== user.phoneNumber) {
      const existingPhone = await User.findOne({ phoneNumber });
      if (existingPhone) {
        return res.status(400).json({ message: "Phone number already in use" });
      }
      user.phoneNumber = phoneNumber;
    }

    // 5️⃣ Update other fields if provided
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;

    // 6️⃣ Save updates
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: {
        id: user._id,
        firstName: user.firstName
      }
    });

  } catch (error) {
    console.error("Update user error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const searchUsersByEmail = async (req, res) => {
  try {
    const { email } = req.query;

    // 1️⃣ Ensure email query is provided
    if (!email) {
      return res.status(400).json({
        message: "Please provide an email to search"
      });
    }

    // 2️⃣ Case-insensitive partial match using regex
    const users = await User.find({
      email: { $regex: email, $options: "i" }
    }).select("-passwordHash -passwordResetToken -passwordResetExpires");

    // 3️⃣ Handle no results
    if (users.length === 0) {
      return res.status(404).json({
        message: "No users found"
      });
    }

    // 4️⃣ Return results
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    console.error("Search error:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId)
      .select("-password -passwordResetToken -passwordResetExpires -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error("Get current user error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};