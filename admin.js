const STORAGE_KEY = "bcn_events";

const $ = (selector) => document.querySelector(selector);

const inputName = $(".input-name-event");
const inputType = $(".input-type-event");
const inputTime = $(".input-time");
const inputAddress = $(".input-address");
const inputDescription = $(".input-description");
const inputStatus = $(".input-status");
const btnSubmit = $(".btn-submit");
const eventList = $(".event-list");
const localButton = $(".local-stronge");
const localName = $(".local-name");

const TYPES = { type1: "Học Thuật", type2: "Học Bổng", type3: "Học Phí" };
const STATUSES = { status1: "Đang diễn ra", status2: "Sắp diễn ra", status3: "Đã kết thúc" };
const STATUS_COLORS = { status1: "#4ADE80", status2: "#FACC15", status3: "#9CA3AF" };

let events = loadEvents();
let editingId = null;

function loadEvents() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveEvents() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
        return true;
    } catch {
        alert("Không lưu được vào localStorage.");
        return false;
    }
}

function formatDate(value) {
    const date = new Date(value);
    const isToday = date.toDateString() === new Date().toDateString();
    return {
        day: isToday ? "Hôm nay" : date.toLocaleDateString("vi-VN"),
        time: date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    };
}

function createEventItem(event) {
    const item = document.createElement("div");
    item.className = "event-item";
    item.dataset.id = event.id;
    item.title = event.description;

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
        </div>`;


    const { day, time } = formatDate(event.time);
    item.querySelector(".status-dot").style.cssText =
        `width:6px;height:6px;border-radius:50%;background:${STATUS_COLORS[event.status]}`;
    item.querySelector(".event-status p").textContent = STATUSES[event.status];
    item.querySelector(".event-top-type p").textContent = TYPES[event.type];
    item.querySelector(".day").textContent = day;
    item.querySelector(".hour").textContent = time;
    item.querySelector(".event-bottom-address p").textContent = event.address;

  
    const name = item.querySelector(".event-mid-name p");
    name.textContent = event.name;
    name.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis";


    item.style.flexShrink = "0";

    return item;
}

function render() {
    eventList.replaceChildren(...events.map(createEventItem));

    if (events.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Chưa có sự kiện nào. Hãy đăng sự kiện đầu tiên.";
        empty.style.color = "#FFFFFF";
        eventList.append(empty);
    }
}

// ----- Form -----
function resetForm() {
    [inputName, inputTime, inputAddress, inputDescription].forEach((el) => (el.value = ""));
    inputType.selectedIndex = 0;
    inputStatus.selectedIndex = 0;
    editingId = null;
    btnSubmit.textContent = "Đăng sự kiện";
}

function submitEvent() {
    const data = {
        name: inputName.value.trim(),
        type: inputType.value,
        time: inputTime.value,
        address: inputAddress.value.trim(),
        description: inputDescription.value.trim(),
        status: inputStatus.value || "status1"
    };

    const required = [
        [data.name, inputName, "tên sự kiện"],
        [data.type, inputType, "loại sự kiện"],
        [data.time, inputTime, "ngày giờ"],
        [data.address, inputAddress, "địa điểm"]
    ];
    const missing = required.find(([value]) => !value);
    if (missing) {
        alert(`Vui lòng nhập ${missing[2]}.`);
        missing[1].focus();
        return;
    }

    if (editingId) {
        events = events.map((e) => (e.id === editingId ? { ...e, ...data } : e));
    } else {
        events.unshift({ id: Date.now().toString(), ...data });
        
          db.from("events").insert({
        title: "[TEST] " + data.name,
        classify: TYPES[data.type],
        venue: data.address,
        disc: data.description,
        date: data.time.slice(11),   
        start: new Date(data.time).toISOString(),
        status: { status1: "ongoing", status2: "upcoming", status3: "ended" }[data.status]
    }).then((result) => console.log(result));
    }

    saveEvents();
    render();
    resetForm();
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

function deleteEvent(event) {
    if (!confirm(`Xóa sự kiện "${event.name}"?`)) return;
    events = events.filter((e) => e.id !== event.id);
    if (editingId === event.id) resetForm();
    saveEvents();
    render();
}

btnSubmit.addEventListener("click", submitEvent);

[inputName, inputAddress, inputDescription].forEach((el) =>
    el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) submitEvent();
    })
);

eventList.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;

    const id = button.closest(".event-item").dataset.id;
    const event = events.find((item) => item.id === id);
    if (!event) return;

    if (button.dataset.action === "edit") startEdit(event);
    else deleteEvent(event);
});

localButton.style.cursor = "pointer";
localButton.addEventListener("click", () => {
    if (!saveEvents()) return;
    localName.textContent = "Đã lưu ✓";
    setTimeout(() => (localName.textContent = "Lưu vào localStorage"), 1500);
});

render();

$(".username").textContent = sessionStorage.getItem("name") || "User Name";
$(".avatar").src = sessionStorage.getItem("avatar") || "adminassets/Avatar.svg";

const logoutButton = $('img[alt="Đăng xuất"]');
logoutButton.style.cursor = "pointer";

logoutButton.addEventListener("click", () => {
    if (!confirm("Bạn muốn đăng xuất?")) return;

    sessionStorage.removeItem("role");
    sessionStorage.removeItem("name");
    sessionStorage.removeItem("avatar");

    location.replace("login.html"); 
});
