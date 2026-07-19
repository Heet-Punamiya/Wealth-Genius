// Constants & State
let currentDatasetKey = 'market';
let currentAggregationKey = 'raw';
let activeChart = null;

// Mock Data Generators (representing the core focus on data analytics)
const dataGenerators = {
    market: () => {
        let price = 150 + Math.random() * 50;
        const data = [];
        for (let i = 0; i < 20; i++) {
            price += (Math.random() - 0.42) * 12; // upward trend
            data.push(parseFloat(price.toFixed(2)));
        }
        return {
            label: 'Financial Market Index (Daily Price)',
            values: data,
            labels: Array.from({ length: 20 }, (_, i) => `Day ${i + 1}`)
        };
    },
    pulse: () => {
        const data = [];
        for (let i = 0; i < 24; i++) {
            const hourFactor = Math.sin((i - 7) * Math.PI / 12) + 1.25;
            const baseTraffic = 400 * hourFactor;
            const noise = (Math.random() - 0.5) * 110;
            data.push(Math.round(Math.max(40, baseTraffic + noise)));
        }
        return {
            label: 'PulsePoint Analytics (Hourly Traffic)',
            values: data,
            labels: Array.from({ length: 24 }, (_, i) => `${i}:00`)
        };
    },
    wealth: () => {
        let balance = 25000;
        const data = [];
        for (let i = 0; i < 15; i++) {
            const returnRate = 0.02 + (Math.random() - 0.28) * 0.06;
            balance = balance * (1 + returnRate);
            data.push(parseFloat(balance.toFixed(2)));
        }
        return {
            label: 'Wealth-Genius Portfolio Balance ($)',
            values: data,
            labels: Array.from({ length: 15 }, (_, i) => `Month ${i + 1}`)
        };
    }
};

// Store current working dataset
let rawData = dataGenerators.market();

// Mathematics & Data Processing Functions
function calculateMean(data) {
    if (data.length === 0) return 0;
    const sum = data.reduce((a, b) => a + b, 0);
    return sum / data.length;
}

function calculateMax(data) {
    if (data.length === 0) return 0;
    return Math.max(...data);
}

function calculateStdDev(data, mean) {
    if (data.length <= 1) return 0;
    const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (data.length - 1);
    return Math.sqrt(variance);
}

// Data aggregation transformations
function aggregateData(data, type) {
    if (type === 'raw') {
        return [...data];
    }
    
    if (type === 'moving-avg') {
        const sma = [];
        const windowSize = 5;
        for (let i = 0; i < data.length; i++) {
            if (i < windowSize - 1) {
                const slice = data.slice(0, i + 1);
                sma.push(parseFloat(calculateMean(slice).toFixed(2)));
            } else {
                const slice = data.slice(i - windowSize + 1, i + 1);
                sma.push(parseFloat(calculateMean(slice).toFixed(2)));
            }
        }
        return sma;
    }
    
    if (type === 'cumulative') {
        const cumulative = [];
        let runningSum = 0;
        for (let i = 0; i < data.length; i++) {
            runningSum += data[i];
            cumulative.push(parseFloat(runningSum.toFixed(2)));
        }
        return cumulative;
    }
    
    return data;
}

// Update calculated insights cards
function updateInsights(values) {
    const mean = calculateMean(values);
    const max = calculateMax(values);
    const stdDev = calculateStdDev(values, mean);

    document.getElementById('insight-mean').textContent = mean.toLocaleString(undefined, { maximumFractionDigits: 2 });
    document.getElementById('insight-max').textContent = max.toLocaleString(undefined, { maximumFractionDigits: 2 });
    document.getElementById('insight-std').textContent = stdDev.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// Initialize/Render the Sandbox Chart with custom gold theme
function renderChart() {
    const canvas = document.getElementById('sandboxChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const processedValues = aggregateData(rawData.values, currentAggregationKey);
    
    // Update numerical indicators in sidebar
    updateInsights(processedValues);

    if (activeChart) {
        activeChart.destroy();
    }

    // Create a beautiful luxury gold linear gradient for the chart area fill
    const goldGradient = ctx.createLinearGradient(0, 0, 0, 350);
    goldGradient.addColorStop(0, 'rgba(200, 173, 103, 0.25)');
    goldGradient.addColorStop(1, 'rgba(200, 173, 103, 0.00)');

    activeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: rawData.labels,
            datasets: [{
                label: `${rawData.label} (${currentAggregationKey.toUpperCase().replace('-', ' ')})`,
                data: processedValues,
                borderColor: '#C8AD67', // Luxury gold
                backgroundColor: goldGradient,
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#ffffff',
                pointBorderColor: '#C8AD67',
                pointBorderWidth: 1.5,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#C8AD67',
                pointHoverBorderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#9ca3af', // gray-400
                        font: {
                            family: 'Space Grotesk',
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#121212',
                    titleColor: '#ffffff',
                    bodyColor: '#C8AD67',
                    borderColor: 'rgba(200, 173, 103, 0.2)',
                    borderWidth: 1,
                    titleFont: { family: 'Space Grotesk', weight: '700' },
                    bodyFont: { family: 'JetBrains Mono' },
                    displayColors: false,
                    padding: 10,
                    cornerRadius: 6
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: 'JetBrains Mono',
                            size: 10
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: 'JetBrains Mono',
                            size: 10
                        }
                    }
                }
            }
        }
    });
}

// Event Listeners for Sandbox Controls
const datasetSelect = document.getElementById('dataset-select');
const aggregateSelect = document.getElementById('aggregate-select');
const randomizeBtn = document.getElementById('randomize-data-btn');

if (datasetSelect) {
    datasetSelect.addEventListener('change', (e) => {
        currentDatasetKey = e.target.value;
        rawData = dataGenerators[currentDatasetKey]();
        renderChart();
    });
}

if (aggregateSelect) {
    aggregateSelect.addEventListener('change', (e) => {
        currentAggregationKey = e.target.value;
        renderChart();
    });
}

if (randomizeBtn) {
    randomizeBtn.addEventListener('click', () => {
        rawData = dataGenerators[currentDatasetKey]();
        renderChart();
    });
}

// Mobile Navigation Hamburger Control
const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
const navMenu = document.getElementById('nav-menu');

if (mobileToggleBtn && navMenu) {
    mobileToggleBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        mobileToggleBtn.classList.toggle('open');
    });

    // Close menu when clicking navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            mobileToggleBtn.classList.remove('open');
        });
    });
}

// Highlight Nav Link on Scroll (Intersection Observer)
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

const observerOptions = {
    root: null,
    rootMargin: '-30% 0px -60% 0px',
    threshold: 0
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${activeId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}, observerOptions);

sections.forEach(section => observer.observe(section));

// Shrink header on scroll
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (navbar) {
        if (window.scrollY > 40) {
            document.body.classList.add('scrolled');
        } else {
            document.body.classList.remove('scrolled');
        }
    }
});

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    rawData = dataGenerators.market();
    renderChart();
});
