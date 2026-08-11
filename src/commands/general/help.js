const { prefix } = require('../../../config');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'help',
  aliases: ["h"],
  serverOwner: true, // Server Owner check
  guilOwnerOnly: true,
  run: async (client, message) => {
    var args = message.content.split(" ");
    if (args[1]) {
      var command = client.commands.find(c => c.name == args[1]);
      var embed = new EmbedBuilder();
      if (command) {
        embed
          .setTitle(`command: \`${command.name}\``)
          .setColor("DarkButNotBlack")
          .setDescription(`${command.description}`)
          .addFields([
            {
              name: 'aliases:',
              value: `${command.aliases}` || 'No aliases'
            },
            {
              name: 'usage:',
              value: `${command.usage.replace(/{prefix}/gi, `${prefix}`).replace(/{member}/gi, `${message.author}`)}`
            },
            {
              name: 'Example:',
              value: `${command.examples.replace(/{prefix}/gi, `${prefix}`).replace(/{member}/gi, `${message.author}`)}`
            }
          ])
          .setFooter({ text: `Requested ${message.author.tag}`, iconURL: message.author.avatarURL({ dynamic: true }) })
          .setTimestamp();

      } else {
        embed.setDescription(`I can't find this command!`);
      }
      message.channel.send({ embeds: [embed] });
    } else {
      const embed = new EmbedBuilder()
        .setAuthor({ name: "Brando ,,", iconURL: "https://media.discordapp.net/attachments/1070371122752798820/1293678173665624136/Brando.png?ex=67083f2f&is=6706edaf&hm=82dc018cff58e1877987f8599da7f51d13614bc967559b5e40ddb63e26a9d5ac&=&format=webp&quality=lossless&width=350&height=350" })
        .setTitle(`قائمة أوامر ${client.user.username}`)
        .setThumbnail(message.guild.iconURL({ forceStatic: true, size: 1024 }))
        .setColor("#ffffff");

      // إضافة الأوامر العامة
      embed.addFields({ name: "Commands General", value: [
        "> **-avatar [افتار]** ➔ اظهار الافتار",
        "> **-color [لون,اللون]** ➔ لتغير لون الشخص في السيرفر",
        "> **-colors [الالوان,الوان]** ➔ علبه الالوان",
        "> **-help [h]** ➔ اظهار اوامر البوت",
        "> **-link [رابط]** ➔ الحصول على رابط دعوة للسيرفر",
        "> **-ping [بنق]** ➔ بنق البوت وسرعه الاستجابه",
        "> **-server [سيرفر]** ➔ اظهار معلومات السيرفر",
        "> **-user [يوزر]** ➔ اظهار معلومات اليوزر"
      ].join('\n'), inline: false });

      // إضافة الأوامر التعبيرية
      embed.addFields({ name: "Commands Emojis", value: [
        "> **-add-emoji [addemoji]** ➔ اضافه ايموجي للسيرفر",
        "> **-big []** ➔ تكبير الإيموجي",
        "> **-remove []** ➔ حذف الاموجي من السيرفر",
        "> **-rename []** ➔ تعديل اسم الاموجي"
      ].join('\n'), inline: false });

      // إضافة أوامر المشرف
      embed.addFields({ name: "Commands Moderator", value: [
        "> **-ban [حظر,طير,بان]** ➔ حظر الحضو من السيرفر.",
        "> **-clear [مسح]** ➔ مسح الرسائل من الشات.",
        "> **-kick [كيك]** ➔ طرد العضو من السيرفر.",
        "> **-lock [اقفل,قفل]** ➔ قفل الروم الكتابي.",
        "> **-move [سحب,اسحب]** ➔ نقل العضو من روم صوتي.",
        "> **-mute [كتم,ميوت]** ➔ منع العضو من ارسال رسائل نصيه.",
        "> **-nickname [اسم]** ➔ تغير اسم العضو.",
        "> **-role [رول]** ➔ اعطاء او ازاله رتبه.",
        "> **-sjn [سجن]** ➔ سجن العضو.",
        "> **-sjnlog []** ➔ انشاء لوق للسجن.",
        "> **-sjnrole []** ➔ انشاء رتبه السجن.",
        "> **-slowmode [سلومود]** ➔ انشاء سلومود في الشات.",
        "> **-timeout [تايم]** ➔ اعطاء تايم للعضو.",
        "> **-unban [ارجاع]** ➔ فك حظر العضو.",
        "> **-unlock [فتح,افتح]** ➔ فتح الرومات.",
        "> **-unsjn [عفو,افراج]** ➔ العفو من السجن.",
        "> **-vkick [طرد,برا]** ➔ طرد العضو من الروم الصوتي.",
        "> **-vmute []** ➔ اعطاء ميوت صوتي للعضو.",
        "> **-vunmute []** ➔ فك الميوت الصوتي.",
        "> **-warn [تحذير,إنذار,انذار]** ➔ ارسال تحذير للعضو.",
        "> **-banlist []** ➔ اظهار قائمه الباند.",
        "> **-check []** ➔ اظهار الموجودين في الرتبه.",
        "> **-show-bot [bots]** ➔ اظهار بوتات السيرفر."
      ].join('\n'), inline: false });

      message.author.send({ embeds: [embed] }).then(() => message.react("🛡")).catch(() => message.react("❌"));
    }
  }
}


