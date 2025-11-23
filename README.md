# 💰 Loan Calculator

A modern, responsive loan calculator web application that helps you calculate loan payments and view detailed repayment schedules. Built with HTML, CSS, and JavaScript.

## ✨ Features

- **Loan Payment Calculation**: Calculate monthly payments based on loan amount, interest rate, and loan term
- **Payment Summary**: View total amount paid and total interest at a glance
- **Detailed Repayment Schedule**: See a month-by-month breakdown of:
  - Monthly payment amount
  - Principal portion
  - Interest portion
  - Remaining balance
- **Modern UI**: Beautiful gradient design with responsive layout
- **Euro Currency Support**: All amounts displayed in euros (€)
- **Keyboard Support**: Press Enter in any input field to calculate

## 🚀 Technologies Used

- **HTML5**: Structure and markup
- **CSS3**: Styling with modern gradients and responsive design
- **JavaScript (ES6+)**: Loan calculation logic and dynamic content generation

## 📁 Project Structure

```
loan-calculator/
│
├── index.html      # Main HTML file
├── styles.css      # All CSS styling
├── script.js       # JavaScript functions and logic
├── .gitignore      # Git ignore file
└── README.md       # Project documentation
```

## 🎯 How to Use

1. **Open the Application**
   - Simply open `index.html` in any modern web browser
   - No installation or build process required

2. **Enter Loan Details**
   - **Loan Amount (€)**: Enter the total loan amount
   - **Annual Interest Rate (%)**: Enter the annual interest rate
   - **Number of Months**: Enter the loan term in months

3. **Calculate**
   - Click the "Calculate" button or press Enter
   - View the payment summary and detailed repayment schedule

## 📊 Calculation Formula

The calculator uses the standard loan payment formula:

```
M = P × [r(1+r)^n] / [(1+r)^n - 1]
```

Where:
- **M** = Monthly payment
- **P** = Principal (loan amount)
- **r** = Monthly interest rate (annual rate ÷ 12)
- **n** = Number of payments (months)

## 💻 Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)
- Opera (latest)

## 📱 Responsive Design

The calculator is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile devices

## 🎨 Features in Detail

### Payment Summary
- **Monthly Payment**: Fixed monthly payment amount
- **Total Amount Paid**: Sum of all payments over the loan term
- **Total Interest**: Total interest paid over the life of the loan

### Repayment Schedule
- Month-by-month breakdown of each payment
- Shows how much goes toward principal vs. interest
- Displays remaining balance after each payment
- Includes a totals row at the bottom

## 🔧 Customization

The project uses separate files for structure, styling, and functionality, making it easy to customize:

- **styles.css**: Modify colors, fonts, and layout
- **script.js**: Adjust calculation logic or add features
- **index.html**: Change the structure or add new elements

## 📝 License

This project is open source and available for educational purposes.

## 👤 Author

Created as part of the Vibe Coding Basics course.

---

**Note**: This calculator is for educational and estimation purposes. For actual loan decisions, consult with a financial advisor.

