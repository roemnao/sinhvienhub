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
        role: obj.role || lastData.role,
        default_remind_minutes: obj.default_remind_minutes ?? lastData.default_remind_minutes ?? 60,
        quiet_hours: obj.quiet_hours ?? lastData.quiet_hours ?? true
    });
    if (result.error) console.error(result.error.message);
    return !result.error;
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

async function loadSavedEventIds() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return [];
    const { data, error } = await db
        .from("saved_events")
        .select("event_id")
        .eq("user_id", session.user.id);
    if (error) {
        console.error("Lỗi tải danh sách đã lưu:", error.message);
        return [];
    }
    return (data ?? []).map(row => String(row.event_id));
}

async function saveEventForUser(eventId) {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return false;
    const { error } = await db.from("saved_events").upsert(
        { user_id: session.user.id, event_id: Number(eventId) },
        { onConflict: "user_id,event_id" }
    );
    if (error) console.error("Lỗi lưu sự kiện:", error.message);
    return !error;
}

async function unsaveEventForUser(eventId) {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return false;
    const { error } = await db
        .from("saved_events")
        .delete()
        .eq("user_id", session.user.id)
        .eq("event_id", Number(eventId));
    if (error) console.error("Lỗi bỏ lưu sự kiện:", error.message);
    return !error;
}

function computeRemindTime(startIso, offsetMinutes, quietHoursEnabled) {
    const startMs = new Date(startIso).getTime();
    if (isNaN(startMs)) return null;

    const rawDate = new Date(startMs - offsetMinutes * 60000);
    if (!quietHoursEnabled) {
        return { remindDate: rawDate, rawDate, deferred: false };
    }

    const hour = rawDate.getHours();
    if (hour >= 22 || hour < 7) {
        const deferredDate = new Date(rawDate);
        if (hour >= 22) deferredDate.setDate(deferredDate.getDate() + 1);
        deferredDate.setHours(7, 0, 0, 0);

        if (deferredDate.getTime() < startMs) {
            return { remindDate: deferredDate, rawDate, deferred: true };
        }
    }

    return { remindDate: rawDate, rawDate, deferred: false };
}

const VAPID_PUBLIC_KEY = "BLTENYYW_NwZuvtWhVqMZzH5GrnVYhFsEgKK6-y248YceXWUkqEa2u63xpVki01Ef_Yilw8snUMedCDgKmk_glk";

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    return Uint8Array.from([...atob(base64)].map(c => c.charCodeAt(0)));
}

// Xin quyền và đăng ký thông báo đẩy, trả về null nếu người dùng không cho phép
async function subscribePush() {
    if (await Notification.requestPermission() !== "granted") return null;

    await navigator.serviceWorker.register("/sw.js");
    const reg = await navigator.serviceWorker.ready;
    return reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
}
