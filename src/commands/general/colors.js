const { AttachmentBuilder } = require("discord.js");
const { Canvas, loadImage } = require('canvas-constructor/cairo');
const Command = require("../../Command");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const path = require('path');

module.exports = new Command({
  name: "colors",
  aliases: ["الالوان", "الوان"],
  description: "علبه اللوان",
  usage: `{prefix}colors`,
  category: ["general"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: false,
  async run(client, message) {

    // القنوات اللي عايز تمنع فيها الأمر
    const blockedChannels = [
      "123456789012345678", // ID الشات الأول
      "987654321098765432"  // ID الشات التاني
    ];

    // لو القناة الحالية من الممنوعين، يخرج بدون أي رد
    if (blockedChannels.includes(message.channel.id)) return;

    let cha = await db.get(`channel_${message.guild.id}`);
    if (cha && !cha.includes(message.channel.id)) return;

    let x = 0;
    let y = 150;

    const roles = message.guild.roles.cache.filter(role => !isNaN(role.name) && !role.name.includes('.'));
    if (roles.size <= 0) return;

    let sizee = roles.size;

    roles.sort((b1, b2) => b1.name - b2.name).forEach(() => {
      x += 80;
      if (x > 100 * 9) {
        x = 50;
        y += 50;
      }
    });

    var photo = await db.get(`img_${message.guild.id}_colors`);
    var image = photo 
      ? await loadImage(photo) 
      : await loadImage(path.join(__dirname, '../../assets/Brandocolors.png'));
    
    let si;
    if (sizee >= 111) {
      si = 550;
    } else if (sizee >= 88) {
      si = 488;
    } else if (sizee >= 77) {
      si = 440;
    } else if (sizee >= 66) {
      si = 390;
    } else if (sizee >= 55) {
      si = 345;
    } else if (sizee >= 44) {
      si = 285;
    } else if (sizee >= 33) {
      si = 255;
    } else if (sizee >= 22) {
      si = 210;
    } else if (sizee >= 11) {
      si = 180;
    } else {
      si = 120;
    }

    let sir = 1200;
    let colrsList = new Canvas(sir, y + si)
      .printImage(image, 0, 0, sir, y + si)
      .setTextBaseline("middle")
      .setColor("#b3b3b3")
      .setTextFont('26px Arial')
      .setTextSize(100);

    // طبقة تغميق
    colrsList
      .setColor("rgba(0, 0, 0, 0.5)")
      .printRectangle(0, 0, sir, y + si);

    // عنوان
    colrsList
      .setTextAlign("center")
      .setColor("white")
      .setTextSize(60)
      .printText("Colors List", sir / 2, 50);

    x = 20;
    y = 145;

    roles.forEach(role => {
      x += 90;
      if (x > 1080) {
        x = 110;
        y += 90;
      }
      colrsList.setTextBaseline("middle")
        .setTextAlign("center")
        .setShadowColor("black")
        .setShadowBlur(30)
        .setColor(role.hexColor)
        .printCircle(x + 30, y + 30, 30)
        .setColor("white");

      if (`${role.name}`.length > 2) {
        colrsList.setTextSize(20);
      } else if (`${role.name}`.length > 1) {
        colrsList.setTextSize(30);
      } else {
        colrsList.setTextSize(40);
      }

      colrsList.printText(role.name, x + 30, y + 30);
    });

    const attachment = new AttachmentBuilder(colrsList.toBuffer(), { name: 'img.png' });
    message.channel.send({ files: [attachment] }).catch(() => { return; });
  }
});
