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
            remaining: "0"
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
        
        if (this.classList.contains("eventCard--saved")) {
            this.innerHTML = `
                <div class="eventCard__date">
                    <div class="eventCard__month">${card.month}</div>
                    <div class="eventCard__day">${card.day}</div>
                    <div class="eventCard__weekday">${card.weekday}</div>
                </div>
                <div class="eventCard__body">
                    <div class="eventCard__header">
                        <div class="eventCard__badge"><img class="eventCard__star" src="assets/icons/star.svg" alt="">Nổi bật</div>
                        <div class="eventCard__state">Sắp diễn ra · còn ${card.remaining} ngày</div>
                        <span class="eventCard__bell"><img src="assets/icons/bell.svg" alt=""></span>
                    </div>
                    <h3 class="eventCard__title">${card.title}</h3>
                    <p class="eventCard__desc">${card.disc}</p>
                    <div class="eventCard__info">
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/calender.svg" alt="">${card.date}</p>
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/pin.svg" alt="">${card.venue}</p>
                    </div>
                </div>
                <div class="eventCard__actions">
                    <a class="eventCard__detail" href="${card.link}">Xem chi tiết <img class="eventCard__arrow" src="assets/icons/arrow-white.svg" alt=""></a>
                    <button class="eventCard__savedBtn" type="button">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#4b3610" stroke="#4b3610" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        Đã lưu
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
                        <div class="eventCard__state">sắp diễn ra - còn ${card.remaining} ngày</div>
                    </div>
                    <h3 class="eventCard__title">${card.title}</h3>
                    <p class="eventCard__desc">${card.disc}</p>
                    <div class="eventCard__info">
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/calender.svg" alt="">${card.date}</p>
                        <p class="eventCard__meta"><img class="eventCard__icon" src="assets/icons/pin.svg" alt="">${card.venue}</p>
                    </div>
                </div>
                <div class="eventCard__actions">
                    <a class="eventCard__detail" href="${card.link}">Xem chi tiết <img class="eventCard__arrow" src="assets/icons/arrow-white.svg" alt=""></a>
                    <button class="eventCard__savedBtn" type="button">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#4b3610" stroke="#4b3610" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        Đã lưu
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
                            <button class="eventCard__iconBtn eventCard__iconBtn--save" type="button" title="Lưu sự kiện">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                            </button>
                            <button class="eventCard__iconBtn eventCard__iconBtn--remind" type="button" title="Nhắc tôi">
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
                </div>
                <div class="eventCard__footer">
                    <p class="eventCard__organizers">${card.organizers}</p>
                    <a class="eventCard__detail" href="${card.link}">Chi tiết <img class="eventCard__arrow" src="assets/icons/right-arrow.svg" alt=""></a>
                </div>`;

            // Bấm đổi trạng thái 2 nút Lưu và Nhắc
            const saveBtn = this.querySelector(".eventCard__iconBtn--save");
            const remindBtn = this.querySelector(".eventCard__iconBtn--remind");

            saveBtn.addEventListener("click", function () {
                const active = saveBtn.classList.toggle("is-saved");
                saveBtn.title = active ? "Đã lưu" : "Lưu sự kiện";
            });

            remindBtn.addEventListener("click", function () {
                const active = remindBtn.classList.toggle("is-reminded");
                remindBtn.title = active ? "Đang nhắc" : "Nhắc tôi";
            });
        }
    }
});
function splitDate(iso) {
    const tmp = new Date(iso);
    return {
        month:   "THG " + (tmp.getMonth() + 1),                                    
        day:     String(tmp.getDate()).padStart(2, "0"),                           
        weekday: tmp.toLocaleDateString("vi-VN", { weekday: "long" }),             
        time:    tmp.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }), 
        year:    tmp.getFullYear()                                                 
    };
}
//eventCard eventCard--mini
function createEventCard(role, count) {
    loadEvents().then(function(events){
        for(let i = 0; i < count; i++){
            if(!events[i]) break;
            let card = document.createElement("event-card");
            card.className = role;

            let tmp =   {status: events[i].status ?? "",
                        classify: events[i].classify ?? "", 
                        title: events[i].title ?? "", 
                        disc: events[i].disc ?? "", 
                        date: events[i].date ?? "", 
                        venue: events[i].venue ?? "", 
                        organizers: events[i].organizers ?? "",  
                        link: events[i].link ?? "", 
                        day: events[i].start_time ? splitDate(events[i].start_time).day : "", 
                        month: events[i].start_time ? splitDate(events[i].start_time).month : "", 
                        weekday: events[i].start_time ? splitDate(events[i].start_time).weekday : "", 
                        remaining: String((new Date(events[i].start_time) - Date.now()) / 8640000)};
            for (const key in tmp) {
                card.setAttribute(key, tmp[key]);
            }
            document.getElementById("events").appendChild(card);
        }
    });
}
function loadweb(){
    
    if (!(location.pathname == "/" || location.pathname.endsWith("/index") || location.pathname.endsWith("/index.html"))) {
        db.auth.getSession().then(function(result) {
            if (!result.data.session) location.href = "/";
        });
    }

    const logout = document.getElementById("logout");
    if (logout) {
        logout.onclick = async function(tag) {
            await db.auth.signOut();
            location.href = "/";
        };
    }
    loadUserData().then(function(user){
        document.getElementById("userName").textContent = user.user_name || "User name";
    });
}

loadweb();

