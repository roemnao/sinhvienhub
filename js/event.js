function countStatus(events = []){
    let output = {
        all: events.length,
        upcoming: 0,
        ongoing: 0,
        ended: 0
    }
    for(let event of events){
        output[checkEventStatus(event)] += 1;
    }
    return output;
}

function filterEvents(events = [], classify = "",organizers = "",timeRange = {start: 0, end: 0}){
    return events.filter(event => {
        const eventStart = new Date(event.start).getTime();
        return (event.classify == classify || classify == "all")
            && (event.organizers == organizers || organizers == "all")
            && ((timeRange.start <= eventStart && eventStart <= timeRange.end) || timeRange.start == 0);
    });
}
function applySearch(events = [],search = ""){
    return events.filter(event => {
        return ((event.title ?? "").toLowerCase().includes(search.trim().toLowerCase()));    
    });
}
function applyStatus(events) {
    const status = document.getElementById("ongoingTab").checked ? "ongoing" : document.getElementById("upcomingTab").checked ? "upcoming" : "all";
    return events.filter(event => {
        return (checkEventStatus(event) == status || status == "all");
    });
}
function applyFilter(events) {
    const classify = document.getElementById("classifySelect");
    const organizers = document.getElementById("organizersSelect");
    const timeRange = document.getElementById("timeSelect");
    return filterEvents(events, classify.value || "all", organizers.value || "all", convertTimeRange(timeRange.value));
}

function createFilterOption(filterBy = "", events = [], outID = "") {
    events = [...new Set(events.map(event => event[filterBy]))];
    for(let i = 0; i < events.length; i++){
        let card = document.createElement("option");
        card.value = events[i];
        card.textContent = events[i];
        document.getElementById(outID).appendChild(card);
    }
}
let allEvents = [];

function renderEvents() {
    let events = applySearch(allEvents, document.getElementById("search").value);
    events = applyFilter(events);

    const count = countStatus(events);
    document.getElementById("headerCount").textContent = count.upcoming + count.ongoing;
    document.getElementById("allCount").textContent = count.all;
    document.getElementById("upcomingCount").textContent = count.upcoming;
    document.getElementById("ongoingCount").textContent = count.ongoing;

    events = applyStatus(events);

    createEventCard("eventCard--featured", events, 1, "events-featured");
    createEventCard("eventCard", events, 100, "events");
    syncBellButtons();
    syncSaveButtons();
}

loadEvents().then(function(events){
    allEvents = events;
    createFilterOption("organizers", events, "organizersSelect");
    createFilterOption("classify", events, "classifySelect");
    renderEvents();
});
document.getElementById("filters").addEventListener("change", renderEvents);
document.getElementById("tabs").addEventListener("change", renderEvents);
document.getElementById("search").addEventListener("change", renderEvents);

let savedSet = new Set();

async function loadUserSaved() {
    const ids = await loadSavedEventIds();
    savedSet = new Set(ids);
    syncSaveButtons();
}

function syncSaveButtons() {
    document.querySelectorAll("[data-save-btn]").forEach(btn => {
        const id = String(btn.dataset.eventId);
        const isSaved = savedSet.has(id);
        btn.classList.toggle("is-saved", isSaved);
        btn.title = isSaved ? "Bỏ lưu sự kiện" : "Lưu sự kiện";
        const label = btn.querySelector("span");
        if (label) label.textContent = isSaved ? "Đã lưu" : "Lưu sự kiện";
    });
}

document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-save-btn]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();

    const id = String(btn.dataset.eventId);
    if (!id) return;

    if (savedSet.has(id)) {
        const ok = await unsaveEventForUser(id);
        if (ok) savedSet.delete(id);
    } else {
        const ok = await saveEventForUser(id);
        if (ok) savedSet.add(id);
    }
    syncSaveButtons();
});

loadUserSaved();
