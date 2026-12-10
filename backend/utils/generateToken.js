import jwt from "jsonwebtoken";

import env from "../config/env.js";

export const TOKEN_ISSUER = "half-light-api";
export const TOKEN_AUDIENCE = "half-light-admin";
export const TOKEN_EXPIRY = "8h";

const generateToken = (adminId, tokenVersion = 0) => {
  return jwt.sign(
    {
      id: String(adminId),
      tokenVersion,
      type: "access",
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
      expiresIn: TOKEN_EXPIRY,
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
    maxAge: TOKEN_EXPIRY,
  });
};

export { generateToken };
export default generateToken;