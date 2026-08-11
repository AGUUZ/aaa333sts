const mongoose = require("mongoose");

// ADD Reply
const AutoReplySchema = new mongoose.Schema({
  keyword: String,
  reply: String
});

// هنا نتأكد إذا الموديل موجود أو ننشئه
const AutoReply = mongoose.models.AutoReply || mongoose.model('AutoReply', AutoReplySchema);

module.exports = AutoReply;
