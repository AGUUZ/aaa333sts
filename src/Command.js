const { Client, Message } = require("discord.js");

module.exports = class Command {
    /**
     * @param {{
     * name: string,
     * description: string,
     * aliases: string[],
     * usage: string[],
     * category: string,
     * memberPermissions: string[],
     * botPermissions : string[],
     * ownerOnly?: boolean,
     * run: (client: Client, message: Message, args: string[], other: { prefix?: string, guild?: { guildId: string, owners: string[] } }) => void
     * }} data The command create data
     */
    constructor(data) {
        this.name = data.name;
        this.description = data.description;
        this.aliases = data.aliases;
        this.usage = data.usage;
        this.category = data.category;
        this.memberPermissions = data.memberPermissions;
        this.botPermissions = data.botPermissions;
        this.ownerOnly = data.ownerOnly;
        this.run = data.run;
        return this;
    }
}