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

// ============================================
// ONBOARDING WIZARD
// ============================================

const wizardSteps = [
    {
        target: 'header',
        title: 'Welcome to Unit Counter!',
        description: 'This tool helps you calculate your monthly work units based on shifts and your FTE (Full Time Equivalent). Let\'s take a quick tour to show you how it works.',
        position: 'bottom'
    },
    {
        target: '.date-selector',
        title: 'Select Your Month',
        description: 'Start by selecting the month and year you want to track. Click "Calculate Weekdays" to see how many weekdays are in that month. This determines your required units.',
        position: 'bottom'
    },
    {
        target: '.weekday-info',
        title: 'Weekday Information',
        description: 'This shows the number of weekdays in your selected month and the units needed for a full-time (10/10 FTE) position. Full-time requires 2 units per weekday.',
        position: 'bottom'
    },
    {
        target: '.shifts-section',
        title: 'Track Your Shifts',
        description: 'Use the + and - buttons to record each shift you work. Each shift type has a different unit value based on its duration. For example, the 10am shift is worth 3.38 units.',
        position: 'right'
    },
    {
        target: '.additional-units',
        title: 'Additional Units',
        description: 'Add any partial shifts or special units here (like AD, SE, PHP, EL, VAC). You can also check the box if you attended the monthly meeting to add 1 unit.',
        position: 'right'
    },
    {
        target: '.fte-section',
        title: 'Set Your FTE',
        description: 'Select your FTE (Full Time Equivalent). If you work full-time, keep it at 10/10. Part-time positions would be lower (e.g., 5/10 for half-time).',
        position: 'right'
    },
    {
        target: '.results',
        title: 'View Your Results',
        description: 'The results section shows your total units worked and compares it to what you need. The Balance shows if you\'re over (green) or under (red) your required units. You\'re all set!',
        position: 'top'
    }
];

let currentWizardStep = 0;

function initWizard() {
    const wizardOverlay = document.getElementById('wizardOverlay');
    const startWizardBtn = document.getElementById('startWizard');
    const wizardNext = document.getElementById('wizardNext');
    const wizardPrev = document.getElementById('wizardPrev');
    const wizardSkip = document.getElementById('wizardSkip');

    // Check if user has seen wizard before
    const hasSeenWizard = localStorage.getItem('hasSeenWizard');

    // Auto-start wizard for first-time users
    if (!hasSeenWizard) {
        setTimeout(() => {
            startWizard();
        }, 500);
    }

    // Event listeners
    startWizardBtn.addEventListener('click', startWizard);
    wizardNext.addEventListener('click', nextWizardStep);
    wizardPrev.addEventListener('click', prevWizardStep);
    wizardSkip.addEventListener('click', endWizard);

    // Close wizard when clicking outside tooltip
    wizardOverlay.addEventListener('click', function(e) {
        if (e.target === wizardOverlay) {
            endWizard();
        }
    });
}

function startWizard() {
    currentWizardStep = 0;
    document.getElementById('wizardOverlay').classList.remove('hidden');
    showWizardStep(currentWizardStep);
}

function endWizard() {
    document.getElementById('wizardOverlay').classList.add('hidden');
    localStorage.setItem('hasSeenWizard', 'true');
}

function nextWizardStep() {
    if (currentWizardStep < wizardSteps.length - 1) {
        currentWizardStep++;
        showWizardStep(currentWizardStep);
    } else {
        endWizard();
    }
}

function prevWizardStep() {
    if (currentWizardStep > 0) {
        currentWizardStep--;
        showWizardStep(currentWizardStep);
    }
}

function showWizardStep(stepIndex) {
    const step = wizardSteps[stepIndex];
    const targetElement = document.querySelector(step.target);

    if (!targetElement) return;

    // Update step indicator
    document.querySelector('.wizard-current-step').textContent = stepIndex + 1;
    document.querySelector('.wizard-total-steps').textContent = wizardSteps.length;

    // Update content
    document.querySelector('.wizard-title').textContent = step.title;
    document.querySelector('.wizard-description').textContent = step.description;

    // Update button text for last step
    const nextBtn = document.getElementById('wizardNext');
    if (stepIndex === wizardSteps.length - 1) {
        nextBtn.textContent = 'Finish';
    } else {
        nextBtn.textContent = 'Next';
    }

    // Enable/disable prev button
    const prevBtn = document.getElementById('wizardPrev');
    prevBtn.disabled = stepIndex === 0;

    // Position spotlight
    positionSpotlight(targetElement);

    // Position tooltip
    positionTooltip(targetElement, step.position);

    // Scroll target into view
    targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function positionSpotlight(element) {
    const spotlight = document.querySelector('.wizard-spotlight');
    const rect = element.getBoundingClientRect();
    const padding = 10;

    spotlight.style.top = `${rect.top - padding + window.scrollY}px`;
    spotlight.style.left = `${rect.left - padding}px`;
    spotlight.style.width = `${rect.width + padding * 2}px`;
    spotlight.style.height = `${rect.height + padding * 2}px`;
}

function positionTooltip(element, position) {
    const tooltip = document.querySelector('.wizard-tooltip');
    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const padding = 20;

    let top, left;

    switch (position) {
        case 'bottom':
            top = rect.bottom + padding + window.scrollY;
            left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
            break;
        case 'top':
            top = rect.top - tooltipRect.height - padding + window.scrollY;
            left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
            break;
        case 'right':
            top = rect.top + (rect.height / 2) - (tooltipRect.height / 2) + window.scrollY;
            left = rect.right + padding;
            break;
        case 'left':
            top = rect.top + (rect.height / 2) - (tooltipRect.height / 2) + window.scrollY;
            left = rect.left - tooltipRect.width - padding;
            break;
        default:
            top = rect.bottom + padding + window.scrollY;
            left = rect.left;
    }

    // Ensure tooltip stays within viewport
    const maxLeft = window.innerWidth - tooltipRect.width - 20;
    const maxTop = window.innerHeight - tooltipRect.height - 20;

    left = Math.max(20, Math.min(left, maxLeft));
    top = Math.max(20, Math.min(top, maxTop));

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
}

// Handle window resize
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        if (!document.getElementById('wizardOverlay').classList.contains('hidden')) {
            showWizardStep(currentWizardStep);
        }
    }, 250);
});

// Initialize wizard when DOM is ready
document.addEventListener('DOMContentLoaded', initWizard);
