// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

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
let currentStep = 1;
let donorType = "";
let selectedBloodGroup = "";
let formData = {};

const STEPS = [
    { label: "Who are you?", icon: "🫀" },
    { label: "Basic Info", icon: "📋" },
    { label: "Location", icon: "📍" },
    { label: "Final Details", icon: "✅" },
];

const HINTS = [
    "Select your donor type to get started.",
    "All info is kept private & secure.",
    "We use location to find nearby requests.",
    "Complete your registration.",
];

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        console.log('User logged in:', user.email);
    } else {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
    }
});

// Build sidebar
function buildSidebar() {
    const list = document.getElementById("stepList");
    list.innerHTML = "";
    
    STEPS.forEach((s, i) => {
        const n = i + 1;
        const state = currentStep > n ? "done" : currentStep === n ? "active" : "upcoming";
        
        const item = document.createElement("div");
        item.className = `step-item ${state === "active" ? "active" : state === "upcoming" ? "upcoming" : ""}`;
        item.innerHTML = `
            <div class="step-circle ${state}">${state === "done" ? "✓" : n}</div>
            <div>
                <div class="step-label">${s.label}</div>
                <div class="step-sub">${s.icon} Step ${n} of ${STEPS.length}</div>
            </div>
            ${i < STEPS.length - 1 ? `<div class="step-connector ${state === "done" ? "done" : ""}"></div>` : ""}
        `;
        list.appendChild(item);
    });
    
    document.getElementById("sidebarHint").textContent = HINTS[currentStep - 1];
}

// Step navigation
window.goStep = function(n) {
    if (n < 1 || n > 4) return;
    
    // Validate before moving forward
    if (n > currentStep && !validateCurrentStep()) {
        return;
    }
    
    document.querySelectorAll(".step-panel").forEach(p => p.classList.remove("active"));
    document.getElementById(`panel-${n}`).classList.add("active");
    
    const content = document.getElementById("stepContent");
    content.style.animation = "none";
    requestAnimationFrame(() => { content.style.animation = "fadeUp 0.35s ease forwards"; });
    
    currentStep = n;
    document.getElementById("progressFill").style.width = `${(n / 4) * 100}%`;
    
    // Load appropriate form for step 2
    if (n === 2 && donorType) {
        loadStep2Form();
    }
    
    // Load final form for step 4
    if (n === 4 && donorType) {
        loadStep4Form();
    }
    
    buildSidebar();
}

// Validate current step
function validateCurrentStep() {
    if (currentStep === 1 && !donorType) {
        showToast("Please select a donor type", "error");
        return false;
    }
    return true;
}

// Type selection
window.selectType = function(card) {
    document.querySelectorAll(".type-card").forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    donorType = card.dataset.type;
    document.getElementById("nextBtn1").classList.remove("disabled");
}

// Load Step 2 form based on type
function loadStep2Form() {
    const container = document.getElementById("formContainer");
    
    const forms = {
        individual: `
            <div class="form-grid">
                <div class="form-group full">
                    <label class="field-label">Full Name</label>
                    <input type="text" id="fullName" placeholder="e.g. Priya Sharma" required />
                </div>
                <div class="form-group">
                    <label class="field-label">Age</label>
                    <input type="number" id="age" placeholder="25" min="18" max="65" />
                </div>
                <div class="form-group">
                    <label class="field-label">Gender</label>
                    <select id="gender">
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                    </select>
                </div>
                <div class="form-group full">
                    <label class="field-label">Blood Group</label>
                    <select id="bloodGroup">
                        <option>A+</option><option>A-</option>
                        <option>B+</option><option>B-</option>
                        <option>O+</option><option>O-</option>
                        <option>AB+</option><option>AB-</option>
                    </select>
                </div>
                <div class="form-group full">
                    <label class="field-label">Phone Number</label>
                    <input type="tel" id="phone" placeholder="+91 98765 43210" />
                </div>
            </div>
        `,
        hospital: `
            <div class="form-grid">
                <div class="form-group full">
                    <label class="field-label">Hospital Name</label>
                    <input type="text" id="hospitalName" placeholder="Apollo Hospitals" required />
                </div>
                <div class="form-group">
                    <label class="field-label">Hospital ID / Licence</label>
                    <input type="text" id="hospitalId" placeholder="LIC-XXXXX" />
                </div>
                <div class="form-group">
                    <label class="field-label">Type</label>
                    <select id="hospitalType">
                        <option>Private</option>
                        <option>Government</option>
                        <option>Multi-specialty</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="field-label">Contact Number</label>
                    <input type="tel" id="phone" placeholder="+91 XXXXX XXXXX" />
                </div>
                <div class="form-group">
                    <label class="field-label">Official Email</label>
                    <input type="email" id="email" placeholder="admin@hospital.com" />
                </div>
                <div class="form-group">
                    <label class="field-label">Blood Group (Primary)</label>
                    <select id="bloodGroup">
                        <option>A+</option><option>A-</option>
                        <option>B+</option><option>B-</option>
                        <option>O+</option><option>O-</option>
                        <option>AB+</option><option>AB-</option>
                    </select>
                </div>
            </div>
        `,
        bloodbank: `
            <div class="form-grid">
                <div class="form-group full">
                    <label class="field-label">Blood Bank Name</label>
                    <input type="text" id="bloodBankName" placeholder="Blood Bank Name" required />
                </div>
                <div class="form-group">
                    <label class="field-label">Registration / Licence No.</label>
                    <input type="text" id="licenseNo" placeholder="REG-XXXXX" />
                </div>
                <div class="form-group">
                    <label class="field-label">Organisation Type</label>
                    <select id="orgType">
                        <option>Government</option>
                        <option>Private</option>
                        <option>NGO</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="field-label">Contact Person</label>
                    <input type="text" id="contactPerson" placeholder="Full Name" />
                </div>
                <div class="form-group">
                    <label class="field-label">Phone Number</label>
                    <input type="tel" id="phone" placeholder="+91 XXXXX XXXXX" />
                </div>
                <div class="form-group">
                    <label class="field-label">Blood Group (Primary)</label>
                    <select id="bloodGroup">
                        <option>A+</option><option>A-</option>
                        <option>B+</option><option>B-</option>
                        <option>O+</option><option>O-</option>
                        <option>AB+</option><option>AB-</option>
                    </select>
                </div>
            </div>
        `,
        society: `
            <div class="form-grid">
                <div class="form-group full">
                    <label class="field-label">Organisation Name</label>
                    <input type="text" id="orgName" placeholder="Society / NGO Name" required />
                </div>
                <div class="form-group">
                    <label class="field-label">Registration Number</label>
                    <input type="text" id="regNumber" placeholder="REG-XXXXX" />
                </div>
                <div class="form-group">
                    <label class="field-label">Contact Person</label>
                    <input type="text" id="contactPerson" placeholder="Name" />
                </div>
                <div class="form-group">
                    <label class="field-label">Phone Number</label>
                    <input type="tel" id="phone" placeholder="+91 XXXXX" />
                </div>
                <div class="form-group full">
                    <label class="field-label">Email</label>
                    <input type="email" id="email" placeholder="org@email.com" />
                </div>
                <div class="form-group">
                    <label class="field-label">Blood Group (Primary)</label>
                    <select id="bloodGroup">
                        <option>A+</option><option>A-</option>
                        <option>B+</option><option>B-</option>
                        <option>O+</option><option>O-</option>
                        <option>AB+</option><option>AB-</option>
                    </select>
                </div>
            </div>
        `
    };
    
    container.innerHTML = forms[donorType] || "";
}

// Load Step 4 form
function loadStep4Form() {
    const container = document.getElementById("finalFormContainer");
    container.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="field-label">Eligibility Status</label>
                <select id="eligibility">
                    <option value="Eligible">Eligible</option>
                    <option value="Deferred">Temporarily Deferred</option>
                    <option value="Ineligible">Ineligible</option>
                </select>
            </div>
        </div>
    `;
}

// Distance calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
}

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

// Submit form
window.submitForm = async function() {
    if (!currentUser) {
        showToast("Please login first", "error");
        return;
    }
    
    // Collect all form data
    const donorData = {
        userId: currentUser.uid,
        source: donorType === 'individual' ? 'Individual' : 
                donorType === 'hospital' ? 'Hospital' :
                donorType === 'bloodbank' ? 'Blood Bank' : 'Organization',
        name: document.getElementById('fullName')?.value || 
              document.getElementById('hospitalName')?.value ||
              document.getElementById('bloodBankName')?.value ||
              document.getElementById('orgName')?.value || '',
        bloodType: document.getElementById('bloodGroup')?.value || 'A+',
        location: `${document.getElementById('fullAddress')?.value || ''}, ${document.getElementById('city')?.value || ''}, ${document.getElementById('state')?.value || ''}`,
        contact: document.getElementById('phone')?.value || '',
        eligibility: document.getElementById('eligibility')?.value || 'Eligible',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    try {
        // Geocode if Blood Bank
        if (donorData.source === 'Blood Bank' && donorData.location) {
            const geoStatus = document.getElementById('geoStatus');
            geoStatus.textContent = '🌍 Geocoding address...';
            
            try {
                const response = await fetch('http://localhost:3000/api/bloodbanks/find-nearest', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        hospitalAddress: donorData.location,
                        bloodGroup: 'A+',
                        unitsRequired: 1,
                        limit: 1
                    })
                });
                
                const result = await response.json();
                if (result.success && result.hospital) {
                    donorData.latitude = result.hospital.latitude;
                    donorData.longitude = result.hospital.longitude;
                    donorData.displayAddress = result.hospital.displayAddress;
                    geoStatus.textContent = '✅ Location geocoded successfully!';
                }
            } catch (geoError) {
                console.warn('Geocoding failed:', geoError);
                geoStatus.textContent = '⚠️ Geocoding failed, continuing without coordinates';
            }
        }
        
        // Save to Firestore
        const docRef = await addDoc(collection(db, 'donors'), donorData);
        
        // Log activity
        await addDoc(collection(db, 'activity'), {
            type: 'donor_added',
            userId: currentUser.uid,
            donorId: docRef.id,
            message: `New ${donorData.source} registered: ${donorData.name}${donorData.latitude ? ' with location' : ''}`,
            timestamp: new Date().toISOString()
        });
        
        // Show success
        document.getElementById("appRoot").style.display = "none";
        document.getElementById("successScreen").classList.add("show");
        document.getElementById("successId").textContent = `DONOR-${docRef.id.substring(0, 5).toUpperCase()}`;
        document.getElementById("badgeGroup").textContent = donorData.bloodType;
        
    } catch (error) {
        console.error('Error saving donor:', error);
        showToast('Error saving donor: ' + error.message, 'error');
    }
}

// Go to dashboard
window.goToDashboard = function() {
    window.location.href = 'donor_page.html';
}

// Reset form
window.resetForm = function() {
    window.location.reload();
}

// Show toast
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${type === 'success' ? '#22c55e' : '#ef4444'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-size: 14px;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

// Initialize
buildSidebar();
