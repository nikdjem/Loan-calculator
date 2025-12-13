function calculateLoan() {
    // Get input values
    const loanAmount = parseFloat(document.getElementById('loanAmount').value);
    const annualRate = parseFloat(document.getElementById('interestRate').value);
    const numMonths = parseInt(document.getElementById('numMonths').value);
    
    // Validate inputs
    if (isNaN(loanAmount) || loanAmount <= 0) {
        alert('Please enter a valid loan amount');
        return;
    }
    
    if (isNaN(annualRate) || annualRate < 0) {
        alert('Please enter a valid interest rate');
        return;
    }
    
    if (isNaN(numMonths) || numMonths <= 0) {
        alert('Please enter a valid number of months');
        return;
    }
    
    // Calculate monthly interest rate
    const monthlyRate = annualRate / 100 / 12;
    
    // Calculate monthly payment using the standard loan formula
    // M = P * [r(1+r)^n] / [(1+r)^n - 1]
    let monthlyPayment;
    if (monthlyRate === 0) {
        // If no interest, simply divide loan by months
        monthlyPayment = loanAmount / numMonths;
    } else {
        const numerator = monthlyRate * Math.pow(1 + monthlyRate, numMonths);
        const denominator = Math.pow(1 + monthlyRate, numMonths) - 1;
        monthlyPayment = loanAmount * (numerator / denominator);
    }
    
    // Update summary
    document.getElementById('monthlyPayment').textContent = formatCurrency(monthlyPayment);
    const totalAmount = monthlyPayment * numMonths;
    document.getElementById('totalAmount').textContent = formatCurrency(totalAmount);
    document.getElementById('totalInterest').textContent = formatCurrency(totalAmount - loanAmount);
    
    // Generate repayment schedule
    generateSchedule(loanAmount, monthlyRate, monthlyPayment, numMonths);
    
    // Show schedule section
    document.getElementById('scheduleSection').classList.add('visible');
}

function generateSchedule(loanAmount, monthlyRate, monthlyPayment, numMonths) {
    const scheduleBody = document.getElementById('scheduleBody');
    scheduleBody.innerHTML = '';
    
    let remainingBalance = loanAmount;
    let totalPrincipal = 0;
    let totalInterest = 0;
    
    for (let month = 1; month <= numMonths; month++) {
        let interestPayment;
        let principalPayment;
        
        if (monthlyRate === 0) {
            // No interest case
            interestPayment = 0;
            principalPayment = monthlyPayment;
        } else {
            interestPayment = remainingBalance * monthlyRate;
            principalPayment = monthlyPayment - interestPayment;
        }
        
        remainingBalance -= principalPayment;
        
        // Round to avoid floating point errors
        let actualPayment = monthlyPayment;
        if (month === numMonths) {
            // Capture remaining balance before setting to 0, then adjust principal payment
            const balanceAdjustment = remainingBalance;
            remainingBalance = 0;
            principalPayment += balanceAdjustment;
            // Final payment may differ slightly due to rounding adjustments
            actualPayment = principalPayment + interestPayment;
        }
        
        totalPrincipal += principalPayment;
        totalInterest += interestPayment;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${month}</td>
            <td class="currency">${formatCurrency(actualPayment)}</td>
            <td class="currency">${formatCurrency(principalPayment)}</td>
            <td class="currency">${formatCurrency(interestPayment)}</td>
            <td class="currency">${formatCurrency(Math.max(0, remainingBalance))}</td>
        `;
        scheduleBody.appendChild(row);
    }
    
    // Add totals row
    const totalPayment = totalPrincipal + totalInterest;
    const totalsRow = document.createElement('tr');
    totalsRow.innerHTML = `
        <td><strong>Total</strong></td>
        <td class="currency"><strong>${formatCurrency(totalPayment)}</strong></td>
        <td class="currency"><strong>${formatCurrency(totalPrincipal)}</strong></td>
        <td class="currency"><strong>${formatCurrency(totalInterest)}</strong></td>
        <td class="currency"><strong>€0.00</strong></td>
    `;
    scheduleBody.appendChild(totalsRow);
}

function formatCurrency(amount) {
    return '€' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Allow Enter key to trigger calculation
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculateLoan();
            }
        });
    });
});

