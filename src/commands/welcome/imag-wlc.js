const Jimp = require("jimp");
const {
  prefix
} = require("../../../config.js");
const Command = require("../../Command.js");
const fs = require("fs");
const path = require("path");
module.exports = new Command({
  name: "image-wlc",
  description: "تحديد صورة الترحيب",
  aliases: [],
  usage: `${prefix}image-wlc [add/delete] [image]`,
  category: ["welcome"],
  memberPermissions: ["MuteMembers"],
  botPermissions: ["MuteMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let dogeguild = args[0];
    if (!dogeguild) return message.channel.send(`❌ **Please Provide Me add Or delete**`);

    if (dogeguild == "add") {
      const img = message.attachments.first() ? message.attachments.first().url : args[1];
      if (!img) return message.channel.send("Add image welcome");
  
      Jimp.read(img, async (err, image) => {
          if (err) {
              console.error(err);
              return message.channel.send("Error processing the image");
          }
  
          const width = image.bitmap.width;
          const height = image.bitmap.height;
  
          const dir = path.join(__dirname, '../../assets/');
          if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir);
          }
  
          // احفظ الصورة في المجلد
          const imageFileName = `welcome_${message.guild.id}.png`;
          const imagePath = `${dir}/${imageFileName}`;
          await image.writeAsync(imagePath);
  
          db.set(`welcomeImage_${message.guild.id}`, {
              url: imagePath,
              width,
              height
          });
  
          // التحقق من وجود الصورة في قاعدة البيانات
          const savedImageData = await db.get(`welcomeImage_${message.guild.id}`);
          if (savedImageData && fs.existsSync(savedImageData.url)) {
              return message.channel.send(`The image is already saved in the database and in the filesystem. Width: ${width}, Height: ${height}`);
          } else {
              return message.channel.send(`Error: The image is not properly saved.`);
          }
      });
  
    } else if (dogeguild == "delete") {
      // احذف الصورة من قاعدة البيانات وأيضًا من المجلد إذا كانت موجودة
      const imageData = await db.get(`welcomeImage_${message.guild.id}`);
      if (imageData) {
        fs.unlinkSync(imageData.url);
      }
      await db.delete(`welcomeImage_${message.guild.id}`); // delete image welcome
      return message.channel.send(`Done deleting image welcome`);
    }
  }
})