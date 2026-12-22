const db = supabase.createClient(
    "https://uqfcdqsrqytejjrbjdan.supabase.co",
    "sb_publishable_vPGi6-cDZ_LBcOb1JcAsgw_JLa7-NzU"
);


async function loadUserData() {
    const result = await db.from("settings").select("*").maybeSingle();
    return result.data ?? [];
}

async function saveUserData(obj) {
    const lastData = await loadUserData();
    const auth = await db.auth.getUser();
    const user = auth.data.user;
    const result = await db.from("settings").upsert({ user_id: user.id, user_name: obj.userName || lastData.userName});
    if (result.error) console.error(result.error.message);
}
async function loadEvents() {
    const result = await db.from("events").select("*");
    return result.data ?? []
}


async function saveEvents(obj) {
    const row = { classify: obj.classify, title: obj.title, disc: obj.disc, date: obj.date };

    const result = obj.id
        ? await db.from("events").update(row).eq("id", obj.id).select()
        : await db.from("events").insert(row).select();

    if (result.error) console.error(result.error.message);
    return !result.error && result.data.length > 0;
}
