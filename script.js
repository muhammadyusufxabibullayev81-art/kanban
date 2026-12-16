
const board = document.getElementById("board");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

const images = {
    design: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=600",
    website: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600",
    mobile: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?w=600",
    marketing: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600",
    code: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600",
    meeting: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600",
    brand: "https://images.unsplash.com/photo-1634942536790-2537db7d5e8e?w=600"
};

const defaultData = [
    {
        id: 1,
        name: "Boshlanmagan",
        color: "todo",
        tasks: [
            {id: 101, title: "Bosh sahifa dizayni", description: "Zamonaviy va kreativ bosh sahifa yaratish.", tag: "Dizayn", priority: "high", date: "18-dekabr", user: "A", image: images.design},
            {id: 102, title: "Raqobatchilar tahlili", description: "Bozordagi boshqa platformalarni o‘rganish.", tag: "Tadqiqot", priority: "medium", date: "19-dekabr", user: "J", image: images.marketing},
            {id: 103, title: "Sayt tuzilmasi", description: "Veb-sayt sahifalarini rejalashtirish.", tag: "Reja", priority: "low", date: "21-dekabr", user: "S", image: images.website}
        ]
    },
    {
        id: 2,
        name: "Jarayonda",
        color: "progress",
        tasks: [
            {id: 201, title: "Veb-sayt dasturlash", description: "Asosiy sahifalarni HTML va CSS orqali yaratish.", tag: "Dasturlash", priority: "high", date: "16-dekabr", user: "M", image: images.code},
            {id: 202, title: "Mobil ilova dizayni", description: "Mobil interfeys va yangi komponentlar.", tag: "UI/UX", priority: "medium", date: "20-dekabr", user: "A", image: images.mobile},
            {id: 203, title: "Jamoa bilan uchrashuv", description: "Yangi vazifalar haqida muhokama.", tag: "Jamoa", priority: "low", date: "22-dekabr", user: "J", image: images.meeting}
        ]
    },
    {
        id: 3,
        name: "Tekshiruv",
        color: "review",
        tasks: [
            {id: 301, title: "Brend ranglari", description: "Yakuniy ranglar va brend uslubini tekshirish.", tag: "Brend", priority: "medium", date: "15-dekabr", user: "S", image: images.brand},
            {id: 302, title: "Sayt animatsiyalari", description: "Interfeys harakatlari va effektlarini tekshirish.", tag: "Dizayn", priority: "low", date: "17-dekabr", user: "J", image: images.website}
        ]
    },
    {
        id: 4,
        name: "Bajarildi",
        color: "done",
        tasks: [
            {id: 401, title: "Loyiha rejalashtirish", description: "Barcha asosiy maqsadlar belgilandi.", tag: "Reja", priority: "high", date: "Yakunlandi", user: "M", image: images.meeting},
            {id: 402, title: "Dastlabki dizayn", description: "Birinchi dizayn ko‘rinishlari tayyorlandi.", tag: "Dizayn", priority: "medium", date: "Yakunlandi", user: "A", image: images.design},
            {id: 403, title: "Jamoani tashkil qilish", description: "Jamoa a'zolariga vazifalar taqsimlandi.", tag: "Jamoa", priority: "low", date: "Yakunlandi", user: "J", image: images.marketing}
        ]
    }
];

let columns;

try {
    const saved = JSON.parse(localStorage.getItem("flowboardData"));
    columns = Array.isArray(saved) ? saved : defaultData;
} catch {
    columns = defaultData;
}

let draggedTask = null;
let draggedFrom = null;
let sortNewest = false;

const priorityNames = {
    high: "Yuqori",
    medium: "O‘rta",
    low: "Past"
};

const priorityColors = {
    high: "pink-tag",
    medium: "orange-tag",
    low: "green-tag"
};

function saveBoard() {
    localStorage.setItem("flowboardData", JSON.stringify(columns));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function toast(message) {
    const container = document.getElementById("toastContainer");
    const item = document.createElement("div");

    item.className = "toast";
    item.textContent = "✦  " + message;
    container.appendChild(item);

    setTimeout(() => {
        item.classList.add("hide");
        setTimeout(() => item.remove(), 300);
    }, 2500);
}

function renderBoard() {
    board.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = filterSelect.value;

    columns.forEach((column, index) => {
        const element = document.createElement("div");
        element.className = "column";
        element.dataset.id = column.id;

        let tasks = [...column.tasks];

        if (sortNewest) tasks.reverse();

        const filtered = tasks.filter(task => {
            const matchesSearch =
                task.title.toLowerCase().includes(search) ||
                task.description.toLowerCase().includes(search) ||
                task.tag.toLowerCase().includes(search);

            return matchesSearch &&
                (filter === "all" || task.priority === filter);
        });

        element.innerHTML = `
            <div class="column-header">
                <div class="column-name">
                    <span class="dot ${column.color}"></span>
                    <h3>${escapeHTML(column.name)}</h3>
                    <span class="count">${column.tasks.length}</span>
                </div>
                <button class="column-menu">•••</button>
            </div>
            <div class="task-list"></div>
            <button class="add-card">＋ Karta qo‘shish</button>
        `;

        const list = element.querySelector(".task-list");

        if (!filtered.length) {
            list.innerHTML = `<div class="empty-message">Bu yerda hozircha vazifa yo‘q</div>`;
        }

        filtered.forEach(task => {
            const card = document.createElement("article");
            card.className = "task";
            card.draggable = true;

            card.innerHTML = `
                <div class="task-top">
                    <span class="tag ${priorityColors[task.priority] || "purple-tag"}">${escapeHTML(task.tag)}</span>
                    <button class="task-menu">•••</button>
                </div>
                <h3>${escapeHTML(task.title)}</h3>
                <p>${escapeHTML(task.description)}</p>
                ${task.image ? `<img class="task-image" src="${escapeHTML(task.image)}" alt="${escapeHTML(task.title)}" loading="lazy" onerror="this.style.display='none'">` : ""}
                <div class="task-bottom">
                    <span>◷ ${escapeHTML(task.date)}</span>
                    <span class="priority-label">${priorityNames[task.priority] || "O‘rta"}</span>
                    <div class="task-avatar">${escapeHTML(task.user)}</div>
                </div>
            `;

            card.addEventListener("dragstart", () => {
                draggedTask = task.id;
                draggedFrom = column.id;
                card.classList.add("dragging");
            });

            card.addEventListener("dragend", () => {
                draggedTask = null;
                draggedFrom = null;
                document.querySelectorAll(".column").forEach(c => c.classList.remove("drag-over"));
            });

            card.addEventListener("dblclick", () => editTask(task.id, column.id));

            card.querySelector(".task-menu").addEventListener("click", () => {
                const action = prompt("1 — Tahrirlash\n2 — O‘chirish\n3 — Boshqa ustunga ko‘chirish");

                if (action === "1") editTask(task.id, column.id);
                if (action === "2") deleteTask(task.id, column.id);
                if (action === "3") moveTask(task.id, column.id);
            });

            list.appendChild(card);
        });

        element.addEventListener("dragover", event => {
            event.preventDefault();
            element.classList.add("drag-over");
        });

        element.addEventListener("dragleave", event => {
            if (!element.contains(event.relatedTarget)) {
                element.classList.remove("drag-over");
            }
        });

        element.addEventListener("drop", event => {
            event.preventDefault();
            element.classList.remove("drag-over");

            if (draggedTask === null || draggedFrom === column.id) return;

            const source = columns.find(c => c.id === draggedFrom);
            const destination = columns.find(c => c.id === column.id);

            if (!source || !destination) return;

            const taskIndex = source.tasks.findIndex(t => t.id === draggedTask);

            if (taskIndex !== -1) {
                destination.tasks.push(source.tasks.splice(taskIndex, 1)[0]);
                saveBoard();
                renderBoard();
                toast("Vazifa muvaffaqiyatli ko‘chirildi!");
            }
        });

        element.querySelector(".add-card").addEventListener("click", () => createTask(column.id));

        element.querySelector(".column-menu").addEventListener("click", () => {
            if (!confirm("Ustun va uning barcha vazifalarini o‘chirasizmi?")) return;

            columns.splice(index, 1);
            saveBoard();
            renderBoard();
            toast("Ustun o‘chirildi!");
        });

        board.appendChild(element);
    });

    updateStats();
}

function createTask(columnId) {
    const title = prompt("Vazifa nomini kiriting:");

    if (!title || !title.trim()) return;

    const description = prompt("Vazifa tavsifi:") || "Tavsif kiritilmagan";
    const tag = prompt("Kategoriya:", "Yangi vazifa") || "Yangi vazifa";
    const priorityInput = prompt("Muhimlik:\n1 — Yuqori\n2 — O‘rta\n3 — Past", "2");

    const priority = {"1": "high", "2": "medium", "3": "low"}[priorityInput] || "medium";
    const column = columns.find(c => c.id === columnId);

    if (!column) return;

    column.tasks.push({
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        tag: tag.trim(),
        priority,
        date: "Yangi",
        user: "M",
        image: ""
    });

    saveBoard();
    renderBoard();
    toast("Yangi vazifa qo‘shildi!");
}

function editTask(taskId, columnId) {
    const column = columns.find(c => c.id === columnId);
    const task = column?.tasks.find(t => t.id === taskId);

    if (!task) return;

    const title = prompt("Vazifa nomi:", task.title);

    if (title === null || !title.trim()) return;

    const description = prompt("Vazifa tavsifi:", task.description);

    if (description === null) return;

    task.title = title.trim();
    task.description = description.trim();

    saveBoard();
    renderBoard();
    toast("Vazifa yangilandi!");
}

function deleteTask(taskId, columnId) {
    const column = columns.find(c => c.id === columnId);

    if (!column || !confirm("Ushbu vazifani o‘chirmoqchimisiz?")) return;

    column.tasks = column.tasks.filter(t => t.id !== taskId);

    saveBoard();
    renderBoard();
    toast("Vazifa o‘chirildi!");
}

function moveTask(taskId, columnId) {
    const options = columns
        .filter(c => c.id !== columnId)
        .map(c => `${c.id} — ${c.name}`)
        .join("\n");

    const answer = prompt("Qaysi ustunga ko‘chirasiz?\n" + options);

    if (!answer) return;

    const source = columns.find(c => c.id === columnId);
    const destination = columns.find(c => c.id === Number(answer));

    if (!source || !destination) {
        toast("Ustun topilmadi!");
        return;
    }

    const index = source.tasks.findIndex(t => t.id === taskId);

    if (index !== -1) {
        destination.tasks.push(source.tasks.splice(index, 1)[0]);
        saveBoard();
        renderBoard();
        toast("Vazifa ko‘chirildi!");
    }
}

function createColumn() {
    const name = prompt("Yangi ustun nomini kiriting:");

    if (!name || !name.trim()) return;

    const colors = ["todo", "progress", "review", "done"];

    columns.push({
        id: Date.now(),
        name: name.trim(),
        color: colors[columns.length % colors.length],
        tasks: []
    });

    saveBoard();
    renderBoard();
    toast("Yangi ustun yaratildi!");
}

function updateStats() {
    const all = columns.flatMap(c => c.tasks);
    const total = all.length;

    const completed = columns
        .filter(c => c.name.toLowerCase().includes("bajarildi"))
        .reduce((sum, c) => sum + c.tasks.length, 0);

    const progress = columns
        .filter(c => c.name.toLowerCase().includes("jarayonda"))
        .reduce((sum, c) => sum + c.tasks.length, 0);

    const rate = total ? Math.round(completed / total * 100) : 0;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("progressCount").textContent = progress;
    document.getElementById("doneCount").textContent = completed;
    document.getElementById("rateCount").textContent = rate + "%";
}

function startLoading() {
    const loader = document.getElementById("loader");
    const fill = document.getElementById("progressFill");
    const percent = document.getElementById("loadingPercent");
    const text = document.getElementById("loadingText");

    const messages = [
        "Tizim tayyorlanmoqda...",
        "Loyihalar yuklanmoqda...",
        "Vazifalar tekshirilmoqda...",
        "Dizayn ishga tushirilmoqda...",
        "Deyarli tayyor..."
    ];

    let value = 0;

    const timer = setInterval(() => {
        value = Math.min(value + Math.floor(Math.random() * 4) + 1, 100);

        fill.style.width = value + "%";
        percent.textContent = value + "%";

        if (value < 25) text.textContent = messages[0];
        else if (value < 45) text.textContent = messages[1];
        else if (value < 65) text.textContent = messages[2];
        else if (value < 85) text.textContent = messages[3];
        else text.textContent = messages[4];

        if (value === 100) {
            clearInterval(timer);

            setTimeout(() => {
                loader.classList.add("hide");
                document.body.style.overflow = "auto";
            }, 600);
        }
    }, 45);
}

document.getElementById("addTaskBtn").addEventListener("click", () => {
    if (columns.length) createTask(columns[0].id);
});

document.getElementById("newColumnBtn").addEventListener("click", createColumn);
document.getElementById("sidebarAdd").addEventListener("click", createColumn);

searchInput.addEventListener("input", renderBoard);
filterSelect.addEventListener("change", renderBoard);

document.getElementById("sortBtn").addEventListener("click", () => {
    sortNewest = !sortNewest;
    renderBoard();
    toast("Vazifalar tartibi o‘zgartirildi!");
});

document.body.style.overflow = "hidden";

renderBoard();
startLoading();
