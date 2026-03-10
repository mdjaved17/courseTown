const express = require("express");
const app = express();
const port = 3000;

const path = require("path");
const mongoose = require("mongoose");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const session = require("express-session");

const User = require("./models/user");
const Listing = require("./models/listing");

/* ------------------- MongoDB ------------------- */

mongoose
  .connect("mongodb://127.0.0.1:27017/authDemo")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* ------------------- View Engine ------------------- */

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/* ------------------- Middleware ------------------- */

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

/* ------------------- Session ------------------- */

app.use(
  session({
    secret: "mysupersecretkey",
    resave: false,
    saveUninitialized: false,
  }),
);

/* ------------------- Passport ------------------- */

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

/* ------------------- Global User Middleware ------------------- */

app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

/* ------------------- Auth Middleware ------------------- */

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/login");
}

/* ------------------- Routes ------------------- */

/* Home Page */

app.get("/", async (req, res) => {
  const listings = await Listing.find();
  res.render("index", { listings });
});

app.get("/listing/:id", async (req,res)=>{

const listing = await Listing.findById(req.params.id);

res.render("listing",{listing});

});

/* Login Page */

app.get("/login", (req, res) => {
  res.render("login");
});

/* Login Logic */

app.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login",
  }),
);

/* Logout */

app.get("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});

/* Admin Page */

app.get("/admin", isLoggedIn, (req, res) => {
  res.render("admin");
});

/* Add Listing */

app.post("/add-listing", isLoggedIn, async (req, res) => {
  const { title, description, image, websiteLink } = req.body;
  // console.log(req.body);
  const newListing = new Listing({
    title,
    description,
    image,
    websiteLink,
  });

  await newListing.save();

  res.redirect("/");
});


app.get("/about",(req,res)=>{
res.render("about");
});

app.get("/contact",(req,res)=>{
res.render("contact");
});

app.get("/privacy",(req,res)=>{
res.render("privacy");
});


/* ------------------- Server ------------------- */

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
