const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({

title:{
type:String,
required:true
},

description:{
type:String
},

image:{
type:String
},

websiteLink:{
type:String
}

});

const Listing = mongoose.model("Listing",listingSchema);

module.exports = Listing;