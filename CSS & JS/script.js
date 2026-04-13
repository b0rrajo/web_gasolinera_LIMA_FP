const TOTAL_CAPACITY = 50000;
const MINIMUM_CAPACITY = TOTAL_CAPACITY * 0.10;
const PRICE_PER_LITER = 1.24;

let tankState = {
    currentLiters: TOTAL_CAPACITY,
    vehiclesRefueled: 0,
    totalAmount: 0,
    totalLitersSold: 0,
    refuelingHistory: []
};


function formatNumber(num, decimals = 2) {
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}


function getAvailableLiters() {
    return tankState.currentLiters - MINIMUM_CAPACITY;
}


function updateStatus() {
    const currentLiters = tankState.currentLiters;
    const percentage = (currentLiters / TOTAL_CAPACITY) * 100;
    const availableLiters = getAvailableLiters();

    document.getElementById('currentLiters').textContent = formatNumber(currentLiters, 0) + ' L';
    document.getElementById('availableLiters').textContent = formatNumber(Math.max(availableLiters, 0), 0) + ' L';
    document.getElementById('percentageLiters').textContent = formatNumber(percentage, 1) + '%';
    document.getElementById('remainingLiters').textContent = formatNumber(currentLiters, 0);

    const refuelBtn = document.getElementById('refuelBtn');
    if (currentLiters <= MINIMUM_CAPACITY) {
        refuelBtn.disabled = true;
        refuelBtn.textContent = 'CERRADO - Minimo de seguridad';
    } else {
        refuelBtn.disabled = false;
        refuelBtn.textContent = 'Repostar';
    }
}


function updateSummary() {
    document.getElementById('vehiclesCount').textContent = tankState.vehiclesRefueled;
    document.getElementById('totalAmount').textContent = formatNumber(tankState.totalAmount, 2) + ' €';
    document.getElementById('litersSold').textContent = formatNumber(tankState.totalLitersSold, 0) + ' L';

    const averageAmount = tankState.vehiclesRefueled > 0 
        ? tankState.totalAmount / tankState.vehiclesRefueled 
        : 0;
    document.getElementById('averageAmount').textContent = formatNumber(averageAmount, 2) + ' €';

    const minimumLiters = MINIMUM_CAPACITY;
    const currentLiters = tankState.currentLiters;
    const aboveMinimum = currentLiters - minimumLiters;
    const percentageAboveMin = (aboveMinimum / minimumLiters) * 100;
    
    document.getElementById('percentageAboveMin').textContent = formatNumber(percentageAboveMin, 1) + '%';
}


function refuelVehicle() {
    const amountInput = document.getElementById('amountInput');
    const messageDiv = document.getElementById('refuelMessage');
    const amount = parseFloat(amountInput.value);

    messageDiv.className = 'message';
    messageDiv.textContent = '';

    if (isNaN(amount) || amount <= 0) {
        showMessage('ERROR: Ingresa un importe válido', 'error');
        return;
    }

    const requestedLiters = amount / PRICE_PER_LITER;
    const availableLiters = getAvailableLiters();

    if (requestedLiters > availableLiters) {
        const maxLiters = availableLiters;
        const maxAmount = maxLiters * PRICE_PER_LITER;

        if (maxLiters <= 0) {
            showMessage('ERROR: El deposito ha alcanzado el minimo de seguridad (10%)\nNo hay combustible disponible.', 'error');
            return;
        }

        const warning = `ADVERTENCIA: Solo hay ${formatNumber(maxLiters, 2)} L disponibles\nImporte maximo: ${formatNumber(maxAmount, 2)} €\n\nCambia el importe a ${formatNumber(maxAmount, 2)} € si deseas repostar todo lo disponible.`;
        showMessage(warning, 'warning');
        amountInput.value = maxAmount.toFixed(2);
        return;
    }


    tankState.currentLiters -= requestedLiters;
    tankState.vehiclesRefueled++;
    tankState.totalAmount += amount;
    tankState.totalLitersSold += requestedLiters;

    tankState.refuelingHistory.push({
        amount: amount,
        liters: requestedLiters,
        timestamp: new Date().toLocaleTimeString('es-ES')
    });

    const successMessage = `REPOSTAJE EXITOSO
Vehiculo #${tankState.vehiclesRefueled}
Importe: ${formatNumber(amount, 2)} €
Litros: ${formatNumber(requestedLiters, 2)} L
Hora: ${new Date().toLocaleTimeString('es-ES')}`;

    showMessage(successMessage, 'success');

    amountInput.value = '';
    updateStatus();
    updateSummary();
}


function showMessage(text, type) {
    const messageDiv = document.getElementById('refuelMessage');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;

    if (type === 'success') {
        setTimeout(() => {
            messageDiv.className = 'message';
            messageDiv.textContent = '';
        }, 5000);
    }
}

function resetDay() {
    console.log('resetDay function called');
    closeResumenModal();
    
    tankState = {
        currentLiters: TOTAL_CAPACITY,
        vehiclesRefueled: 0,
        totalAmount: 0,
        totalLitersSold: 0,
        refuelingHistory: []
    };

    document.getElementById('amountInput').value = '';
    document.getElementById('refuelMessage').className = 'message';
    document.getElementById('refuelMessage').textContent = '';

    updateStatus();
    updateSummary();


    alert('Dia reiniciado correctamente. El deposito vuelve a su capacidad total de 50.000 L');
    

    switchMenu('estado');
}

function showResumenModal() {

    const averageAmount = tankState.vehiclesRefueled > 0 
        ? tankState.totalAmount / tankState.vehiclesRefueled 
        : 0;
    
    const percentageDeposit = (tankState.currentLiters / TOTAL_CAPACITY) * 100;
    const percentageAboveMin = ((tankState.currentLiters - MINIMUM_CAPACITY) / MINIMUM_CAPACITY) * 100;

    document.getElementById('modalVehiclesCount').textContent = tankState.vehiclesRefueled;
    document.getElementById('modalTotalAmount').textContent = formatNumber(tankState.totalAmount, 2) + ' €';
    document.getElementById('modalAverageAmount').textContent = formatNumber(averageAmount, 2) + ' €';
    document.getElementById('modalLitersSold').textContent = formatNumber(tankState.totalLitersSold, 0) + ' L';
    document.getElementById('modalRemainingLiters').textContent = formatNumber(tankState.currentLiters, 0) + ' L';
    document.getElementById('modalPercentageDeposit').textContent = formatNumber(percentageDeposit, 1) + '%';
    document.getElementById('modalPercentageAboveMin').textContent = formatNumber(percentageAboveMin, 1) + '%';


    document.getElementById('modalResumen').classList.add('active');
}


function closeResumenModal() {
    document.getElementById('modalResumen').classList.remove('active');
}


document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('refuelBtn').addEventListener('click', refuelVehicle);
    document.getElementById('resetBtn').addEventListener('click', resetDay);
    document.getElementById('closeBtn').addEventListener('click', showResumenModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeResumenModal);
    
    document.getElementById('amountInput').addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            refuelVehicle();
        }
    });


    const menuLinks = document.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const menuName = this.getAttribute('data-menu');
            switchMenu(menuName);
        });
    });

    updateStatus();
    updateSummary();
});

function switchMenu(menuName) {

    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });

    document.getElementById(menuName).classList.add('active');

    const menuLinks = document.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-menu') === menuName) {
            link.classList.add('active');
        }
    });
}
