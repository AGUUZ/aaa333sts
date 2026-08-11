const mongoose = require("mongoose");

const filteredWordSchema = new mongoose.Schema({
    word: String,
    addedBy: String,
});

const FilteredWord = mongoose.model("FilteredWord", filteredWordSchema);
module.exports = FilteredWord;