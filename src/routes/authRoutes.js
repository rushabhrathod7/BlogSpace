import express from "express";
import bcrypt from "bcrypt";
import { signup, signin, googleAuth } from "../controllers/authController.js";
import verifyJWT from "../middleware/auth.js";
import User from "../models/User.js";
import { passwordRegex } from "../utils/helpers.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/google-auth", googleAuth);
router.post("/change-password", verifyJWT, (req, res) => {
  let { currentPassword, newPassword } = req.body;

  if (!passwordRegex.test(currentPassword) || !passwordRegex.test(newPassword)) {
    return res.status(403).json({
      error: "Password should be 6 to 20 characters long with a numeric, 1 lowercase, 1 uppercase letter",
    });
  }

  User.findOne({ _id: req.user })
    .then((user) => {
      if (user.google_auth) {
        return res.status(403).json({
          error: "You can't change account's password because you logged in through google",
        });
      }

      bcrypt.compare(currentPassword, user.personal_info.password, (err, result) => {
        if (err) {
          return res.status(500).json({
            error: "Some error occurred while changing the password, please try again later",
          });
        }

        if (!result) {
          return res.status(403).json({ error: "incorrect Current password" });
        }

        bcrypt.hash(newPassword, 10, (err, hashed_password) => {
          User.findOneAndUpdate(
            { _id: req.user },
            { "personal_info.password": hashed_password }
          )
            .then((u) => {
              return res.status(200).json({ status: "password changed" });
            })
            .catch((err) => {
              return res.status(500).json({
                error: "Some error occured while saving new password, please try again later",
              });
            });
        });
      });
    })
    .catch((err) => {
      console.log(err);
      res.status(500).json({ error: "User not found" });
    });
});

export default router; 