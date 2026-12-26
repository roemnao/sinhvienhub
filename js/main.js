customElements.define("event-card", class extends HTMLElement {
    connectedCallback() {
        let card = {
            status: "ended",
            classify: "Không có loại",
            title: "Không có tiêu đề",
            disc: "Không có mô tả",
            date: "Không có ngày",
            venue: "Không có địa điểm",
            organizers: "Không có nhà tổ chức",
            link: "#",
            day: "00" , 
            month: "THG 0", 
            weekday: "Chủ nhật",
            "event-id": "",
            start: ""
        };
        let statusText = {
            ongoing: "Đang diễn ra",
            upcoming: "Sắp diễn ra",
            ended: "Đã kết thúc"
        };

        for (let key in card) {
            card[key] = this.getAttribute(key) || card[key];
        }

        let text = statusText[card.status] || "Không xác định";
        let countdownText = card.status === "upcoming" ? formatCountdown(card.start) : "";
        let countdownHTML = countdownText
            ? `<p class="eventCard__meta eventCard__countdown">
                   <img class="eventCard__icon" src="assets/icons/clock.svg" alt="">
                   ${countdownText}
               </p>`
            : "";

        if (this.classList.contains("eventCard--featured")) {
            const isSavedPage = this.classList.contains("eventCard--saved");
            this.innerHTML = `
                <div class="eventCard__date">
                    <div class="eventCard__month">${card.month}</div>
                    <div class="eventCard__day">${card.day}</div>
                    <div class="eventCard__weekday">${card.weekday}</div>
                </div>
                <div class="eventCard__body">
                    <div class="eventCard__header">
                        ${isSavedPage ? "" : `<div class="eventCard__badge"><img class="eventCard__star" src="assets/icons/star.svg" alt="">Nổi bật</div>`}
                        <div class="eventCard__state">${text}</div>
                        <button type="button" class="eventCard__bell" data-remind-btn data-event-id="${card["event-id"]}" data-event-title="${card.title}" data-event-start="${card.start}" title="Nhắc sự kiện">
                            <img src="assets/icons/bell.svg" alt="Nhắc sự kiện">
                        </button>
                    </div>
                    <h3 class="eventCard__title">${card.title}</h3>
                    <p class="eventCard__desc">${card.disc}</p>
                    <div class="eventCard__info">
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/calender.svg" alt="">${card.date}</p>
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/pin.svg" alt="">${card.venue}</p>
                        ${countdownHTML}
                    </div>
                </div>
                <div class="eventCard__actions">
                    <a class="eventCard__detail" href="${card.link}">Xem chi tiết <img class="eventCard__arrow" src="assets/icons/arrow-white.svg" alt=""></a>
                    <button class="eventCard__savedBtn ${isSavedPage ? "is-saved" : ""}" type="button" data-save-btn data-event-id="${card["event-id"]}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        <span>${isSavedPage ? "Đã lưu" : "Lưu sự kiện"}</span>
                    </button>
                </div>
                
            `;
        }

        else {
            this.innerHTML = `
                <div class="eventCard__header">
                    <div class="eventCard__status--${card.status}">
                        <div class="eventCard__dot--${card.status}"></div>
                        ${text}
                    </div>
                    <div class="eventCard__topRight">
                        <p class="eventCard__classify">${card.classify}</p>
                        <div class="eventCard__quickActions">
                            <button type="button" class="eventCard__iconBtn eventCard__iconBtn--save" data-save-btn data-event-id="${card["event-id"]}" title="Lưu sự kiện">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                            </button>
                            <button type="button" class="eventCard__iconBtn eventCard__iconBtn--remind" data-remind-btn data-event-id="${card["event-id"]}" data-event-title="${card.title}" data-event-start="${card.start}" title="Đặt nhắc sự kiện">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
                <h3 class="eventCard__title">${card.title}</h3>
                <p class="eventCard__desc">${card.disc}</p>
                <hr class="eventCard__line">
                <div class="eventCard__info">
                    <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/calender.svg" alt="">${card.date}</p>
                    <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/pin.svg" alt="">${card.venue}</p>
                    ${countdownHTML}
                </div>
                <div class="eventCard__footer">
                    <p class="eventCard__organizers">${card.organizers}</p>
                    <a class="eventCard__detail" href="${card.link}">Chi tiết <img class="eventCard__arrow" src="assets/icons/right-arrow.svg" alt=""></a>
                </div>`;
        }
    }
});

function formatCountdown(iso = "") {
    if (!iso) return "";
    const diffMs = new Date(iso).getTime() - Date.now();
    if (isNaN(diffMs) || diffMs <= 0) return "";

    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays >= 1) return `Còn ${diffDays} ngày`;
    if (diffHours >= 1) return `Còn ${diffHours} giờ`;
    if (diffMins >= 1) return `Còn ${diffMins} phút`;
    return "Sắp bắt đầu";
}

function splitDate(iso = "") {
    const tmp = new Date(iso);
    return {
        month:   "THG " + (tmp.getMonth() + 1),                                    
        day:     String(tmp.getDate()).padStart(2, "0"),                           
        weekday: tmp.toLocaleDateString("vi-VN", { weekday: "long" }),             
        time:    tmp.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    };
}
function convertTimeRange(time = ""){
    let start = 0;
    let end = 0;
    if(time == "thisYear"){
        start = new Date(new Date().getFullYear(), 0, 1).setHours(0,0,0,0);
        end = new Date(new Date().getFullYear() + 1, 0, 1).setHours(0,0,0,0);
    }
    else if(time == "thisMonth"){
        start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
        end = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime();
    }
    else if(time == "thisWeek"){
        start = new Date().setHours(0,0,0,0) - (new Date().getDay() + 6)%7*86400000;
        end = start + 7*86400000;
    }
    else if(time == "today"){
        start = new Date().setHours(0,0,0,0);
        end = start + 86400000;
    }
    else return {start: 0, end: 0};

    return {start: start, end: end};
}
function checkEventStatus(event){
    if (!event.start || !event.end) return "ended";

    if (new Date(event.start) > Date.now()) return "upcoming";
    else if (new Date(event.end) > Date.now()) return "ongoing";
    else return "ended";
}
// "Hôm nay", thứ trong tuần này, hoặc ngày/tháng/năm
function formatDay(iso) {
    const date = new Date(iso);
    const today = convertTimeRange("today");
    const week = convertTimeRange("thisWeek");
    if (today.start <= date && date < today.end) return "Hôm nay";
    if (week.start <= date && date < week.end) return splitDate(iso).weekday;
    return date.toLocaleDateString("vi-VN");
}
function formatEventDate(start, end) {
    if (!start || !end) return "";
    const startTime = splitDate(start).time;
    const endTime = splitDate(end).time;
    if (new Date(start).toDateString() == new Date(end).toDateString()) {
        return `${startTime}-${endTime} ${formatDay(start)}`;
    }
    return `${startTime} ${formatDay(start)} - ${endTime} ${formatDay(end)}`;
}
//eventCard eventCard--mini eventCard--featured
function createEventCard(role = "", events = [], count = 0, outID = "") {
    const out = document.getElementById(outID);
    out.replaceChildren();
    for (const event of events.slice(0, count)) {
        const { day, month, weekday } = event.start ? splitDate(event.start) : {};
        const attributes = {
            "event-id": event.id,
            start: event.start,
            status: checkEventStatus(event),
            classify: event.classify,
            title: event.title,
            disc: event.disc,
            date: formatEventDate(event.start, event.end),
            venue: event.venue,
            organizers: event.organizers,
            link: event.link,
            day, month, weekday
        };

        const card = document.createElement("event-card");
        card.className = role;
        for (const key in attributes) {
            card.setAttribute(key, attributes[key] ?? "");
        }
        out.appendChild(card);
    }
}
async function initProfile() {
    const session = (await db.auth.getSession()).data.session;
    if (!session) return false;

    const meta = session.user.user_metadata;
    const defaultUser = {
        user_name: meta.full_name || "user",
        email: session.user.email,
        avatar_url: meta.avatar_url || "https://uqfcdqsrqytejjrbjdan.supabase.co/storage/v1/object/public/avatars/avatermeme.jpg",
        role: "user"
    }
    await saveUserData(defaultUser);
    return defaultUser;
}
async function loadweb(){
    if (!(location.pathname == "/" || location.pathname.endsWith("/index") || location.pathname.endsWith("/index.html") || location.pathname.endsWith("/reset") || location.pathname.endsWith("/reset.html"))) {
        db.auth.getSession().then(function(result) {
            if (!result.data.session) location.href = "/";
        });
    }

    const logout = document.getElementById("logout");
    if (logout) {
        logout.onclick = async function() {
            await db.auth.signOut();
            location.href = "/";
        };
    }
    
    loadUserData().then(async function(user){
        if (!user){
            user = await initProfile();
        }
        if (user && user.role === "admin") addAdminMenu();
        if (!document.getElementById("userName")) return;
        document.getElementById("userName").textContent = user.user_name || "User name";
        document.getElementById("avatar").src = user.avatar_url || "";
    });
}

// Chỉ admin mới thấy mục "Quản lý" trên sidebar
function addAdminMenu() {
    const menu = document.querySelector(".menu");
    if (!menu || menu.querySelector('a[href="admin.html"]')) return;
    menu.insertAdjacentHTML("beforeend", `
        <a class="menu__item" href="admin.html">
            <img class="menu__icon" src="assets/icons/edit.svg" alt="">
            <span class="menu__text">Quản lý</span>
        </a>`);
}

loadweb();
