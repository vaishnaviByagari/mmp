// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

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

let currentUser = null;

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loadBloodBanks();
    } else {
        window.location.href = 'login.html';
    }
});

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

// Register blood bank form
const bloodBankForm = document.getElementById('bloodBankForm');
bloodBankForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = bloodBankForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Registering...';

    const inventory = {
        'A+': parseInt(document.getElementById('inv_A+').value) || 0,
        'A-': parseInt(document.getElementById('inv_A-').value) || 0,
        'B+': parseInt(document.getElementById('inv_B+').value) || 0,
        'B-': parseInt(document.getElementById('inv_B-').value) || 0,
        'O+': parseInt(document.getElementById('inv_O+').value) || 0,
        'O-': parseInt(document.getElementById('inv_O-').value) || 0,
        'AB+': parseInt(document.getElementById('inv_AB+').value) || 0,
        'AB-': parseInt(document.getElementById('inv_AB-').value) || 0
    };

    const bankData = {
        name: document.getElementById('bankName').value.trim(),
        address: document.getElementById('bankAddress').value.trim(),
        contact: document.getElementById('bankContact').value.trim(),
        email: document.getElementById('bankEmail').value.trim(),
        inventory: inventory
    };

    try {
        const response = await fetch('http://localhost:3000/api/bloodbanks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bankData)
        });

        const result = await response.json();

        if (result.success) {
            showToast('✅ Blood bank registered successfully!');
            bloodBankForm.reset();
            loadBloodBanks();
        } else {
            throw new Error(result.error || 'Failed to register blood bank');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ Error: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '🏥 Register Blood Bank';
    }
});

// Load blood banks
async function loadBloodBanks() {
    const banksList = document.getElementById('banksList');
    
    try {
        const response = await fetch('http://localhost:3000/api/bloodbanks');
        const result = await response.json();

        if (result.success && result.bloodBanks.length > 0) {
            banksList.innerHTML = result.bloodBanks.map(bank => `
                <div class="bank-item">
                    <div class="bank-header">
                        <div>
                            <div class="bank-name">${bank.name}</div>
                            <div class="bank-address">📍 ${bank.address}</div>
                            ${bank.latitude && bank.longitude ? 
                                `<div style="font-size: 11px; color: #888; margin-top: 5px;">
                                    Coordinates: ${bank.latitude.toFixed(4)}, ${bank.longitude.toFixed(4)}
                                </div>` : ''
                            }
                        </div>
                        <span class="status-badge ${bank.status === 'active' ? 'status-active' : 'status-inactive'}">
                            ${bank.status === 'active' ? '✓ Active' : '✗ Inactive'}
                        </span>
                    </div>
                    <div style="font-size: 13px; color: #666; margin-top: 8px;">
                        📞 ${bank.contact || 'N/A'} | 📧 ${bank.email || 'N/A'}
                    </div>
                    <div class="bank-inventory">
                        ${Object.entries(bank.inventory || {}).map(([type, units]) => 
                            `<span class="blood-badge">${type}: ${units}</span>`
                        ).join('')}
                    </div>
                </div>
            `).join('');
        } else {
            banksList.innerHTML = '<p style="text-align: center; color: #888;">No blood banks registered yet.</p>';
        }
    } catch (error) {
        console.error('Error loading blood banks:', error);
        banksList.innerHTML = '<p style="text-align: center; color: #e11d48;">Error loading blood banks</p>';
    }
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
