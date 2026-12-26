// Dùng chung với main.js: <event-card>, createEventCard, checkEventStatus
const form = document.getElementById("eventForm");
const fields = {
    title: document.getElementById("title"),
    classify: document.getElementById("classify"),
    organizers: document.getElementById("organizers"),
    start: document.getElementById("start"),
    end: document.getElementById("end"),
    venue: document.getElementById("venue"),
    disc: document.getElementById("disc"),
    link: document.getElementById("link")
};
const formTitle = document.getElementById("formTitle");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const searchInput = document.getElementById("search");
const reloadBtn = document.getElementById("reloadBtn");
const eventList = document.getElementById("events");

let events = [];
let editingId = null;

function showMessage(text, success = false) {
    formMessage.textContent = text;
    formMessage.classList.toggle("is-success", success);
}

// ISO -> giá trị cho <input type="datetime-local"> theo giờ máy
function toLocalDateTime(value) {
    if (!value) return "";
    const date = new Date(value);
    if (isNaN(date)) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

// Giữ được cả giá trị cũ trong database không nằm trong danh sách có sẵn
function ensureOption(select, value) {
    if (value && ![...select.options].some(option => option.value === value)) {
        select.add(new Option(value, value));
    }
}

async function loadAdminEvents() {
    const { data, error } = await db
        .from("events")
        .select("*")
        .order("start", { ascending: false });

    if (error) {
        console.error("Lỗi tải sự kiện:", error);
        showMessage("Không thể tải sự kiện từ database: " + error.message);
        return;
    }

    events = data;

    events.forEach(event => ensureOption(fields.classify, event.classify));
    document.getElementById("organizerList").replaceChildren(
        ...[...new Set(events.map(event => event.organizers).filter(Boolean))]
            .map(name => new Option(name, name))
    );

    render();
}

function createAdminButton(text, action, modifier) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `eventCard__adminBtn eventCard__adminBtn--${modifier}`;
    button.dataset.action = action;
    button.textContent = text;
    return button;
}

function render() {
    const keyword = searchInput.value.trim().toLowerCase();
    const list = events.filter(event => (event.title ?? "").toLowerCase().includes(keyword));

    document.getElementById("eventCount").textContent = list.length;
    createEventCard("eventCard eventCard--admin", list, list.length, "events");

    eventList.querySelectorAll("event-card").forEach(card => {
        const actions = document.createElement("div");
        actions.className = "eventCard__adminActions";
        actions.append(
            createAdminButton("Sửa", "edit", "edit"),
            createAdminButton("Xóa", "delete", "delete")
        );
        card.append(actions);
        card.classList.toggle("is-editing", card.getAttribute("event-id") === String(editingId));
    });

    if (list.length === 0) {
        const empty = document.createElement("p");
        empty.className = "adminList__empty";
        empty.textContent = keyword ? "Không tìm thấy sự kiện phù hợp." : "Chưa có sự kiện nào.";
        eventList.append(empty);
    }
}

function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = "Thêm sự kiện";
    submitBtn.textContent = "Đăng sự kiện";
    cancelEdit.hidden = true;
    showMessage("");
}

function startEdit(event) {
    resetForm();
    editingId = event.id;

    ensureOption(fields.classify, event.classify);
    fields.title.value = event.title ?? "";
    fields.classify.value = event.classify ?? "";
    fields.organizers.value = event.organizers ?? "";
    fields.start.value = toLocalDateTime(event.start);
    fields.end.value = toLocalDateTime(event.end);
    fields.venue.value = event.venue ?? "";
    fields.disc.value = event.disc ?? "";
    fields.link.value = event.link ?? "";

    formTitle.textContent = "Chỉnh sửa sự kiện";
    submitBtn.textContent = "Cập nhật sự kiện";
    cancelEdit.hidden = false;

    render();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    fields.title.focus({ preventScroll: true });
}

// Trả về thông báo lỗi, hoặc "" nếu dữ liệu hợp lệ
function validate(values) {
    const required = ["title", "classify", "organizers", "start", "end", "venue"];
    const missing = required.find(key => !values[key]);
    if (missing) {
        fields[missing].focus();
        return "Vui lòng nhập đầy đủ các ô có dấu *.";
    }
    if (new Date(values.end) <= new Date(values.start)) {
        fields.end.focus();
        return "Thời gian kết thúc phải sau thời gian bắt đầu.";
    }
    if (values.link && !/^https?:\/\//i.test(values.link)) {
        fields.link.focus();
        return "Link phải bắt đầu bằng http:// hoặc https://";
    }
    return "";
}

async function submitEvent() {
    const values = {};
    for (const key in fields) values[key] = fields[key].value.trim();

    const problem = validate(values);
    if (problem) {
        showMessage(problem);
        return;
    }

    const start = new Date(values.start);
    const row = {
        title: values.title,
        classify: values.classify,
        organizers: values.organizers,
        venue: values.venue,
        disc: values.disc,
        link: values.link || null,
        date: start.toLocaleString("vi-VN"),
        start: start.toISOString(),
        end: new Date(values.end).toISOString()
    };
    row.status = checkEventStatus(row);

    const id = editingId;
    submitBtn.disabled = true;
    showMessage("");

    try {
        // saveEvents (database.js) trả về false nếu lỗi hoặc không có dòng nào được ghi
        const saved = await saveEvents(id ? { id, ...row } : row);
        if (!saved) {
            showMessage("Không lưu được sự kiện. Kiểm tra quyền admin hoặc xem console.");
            return;
        }

        resetForm();
        showMessage(id ? "Đã cập nhật sự kiện." : "Đã đăng sự kiện.", true);
        await loadAdminEvents();
    } catch (error) {
        console.error(error);
        showMessage("Lỗi lưu sự kiện: " + error.message);
    } finally {
        submitBtn.disabled = false;
    }
}

async function deleteEvent(event) {
    if (!confirm(`Bạn muốn xóa sự kiện "${event.title}"?`)) return;

    const { data, error } = await db
        .from("events")
        .delete()
        .eq("id", event.id)
        .select();

    if (error || data.length === 0) {
        console.error(error);
        alert("Không xóa được sự kiện: " + (error ? error.message : "kiểm tra quyền admin."));
        return;
    }

    if (editingId === event.id) resetForm();
    await loadAdminEvents();
}

async function isAdmin() {
    const { data, error } = await db.auth.getUser();

    if (error || !data.user) {
        location.replace("index.html");
        return false;
    }

    const { data: profile } = await db
        .from("settings")
        .select("role")
        .eq("user_id", data.user.id)
        .single();

    if (profile?.role !== "admin") {
        alert("Bạn không có quyền truy cập trang Admin!");
        location.replace("event.html");
        return false;
    }

    return true;
}

form.addEventListener("submit", e => {
    e.preventDefault();
    submitEvent();
});

cancelEdit.addEventListener("click", () => {
    resetForm();
    render();
});

searchInput.addEventListener("input", render);
reloadBtn.addEventListener("click", loadAdminEvents);

eventList.addEventListener("click", e => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;

    const id = button.closest("event-card").getAttribute("event-id");
    const event = events.find(item => String(item.id) === id);
    if (!event) return;

    if (button.dataset.action === "edit") startEdit(event);
    else deleteEvent(event);
});

// Chỉ bật form sau khi xác nhận là admin
submitBtn.disabled = true;
isAdmin().then(ok => {
    if (!ok) return;
    submitBtn.disabled = false;
    loadAdminEvents();
});
