const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const User = require("../models/user.model");
const { createNotification } = require("../utils/notifications");

// Google Strategy
if (process.env.GOOGLE_ID && process.env.GOOGLE_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_ID,
        clientSecret: process.env.GOOGLE_SECRET,
        callbackURL: "/api/auth/google/callback",
        proxy: true,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const googleImage = profile.photos?.[0]?.value || "";
          let user = await User.findOne({
            $or: [
              { googleId: profile.id },
              { email: profile.emails?.[0]?.value },
            ],
          });

          if (user && user.isBanned) {
            return done(new Error("Account banned"), null);
          }

          if (user && googleImage && user.image !== googleImage) {
            user.image = googleImage;
            await user.save();
          }

          if (!user) {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error("No email provided from Google"), null);
            }
            const existingUser = await User.findOne({ email });
            if (existingUser) {
              await createNotification(
                existingUser._id,
                "login",
                "New Login",
                `A new login to your account was detected.`,
              );
              existingUser.googleId = profile.id;
              existingUser.verified = true;
              existingUser.image =
                profile.photos?.[0]?.value || existingUser.image;
              await existingUser.save();
              return done(null, existingUser);
            }
            user = await User.create({
              name: profile.displayName,
              email: email,
              googleId: profile.id,
              contact: "google-user",
              verified: true,
              image: googleImage,
            });
          }
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      },
    ),
  );
}

// Facebook Strategy
if (process.env.FB_ID && process.env.FB_SECRET) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FB_ID,
        clientSecret: process.env.FB_SECRET,
        callbackURL: "/api/auth/facebook/callback",
        profileFields: ["id", "displayName", "emails", "photos"],
        proxy: true,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const facebookImage = profile.photos?.[0]?.value || "";
          let user = await User.findOne({
            $or: [
              { facebookId: profile.id },
              { email: profile.emails?.[0]?.value },
            ],
          });

          if (user && user.isBanned) {
            return done(new Error("Account banned"), null);
          }

          if (user && facebookImage && user.image !== facebookImage) {
            user.image = facebookImage;
            await user.save();
          }

          if (!user) {
            const email = profile.emails?.[0]?.value;
            if (email) {
              const existingUser = await User.findOne({ email });
              if (existingUser) {
                await createNotification(
                  existingUser._id,
                  "login",
                  "New Login",
                  `A new login to your account was detected.`,
                );
                existingUser.facebookId = profile.id;
                existingUser.verified = true;
                existingUser.image = facebookImage || existingUser.image;

                await existingUser.save();
                return done(null, existingUser);
              }
            }
            user = await User.create({
              name: profile.displayName,
              email: email || `facebook_${profile.id}@temp.com`,
              facebookId: profile.id,
              contact: "facebook-user",
              verified: true,
              image: facebookImage,
            });
          }
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      },
    ),
  );
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;
