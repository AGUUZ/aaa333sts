const { MessageEmbed, PermissionsBitField } = require('discord.js');
const ms = require('ms');

module.exports = {
  name: 'mute',
  aliases: ['كتم', 'ميوت'], // إضافة الاختصارات هنا
  description: 'كتم عضو لفترة زمنية محددة أو بدون زمن',
  async run(client, message, args) {
    // التحقق من وجود صلاحيات كافية
    if (!message.member.permissions.has(PermissionsBitField.Flags.MuteMembers)) {
      return message.reply('ليس لديك الصلاحيات اللازمة لاستخدام هذا الأمر.');
    }

    // جلب المستخدم الذي تريد كتمه
    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('**Please provide a user mention/ID**');
    }

    // التحقق من عدم محاولة كتم نفسك أو المستخدم الذي لديه صلاحيات أعلى
    if (member.id === message.author.id) {
      return message.reply('🙄 لا يمكنك كتم نفسك.');
    }
    if (member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('🙄 لا يمكنني كتم هذا العضو.');
    }

    // جلب المدة الزمنية للكتم
    const duration = args[1];
    let muteDuration;

    // إذا لم يتم إدخال مدة زمنية، اجعلها مدة غير محددة أو افتراضية
    if (!duration || !ms(duration)) {
      muteDuration = null; // يعني الكتم غير محدد بمدة
    } else {
      muteDuration = ms(duration);
    }

    // إضافة دور الكتم
    let muteRole = message.guild.roles.cache.find(role => role.name === 'Muted');
    if (!muteRole) {
      try {
        muteRole = await message.guild.roles.create({
          name: 'Muted',
          permissions: []
        });

        message.guild.channels.cache.forEach(async (channel) => {
          await channel.permissionOverwrites.create(muteRole, {
            SEND_MESSAGES: false,
            SPEAK: false,
            CONNECT: false
          });
        });
      } catch (error) {
        console.error('خطأ في إنشاء دور الكتم:', error);
      }
    }

    // التحقق من أن العضو لا يملك دور الكتم مسبقاً
    if (member.roles.cache.has(muteRole.id)) {
      return message.reply('هذا العضو مكتوم بالفعل.');
    }

    // كتم العضو
    await member.roles.add(muteRole.id);
    message.reply(`✅ @${member.user.username} muted from the text! 🤐`);

    // إذا تم تحديد مدة، إلغاء الكتم بعد انتهاء المدة
    if (muteDuration) {
      setTimeout(async () => {
        if (member.roles.cache.has(muteRole.id)) {
          await member.roles.remove(muteRole.id);
          message.channel.send(`✅ ${member.user.username} unmuted!`);
        }
      }, muteDuration);
    }
  }
};

