
const API_URL = "http://localhost:5000/api/data";

const defaultLabels = ["January", "February", "March", "April", "May"];
const defaultValues = [120, 190, 150, 220, 280];

let labels = [];
let values = [];
let recordIds = [];
let charts = {};
let selectedId = null;

const chartColors = [
    "#5266d5", "#20b99a", "#f5a623",
    "#e76f91", "#8b5cf6", "#14b8a6"
];

// =====================================
// BACKEND CONNECTION
// =====================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "API request failed");
    }

    return response.json();
}

async function loadData() {
    try {
        let data = await apiRequest(API_URL);

        if (data.length === 0) {
            for (let i = 0; i < defaultLabels.length; i++) {
                await apiRequest(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        label: defaultLabels[i],
                        value: defaultValues[i]
                    })
                });
            }

            data = await apiRequest(API_URL);
        }

        labels = data.map(item => item.label);
        values = data.map(item => item.value);
        recordIds = data.map(item => item._id);

        selectedId = null;
        refreshDashboard();

        console.log("MongoDB data loaded successfully!");
    } catch (error) {
        console.error("Loading error:", error);
        alert("Backend connection failed: " + error.message);
    }
}

async function addRecord(label, value) {
    return apiRequest(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, value })
    });
}

async function updateRecord(id, label, value) {
    return apiRequest(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, value })
    });
}

async function deleteRecord(id) {
    return apiRequest(`${API_URL}/${id}`, {
        method: "DELETE"
    });
}

// =====================================
// DARK MODE
// =====================================

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    themeBtn.textContent =
        document.body.classList.contains("dark-mode")
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";
});

// =====================================
// SUMMARY CARDS
// =====================================

function updateSummary() {
    const total = values.length;
    const sum = values.reduce((a, b) => a + b, 0);

    document.getElementById("totalRecords").textContent = total;

    document.getElementById("averageValue").textContent =
        total ? (sum / total).toFixed(2) : 0;

    document.getElementById("maximumValue").textContent =
        total ? Math.max(...values) : 0;

    document.getElementById("minimumValue").textContent =
        total ? Math.min(...values) : 0;
}

// =====================================
// DATA TABLE
// =====================================

function updateTable(searchText = "") {
    const table = document.getElementById("dataTable");
    table.innerHTML = "";

    let found = false;

    labels.forEach((label, index) => {
        if (!label.toLowerCase().includes(searchText.toLowerCase())) {
            return;
        }

        found = true;

        const row = document.createElement("tr");

        const labelCell = document.createElement("td");
        labelCell.textContent = label;

        const valueCell = document.createElement("td");
        valueCell.textContent = values[index];

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-record";
        editButton.dataset.index = index;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-record";
        deleteButton.dataset.index = index;
        deleteButton.style.marginLeft = "8px";

        actionCell.append(editButton, deleteButton);
        row.append(labelCell, valueCell, actionCell);
        table.appendChild(row);
    });

    if (!found) {
        table.innerHTML =
            '<tr><td colspan="3">No data available</td></tr>';
    }
}

// =====================================
// EDIT AND DELETE TABLE BUTTONS
// =====================================

document.getElementById("dataTable").addEventListener("click", async function (event) {
    const editButton = event.target.closest(".edit-record");
    const deleteButton = event.target.closest(".delete-record");

    if (editButton) {
        const index = Number(editButton.dataset.index);

        document.getElementById("labelInput").value = labels[index];
        document.getElementById("valueInput").value = values[index];

        selectedId = recordIds[index];

        document.getElementById("labelInput").focus();

        alert("Record selected! Now click Update Data.");
    }

    if (deleteButton) {
        const index = Number(deleteButton.dataset.index);

        if (!confirm(`Delete ${labels[index]}?`)) {
            return;
        }

        try {
            await deleteRecord(recordIds[index]);
            await loadData();
            alert("Record deleted successfully!");
        } catch (error) {
            alert(error.message);
        }
    }
});

// =====================================
// CREATE CHARTS
// =====================================

function createCharts() {
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false
    };

    const commonData = {
        labels: [...labels],
        datasets: [{
            label: "Values",
            data: [...values],
            backgroundColor: chartColors,
            borderColor: "#5266d5",
            borderWidth: 2
        }]
    };

    charts.bar = new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: structuredClone(commonData),
        options: commonOptions
    });

    charts.pie = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: structuredClone(commonData),
        options: commonOptions
    });

    charts.line = new Chart(document.getElementById("lineChart"), {
        type: "line",
        data: structuredClone(commonData),
        options: commonOptions
    });

    charts.doughnut = new Chart(document.getElementById("doughnutChart"), {
        type: "doughnut",
        data: structuredClone(commonData),
        options: commonOptions
    });

    charts.area = new Chart(document.getElementById("areaChart"), {
        type: "line",
        data: {
            labels: [...labels],
            datasets: [{
                label: "Area Values",
                data: [...values],
                fill: true,
                backgroundColor: "rgba(82,102,213,0.25)",
                borderColor: "#5266d5",
                borderWidth: 2
            }]
        },
        options: commonOptions
    });

    charts.scatter = new Chart(document.getElementById("scatterChart"), {
        type: "scatter",
        data: {
            datasets: [{
                label: "Scatter Values",
                data: values.map((value, index) => ({
                    x: index + 1,
                    y: value
                })),
                backgroundColor: "#5266d5"
            }]
        },
        options: commonOptions
    });
}

// =====================================
// REFRESH DASHBOARD
// =====================================

function refreshDashboard() {
    updateSummary();

    Object.values(charts).forEach(chart => chart.destroy());

    createCharts();

    updateTable(document.getElementById("searchInput").value);
}

// =====================================
// ADD DATA
// =====================================

document.getElementById("addBtn").addEventListener("click", async function () {
    const label = document.getElementById("labelInput").value.trim();
    const valueText = document.getElementById("valueInput").value;
    const value = Number(valueText);

    if (!label || valueText === "" || !Number.isFinite(value)) {
        alert("Please enter a valid label and value.");
        return;
    }

    try {
        await addRecord(label, value);

        document.getElementById("labelInput").value = "";
        document.getElementById("valueInput").value = "";

        await loadData();
        alert("Data added successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// =====================================
// UPDATE DATA
// =====================================

document.getElementById("updateBtn").addEventListener("click", async function () {
    const label = document.getElementById("labelInput").value.trim();
    const valueText = document.getElementById("valueInput").value;
    const value = Number(valueText);

    if (!selectedId) {
        alert("First click Edit on a record in the table.");
        return;
    }

    if (!label || valueText === "" || !Number.isFinite(value)) {
        alert("Please enter a valid label and value.");
        return;
    }

    try {
        await updateRecord(selectedId, label, value);

        document.getElementById("labelInput").value = "";
        document.getElementById("valueInput").value = "";

        await loadData();
        alert("Data updated successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// =====================================
// DELETE DATA BY LABEL
// =====================================

document.getElementById("deleteBtn").addEventListener("click", async function () {
    const label = document.getElementById("labelInput").value.trim();

    const index = labels.findIndex(
        item => item.toLowerCase() === label.toLowerCase()
    );

    if (index === -1) {
        alert("Enter an existing label to delete.");
        return;
    }

    try {
        await deleteRecord(recordIds[index]);

        document.getElementById("labelInput").value = "";
        document.getElementById("valueInput").value = "";

        await loadData();
        alert("Data deleted successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// =====================================
// RESET DATA
// =====================================

document.getElementById("resetBtn").addEventListener("click", async function () {
    if (!confirm("Reset all records to default values?")) {
        return;
    }

    try {
        for (const id of [...recordIds]) {
            await deleteRecord(id);
        }

        for (let i = 0; i < defaultLabels.length; i++) {
            await addRecord(defaultLabels[i], defaultValues[i]);
        }

        document.getElementById("labelInput").value = "";
        document.getElementById("valueInput").value = "";

        await loadData();
        alert("Dashboard reset successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// =====================================
// SEARCH
// =====================================

document.getElementById("searchInput").addEventListener("input", function () {
    updateTable(this.value);
});

// =====================================
// CSV UPLOAD
// =====================================

document.getElementById("uploadBtn").addEventListener("click", function () {
    const file = document.getElementById("csvFile").files[0];

    if (!file) {
        alert("Please select a CSV file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = async function (event) {
        const rows = event.target.result.trim().split(/\r?\n/);

        if (rows.length < 2) {
            alert("CSV must contain a header and data.");
            return;
        }

        const newRecords = [];

        rows.slice(1).forEach(row => {
            const columns = row.split(",");
            const label = columns[0]?.trim();
            const valueText = columns[1]?.trim();
            const value = Number(valueText);

            if (label && valueText !== "" && Number.isFinite(value)) {
                newRecords.push({ label, value });
            }
        });

        if (newRecords.length === 0) {
            alert("No valid data found in CSV.");
            return;
        }

        try {
            for (const record of newRecords) {
                await addRecord(record.label, record.value);
            }

            await loadData();
            alert("CSV data saved successfully!");
        } catch (error) {
            alert(error.message);
        }
    };

    reader.readAsText(file);
});

// =====================================
// EXPORT CSV
// =====================================

document.getElementById("exportCsvBtn").addEventListener("click", function () {
    let csv = "Label,Value\n";

    labels.forEach((label, index) => {
        const safeLabel = '"' + label.replace(/"/g, '""') + '"';
        csv += `${safeLabel},${values[index]}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "dashboard-data.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// =====================================
// EXPORT PNG
// =====================================

document.getElementById("exportPngBtn").addEventListener("click", function () {
    const canvas = document.getElementById("barChart");
    const link = document.createElement("a");

    link.download = "dashboard-chart.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});

// =====================================
// EXPORT PDF
// =====================================

document.getElementById("exportPdfBtn").addEventListener("click", function () {
    window.print();
});

// =====================================
// START DASHBOARD
// =====================================

loadData();

console.log("Data Visualization Dashboard is ready!");
