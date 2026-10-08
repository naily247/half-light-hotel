import Admin from "../models/Admin.js";
import generateToken from "../utils/generateToken.js";

// ---------------------------------------------------------
// ADMIN AUTHENTICATION CONTROLLERS
// ---------------------------------------------------------

// @desc    Login admin
// @route   POST /api/auth/login
// @access  Public
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // -----------------------------------------------------
    // REQUIRED FIELDS
    // -----------------------------------------------------

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const cleanEmail = String(email)
      .trim()
      .toLowerCase();

    // -----------------------------------------------------
    // FIND ADMIN
    // -----------------------------------------------------

    const admin = await Admin.findOne({
      email: cleanEmail,
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // -----------------------------------------------------
    // VERIFY PASSWORD
    // -----------------------------------------------------

    const passwordMatches =
      await admin.matchPassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // -----------------------------------------------------
    // GENERATE JWT
    // -----------------------------------------------------

    const token = generateToken(admin._id);

    // -----------------------------------------------------
    // LOGIN RESPONSE
    // -----------------------------------------------------

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: {
        admin: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
        token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get logged-in admin profile
// @route   GET /api/auth/profile
// @access  Protected
const getAdminProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        _id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
        createdAt: req.admin.createdAt,
        updatedAt: req.admin.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  loginAdmin,
  getAdminProfile,
};