const roofAreaInput = document.getElementById('roofArea');
const rainfallInput = document.getElementById('rainfall');
const tankCapacityInput = document.getElementById('tankCapacity');
const calculateBtn = document.getElementById('calculateBtn');
const litersSavedEl = document.getElementById('litersSaved');
const monthlyTotalEl = document.getElementById('monthlyTotal');
const waterDaysEl = document.getElementById('waterDays');
const tankLevelEl = document.getElementById('tankLevel');
const tankInfoEl = document.getElementById('tankInfo');
const errorTextEl = document.getElementById('errorText');

const RUNOFF_COEFFICIENT = 0.8;
const LITERS_PER_SQM_PER_MM = 0.0929;
const HOUSEHOLD_CONSUMPTION_PER_DAY = 150;

function formatNumber(value) {
  return Number(value).toLocaleString('en-IN', { maximumFractionDigits: 1 });
}

function getStorage() {
  try {
    const saved = localStorage.getItem('jalSanchayData');
    return saved ? JSON.parse(saved) : { totalLiters: 0, entries: [] };
  } catch (error) {
    return { totalLiters: 0, entries: [] };
  }
}

function setStorage(data) {
  localStorage.setItem('jalSanchayData', JSON.stringify(data));
}

function updateDashboard(savedLiters, tankCapacity) {
  const totalData = getStorage();
  const monthlyTotal = totalData.totalLiters;
  const waterDays = Math.max((monthlyTotal / HOUSEHOLD_CONSUMPTION_PER_DAY).toFixed(1), 0);
  const tankFillPercent = tankCapacity > 0 ? Math.min((savedLiters / tankCapacity) * 100, 100) : 0;

  litersSavedEl.textContent = formatNumber(savedLiters);
  monthlyTotalEl.textContent = formatNumber(monthlyTotal);
  waterDaysEl.textContent = formatNumber(waterDays);
  tankLevelEl.style.height = `${tankFillPercent}%`;
  tankInfoEl.textContent = `${Math.round(tankFillPercent)}% of tank capacity`;
}

function saveTodayEntry(todayLiters) {
  const storage = getStorage();
  const today = new Date().toISOString().slice(0, 10);
  storage.entries.push({ date: today, liters: todayLiters });
  storage.totalLiters = storage.entries.reduce((sum, entry) => sum + entry.liters, 0);
  setStorage(storage);
}

function validateInputs(area, rainfall, tankCapacity) {
  if (!area || area <= 0) return 'Enter a valid roof area greater than 0.';
  if (rainfall == null || rainfall < 0) return 'Enter rainfall in millimeters (0 or more).';
  if (!tankCapacity || tankCapacity <= 0) return 'Enter a valid tank capacity greater than 0.';
  return '';
}

calculateBtn.addEventListener('click', () => {
  errorTextEl.textContent = '';
  const roofArea = parseFloat(roofAreaInput.value);
  const rainfall = parseFloat(rainfallInput.value);
  const tankCapacity = parseFloat(tankCapacityInput.value);

  const validationError = validateInputs(roofArea, rainfall, tankCapacity);
  if (validationError) {
    errorTextEl.textContent = validationError;
    return;
  }

  const litersSaved = Number((roofArea * rainfall * LITERS_PER_SQM_PER_MM * RUNOFF_COEFFICIENT).toFixed(1));
  saveTodayEntry(litersSaved);
  updateDashboard(litersSaved, tankCapacity);
});

window.addEventListener('load', () => {
  const storage = getStorage();
  const lastEntry = storage.entries.length ? storage.entries[storage.entries.length - 1].liters : 0;
  updateDashboard(lastEntry, parseFloat(tankCapacityInput.value) || 0);
});
