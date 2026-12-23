const db = supabase.createClient(
    "https://uqfcdqsrqytejjrbjdan.supabase.co",
    "sb_publishable_vPGi6-cDZ_LBcOb1JcAsgw_JLa7-NzU"
);


async function loadUserData() {
    const result = await db.from("settings").select("*").maybeSingle();
    return result.data;
}

async function saveUserData(obj) {
    const lastData = (await loadUserData()) ?? {};
    const auth = await db.auth.getUser();
    const user = auth.data.user;

    const result = await db.from("settings").upsert({
        user_id: user.id,
        user_name: obj.user_name || lastData.user_name,
        fullname: obj.fullname || lastData.fullname,
        email: obj.email || lastData.email,
        mssv: obj.mssv || lastData.mssv,
        avatar_url: obj.avatar_url || lastData.avatar_url,
        role: obj.role || lastData.role
    });
    if (result.error) console.error(result.error.message);
}

async function saveEvents(obj) {
    const { id, ...row } = obj;

    const result = id
        ? await db.from("events").update(row).eq("id", id).select()
        : await db.from("events").insert(row).select();

    if (result.error) console.error(result.error.message);
    return !result.error && result.data.length > 0;
}
async function saveAvatar(file) {
    const user = (await db.auth.getUser()).data.user;
    const upload = await db.storage.from("avatars").upload(user.id + "/avatar", file, { upsert: true });

    if (upload.error) return console.error(upload.error.message);

    const url = db.storage.from("avatars").getPublicUrl(user.id + "/avatar").data.publicUrl + "?t=" + Date.now();
    await saveUserData({ avatar_url: url });
    return url;
}
async function loadEvents() {
    const result = await db.from("events").select("*");
    return result.data ?? []
}
