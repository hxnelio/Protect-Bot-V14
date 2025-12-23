const { AuditLogEvent } = require("discord.js");
const logs = require("../../util/logs.js");

module.exports = async (client, member) => {
    const guild = member.guild;
    const db = client.db;

    const isBlacklisted = await db.get(`bl_${client.user.id}_${member.id}`);
    if (isBlacklisted === true) {
        const name = "Blacklist";
        const raison = `Antiraid | ${name}`;
        const punish = "ban";
        
        const obj2 = {
            client: client,
            guild: guild,
            executor: member.id,
            punish: `🟢 ${punish}`,
            name: name,
        };
        
        const obj3 = {
            client: client,
            guild: guild,
            executor: member.id,
            punish: `🔴 ${punish}`,
            name: name,
        };
        
        const rsl = await member.ban({ reason: raison }).catch(() => {});
        if (rsl) return logs(obj2);
        else return logs(obj3);
    }

    if (member.user.bot) {
        const dbname = "bot";
        const name = "Ajout de bot";
        const raison = `Antiraid | ${name}`;

        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.BotAdd,
                limit: 1
            });

            const auditEntry = auditLogs.entries.first();
            if (!auditEntry) return;

            const executor = guild.members.cache.get(auditEntry.executor.id);
            if (!executor) return;

            let perm = false;
            let punish = "";
            let user_punish = false;

            const wlBypass = await db.get(`${dbname}wl_${guild.id}`);
            const isOwnerDb = await db.get(`owner_${client.user.id}_${executor.id}`);
            const isWl = await db.get(`wl_${guild.id}_${executor.id}`);

            if (wlBypass === null) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true || 
                       isWl === true;
            }

            if (wlBypass === true) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true;
            }

            const antiRaidActive = await db.get(`${dbname}_${guild.id}`);

            if (antiRaidActive === true && !perm) {
                const sanctionType = await db.get(`${dbname}sanction_${guild.id}`);
                
                if (!sanctionType || sanctionType === "kick") punish = "kick";
                if (sanctionType === "ban") punish = "ban";
                if (sanctionType === "derank") punish = "derank";

                const obj2 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🟢 ${punish}`,
                    name: name,
                    bot: `${member.id}`
                };

                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 ${punish}`,
                    name: name,
                    bot: `${member.user.username}`
                };

                await member.ban({ reason: raison }).catch(() => {});

                if (punish === "ban") {
                    const rsl = await executor.ban({ reason: raison }).catch(() => {});
                    if (rsl) user_punish = true;
                } else if (punish === "kick") {
                    const rsl = await executor.kick(raison).catch(() => {});
                    if (rsl) user_punish = true;
                } else if (punish === "derank") {
                    const rsl = await executor.roles.set([], raison).catch(() => {});
                    if (rsl) user_punish = true;
                }

                if (user_punish) return logs(obj2);
                else return logs(obj3);
            }
        } catch (error) {
            console.error(`Erreur dans l'événement bot add:`, error);
        }
    }
};