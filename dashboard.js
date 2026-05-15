document.addEventListener('DOMContentLoaded', function() {
    loadData();

    document.getElementById('refreshBtn').addEventListener('click', function() {
        loadData();
    });
});

function loadData() {
    // In a real local scenario, we'd fetch the CSV file.
    // For this demonstration, we'll try to fetch 'sales.csv'
    Papa.parse('sales.csv', {
        download: true,
        header: true,
        dynamicTyping: true,
        complete: function(results) {
            processData(results.data);
        },
        error: function(err) {
            console.error("Error loading CSV:", err);
            alert("Could not load sales.csv. Make sure you are running via a local server (e.g., npx http-server).");
        }
    });
}

function processData(data) {
    // Filter out empty rows
    data = data.filter(row => row.sale_id);

    // Calculate KPIs
    const totalRevenue = data.reduce((sum, row) => sum + (row.total_amount || 0), 0);
    const avgSale = totalRevenue / data.length;
    const totalUnits = data.reduce((sum, row) => sum + (row.quantity || 0), 0);

    document.getElementById('totalRevenue').innerText = `$${totalRevenue.toLocaleString()}`;
    document.getElementById('avgSale').innerText = `$${avgSale.toLocaleString(undefined, {maximumFractionDigits: 2})}`;
    document.getElementById('totalUnits').innerText = totalUnits.toLocaleString();

    // Prepare Category Chart Data
    const categoryTotals = {};
    data.forEach(row => {
        categoryTotals[row.category] = (categoryTotals[row.category] || 0) + row.total_amount;
    });

    renderCategoryChart(Object.keys(categoryTotals), Object.values(categoryTotals));

    // Prepare Trend Chart Data
    const dateTotals = {};
    data.forEach(row => {
        dateTotals[row.sale_date] = (dateTotals[row.sale_date] || 0) + row.total_amount;
    });
    // Sort dates
    const sortedDates = Object.keys(dateTotals).sort();
    const sortedValues = sortedDates.map(date => dateTotals[date]);

    renderTrendChart(sortedDates, sortedValues);

    // Update Table
    updateTable(data);
}

let categoryChart, trendChart;

function renderCategoryChart(labels, values) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    if (categoryChart) categoryChart.destroy();

    categoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue by Category',
                data: values,
                backgroundColor: ['#38bdf8', '#818cf8', '#fbbf24', '#f87171', '#4ade80'],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

function renderTrendChart(labels, values) {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    if (trendChart) trendChart.destroy();

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Sales Trend',
                data: values,
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

function updateTable(data) {
    const tbody = document.querySelector('#salesTable tbody');
    tbody.innerHTML = '';

    data.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.sale_id}</td>
            <td>${row.product_name}</td>
            <td>${row.category}</td>
            <td>${row.quantity}</td>
            <td>$${row.price}</td>
            <td>$${row.total_amount}</td>
            <td>${row.sale_date}</td>
        `;
        tbody.appendChild(tr);
    });
}
