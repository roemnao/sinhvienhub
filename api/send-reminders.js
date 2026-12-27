const webpush = require("web-push");
const { createClient } = require("@supabase/supabase-js");

module.exports = async (req, res) => {
    try {
        if (req.query.secret !== process.env.CRON_SECRET) {
            return res.status(401).json({ error: "Sai mã bí mật!" });
        }

        const supabase = createClient(
            "https://uqfcdqsrqytejjrbjdan.supabase.co",
            (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim()
        );

        webpush.setVapidDetails(
            "mailto:admin@svhub.vercel.app",
            "BBDMO0rbFWzw8PZpoJNSxjhgDFdzlSrOh7XXDcoPTXYQR9z-50hl3Vyy86dmQKQ8qvgHP0iO4gtdhbix0w-B8qI",
            (process.env.VAPID_PRIVATE_KEY || "").trim()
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

        let sentCount = 0;
        let errors = [];

        for (const item of reminders) {
            const payload = JSON.stringify({
                title: "🔔 Sắp tới giờ sự kiện rồi!",
                body: `"${item.event_title}" sắp bắt đầu — bấm để xem chi tiết nhé.`,
                url: `/detail?id=${item.event_id}`
            });

            try {
                await webpush.sendNotification(item.subscription, payload);
                await supabase
                    .from("reminders")
                    .update({ sent: true })
                    .eq("id", item.id);
                sentCount++;
            } catch (err) {
                errors.push(err.body || err.message);
            }
        }

        return res.status(200).json({
            message: "Xong!",
            found: reminders.length,
            sent: sentCount,
            errors
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

