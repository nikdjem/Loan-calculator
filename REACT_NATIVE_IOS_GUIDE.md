# 📱 React Native iOS Development Guide
## Converting Loan Calculator Web App to iOS

This guide will walk you through converting your HTML/CSS/JavaScript loan calculator into a fully functional iOS application using React Native.

---

## 📋 Prerequisites

### Required Software

1. **macOS** (Required for iOS development)
   - macOS 10.15 (Catalina) or later
   - iOS development cannot be done on Windows/Linux

2. **Node.js** (v14 or later)
   ```bash
   # Check if installed
   node --version
   
   # Download from: https://nodejs.org/
   ```

3. **Xcode** (Latest version from Mac App Store)
   - Includes iOS Simulator
   - Includes command-line tools
   - Free to download

4. **CocoaPods** (iOS dependency manager)
   ```bash
   # Install using Ruby (comes with macOS)
   sudo gem install cocoapods
   ```

5. **Watchman** (File watching service)
   ```bash
   # Install via Homebrew
   brew install watchman
   ```

6. **React Native CLI** or **Expo CLI**
   ```bash
   # Option 1: React Native CLI (more control)
   npm install -g react-native-cli
   
   # Option 2: Expo CLI (easier, recommended for beginners)
   npm install -g expo-cli
   ```

---

## 🚀 Step-by-Step Development Process

### Step 1: Choose Your Approach

**Option A: Expo (Recommended for Beginners)**
- ✅ Faster setup
- ✅ No need to configure Xcode manually
- ✅ Easy testing with Expo Go app
- ❌ Limited native module access

**Option B: React Native CLI**
- ✅ Full native module access
- ✅ More control over native code
- ❌ More complex setup
- ❌ Requires Xcode configuration

**For this project, we'll use Expo for simplicity.**

---

### Step 2: Create New React Native Project

```bash
# Navigate to your projects directory
cd ~/Projects

# Create new Expo project
npx create-expo-app LoanCalculator --template blank

# Navigate into project
cd LoanCalculator

# Install additional dependencies
npm install react-native-linear-gradient
npm install @react-native-async-storage/async-storage
```

---

### Step 3: Project Structure

Create the following folder structure:

```
LoanCalculator/
├── App.js                 # Main app component
├── components/
│   ├── LoanInputForm.js   # Input form component
│   ├── PaymentSummary.js  # Summary display component
│   └── RepaymentSchedule.js # Schedule table component
├── utils/
│   ├── calculations.js    # Loan calculation functions
│   └── formatters.js     # Currency formatting
├── styles/
│   └── styles.js         # Shared styles
└── package.json
```

---

### Step 4: Convert Calculation Logic

**File: `utils/calculations.js`**

You can reuse most of your existing JavaScript code! React Native uses JavaScript, so the calculation logic transfers almost directly.

```javascript
export function calculateLoan(loanAmount, annualRate, numMonths) {
  // Validate inputs
  if (!loanAmount || loanAmount <= 0) {
    throw new Error('Please enter a valid loan amount');
  }
  
  if (annualRate < 0) {
    throw new Error('Please enter a valid interest rate');
  }
  
  if (!numMonths || numMonths <= 0) {
    throw new Error('Please enter a valid number of months');
  }
  
  // Calculate monthly interest rate
  const monthlyRate = annualRate / 100 / 12;
  
  // Calculate monthly payment
  let monthlyPayment;
  if (monthlyRate === 0) {
    monthlyPayment = loanAmount / numMonths;
  } else {
    const numerator = monthlyRate * Math.pow(1 + monthlyRate, numMonths);
    const denominator = Math.pow(1 + monthlyRate, numMonths) - 1;
    monthlyPayment = loanAmount * (numerator / denominator);
  }
  
  const scheduleData = generateSchedule(loanAmount, monthlyRate, monthlyPayment, numMonths);
  
  return {
    monthlyPayment,
    totalAmount: scheduleData.totalPayment,
    totalInterest: scheduleData.totalInterest,
    schedule: scheduleData.schedule,
    totalPrincipal: scheduleData.totalPrincipal
  };
}

export function generateSchedule(loanAmount, monthlyRate, monthlyPayment, numMonths) {
  const schedule = [];
  let remainingBalance = loanAmount;
  let totalPrincipal = 0;
  let totalInterest = 0;
  
  for (let month = 1; month <= numMonths; month++) {
    let interestPayment;
    let principalPayment;
    
    if (monthlyRate === 0) {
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
    
    schedule.push({
      month,
      payment: actualPayment,
      principal: principalPayment,
      interest: interestPayment,
      balance: Math.max(0, remainingBalance)
    });
  }
  
  return {
    schedule,
    totalPayment: totalPrincipal + totalInterest,
    totalPrincipal,
    totalInterest
  };
}
```

**File: `utils/formatters.js`**

```javascript
export function formatCurrency(amount) {
  return '€' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
```

---

### Step 5: Create Input Form Component

**File: `components/LoanInputForm.js`**

```javascript
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function LoanInputForm({ onCalculate }) {
  const [loanAmount, setLoanAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [numMonths, setNumMonths] = useState('');

  const handleCalculate = () => {
    const amount = parseFloat(loanAmount);
    const rate = parseFloat(interestRate);
    const months = parseInt(numMonths);

    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid loan amount');
      return;
    }

    if (rate < 0 || isNaN(rate)) {
      Alert.alert('Error', 'Please enter a valid interest rate');
      return;
    }

    if (!months || months <= 0) {
      Alert.alert('Error', 'Please enter a valid number of months');
      return;
    }

    onCalculate(amount, rate, months);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Loan Amount (€)</Text>
      <TextInput
        style={styles.input}
        value={loanAmount}
        onChangeText={setLoanAmount}
        placeholder="Enter loan amount"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Annual Interest Rate (%)</Text>
      <TextInput
        style={styles.input}
        value={interestRate}
        onChangeText={setInterestRate}
        placeholder="Enter interest rate"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Number of Months</Text>
      <TextInput
        style={styles.input}
        value={numMonths}
        onChangeText={setNumMonths}
        placeholder="Enter number of months"
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.button} onPress={handleCalculate}>
        <Text style={styles.buttonText}>Calculate</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#667eea',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
```

---

### Step 6: Create Payment Summary Component

**File: `components/PaymentSummary.js`**

```javascript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/formatters';

export default function PaymentSummary({ monthlyPayment, totalAmount, totalInterest }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Summary</Text>
      
      <View style={styles.item}>
        <Text style={styles.label}>Monthly Payment:</Text>
        <Text style={styles.value}>{formatCurrency(monthlyPayment)}</Text>
      </View>
      
      <View style={styles.item}>
        <Text style={styles.label}>Total Amount Paid:</Text>
        <Text style={styles.value}>{formatCurrency(totalAmount)}</Text>
      </View>
      
      <View style={styles.item}>
        <Text style={styles.label}>Total Interest:</Text>
        <Text style={styles.value}>{formatCurrency(totalInterest)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    padding: 25,
    borderRadius: 12,
    margin: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  label: {
    fontWeight: '600',
    color: '#555',
  },
  value: {
    fontWeight: '700',
    color: '#667eea',
    fontSize: 18,
  },
});
```

---

### Step 7: Create Repayment Schedule Component

**File: `components/RepaymentSchedule.js`**

```javascript
import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/formatters';

export default function RepaymentSchedule({ schedule, totalPayment, totalPrincipal, totalInterest }) {
  const renderHeader = () => (
    <View style={styles.headerRow}>
      <Text style={styles.headerText}>Month</Text>
      <Text style={[styles.headerText, styles.center]}>Payment</Text>
      <Text style={[styles.headerText, styles.center]}>Principal</Text>
      <Text style={[styles.headerText, styles.center]}>Interest</Text>
      <Text style={[styles.headerText, styles.center]}>Balance</Text>
    </View>
  );

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.month}</Text>
      <Text style={[styles.cell, styles.center]}>{formatCurrency(item.payment)}</Text>
      <Text style={[styles.cell, styles.center]}>{formatCurrency(item.principal)}</Text>
      <Text style={[styles.cell, styles.center]}>{formatCurrency(item.interest)}</Text>
      <Text style={[styles.cell, styles.center]}>{formatCurrency(item.balance)}</Text>
    </View>
  );

  const renderFooter = () => (
    <View style={[styles.row, styles.footerRow]}>
      <Text style={[styles.cell, styles.footerText]}>Total</Text>
      <Text style={[styles.cell, styles.center, styles.footerText]}>
        {formatCurrency(totalPayment)}
      </Text>
      <Text style={[styles.cell, styles.center, styles.footerText]}>
        {formatCurrency(totalPrincipal)}
      </Text>
      <Text style={[styles.cell, styles.center, styles.footerText]}>
        {formatCurrency(totalInterest)}
      </Text>
      <Text style={[styles.cell, styles.center, styles.footerText]}>€0.00</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Repayment Schedule</Text>
      {renderHeader()}
      <FlatList
        data={schedule}
        renderItem={renderItem}
        keyExtractor={(item) => item.month.toString()}
        ListFooterComponent={renderFooter}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#667eea',
    padding: 15,
    borderRadius: 8,
  },
  headerText: {
    flex: 1,
    color: 'white',
    fontWeight: '600',
  },
  center: {
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cell: {
    flex: 1,
    fontSize: 14,
  },
  footerRow: {
    backgroundColor: '#e8f5e9',
    fontWeight: '600',
  },
  footerText: {
    fontWeight: '600',
  },
  list: {
    maxHeight: 400,
  },
});
```

---

### Step 8: Create Main App Component

**File: `App.js`**

```javascript
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LoanInputForm from './components/LoanInputForm';
import PaymentSummary from './components/PaymentSummary';
import RepaymentSchedule from './components/RepaymentSchedule';
import { calculateLoan } from './utils/calculations';

export default function App() {
  const [result, setResult] = useState(null);

  const handleCalculate = (loanAmount, interestRate, numMonths) => {
    try {
      const calculation = calculateLoan(loanAmount, interestRate, numMonths);
      setResult(calculation);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.title}>💰 Loan Calculator</Text>
            
            <LoanInputForm onCalculate={handleCalculate} />
            
            {result && (
              <>
                <PaymentSummary
                  monthlyPayment={result.monthlyPayment}
                  totalAmount={result.totalAmount}
                  totalInterest={result.totalInterest}
                />
                
                <RepaymentSchedule
                  schedule={result.schedule}
                  totalPayment={result.totalAmount}
                  totalPrincipal={result.totalPrincipal}
                  totalInterest={result.totalInterest}
                />
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
});
```

---

### Step 9: Install Required Packages

Update your `package.json` dependencies:

```json
{
  "dependencies": {
    "expo": "~49.0.0",
    "expo-linear-gradient": "~12.3.0",
    "react": "18.2.0",
    "react-native": "0.72.0"
  }
}
```

Then run:
```bash
npm install
```

---

### Step 10: Run the App

**For iOS Simulator:**
```bash
# Start Expo development server
npx expo start

# Press 'i' to open iOS simulator
# Or scan QR code with Expo Go app on your iPhone
```

**For Physical Device:**
1. Install Expo Go app from App Store
2. Run `npx expo start`
3. Scan QR code with Expo Go app

---

## 🎨 Key Differences from Web to React Native

### 1. **No CSS - Use StyleSheet API**
```javascript
// Web (CSS)
.button { background-color: blue; }

// React Native
const styles = StyleSheet.create({
  button: { backgroundColor: 'blue' }
});
```

### 2. **Different Components**
- `<div>` → `<View>`
- `<p>`, `<span>` → `<Text>`
- `<input>` → `<TextInput>`
- `<button>` → `<TouchableOpacity>` or `<Button>`
- `<table>` → `<FlatList>` or custom layout

### 3. **Flexbox by Default**
- All layouts use Flexbox
- `display: flex` is default
- No `float`, `position: absolute` works differently

### 4. **No DOM**
- No `document.getElementById()`
- Use React state and props
- Use `useState` and `useEffect` hooks

---

## 📱 Testing on iOS

### iOS Simulator
1. Open Xcode
2. Go to Xcode → Open Developer Tool → Simulator
3. Choose iPhone model (iPhone 14 Pro recommended)
4. Run `npx expo start` and press 'i'

### Physical Device
1. Connect iPhone via USB
2. Trust computer on iPhone
3. Run `npx expo start`
4. Scan QR code with Expo Go app

---

## 🚀 Building for Production

### Using Expo Build Service (EAS Build)
```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build for iOS
eas build --platform ios
```

### Manual Build (React Native CLI)
```bash
# Navigate to ios folder
cd ios

# Install pods
pod install

# Build in Xcode
open LoanCalculator.xcworkspace
# Then: Product → Archive
```

---

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native StyleSheet Guide](https://reactnative.dev/docs/style)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/ios)

---

## ✅ Checklist

- [ ] Development environment set up
- [ ] Project created and dependencies installed
- [ ] Calculation logic ported
- [ ] UI components created
- [ ] Styling converted to StyleSheet
- [ ] Tested on iOS Simulator
- [ ] Tested on physical device
- [ ] Performance optimized
- [ ] Ready for App Store submission

---

**Note**: This guide assumes you're using Expo. For React Native CLI, some steps will differ, particularly in project setup and native module configuration.

