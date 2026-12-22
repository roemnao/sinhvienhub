const db = supabase.createClient(
    "https://uqfcdqsrqytejjrbjdan.supabase.co",
    "sb_publishable_vPGi6-cDZ_LBcOb1JcAsgw_JLa7-NzU"
);


async function loadUserData() {
    const result = await db.from("settings").select("*").maybeSingle();
    return result.data ?? [];
}


async function saveEvents(obj) {
    const { id, ...row } = obj;

    const result = id
        ? await db.from("events").update(row).eq("id", id).select()
        : await db.from("events").insert(row).select();

    if (result.error) console.error(result.error.message);
    return !result.error && result.data.length > 0;
}
