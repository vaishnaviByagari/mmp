// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA1XsqAgQqoLbxRIHoa8pl-oGGY6Ws331s",
    authDomain: "blood-1f0c6.firebaseapp.com",
    projectId: "blood-1f0c6",
    storageBucket: "blood-1f0c6.firebasestorage.app",
    messagingSenderId: "578659546174",
    appId: "1:578659546174:web:8940c5277d3d4a50428d6f",
    measurementId: "G-8SF0CSEB24"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;
let resultsData = null;

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loadResults();
    } else {
        window.location.href = 'login.html';
    }
});

// Load results from sessionStorage
function loadResults() {
    const storedData = sessionStorage.getItem('nearestBanks');
    
    if (!storedData) {
        // No data found, redirect to dashboard
        window.location.href = 'dashboard.html';
        return;
    }

    resultsData = JSON.parse(storedData);
    displayResults();
}

// Display results
function displayResults() {
    // Display request info
    const requestInfo = document.getElementById('requestInfo');
    requestInfo.innerHTML = `
        <div class="info-item">
            <div class="info-label">Blood Group Required</div>
            <div class="info-value">
                <span class="blood-group">${resultsData.bloodGroup}</span>
            </div>
        </div>
        <div class="info-item">
            <div class="info-label">Units Required</div>
            <div class="info-value">${resultsData.unitsRequired} Units</div>
        </div>
        <div class="info-item">
            <div class="info-label">Hospital Location</div>
            <div class="info-value" style="font-size: 13px; line-height: 1.4;">
                ${resultsData.hospital.displayAddress || resultsData.hospital.address}
            </div>
        </div>
    `;

    // Display blood banks
    const banksGrid = document.getElementById('banksGrid');
    const noResults = document.getElementById('noResults');
    const resultsCount = document.getElementById('resultsCount');

    if (!resultsData.bloodBanks || resultsData.bloodBanks.length === 0) {
        banksGrid.style.display = 'none';
        noResults.style.display = 'block';
        resultsCount.textContent = '0 Found';
        return;
    }

    resultsCount.textContent = `${resultsData.bloodBanks.length} Found`;
    
    banksGrid.innerHTML = resultsData.bloodBanks.map((bank, index) => {
        const availableUnits = bank.inventory[resultsData.bloodGroup] || 0;
        
        return `
            <div class="bank-card">
                <div class="bank-header">
                    <div class="bank-rank">#${index + 1}</div>
                    <div class="bank-info">
                        <div class="bank-name">${bank.name}</div>
                        <div class="bank-address">📍 ${bank.address}</div>
                    </div>
                    <div class="distance-badge">
                        📍 ${bank.distance} km
                    </div>
                </div>

                <div class="bank-details">
                    <div class="detail-item">
                        <div class="detail-label">Available Units</div>
                        <div class="detail-value units-available">
                            ${availableUnits} Units
                        </div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Contact</div>
                        <div class="detail-value" style="font-size: 13px;">
                            ${bank.contact || 'N/A'}
                        </div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Email</div>
                        <div class="detail-value" style="font-size: 13px;">
                            ${bank.email || 'N/A'}
                        </div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Status</div>
                        <div class="detail-value" style="color: #10b981;">
                            ✓ Active
                        </div>
                    </div>
                </div>

                <div class="bank-actions">
                    <button class="btn btn-primary" onclick="sendRequest('${bank.id}', '${bank.name}')">
                        📤 Send Request
                    </button>
                    <button class="btn btn-secondary" onclick="viewDetails('${bank.id}')">
                        ℹ️ Details
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Send request to blood bank
window.sendRequest = async function(bankId, bankName) {
    if (!confirm(`Send blood request to ${bankName}?`)) {
        return;
    }

    try {
        // Update the request in Firestore to link it with this blood bank
        const requestRef = doc(db, 'bloodRequests', resultsData.requestId);
        await updateDoc(requestRef, {
            selectedBankId: bankId,
            selectedBankName: bankName,
            status: 'Sent to Blood Bank',
            sentAt: new Date().toISOString()
        });

        showToast(`✅ Request sent to ${bankName} successfully!`);
        
        // Redirect to dashboard after delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);

    } catch (error) {
        console.error('Error sending request:', error);
        showToast('❌ Error sending request: ' + error.message, 'error');
    }
}

// View blood bank details
window.viewDetails = function(bankId) {
    const bank = resultsData.bloodBanks.find(b => b.id === bankId);
    if (!bank) return;

    alert(`Blood Bank Details:\n\nName: ${bank.name}\nAddress: ${bank.address}\nDistance: ${bank.distance} km\nContact: ${bank.contact || 'N/A'}\nEmail: ${bank.email || 'N/A'}\n\nInventory:\n${Object.entries(bank.inventory).map(([type, units]) => `${type}: ${units} units`).join('\n')}`);
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${type === 'success' ? '#22c55e' : '#e11d48'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-size: 14px;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
