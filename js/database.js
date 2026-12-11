const db = supabase.createClient(
    "https://uqfcdqsrqytejjrbjdan.supabase.co",
    "sb_publishable_vPGi6-cDZ_LBcOb1JcAsgw_JLa7-NzU"
);


async function loadData() {
    const result = await db.from("settings").select("prefs").maybeSingle();
    const row = result.data;
    return row ? row.prefs : {};
}

async function saveData(obj) {
    const auth = await db.auth.getUser();
    const user = auth.data.user;
    const result = await db.from("settings").upsert({ user_id: user.id, prefs: obj });
    if (result.error) console.error("Lưu thất bại:", result.error.message);
}