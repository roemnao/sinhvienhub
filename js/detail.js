const registerBtn = document.getElementById("registerBtn");
const saveEventBtn = document.getElementById("saveEventBtn");

if (registerBtn) {
    registerBtn.addEventListener("click", function () {
        const isDone = registerBtn.classList.toggle("registerBtn--done");
        registerBtn.innerHTML = isDone
            ? '<span class="registerBtn__check">✓</span> Đã đăng ký'
            : 'Đăng ký tham gia <img class="registerBtn__arrow" src="assets/icons/arrow-white.svg" alt="">';
    });
}

if (saveEventBtn) {
    saveEventBtn.addEventListener("click", function () {
        const isSaved = saveEventBtn.classList.toggle("saveEventBtn--saved");
        saveEventBtn.querySelector("span").textContent = isSaved ? "Đã lưu" : "Lưu sự kiện";
    });
}

const remindBtn = document.getElementById("remindBtn");
const remindPopover = document.getElementById("remindPopover");
const remindDone = document.getElementById("remindDone");
const remindNote = document.getElementById("remindNote");
const remindDoneTitle = document.getElementById("remindDoneTitle");
const remindDoneSub = document.getElementById("remindDoneSub");
const remindCancel = document.getElementById("remindCancel");
const remindConfirm = document.getElementById("remindConfirm");
const remindChange = document.getElementById("remindChange");
const remindOff = document.getElementById("remindOff");
const remindOpts = document.querySelectorAll(".remindOpt");

const remindConfig = {
    "15m": {
        label: "15 phút",
        note: "Thông báo đẩy sẽ đến lúc 07:15 ngày 05/12/2026.",
        doneSub: "Thông báo đẩy lúc 07:15."
    },
    "1h": {
        label: "1 giờ",
        note: "Do giờ yên lặng, thông báo đẩy sẽ đến lúc 07:00 thay vì 06:30.",
        doneSub: "Thông báo đẩy lúc 07:00 do giờ yên lặng."
    },
    "1d": {
        label: "1 ngày",
        note: "Thông báo đẩy sẽ đến lúc 07:30 ngày 04/12/2026.",
        doneSub: "Thông báo đẩy lúc 07:30 ngày 04/12/2026."
    }
};

let selectedRemind = "1h";

if (remindBtn) {
    remindBtn.addEventListener("click", function () {
        const isHidden = remindPopover.hidden;
        remindPopover.hidden = !isHidden;
        remindBtn.classList.toggle("remindBtn--open", isHidden);
    });

    remindOpts.forEach(function (opt) {
        opt.addEventListener("click", function () {
            remindOpts.forEach((btn) => btn.classList.remove("remindOpt--active"));
            opt.classList.add("remindOpt--active");
            selectedRemind = opt.dataset.value;
            remindNote.textContent = remindConfig[selectedRemind].note;
        });
    });

    remindCancel.addEventListener("click", function () {
        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--open");
    });

    remindConfirm.addEventListener("click", async function () {
        const ok = await dangKyThongBaoDay(
            "su-kien-1",
            "Ngày hội Việc làm & Thực tập 2026",
            new Date(Date.now() + 60000).toISOString()
        );
        if (!ok) return; 

        const info = remindConfig[selectedRemind];
        remindDoneTitle.textContent = `Đã đặt nhắc · trước ${info.label}`;
        remindDoneSub.textContent = info.doneSub;

        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--open");
        remindBtn.classList.add("remindBtn--active");
        remindBtn.querySelector("span").textContent = "Đang nhắc";
        remindDone.hidden = false;
    });

    remindChange.addEventListener("click", function () {
        remindPopover.hidden = false;
    });

    remindOff.addEventListener("click", async function () {
        const ok = await xoaLichNhac(currentEventId);
        if (!ok) return;

        remindDone.hidden = true;
        remindPopover.hidden = true;
        remindBtn.classList.remove("remindBtn--active");
        remindBtn.querySelector("span").textContent = "Nhắc tôi";
    });

    taiTrangThaiNhac(currentEventId);
}

const VAPID_PUBLIC_KEY = "BLTENYYW_NwZuvtWhVqMZzH5GrnVYhFsEgKK6-y248YceXWUkqEa2u63xpVki01Ef_Yilw8snUMedCDgKmk_glk";

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

async function dangKyThongBaoDay(eventId, eventTitle, remindAtISO) {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        alert("Trình duyệt của bạn không hỗ trợ thông báo đẩy.");
        return false;
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
        alert("Bạn cần cho phép thông báo để nhận lời nhắc.");
        return false;
    }

    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
        sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
    }

    const { data: { session } } = await db.auth.getSession();
    if (!session) {
        alert("Vui lòng đăng nhập để đặt nhắc.");
        return false;
    }

    await db
        .from("reminders")
        .delete()
        .eq("user_id", session.user.id)
        .eq("event_id", eventId);
    const { error } = await db.from("reminders").insert({
        user_id: session.user.id,
        event_id: eventId,
        event_title: eventTitle,
        remind_at: remindAtISO,
        subscription: sub.toJSON()
    });

    if (error) {
        console.error("Lỗi lưu lịch nhắc:", error);
        return false;
    }
    return true;
}

const currentEventId = new URLSearchParams(location.search).get("id") || "su-kien-1";

async function xoaLichNhac(eventId) {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return false;

    const { error } = await db
        .from("reminders")
        .delete()
        .eq("user_id", session.user.id)
        .eq("event_id", eventId);

    if (error) {
        console.error("Lỗi xóa lịch nhắc:", error);
        alert("Không thể tắt nhắc, vui lòng thử lại!");
        return false;
    }
    return true;
}

async function taiTrangThaiNhac(eventId) {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;

    const { data, error } = await db
        .from("reminders")
        .select("*")
        .eq("user_id", session.user.id)
        .eq("event_id", eventId)
        .eq("sent", false)
        .order("created_at", { ascending: false })
        .limit(1);

    if (error || !data || data.length === 0) return;

    const item = data[0];
    const remindTime = new Date(item.remind_at).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });

    remindBtn.classList.add("remindBtn--active");
    remindBtn.querySelector("span").textContent = "Đang nhắc";
    if (remindDoneTitle) remindDoneTitle.textContent = "Đã đặt nhắc";
    if (remindDoneSub) remindDoneSub.textContent = `Sẽ thông báo lúc ${remindTime}`;
    remindDone.hidden = false;
}