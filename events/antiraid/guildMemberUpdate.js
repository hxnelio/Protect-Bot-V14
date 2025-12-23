const { AuditLogEvent, PermissionFlagsBits } = require("discord.js");
const logs = require("../../util/logs.js");

module.exports = async (client, oldMember, newMember) => {
    const guild = oldMember.guild;
    const db = client.db;
    const dbname = "roleadd";
    const name = "Ajout de rôle avec des permissions dangereuses";
    const raison = `Antiraid | ${name}`;

    try {
        const auditLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.MemberRoleUpdate,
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
            const addedRoles = [];
            newMember.roles.cache.forEach((role) => {
                if (!oldMember.roles.cache.has(role.id)) addedRoles.push(role);
            });

            for (const role of addedRoles) {
                const dangerousPerms = [
                    PermissionFlagsBits.ManageRoles,
                    PermissionFlagsBits.MentionEveryone,
                    PermissionFlagsBits.ManageGuild,
                    PermissionFlagsBits.ManageChannels,
                    PermissionFlagsBits.Administrator,
                    PermissionFlagsBits.KickMembers,
                    PermissionFlagsBits.BanMembers
                ];

                const hasDangerousPerms = dangerousPerms.some(perm => role.permissions.has(perm));

                if (hasDangerousPerms) {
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
                        roles: `${role.id}`
                    };

                    const obj3 = {
                        client: client,
                        guild: guild,
                        executor: executor.id,
                        punish: `🔴 ${punish}`,
                        name: name,
                        roles: `${role.name}`
                    };

                    await newMember.roles.remove(role.id, raison).catch(() => {});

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
            }
        }
    } catch (error) {
        console.error(`Erreur dans l'événement ${dbname}:`, error);
    }
};