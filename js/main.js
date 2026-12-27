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
            remaining: "0",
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
        let state = card.status === "upcoming" && Number(card.remaining) > 0
            ? `${text} · còn ${card.remaining} ngày`
            : text;
        
        if (this.classList.contains("eventCard--saved")) {
            this.innerHTML = `
                <div class="eventCard__date">
                    <div class="eventCard__month">${card.month}</div>
                    <div class="eventCard__day">${card.day}</div>
                    <div class="eventCard__weekday">${card.weekday}</div>
                </div>
                <div class="eventCard__body">
                    <div class="eventCard__header">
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
                    <button class="eventCard__savedBtn is-saved" type="button" data-save-btn data-event-id="${card["event-id"]}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        <span>Đã lưu</span>
                    </button>
                </div>
            `;
        }

        else if (this.classList.contains("eventCard--featured")) {
            this.innerHTML = `
                <div class="eventCard__date">
                    <div class="eventCard__month">${card.month}</div>
                    <div class="eventCard__day">${card.day}</div>
                    <div class="eventCard__weekday">${card.weekday}</div>
                </div>
                <div class="eventCard__body">
                    <div class="eventCard__header">
                        <div class="eventCard__badge"><img class="eventCard__star" src="assets/icons/star.svg" alt="">Nổi bật</div>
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
                    <button class="eventCard__savedBtn" type="button" data-save-btn data-event-id="${card["event-id"]}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        <span>Lưu sự kiện</span>
                    </button>
                </div>
                
            `;
        }

        else {
            const isSaved = this.getAttribute("saved") === "true";
            const isReminded = this.getAttribute("reminded") === "true";

            this.innerHTML = `
                <div class="eventCard__header">
                    <div class="eventCard__status--${card.status}">
                        <div class="eventCard__dot--${card.status}"></div>
                        ${text}
                    </div>
                    <div class="eventCard__topRight">
                        <p class="eventCard__classify">${card.classify}</p>
                        <div class="eventCard__quickActions">
                            <button type="button" class="eventCard__iconBtn eventCard__iconBtn--save ${isSaved ? "is-saved" : ""}" data-save-btn data-event-id="${card["event-id"]}" title="${isSaved ? "Đã lưu" : "Lưu sự kiện"}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                            </button>
                            <button type="button" class="eventCard__iconBtn eventCard__iconBtn--remind ${isReminded ? "is-reminded" : ""}" data-remind-btn data-event-id="${card["event-id"]}" data-event-title="${card.title}" data-event-start="${card.start}" title="${isReminded ? "Đang nhắc" : "Đặt nhắc sự kiện"}">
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
        time:    tmp.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }), 
        year:    tmp.getFullYear()                                                 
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
    const start = new Date(event.start);
    const end = new Date(event.end);
    if (!event.start || !event.end) return "ended";

    if (new Date(event.start) > Date.now()) return "upcoming";
    else if (new Date(event.end) > Date.now()) return "ongoing";
    else return "ended";
}
//eventCard evenCard--mini eventCard--featured eventCard--saved
function createEventCard(role = "", events = [], count = 0, outID = "") {
    document.getElementById(outID).replaceChildren();
    for(let i = 0; i < count; i++){
        if(!events[i]) break;
        const start = new Date(events[i].start);
        const end = new Date(events[i].end);
        let card = document.createElement("event-card");
        card.className = role;

        let tmp = {
            "event-id": events[i].id ?? "",
            start: events[i].start ?? "",
            status: checkEventStatus(events[i]),
            classify: events[i].classify ?? "",
            title: events[i].title ?? "",
            disc: events[i].disc ?? "",
            date: events[i].start && events[i].end ? (function() {
                const startTime = splitDate(events[i].start);
                const endTime = splitDate(events[i].end);
                
                const isStartInWeek = convertTimeRange("thisWeek").start <= start && convertTimeRange("thisWeek").end > start;
                const isEndInWeek = convertTimeRange("thisWeek").start <= end && convertTimeRange("thisWeek").end > end;
                const isStartToday = convertTimeRange("today").start <= start && convertTimeRange("today").end > start;
                const isEndToday = convertTimeRange("today").start <= end && convertTimeRange("today").end > end;
                if(start.toDateString() == end.toDateString()){
                    return startTime.time + "-" + endTime.time + " " + (isStartToday? "Hôm nay" : isStartInWeek? startTime.weekday : new Date(events[i].start).toLocaleDateString("vi-VN"));
                }
                else{
                    return startTime.time + " " + (isStartToday? "Hôm nay" : isStartInWeek? startTime.weekday : new Date(events[i].start).toLocaleDateString("vi-VN")) + " - " + endTime.time + " " + (isEndToday? "Hôm nay" : isEndInWeek? endTime.weekday : new Date(events[i].end).toLocaleDateString("vi-VN"));
                }
            })() : "",
            venue: events[i].venue ?? "",
            organizers: events[i].organizers ?? "",
            link: events[i].link ?? "",
            day: events[i].start ? splitDate(events[i].start).day : "",
            month: events[i].start ? splitDate(events[i].start).month : "",
            weekday: events[i].start ? splitDate(events[i].start).weekday : "",
            remaining: events[i].start ? String(Math.floor((start - Date.now()) / 86400000)) : ""
        };
        for (const key in tmp) {
            card.setAttribute(key, tmp[key]);
        }
        
        document.getElementById(outID).appendChild(card);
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
        if (!document.getElementById("userName")) return;
        document.getElementById("userName").textContent = user.user_name || "User name";
        document.getElementById("avatar").src = user.avatar_url || "";
    });
}

loadweb();


document.addEventListener("invalid", function (e) {
    e.preventDefault();
    const input = e.target;
    const box = input.closest(".field, .input") || input;
    if (!box.nextElementSibling?.matches(".fieldAlert")) box.insertAdjacentHTML("afterend", '<p class="fieldAlert"></p>');
    box.nextElementSibling.textContent = input.validity.valueMissing ? "Vui lòng nhập thông tin này"
        : input.type === "email" ? "Email không đúng định dạng"
        : "Giá trị không hợp lệ";
}, true);

document.addEventListener("input", function (e) {
    const next = (e.target.closest(".field, .input") || e.target).nextElementSibling;
    if (next?.matches(".fieldAlert")) next.remove();
});
