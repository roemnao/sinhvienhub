let allEvents = [];
let savedSet = new Set();

const searchInput = document.getElementById("search");
const savedCountEl = document.getElementById("savedCount");
const eventsContainer = document.getElementById("events");

function renderSavedList() {
    const keyword = (searchInput.value || "").trim().toLowerCase();
    const savedEvents = allEvents.filter(ev => {
        if (!savedSet.has(String(ev.id))) return false;
        if (!keyword) return true;
        const text = `${ev.title ?? ""} ${ev.venue ?? ""} ${ev.classify ?? ""} ${ev.organizers ?? ""}`.toLowerCase();
        return text.includes(keyword);
    });

    savedCountEl.textContent = savedEvents.length;

    if (savedEvents.length === 0) {
        eventsContainer.innerHTML = `<p style="color:#8b8e96;font-size:14px;">${keyword ? "Không tìm thấy sự kiện đã lưu phù hợp." : "Bạn chưa lưu sự kiện nào."}</p>`;
        return;
    }

    createEventCard("eventCard--featured eventCard--saved", savedEvents, savedEvents.length, "events");
    syncBellButtons();
}

document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-save-btn]");
    if (!btn) return;

    const id = btn.dataset.eventId;
    if (await unsaveEventForUser(id)) {
        savedSet.delete(id);
        renderSavedList();
    }
});

searchInput.addEventListener("input", renderSavedList);

async function initSavedPage() {
    const [events, savedIds] = await Promise.all([loadEvents(), loadSavedEventIds()]);
    allEvents = events;
    savedSet = new Set(savedIds);
    renderSavedList();
}

initSavedPage();
