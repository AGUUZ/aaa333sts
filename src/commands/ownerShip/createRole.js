const Discord = require("discord.js");
const { Color } = require("../../../config.js");
const Command = require("../../Command.js");
const crypto = require("crypto");

module.exports = new Command({
  name: "rrrole", // تغيير الاسم هنا
  description: 'إنشاء رتبة للبوتات وتعيينها للبوتات المحددة',
  usage: ['add', 'list', 'delete'],
  category: ["ownerShip"],
  memberPermissions: ["SendMessages"],
  botPermissions: ["SendMessages"],
  ownerOnly: true,
  async run(client, message, args, db) {
    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
     
      // جمع الرتب المحددة
      const selectedRoles = [];

      message.mentions.roles.forEach(role => {
        selectedRoles.push(role);
      });

      // جمع الأعضاء المحددة
      const selectedMembers = [];

      args.forEach(arg => {
        const memberId = arg.replace(/[^\d]/g, ''); // استخراج الأرقام من النص
        const member = message.guild.members.cache.get(memberId);

        if (member && member.user.bot) {
          selectedMembers.push(member);
        }
      });

      if (args[0] === 'add' && (selectedRoles.length > 0 || selectedMembers.length > 0)) {
        // Check if the role already exists
        let role = message.guild.roles.cache.find(r => r.name === 'Bot Protection');

        if (!role) {
          // If the role doesn't exist, create it
          role = await message.guild.roles.create({
            name: 'Bot Protection',
            color: Color,
            permissions: [],
            mentionable: false
          });
        }

        // Add the role to selected members
        selectedMembers.forEach(bot => {
          bot.roles.add(role);
        });

        // Update the database
        guildData.protectionMembers = {
          code: generateRandomCode(),
          type: 'Bots',
          ids: selectedMembers.map(member => member.id)
        };

        db.set(`guild_${message.guild.id}`, guildData);

        return message.reply(`تم إنشاء وتعيين حماية ${guildData.protectionMembers.type} للأعضاء المحددين. الكود: ${guildData.protectionMembers.code}. لقد قمت بإضافة حماية للبوتات.`);

      }
      else if (args[0] === 'list') {
        // عرض البيانات
        const dataEmbed = new Discord.EmbedBuilder()
          .setTitle('بيانات حماية البوت/الرتب')
          .addFields(
            { name: "كود حماية الرتب", value: guildData.protectionRoles ? guildData.protectionRoles.code : 'لم يتم تعيينه' },
            { name: "أسماء الرتب المحمية", value: guildData.protectionRoles ? guildData.protectionRoles.names.join(', ') : 'لم يتم تعيينها' },
            { name: "كود حماية البوتات", value: guildData.protectionMembers ? guildData.protectionMembers.code : 'لم يتم تعيينه' },
            {
              name: "الأعضاء المحمية",
              value: guildData.protectionMembers
                ? guildData.protectionMembers.ids.map(memberId => {
                  const member = message.guild.members.cache.get(memberId);
                  return member ? `${member.user.tag} (${member.user.id})` : memberId;
                }).join(', ')
                : 'لم يتم تعيينها'
            }
          )
          .setColor('#3498db');

        return message.channel.send({ embeds: [dataEmbed] });

      } else if (args[0] === 'delete') {
        // حذف الكود المحدد من الداتا
        const codeToDelete = args[1];
        if (codeToDelete) {
          if (guildData.protectionRoles && guildData.protectionRoles.code === codeToDelete) {
            guildData.protectionRoles = null;
          } else if (guildData.protectionMembers && guildData.protectionMembers.code === codeToDelete) {
            guildData.protectionMembers = null;
          } else {
            return message.reply('كود غير صحيح للحذف.');
          }

          db.set(`guild_${message.guild.id}`, guildData);
          return message.reply(`تم حذف البيانات ذات الكود ${codeToDelete}.`);
        } else {
          return message.reply('يرجى تقديم كود للحذف.');
        }
      } else {
        return message.reply('أمر فرعي غير صالح. يرجى استخدام `add`، `list`، أو `delete`.');
      }

    } catch (error) {
      console.error('Error', error);
      return message.reply(`خطا: \`${error}\``);
    }
  }
});

// توليد رمز عشوائي
function generateRandomCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase(); // 3 بايت توليد 6 حروف عشوائية
}
