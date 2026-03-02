// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    doc, 
    setDoc,
    collection,
    addDoc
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

let currentStep = 1;
let donorType = "";
let formData = {};

const STEPS = [
    { label: "Create Account", icon: "🔐" },
    { label: "Basic Info", icon: "📋" },
    { label: "Location", icon: "" },
    { label: "Final Details", icon: "✅" },
];

const HINTS = [
    "Fill in your account details to get started.",
    "All info is kept private & secure.",
    "We use location to find nearby requests.",
    "Complete your registration.",
];

// Check if user is already logged in
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Only redirect if we're not in the middle of registration
        if (!sessionStorage.getItem('registering')) {
            window.location.href = 'donor_page.html';
        }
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

// Handle Step 1 - Create Account
window.handleStep1 = async function() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const accountType = document.getElementById('accountType').value;
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const termsAccepted = document.getElementById('terms').checked;
    
    // Validation
    if (!fullName || !email || !phone || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (!termsAccepted) {
        showToast('Please accept the terms and conditions', 'error');
        return;
    }
    
    if (password.length < 8) {
        showToast('Password must be at least 8 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    try {
        // Mark that we're in registration process
        sessionStorage.setItem('registering', 'true');
        
        // Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Update user profile
        await updateProfile(user, {
            displayName: fullName
        });
        
        // Store basic user data
        await setDoc(doc(db, 'users', user.uid), {
            fullName: fullName,
            email: email,
            accountType: accountType,
            phone: phone,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        
        // Store form data for later and set donor type from account type
        donorType = accountType;
        formData = {
            userId: user.uid,
            fullName: fullName,
            email: email,
            accountType: accountType,
            phone: phone
        };
        
        showToast('Account created! Continue with your profile...', 'success');
        goStep(2);
        
    } catch (error) {
        console.error('Signup error:', error);
        
        let errorMessage = 'Registration failed. Please try again.';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'This email is already registered. Please login instead.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address format.';
                break;
            case 'auth/weak-password':
                errorMessage = 'Password is too weak. Use at least 8 characters.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Please check your connection.';
                break;
        }
        
        showToast(errorMessage, 'error');
    }
}

// Load Step 2 form based on type
function loadStep2Form() {
    const container = document.getElementById("step2FormContainer");
    
    const forms = {
        individual: `
            <div class="form-grid">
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
                <div class="form-group full">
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
            <div style="background: rgba(200,16,46,0.05); border: 1px solid rgba(200,16,46,0.15); border-radius: 12px; padding: 1.25rem; margin-bottom: 1.5rem;">
                <div style="font-weight: 700; font-size: 0.95rem; color: var(--crimson); margin-bottom: 1rem;">
                    A. Blood Bank Basic Details
                </div>
                <div class="form-grid">
                    <div class="form-group full">
                        <label class="field-label">Blood Bank Name *</label>
                        <input type="text" id="bloodBankName" placeholder="Blood Bank Name" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">License Number *</label>
                        <input type="text" id="licenseNo" placeholder="LIC-XXXXX" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Type *</label>
                        <select id="orgType" required>
                            <option value="">Select Type</option>
                            <option>Government</option>
                            <option>Private</option>
                            <option>Hospital Attached</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="field-label">Contact Person *</label>
                        <input type="text" id="contactPerson" placeholder="Full Name" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Contact Number *</label>
                        <input type="tel" id="contactNumber" placeholder="+91 XXXXX XXXXX" required />
                    </div>
                    <div class="form-group full">
                        <label class="field-label">Email *</label>
                        <input type="email" id="bankEmail" placeholder="bloodbank@example.com" required />
                    </div>
                </div>
            </div>
            
            <div style="background: rgba(26,122,74,0.05); border: 1px solid rgba(26,122,74,0.15); border-radius: 12px; padding: 1.25rem; margin-bottom: 1.5rem;">
                <div style="font-weight: 700; font-size: 0.95rem; color: var(--success); margin-bottom: 1rem;">
                    B. Storage & Capacity Details
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label class="field-label">Total Storage Capacity (Units) *</label>
                        <input type="number" id="totalCapacity" placeholder="1000" min="0" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">RBC Storage Capacity *</label>
                        <input type="number" id="rbcCapacity" placeholder="500" min="0" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Platelet Storage Capacity *</label>
                        <input type="number" id="plateletCapacity" placeholder="200" min="0" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Plasma Storage Capacity *</label>
                        <input type="number" id="plasmaCapacity" placeholder="200" min="0" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Cryo Storage Capacity *</label>
                        <input type="number" id="cryoCapacity" placeholder="100" min="0" required />
                    </div>
                    <div class="form-group">
                        <label class="field-label">Temperature Monitoring *</label>
                        <select id="tempMonitoring" required>
                            <option value="">Select</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="field-label">Power Backup Available *</label>
                        <select id="powerBackup" required>
                            <option value="">Select</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div style="background: rgba(59,130,246,0.05); border: 1px solid rgba(59,130,246,0.15); border-radius: 12px; padding: 1.25rem;">
                <div style="font-weight: 700; font-size: 0.95rem; color: #3B82F6; margin-bottom: 0.5rem;">
                    C. Initial Blood Inventory
                </div>
                <div style="font-size: 0.8rem; color: #64748b; margin-bottom: 1rem;">
                    You can update detailed inventory later from your dashboard. For now, provide initial stock levels.
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label class="field-label">A+ Units Available</label>
                        <input type="number" id="inv_A_pos" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">A- Units Available</label>
                        <input type="number" id="inv_A_neg" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">B+ Units Available</label>
                        <input type="number" id="inv_B_pos" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">B- Units Available</label>
                        <input type="number" id="inv_B_neg" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">O+ Units Available</label>
                        <input type="number" id="inv_O_pos" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">O- Units Available</label>
                        <input type="number" id="inv_O_neg" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">AB+ Units Available</label>
                        <input type="number" id="inv_AB_pos" placeholder="0" min="0" value="0" />
                    </div>
                    <div class="form-group">
                        <label class="field-label">AB- Units Available</label>
                        <input type="number" id="inv_AB_neg" placeholder="0" min="0" value="0" />
                    </div>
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
                <div class="form-group full">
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
    const container = document.getElementById("step4FormContainer");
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

// Submit form
window.submitForm = async function() {
    if (!formData.userId) {
        showToast("Please complete account creation first", "error");
        return;
    }
    
    // Collect all form data
    const donorData = {
        userId: formData.userId,
        source: donorType === 'individual' ? 'Individual' : 
                donorType === 'hospital' ? 'Hospital' :
                donorType === 'bloodbank' ? 'Blood Bank' : 'Organization',
        name: formData.fullName,
        bloodType: document.getElementById('bloodGroup')?.value || 'A+',
        location: `${document.getElementById('fullAddress')?.value || ''}, ${document.getElementById('city')?.value || ''}, ${document.getElementById('state')?.value || ''}`,
        contact: formData.phone,
        eligibility: document.getElementById('eligibility')?.value || 'Eligible',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Add type-specific fields
    if (donorType === 'individual') {
        donorData.age = document.getElementById('age')?.value;
        donorData.gender = document.getElementById('gender')?.value;
    } else if (donorType === 'hospital') {
        donorData.name = document.getElementById('hospitalName')?.value || formData.fullName;
        donorData.hospitalId = document.getElementById('hospitalId')?.value;
        donorData.hospitalType = document.getElementById('hospitalType')?.value;
    } else if (donorType === 'bloodbank') {
        donorData.name = document.getElementById('bloodBankName')?.value || formData.fullName;
        donorData.licenseNo = document.getElementById('licenseNo')?.value;
        donorData.orgType = document.getElementById('orgType')?.value;
        donorData.contactPerson = document.getElementById('contactPerson')?.value;
        donorData.contactNumber = document.getElementById('contactNumber')?.value;
        donorData.bankEmail = document.getElementById('bankEmail')?.value;
        
        // Storage & Capacity Details
        donorData.storage = {
            totalCapacity: parseInt(document.getElementById('totalCapacity')?.value) || 0,
            rbcCapacity: parseInt(document.getElementById('rbcCapacity')?.value) || 0,
            plateletCapacity: parseInt(document.getElementById('plateletCapacity')?.value) || 0,
            plasmaCapacity: parseInt(document.getElementById('plasmaCapacity')?.value) || 0,
            cryoCapacity: parseInt(document.getElementById('cryoCapacity')?.value) || 0,
            tempMonitoring: document.getElementById('tempMonitoring')?.value === 'yes',
            powerBackup: document.getElementById('powerBackup')?.value === 'yes'
        };
        
        // Initial Blood Inventory
        donorData.inventory = {
            'A+': parseInt(document.getElementById('inv_A_pos')?.value) || 0,
            'A-': parseInt(document.getElementById('inv_A_neg')?.value) || 0,
            'B+': parseInt(document.getElementById('inv_B_pos')?.value) || 0,
            'B-': parseInt(document.getElementById('inv_B_neg')?.value) || 0,
            'O+': parseInt(document.getElementById('inv_O_pos')?.value) || 0,
            'O-': parseInt(document.getElementById('inv_O_neg')?.value) || 0,
            'AB+': parseInt(document.getElementById('inv_AB_pos')?.value) || 0,
            'AB-': parseInt(document.getElementById('inv_AB_neg')?.value) || 0
        };
        
        // Set primary blood type to the one with most units
        const maxBloodType = Object.entries(donorData.inventory).reduce((a, b) => a[1] > b[1] ? a : b)[0];
        donorData.bloodType = maxBloodType;
    } else if (donorType === 'society') {
        donorData.name = document.getElementById('orgName')?.value || formData.fullName;
        donorData.regNumber = document.getElementById('regNumber')?.value;
        donorData.contactPerson = document.getElementById('contactPerson')?.value;
    }
    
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
            userId: formData.userId,
            donorId: docRef.id,
            message: `New ${donorData.source} registered: ${donorData.name}${donorData.latitude ? ' with location' : ''}`,
            timestamp: new Date().toISOString()
        });
        
        // Clear registration flag
        sessionStorage.removeItem('registering');
        
        // Show success
        document.getElementById("appRoot").style.display = "none";
        document.getElementById("successScreen").classList.add("show");
        document.getElementById("successId").textContent = `DONOR-${docRef.id.substring(0, 5).toUpperCase()}`;
        document.getElementById("badgeGroup").textContent = donorData.bloodType;
        
    } catch (error) {
        console.error('Error saving donor:', error);
        showToast('Error completing registration: ' + error.message, 'error');
    }
}

// Go to dashboard
window.goToDashboard = function() {
    sessionStorage.removeItem('registering');
    window.location.href = 'donor_page.html';
}

// Show toast
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3B82F6'};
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

// Password strength indicator
const passwordInput = document.getElementById('password');
if (passwordInput) {
    passwordInput.addEventListener('input', () => {
        const pw = passwordInput.value;
        const strength = document.getElementById('pwStrength');
        const hint = document.getElementById('pwHint');
        
        let score = 0;
        if (pw.length >= 8) score++;
        if (pw.length >= 12) score++;
        if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
        if (/\d/.test(pw)) score++;
        if (/[^a-zA-Z\d]/.test(pw)) score++;
        
        const colors = ['#ef4444', '#f59e0b', '#eab308', '#84cc16', '#22c55e'];
        const widths = ['20%', '40%', '60%', '80%', '100%'];
        const texts = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
        
        strength.style.width = widths[score - 1] || '0%';
        strength.style.background = colors[score - 1] || '#ef4444';
        hint.textContent = pw.length >= 8 ? `✓ ${texts[score - 1] || 'Weak'}` : 'Must be at least 8 characters';
        hint.style.color = pw.length >= 8 ? colors[score - 1] : '#888';
    });
}

// Initialize
buildSidebar();

