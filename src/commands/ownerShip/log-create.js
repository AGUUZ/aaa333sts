const Discord = require("discord.js");
const Command = require("../../Command");

module.exports = new Command({
  name: 'log',
  aliases: [],
  description: "log create channel all",
  usage: `{prefix}log [create - delete - security]`,
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {

    if (message.author.bot) return;
    let dogeguild = args[0];
    if (!dogeguild) return message.reply({
      embeds: [new Discord.EmbedBuilder()
        .setDescription(`log create: \`انشاء اللوقات تلقائي\`\n log delete : \` حذف اللوقات\`\n log security : \` إنشاء قنوات الأمان\``)
        .setColor('Red')
      ]
    })
    if (dogeguild === 'create') {
      // // إنشاء فئة جديدة

      const category = await message.guild.channels.create({
        name: 'logs',
        type: 4,
        permissionOverwrites: [
          {
            id: message.guild.id,
            deny: [],
          },
        ],

      });


      // إنشاء 15 قناة نصية جديدة داخل الفئة
      const channelNames = [
        "ban-unban",
        "mute-unmute",
        "message-delete-edit",
        "guild-edit",
        "join-left",
        "voice-log",
        "message-delete-file",
        "channel-edit-all",
        "role-edit-all",
        "role-update",
        "nickname-edit",
        "edit-emojis",
        "edit-sticker",
        "invite-log"
      ];
      for (const name of channelNames) {
        const channel = await message.guild.channels.create({
          name: name,
          type: 0,
          parent: category, // إضافة القناة النصية إلى الفئة
          permissionOverwrites: [
            {
              id: message.guild.id,
              deny: ["ViewChannel"],
            },
          ],

        });

      }

      return message.reply('Done create Channels');
    } else if (dogeguild === 'security') {
      const category = await message.guild.channels.cache.find(c => c.name === 'log security' && c.type === 4);
      if (!category) {
        const createdCategory = await message.guild.channels.create({
          name: 'log security',
          type: 4,
          permissionOverwrites: [
            {
              id: message.guild.id,
              deny: ["ViewChannel"],
            },
          ],
        });

        // إنشاء 15 قناة نصية جديدة داخل الفئة
        const channelNames = [
          'channel',
          'role',
          'ban-kick',
          'guild',
          'anti-bot',
          'webhook',
          'reaction',
          'spam'

        ];
        const createdChannels = [];
        for (const name of channelNames) {
          const channel = message.guild.channels.cache.find(c => c.name === name && c.type === 0 && c.parentId === category.id);
          if (!channel) {

            const createdChannel = await message.guild.channels.create({
              name: name,
              type: 0,
              parent: createdCategory.id,
              permissionOverwrites: Array.from(createdCategory.permissionOverwrites).map(overwrite => {
                return {
                  id: overwrite.id,
                  allow: overwrite.allow.toArray(),
                  deny: overwrite.deny.toArray()
                };
              })
            });

            createdChannels.push(createdChannel.name);
          }
        }

        await db.set(`createdChannels_${message.guild.id}`, createdChannels);
        return message.reply('تم انشاء الشاتات');
      }
    } else if (dogeguild === 'delete') {
      const channelNames = [
        "ban-unban",
        "mute-unmute",
        "message-delete-edit",
        "guild-edit",
        "join-left",
        "voice-log",
        "message-delete-file",
        "channel-edit-all",
        "role-edit-all",
        "role-update",
        "nickname-edit",
        "edit-emojis",
        "edit-sticker",
        "invite-log"
      ];

      channelNames?.forEach(ch => {
        message.guild.channels.cache.find(c => c.name == ch)?.delete().catch(() => { });
      });

      const createdChannels = await db.get(`createdChannels_${message.guild.id}`) || [];

      // Delete the channels and the category
      for (const channelId of createdChannels) {
        const channel = message.guild.channels.cache.get(channelId);
        if (channel) {
          await channel.delete().catch(() => { });
        }
      }

      // Delete the category
      const category = message.guild.channels.cache.find(c => c.name === 'log security' && c.type === 4);
      if (category) {
        await category.delete().catch(() => { });
      }

      // Clear the stored channel IDs from the database
      await db.delete(`createdChannels_${message.guild.id}`);

      await message.reply("Done Delete Channel")
      console.error(error);
    }

  }
})