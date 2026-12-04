
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.js";

export const verifyJWT = asyncHandler(async (req, _, next) => {
  const token =
    req.cookies?.accessToken ||
    req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(
      401,
      "",
      [],
      "You are not logged in! Please log in to get access."
    );
  }

  try {
    const decodedToken = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET
    );

    const candidate = await User.findById(decodedToken?._id).select(
      "-password -refreshToken"
    );

    if (!candidate) {
      throw new ApiError(
        401,
        "",
        [],
        "The user belonging to this token no longer exists."
      );
    }

    req.user = candidate;
    next();

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, "", [], "Invalid access token");
  }
});
