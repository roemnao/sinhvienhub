const webpush = require("web-push");
const { createClient } = require("@supabase/supabase-js");

module.exports = async (req, res) => {
    if (req.query.secret !== process.env.CRON_SECRET) {
        return res.status(401).json({ error: "Sai mã bí mật!" });
    }

    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    webpush.setVapidDetails(
        "mailto:admin@svhub.vercel.app",
        process.env.VAPID_PUBLIC_KEY,
        process.env.VAPID_PRIVATE_KEY
    );

    const now = new Date().toISOString();
    const { data: reminders, error } = await supabase
        .from("reminders")
        .select("*")
        .eq("sent", false)
        .lte("remind_at", now);

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    // Lấy link của các sự kiện cần nhắc để bấm thông báo là mở đúng trang
    const { data: events, error: eventError } = await supabase
        .from("events")
        .select("id, link")
        .in("id", reminders.map(item => item.event_id));

    if (eventError) {
        return res.status(500).json({ error: eventError.message });
    }

    const links = new Map(events.map(event => [String(event.id), event.link]));

    let sentCount = 0;

    for (const item of reminders) {
        const link = links.get(String(item.event_id));
        const payload = JSON.stringify({
            title: "svhub · Nhắc sự kiện",
            body: `Sự kiện "${item.event_title}" sắp diễn ra!`,
            // Sự kiện không có link thì mở trang Sự kiện
            url: /^https?:\/\//i.test(link) ? link : "/event"
        });

        try {
            await webpush.sendNotification(item.subscription, payload);
            await supabase
                .from("reminders")
                .update({ sent: true })
                .eq("id", item.id);
            sentCount++;
        } catch (err) {
            console.error("Lỗi gửi push:", err);
        }
    }

    return res.status(200).json({ message: "Xong!", sent: sentCount });
};