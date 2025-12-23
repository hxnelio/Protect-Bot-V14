const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

module.exports = {
    name: 'blacklist',
    aliases: ["bl"],
    cooldown: 5,
    go: async (client, message, args, prefix, color) => {
        const db = client.db;
        const isOwner = await db.get(`owner_${client.user.id}_${message.author.id}`);
        
        if (isOwner === true) {
            if (args[0] === "add") {
                let member = client.users.cache.get(message.author.id);
                if (args[1]) member = client.users.cache.get(args[1]);
                else return message.reply({ allowedMentions: { repliedUser: false }, content: `Aucun membre trouvé pour \`${args[1] || "❌"}\`` });
                if (message.mentions.members.first()) member = client.users.cache.get(message.mentions.members.first().id);
                if (!member) return message.reply({ allowedMentions: { repliedUser: false }, content: `Aucun membre trouvé pour \`${args[1] || "❌"}\`` });
                
                const isBlacklisted = await db.get(`bl_${client.user.id}_${member.id}`);
                if (isBlacklisted === true) return message.reply({ allowedMentions: { repliedUser: false }, content: `${member.username} est déjà blacklist` });
                
                await db.set(`bl_${client.user.id}_${member.id}`, true);
                return message.reply({ allowedMentions: { repliedUser: false }, content: `${member.username} est maintenant blacklist` });
                
            } else if (args[0] === "clear") {
                const allData = await db.all();
                const data = allData.filter(d => d.id.startsWith(`bl_${client.user.id}`));
                
                for (const item of data) {
                    await db.delete(item.id);
                }
                
                return message.reply({ 
                    allowedMentions: { repliedUser: false }, 
                    content: `${data.length || 0} ${data.length > 1 ? "personnes ont été supprimées" : "personne a été supprimée"} des blacklists` 
                });
                
            } else if (args[0] === "remove") {
                let member = client.users.cache.get(message.author.id);
                if (args[1]) member = client.users.cache.get(args[1]);
                else return message.reply({ allowedMentions: { repliedUser: false }, content: `Aucun membre trouvé pour \`${args[1] || "❌"}\`` });
                if (message.mentions.members.first()) member = client.users.cache.get(message.mentions.members.first().id);
                if (!member) return message.reply({ allowedMentions: { repliedUser: false }, content: `Aucun membre trouvé pour \`${args[1] || "❌"}\`` });
                
                const isBlacklisted = await db.get(`bl_${client.user.id}_${member.id}`);
                if (isBlacklisted === null) return message.reply({ allowedMentions: { repliedUser: false }, content: `${member.username} n'est pas blacklist` });
                
                await db.delete(`bl_${client.user.id}_${member.id}`);
                return message.reply({ allowedMentions: { repliedUser: false }, content: `${member.username} n'est plus blacklist` });
                
            } else if (args[0] === "list") {
                const allData = await db.all();
                const data = allData
                    .filter(d => d.id.startsWith(`bl_${client.user.id}`))
                    .sort((a, b) => b.value - a.value);
                
                const count = 15;
                let p0 = 0;
                let p1 = count;
                let page = 1;

                let embed = new EmbedBuilder()
                    .setTitle(`Blacklist`)
                    .setFooter({ text: `${page} / ${Math.ceil(data.length / count) === 0 ? 1 : Math.ceil(data.length / count)}` })
                    .setColor(color)
                    .setDescription(
                        data.slice(p0, p1).map(m => `<@${m.id.split("_")[2]}>`).join("\n") || "Aucune donnée trouvée"
                    );
                
                const msg = await message.reply({ allowedMentions: { repliedUser: false }, content: `Chargement...` });

                if (data.length > count) {
                    const btn = new ActionRowBuilder()
                        .addComponents(new ButtonBuilder()
                            .setCustomId(`bl1_${message.id}`)
                            .setLabel('◀')
                            .setStyle(ButtonStyle.Primary))
                        .addComponents(new ButtonBuilder()
                            .setCustomId(`bl2_${message.id}`)
                            .setLabel('▶')
                            .setStyle(ButtonStyle.Primary));
                    
                    msg.edit({ content: null, embeds: [embed], allowedMentions: { repliedUser: false }, components: [btn] });
                    
                    setTimeout(() => {
                        message.delete().catch(() => {});
                        msg.delete().catch(() => {});
                    }, 60000 * 5);

                    const collector = msg.createMessageComponentCollector({ 
                        componentType: ComponentType.Button, 
                        time: 60000 * 5 
                    });
                    
                    collector.on("collect", async interaction => {
                        if (interaction.user.id !== message.author.id) return;
                        interaction.deferUpdate();

                        if (interaction.customId === `bl1_${message.id}`) {
                            if (p0 - count < 0) return;
                            if (p0 - count === undefined || p1 - count === undefined) return;

                            p0 = p0 - count;
                            p1 = p1 - count;
                            page = page - 1;

                            embed.setFooter({ text: `${page} / ${Math.ceil(data.length / count) === 0 ? 1 : Math.ceil(data.length / count)}` })
                                .setDescription(
                                    data.slice(p0, p1).map(m => `<@${m.id.split("_")[2]}>`).join("\n") || "Aucune donnée trouvée"
                                );
                            msg.edit({ embeds: [embed] });
                        }
                        
                        if (interaction.customId === `bl2_${message.id}`) {
                            if (p1 + count > data.length + count) return;
                            if (p0 + count === undefined || p1 + count === undefined) return;

                            p0 = p0 + count;
                            p1 = p1 + count;
                            page++;

                            embed.setFooter({ text: `${page} / ${Math.ceil(data.length / count) === 0 ? 1 : Math.ceil(data.length / count)}` })
                                .setDescription(
                                    data.slice(p0, p1).map(m => `<@${m.id.split("_")[2]}>`).join("\n") || "Aucune donnée trouvée"
                                );
                            msg.edit({ embeds: [embed] });
                        }
                    });
                } else {
                    msg.edit({ content: null, allowedMentions: { repliedUser: false }, embeds: [embed] });
                }
            }
        }
    }
};