const { AuditLogEvent } = require("discord.js");
const logs = require("../../util/logs.js");

module.exports = async (client, oldChannel, newChannel) => {
    const guild = oldChannel.guild;
    const db = client.db;
    const dbname = "channeledit";
    const name = "Modification de salon";
    const raison = `Antiraid | ${name}`;

    channel_update();
    perm_update();
    perm_add();
    perm_delete();

    async function channel_update() {
        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelUpdate,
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
                    salon: `${oldChannel.name}`
                };

                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 ${punish}`,
                    name: name,
                    salon: `${oldChannel.name}`
                };

                await newChannel.edit({
                    name: oldChannel.name,
                    permissionOverwrites: oldChannel.permissionOverwrites.cache,
                    type: oldChannel.type,
                    topic: oldChannel.topic,
                    nsfw: oldChannel.nsfw,
                    bitrate: oldChannel.bitrate,
                    userLimit: oldChannel.userLimit,
                    rateLimitPerUser: oldChannel.rateLimitPerUser,
                    position: oldChannel.rawPosition,
                    reason: raison
                }).catch(() => {});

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
            console.error(`Erreur dans channel_update:`, error);
        }
    }

    async function perm_update() {
        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelOverwriteUpdate,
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
                    salon: `${oldChannel.name}`
                };

                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 ${punish}`,
                    name: name,
                    salon: `${oldChannel.name}`
                };

                await newChannel.permissionOverwrites.set(oldChannel.permissionOverwrites.cache).catch(() => {});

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
            console.error(`Erreur dans perm_update:`, error);
        }
    }

    async function perm_add() {
        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelOverwriteCreate,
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
                    salon: `${oldChannel.name}`
                };

                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 ${punish}`,
                    name: name,
                    salon: `${oldChannel.name}`
                };

                await newChannel.permissionOverwrites.set(oldChannel.permissionOverwrites.cache).catch(() => {});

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
            console.error(`Erreur dans perm_add:`, error);
        }
    }

    async function perm_delete() {
        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelOverwriteDelete,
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
                    salon: `${oldChannel.name}`
                };

                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 ${punish}`,
                    name: name,
                    salon: `${oldChannel.name}`
                };

                await newChannel.permissionOverwrites.set(oldChannel.permissionOverwrites.cache).catch(() => {});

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
            console.error(`Erreur dans perm_delete:`, error);
        }
    }
};