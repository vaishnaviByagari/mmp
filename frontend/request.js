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
let requesterType = "";
let selectedUrgency = "urgent";

const STEPS = [
    { label: "Requester Type", icon: "🫀" },
    { label: "Requester Info", icon: "📋" },
    { label: "Patient & Requirements", icon: "🩸" },
    { label: "Priority & Notes", icon: "📍" },
];

const HINTS = [
    "Select requester type to begin.",
    "Provide requester details.",
    "Specify patient and blood requirements.",
    "Set urgency and add notes.",
];

// Blood compatibility matrix
const compatibility = {
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'A-': ['A-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'O+': ['O+', 'O-'],
    'O-': ['O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    'AB-': ['A-', 'B-', 'O-', 'AB-']
};

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        console.log('User logged in:', user.email);
    } else {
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
        item.className = `step-item ${state === "active" ? "active" : ""}`;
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
    
    // Load appropriate forms
    if (n === 2 && requesterType) {
        loadRequesterForm();
    }
    
    if (n === 3) {
        loadPatientForm();
    }
    
    buildSidebar();
}

// Validate current step
function validateCurrentStep() {
    if (currentStep === 1 && !requesterType) {
        showToast("Please select a requester type", "error");
        return false;
    }
    return true;
}

// Type selection
window.selectType = function(card) {
    document.querySelectorAll(".type-card").forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    requesterType = card.dataset.type;
    document.getElementById("nextBtn1").classList.remove("disabled");
}

// Urgency selection
window.selectUrgency = function(tile) {
    document.querySelectorAll(".urgency-tile").forEach(t => t.classList.remove("selected"));
    tile.classList.add("selected");
    selectedUrgency = tile.dataset.urgency;
}

// Load requester form based on type
function loadRequesterForm() {
    const container = document.getElementById('requesterFormContainer');
    
    if (requesterType === 'hospital') {
        document.getElementById('step2Title').textContent = 'Hospital Information';
        document.getElementById('step2Desc').textContent = 'Fill in required fields. The system will automatically match compatible blood groups.';
        
        container.innerHTML = `
            <div class="form-grid">
                <div class="form-group">
                    <label class="field-label">Hospital Name *</label>
                    <input type="text" id="hospitalName" placeholder="AIIMS Hospital" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Hospital ID *</label>
                    <input type="text" id="hospitalId" placeholder="HOS-20451" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Doctor Name *</label>
                    <input type="text" id="doctorName" placeholder="Dr. Full Name" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Doctor Contact *</label>
                    <input type="tel" id="doctorContact" placeholder="+91 XXXXX XXXXX" required />
                </div>
                
                <div class="form-group full">
                    <label class="field-label">Department *</label>
                    <select id="department" required>
                        <option value="">Select Department</option>
                        <option>Emergency</option>
                        <option>Surgery</option>
                        <option>Cardiology</option>
                        <option>Oncology</option>
                        <option>Orthopedics</option>
                        <option>Pediatrics</option>
                        <option>Gynecology</option>
                        <option>ICU</option>
                        <option>General Medicine</option>
                        <option>Other</option>
                    </select>
                </div>
                
                <div class="form-group full">
                    <label class="field-label">Hospital Address *</label>
                    <textarea id="hospitalAddress" placeholder="Street, Area, City, State, PIN" required></textarea>
                </div>
            </div>
        `;
    } else {
        document.getElementById('step2Title').textContent = 'Your Information';
        document.getElementById('step2Desc').textContent = 'Provide your contact details for this emergency request.';
        
        container.innerHTML = `
            <div class="form-grid">
                <div class="form-group full">
                    <label class="field-label">Contact Person Name *</label>
                    <input type="text" id="contactPerson" placeholder="Full name" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Contact Number *</label>
                    <input type="tel" id="contactNumber" placeholder="+91 XXXXX XXXXX" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Relationship to Patient</label>
                    <input type="text" id="relationship" placeholder="e.g., Family, Friend" />
                </div>
                
                <div class="form-group full">
                    <label class="field-label">Location Address *</label>
                    <textarea id="locationAddress" placeholder="Street, Area, City, State, PIN" required></textarea>
                </div>
            </div>
        `;
    }
}

// Load patient form
function loadPatientForm() {
    const container = document.getElementById('patientFormContainer');
    
    container.innerHTML = `
        <div style="background: rgba(200,16,46,0.05); border: 1px solid rgba(200,16,46,0.15); border-radius: 12px; padding: 1.25rem; margin-bottom: 2rem;">
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--crimson); margin-bottom: 1rem;">
                Patient Basic Details
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label class="field-label">Patient / Case ID *</label>
                    <input type="text" id="patientId" placeholder="PAT-78251" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Age *</label>
                    <input type="number" id="age" placeholder="Years" min="0" max="120" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Gender *</label>
                    <select id="gender" required>
                        <option value="">Select</option>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="field-label">Blood Group *</label>
                    <select id="bloodGroup" required>
                        <option value="">Select Blood Group</option>
                        <option>A+</option>
                        <option>A-</option>
                        <option>B+</option>
                        <option>B-</option>
                        <option>O+</option>
                        <option>O-</option>
                        <option>AB+</option>
                        <option>AB-</option>
                    </select>
                </div>
            </div>
        </div>
        
        <div style="background: rgba(26,122,74,0.05); border: 1px solid rgba(26,122,74,0.15); border-radius: 12px; padding: 1.25rem; margin-bottom: 2rem;">
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--success); margin-bottom: 1rem;">
                Medical Requirement Details
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label class="field-label">Units Required *</label>
                    <input type="number" id="unitsRequired" placeholder="2" min="1" max="20" value="2" required />
                </div>
                
                <div class="form-group">
                    <label class="field-label">Component Type *</label>
                    <select id="componentType" required>
                        <option value="">Select Component</option>
                        <option>Whole Blood</option>
                        <option>Packed RBC</option>
                        <option>Platelets</option>
                        <option>Plasma</option>
                        <option>Cryoprecipitate</option>
                    </select>
                </div>
                
                <div class="form-group full">
                    <label class="field-label">Reason for Request *</label>
                    <select id="reason" required>
                        <option value="">Select Reason</option>
                        <option>Surgery</option>
                        <option>Accident/Trauma</option>
                        <option>Anemia</option>
                        <option>Cancer Treatment</option>
                        <option>Pregnancy Complications</option>
                        <option>Blood Disorder</option>
                        <option>Other</option>
                    </select>
                </div>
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

// Submit request
window.submitRequest = async function() {
    if (!currentUser) {
        showToast("Please login first", "error");
        return;
    }
    
    // Collect all form data
    const requestData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        requesterType: requesterType,
        
        // Patient info
        patientId: document.getElementById('patientId').value.trim(),
        age: parseInt(document.getElementById('age').value) || 0,
        gender: document.getElementById('gender').value,
        bloodGroup: document.getElementById('bloodGroup').value,
        
        // Medical requirements
        unitsRequired: parseInt(document.getElementById('unitsRequired').value) || 1,
        componentType: document.getElementById('componentType').value,
        reason: document.getElementById('reason').value,
        requiredWithin: document.getElementById('requiredWithin').value,
        
        // Priority
        urgency: selectedUrgency,
        
        // Special notes
        hasAntibodies: document.getElementById('hasAntibodies').checked,
        previousTransfusion: document.getElementById('previousTransfusion').checked,
        additionalNotes: document.getElementById('additionalNotes').value.trim(),
        
        // Status
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Add requester-specific fields
    if (requesterType === 'hospital') {
        requestData.hospitalName = document.getElementById('hospitalName').value.trim();
        requestData.hospitalId = document.getElementById('hospitalId').value.trim();
        requestData.doctorName = document.getElementById('doctorName').value.trim();
        requestData.doctorContact = document.getElementById('doctorContact').value.trim();
        requestData.department = document.getElementById('department').value;
        requestData.hospitalAddress = document.getElementById('hospitalAddress').value.trim();
    } else {
        requestData.contactPerson = document.getElementById('contactPerson').value.trim();
        requestData.contactNumber = document.getElementById('contactNumber').value.trim();
        requestData.relationship = document.getElementById('relationship')?.value.trim() || '';
        requestData.locationAddress = document.getElementById('locationAddress').value.trim();
    }
    
    try {
        // Save to Firestore
        const docRef = await addDoc(collection(db, 'bloodRequests'), requestData);
        console.log('Request submitted with ID:', docRef.id);
        
        // Log activity
        await addDoc(collection(db, 'activity'), {
            type: 'request_created',
            userId: currentUser.uid,
            requestId: docRef.id,
            message: `Blood request: ${requestData.bloodGroup} (${requestData.unitsRequired} units) - ${requestData.urgency}`,
            timestamp: new Date().toISOString()
        });
        
        showToast('✅ Request submitted! Finding nearest blood banks...');
        
        // Find nearest blood banks
        const address = requesterType === 'hospital' ? requestData.hospitalAddress : requestData.locationAddress;
        
        try {
            const response = await fetch('http://localhost:3000/api/bloodbanks/find-nearest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hospitalAddress: address,
                    bloodGroup: requestData.bloodGroup,
                    unitsRequired: requestData.unitsRequired,
                    limit: 6
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Get blood banks from donors collection
                const donorsSnapshot = await getDocs(
                    query(collection(db, 'donors'), where('source', '==', 'Blood Bank'))
                );
                
                const bloodBanks = donorsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })).filter(bank => 
                    bank.latitude && 
                    bank.longitude &&
                    compatibility[requestData.bloodGroup].includes(bank.bloodType)
                );
                
                // Calculate distances
                const banksWithDistance = bloodBanks.map(bank => {
                    const distance = calculateDistance(
                        result.hospital.latitude,
                        result.hospital.longitude,
                        bank.latitude,
                        bank.longitude
                    );
                    return { ...bank, distance };
                }).sort((a, b) => a.distance - b.distance).slice(0, 6);
                
                // Store results
                sessionStorage.setItem('nearestBanks', JSON.stringify({
                    requestId: docRef.id,
                    bloodGroup: requestData.bloodGroup,
                    unitsRequired: requestData.unitsRequired,
                    hospital: result.hospital,
                    bloodBanks: banksWithDistance
                }));
                
                // Show success and redirect
                document.getElementById("appRoot").style.display = "none";
                document.getElementById("successScreen").classList.add("show");
                
                setTimeout(() => {
                    window.location.href = 'nearest-banks.html';
                }, 2000);
                
            } else {
                throw new Error(result.error || 'Failed to find blood banks');
            }
        } catch (findError) {
            console.error('Error finding blood banks:', findError);
            showToast('Request saved but could not find blood banks', 'error');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        }
        
    } catch (error) {
        console.error('Error submitting request:', error);
        showToast('Error submitting request: ' + error.message, 'error');
    }
}

// View results
window.viewResults = function() {
    window.location.href = 'nearest-banks.html';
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

