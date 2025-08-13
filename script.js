// Global variables
let currentMonth = new Date().getMonth() + 1;
let currentYear = new Date().getFullYear();

// Shift definitions with pre-calculated units
const SHIFT_UNITS = {
    shift6am: 2.25,
    shift730am: 2.5,
    shift10am: 3.38,
    shiftFront: 2.38,
    shift1pm: 2.88,
    shift430pm: 2.38,
    shift9pm: 2.25
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set current month and year
    document.getElementById('month').value = currentMonth;
    document.getElementById('year').value = currentYear;
    
    // Add event listeners
    addEventListeners();
    
    // Calculate initial weekdays
    calculateWeekdays();
    
    // Initial calculation
    updateCalculations();
});

function addEventListeners() {
    // Month and year change listeners
    document.getElementById('month').addEventListener('change', function() {
        currentMonth = parseInt(this.value);
        calculateWeekdays();
        updateCalculations();
    });
    
    document.getElementById('year').addEventListener('change', function() {
        currentYear = parseInt(this.value);
        calculateWeekdays();
        updateCalculations();
    });
    
    // Calculate weekdays button
    document.getElementById('calculateWeekdays').addEventListener('click', calculateWeekdays);
    
    // Shift input listeners
    Object.keys(SHIFT_UNITS).forEach(shiftId => {
        const input = document.getElementById(shiftId);
        if (input) {
            input.addEventListener('input', updateCalculations);
        }
    });
    
    // Additional units and FTE listeners
    document.getElementById('additionalUnits').addEventListener('input', updateCalculations);
    document.getElementById('fte').addEventListener('change', updateCalculations);
    document.getElementById('unitsNeeded').addEventListener('input', updateCalculations);
}

function calculateWeekdays() {
    const month = parseInt(document.getElementById('month').value);
    const year = parseInt(document.getElementById('year').value);
    
    const weekdays = getWeekdaysInMonth(month, year);
    document.getElementById('weekdayCount').textContent = weekdays;
    
    // Calculate full-time units needed (2 units per weekday)
    const fullTimeUnits = weekdays * 2;
    document.getElementById('fullTimeUnits').textContent = fullTimeUnits;
    
    // Update units needed based on current FTE
    updateUnitsNeeded();
    
    return weekdays;
}

function getWeekdaysInMonth(month, year) {
    const date = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    let weekdays = 0;
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const currentDate = new Date(year, month - 1, day);
        if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
            weekdays++;
        }
    }
    
    return weekdays;
}

function updateUnitsNeeded() {
    const weekdays = parseInt(document.getElementById('weekdayCount').textContent);
    const fte = parseInt(document.getElementById('fte').value);
    
    if (weekdays > 0) {
        // Calculate units needed based on FTE (10/10 = 2 units per weekday)
        const unitsNeeded = (weekdays * 2 * fte) / 10;
        document.getElementById('unitsNeeded').value = unitsNeeded.toFixed(2);
    }
}

function incrementShift(shiftId) {
    const input = document.getElementById(shiftId);
    input.value = parseInt(input.value || 0) + 1;
    updateCalculations();
}

function decrementShift(shiftId) {
    const input = document.getElementById(shiftId);
    const currentValue = parseInt(input.value || 0);
    if (currentValue > 0) {
        input.value = currentValue - 1;
        updateCalculations();
    }
}

function updateCalculations() {
    // Calculate total shift units using pre-calculated units
    let totalShiftUnits = 0;
    
    Object.keys(SHIFT_UNITS).forEach(shiftId => {
        const shiftCount = parseInt(document.getElementById(shiftId).value) || 0;
        const shiftUnits = SHIFT_UNITS[shiftId];
        const totalUnitsForShift = shiftCount * shiftUnits;
        totalShiftUnits += totalUnitsForShift;
    });
    
    // Get additional units
    const additionalUnits = parseFloat(document.getElementById('additionalUnits').value) || 0;
    
    // Get monthly meeting units (1 unit if checked)
    const monthlyMeetingUnits = document.getElementById('monthlyMeeting').checked ? 1 : 0;
    
    // Calculate total units worked
    const totalUnitsWorked = totalShiftUnits + additionalUnits + monthlyMeetingUnits;
    
    // Get units needed for FTE
    const unitsNeeded = parseFloat(document.getElementById('unitsNeeded').value) || 0;
    
    // Calculate balance
    const balance = totalUnitsWorked - unitsNeeded;
    
    // Update display
    document.getElementById('totalShiftUnits').textContent = totalShiftUnits.toFixed(2);
    document.getElementById('totalAdditionalUnits').textContent = (additionalUnits + monthlyMeetingUnits).toFixed(2);
    document.getElementById('totalUnitsWorked').textContent = totalUnitsWorked.toFixed(2);
    document.getElementById('unitsNeededForFTE').textContent = unitsNeeded.toFixed(2);
    
    const balanceElement = document.getElementById('balance');
    balanceElement.textContent = balance.toFixed(2);
    
    // Update balance color
    if (balance >= 0) {
        balanceElement.className = 'result-value positive';
    } else {
        balanceElement.className = 'result-value';
    }
}

// Auto-save functionality
function saveToLocalStorage() {
    const data = {
        month: currentMonth,
        year: currentYear,
        shifts: {},
        additionalUnits: document.getElementById('additionalUnits').value,
        monthlyMeeting: document.getElementById('monthlyMeeting').checked,
        fte: document.getElementById('fte').value
    };
    
    // Save shift counts
    Object.keys(SHIFT_UNITS).forEach(shiftId => {
        data.shifts[shiftId] = document.getElementById(shiftId).value;
    });
    
    localStorage.setItem('unitCounterData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('unitCounterData');
    if (saved) {
        const data = JSON.parse(saved);
        
        // Restore month and year
        document.getElementById('month').value = data.month;
        document.getElementById('year').value = data.year;
        currentMonth = data.month;
        currentYear = data.year;
        
        // Restore shifts
        if (data.shifts) {
            Object.keys(data.shifts).forEach(shiftId => {
                if (document.getElementById(shiftId)) {
                    document.getElementById(shiftId).value = data.shifts[shiftId];
                }
            });
        }
        
        // Restore other values
        document.getElementById('additionalUnits').value = data.additionalUnits || 0;
        document.getElementById('monthlyMeeting').checked = data.monthlyMeeting || false;
        document.getElementById('fte').value = data.fte;
        
        // Recalculate
        calculateWeekdays();
        updateCalculations();
    }
}

// Auto-save every 30 seconds
setInterval(saveToLocalStorage, 30000);

// Load saved data on page load
window.addEventListener('load', loadFromLocalStorage);
