
const $ = (selector) => document.querySelector(selector);

const inputName = $(".input-name-event");
const inputType = $(".input-type-event");
const inputTime = $(".input-time");
const inputEndTime = $(".input-end-time");
const inputAddress = $(".input-address");
const inputDescription = $(".input-description");
const inputStatus = $(".input-status");
const btnSubmit = $(".btn-submit");
const inputLink = $(".input-link");
const eventList = $(".event-list");
const localButton = $(".local-stronge");
const localName = $(".local-name");

const TYPES = {
    type1: "Học Thuật",
    type2: "Học Bổng",
    type3: "Học Phí"
};

const TYPE_KEYS = {
    "Học Thuật": "type1",
    "Học Bổng": "type2",
    "Học Phí": "type3"
};

const STATUSES = {
    status1: "Đang diễn ra",
    status2: "Sắp diễn ra",
    status3: "Đã kết thúc"
};

const STATUS_KEYS = {
    ongoing: "status1",
    upcoming: "status2",
    ended: "status3"
};

const STATUS_DB = {
    status1: "ongoing",
    status2: "upcoming",
    status3: "ended"
};

let events = [];
let editingId = null;

function toLocalDateTime(value) {
    if (!value) return "";

    const date = new Date(value);

    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 16);
}


async function loadAdminEvents() {
    const { data, error } = await db
        .from("events")
        .select("*")
        .order("start", { ascending: false });

    if (error) {
        console.error("Lỗi tải sự kiện:", error);
        alert("Không thể tải sự kiện từ Database!");
        return;
    }

    events = data.map(event => ({
        id: event.id,
        name: event.title,
        type: TYPE_KEYS[event.classify] || "type1",
        time: toLocalDateTime(event.start),
        address: event.venue || "",
        description: event.disc || "",
        status: STATUS_KEYS[event.status] || "status1",
        link: event.link || "",
    }));

    render();
}


function formatDate(value) {
    if (!value) return {
        day: "",
        time: ""
    };

    const date = new Date(value);

    return {
        day: date.toLocaleDateString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }),

        time: date.toLocaleTimeString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    };
}

function createEventItem(event) {
    const item = document.createElement("div");
    item.className = "event-item";
    item.dataset.id = event.id;

    item.innerHTML = `
        <div class="event-top">
            <div class="event-status">
                <span class="status-dot"></span>
                <p></p>
            </div>
            <div class="event-top-type"><p></p></div>
        </div>

        <div class="event-mid">
            <div class="event-mid-name"><p></p></div>
        </div>

        <div class="event-bottom">
            <div class="bottom-layout">
                <div class="event-bottom-time">
                    <img src="adminassets/cal.svg" alt="Time">
                    <p class="day"></p>
                    <p class="hour"></p>
                </div>

                <div class="event-bottom-address">
                    <img src="adminassets/pin.svg" alt="Location">
                    <p></p>
                </div>
            </div>

            <div class="button-left">
                <button type="button" class="btn-view" data-action="edit">Sửa</button>
                <button type="button" class="btn-edit" data-action="delete">Xóa</button>
            </div>
        </div>
    `;

    const { day, time } = formatDate(event.time);

    const colors = {
        status1: "#4ADE80",
        status2: "#FACC15",
        status3: "#9CA3AF"
    };

    item.querySelector(".status-dot").style.cssText =
        `width:6px;height:6px;border-radius:50%;background:${colors[event.status]}`;

    item.querySelector(".event-status p").textContent =
        STATUSES[event.status];

    item.querySelector(".event-top-type p").textContent =
        TYPES[event.type];

    item.querySelector(".day").textContent = day;
    item.querySelector(".hour").textContent = time;

    item.querySelector(".event-bottom-address p").textContent =
        event.address;

    item.querySelector(".event-mid-name p").textContent =
        event.name;

    item.title = event.description;

    return item;
}

function render() {
    eventList.replaceChildren(...events.map(createEventItem));

    if (events.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Chưa có sự kiện nào.";
        empty.style.color = "#FFFFFF";
        eventList.append(empty);
    }
}

function resetForm() {
    [
        inputName,
        inputTime,
        inputAddress,
        inputDescription
    ].forEach(el => el.value = "");

    inputType.selectedIndex = 0;
    inputStatus.selectedIndex = 0;

    editingId = null;
    btnSubmit.textContent = "Đăng sự kiện";
}


async function submitEvent() {
    const data = {
        name: inputName.value.trim(),
        type: inputType.value,
        time: inputTime.value,
        endTime: inputEndTime.value,
        address: inputAddress.value.trim(),
        description: inputDescription.value.trim(),
        status: inputStatus.value || "status1"
    };

    if (!data.name || !data.type || !data.time || !data.address) {
        alert("Vui lòng nhập đầy đủ thông tin sự kiện!");
        return;
    }

const row = {
    title: data.name,
    classify: TYPES[data.type],
    venue: data.address,
    disc: data.description,
    date: new Date(data.time).toLocaleString("vi-VN"),
    start: new Date(data.time).toISOString(),
    end: new Date(data.endTime).toISOString(),
    status: STATUS_DB[data.status],
    organizers: "BCN",
    link: inputLink.value.trim() || null
};

    btnSubmit.disabled = true;

    try {
        let result;

        if (editingId) {
            result = await db
                .from("events")
                .update(row)
                .eq("id", editingId);

        } else {
            result = await db
                .from("events")
                .insert(row);
        }

        if (result.error) {
            throw result.error;
        }

        alert(editingId
            ? "Cập nhật sự kiện thành công!"
            : "Đăng sự kiện thành công!");

        resetForm();
        await loadAdminEvents();

    } catch (error) {
        console.error(error);
        alert("Lỗi lưu sự kiện: " + error.message);

    } finally {
        btnSubmit.disabled = false;
    }
}


function startEdit(event) {
    editingId = event.id;

    inputName.value = event.name;
    inputType.value = event.type;
    inputTime.value = event.time;
    inputAddress.value = event.address;
    inputDescription.value = event.description;
    inputStatus.value = event.status;

    btnSubmit.textContent = "Cập nhật sự kiện";
    inputName.focus();
}


async function deleteEvent(event) {
    if (!confirm(`Bạn muốn xóa sự kiện "${event.name}"?`)) {
        return;
    }

    const { error } = await db
        .from("events")
        .delete()
        .eq("id", event.id);

    if (error) {
        alert("Lỗi xóa sự kiện: " + error.message);
        console.error(error);
        return;
    }

    if (editingId === event.id) resetForm();

    alert("Đã xóa sự kiện!");
    await loadAdminEvents();
}


btnSubmit.addEventListener("click", submitEvent);


[inputName, inputAddress, inputDescription].forEach(el => {
    el.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.isComposing) {
            submitEvent();
        }
    });
});

eventList.addEventListener("click", e => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;

    const id = button.closest(".event-item").dataset.id;
    const event = events.find(item => String(item.id) === String(id));

    if (!event) return;

    if (button.dataset.action === "edit") {
        startEdit(event);
    } else {
        deleteEvent(event);
    }
});


localButton.style.cursor = "pointer";

localButton.addEventListener("click", async () => {
    localName.textContent = "Đang tải...";

    await loadAdminEvents();

    localName.textContent = "Tải lại dữ liệu";

    setTimeout(() => {
        localName.textContent = "Tải lại dữ liệu";
    }, 1500);
});

loadAdminProfile().then(isAdmin => {
    if (isAdmin) {
        loadAdminEvents();
    }
});

async function loadAdminProfile() {
    const { data, error } = await db.auth.getUser();

    if (error || !data.user) {
        location.replace("index.html");
        return;
    }

    const user = data.user;

    const { data: profile } = await db
        .from("settings")
        .select("role")
        .eq("user_id", user.id)
        .single();

    if (!profile || profile.role !== "admin") {
        alert("Bạn không có quyền truy cập trang Admin!");
        location.replace("event.html");
        return;
    }
    const googleInfo = user.user_metadata || {};

    const name =
        googleInfo.full_name ||
        googleInfo.name ||
        user.email ||
        "Admin";

    const avatar =
        googleInfo.avatar_url ||
        googleInfo.picture ||
        "adminassets/Avatar.svg";

    $(".username").textContent = name;
    $(".avatar").src = avatar;

    $(".avatar").referrerPolicy = "no-referrer";

    $(".avatar").onerror = function () {
        this.src = "adminassets/Avatar.svg";
    };

    return true;
}


const logoutButton = $('img[alt="Đăng xuất"]');

if (logoutButton) {
    logoutButton.style.cursor = "pointer";

    logoutButton.addEventListener("click", async () => {
        if (!confirm("Bạn muốn đăng xuất?")) return;

        const { error } = await db.auth.signOut();

        if (error) {
            alert("Lỗi đăng xuất: " + error.message);
            return;
        }

        sessionStorage.clear();

        location.replace("index.html");
    });
}
