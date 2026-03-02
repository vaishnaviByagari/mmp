// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged,
    signOut 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    onSnapshot,
    setDoc,
    limit,
    where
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
let allDonors = [];
let allCamps = [];
let allActivity = [];
let bloodInventory = {};

// Initialize empty inventory
const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
bloodTypes.forEach(type => {
    bloodInventory[type] = 0;
});

// Blood compatibility matrix
const compatibility = {
    'A+': { canGive: ['A+', 'AB+'], canReceive: ['A+', 'A-', 'O+', 'O-'] },
    'A-': { canGive: ['A+', 'A-', 'AB+', 'AB-'], canReceive: ['A-', 'O-'] },
    'B+': { canGive: ['B+', 'AB+'], canReceive: ['B+', 'B-', 'O+', 'O-'] },
    'B-': { canGive: ['B+', 'B-', 'AB+', 'AB-'], canReceive: ['B-', 'O-'] },
    'O+': { canGive: ['O+', 'A+', 'B+', 'AB+'], canReceive: ['O+', 'O-'] },
    'O-': { canGive: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'], canReceive: ['O-'] },
    'AB+': { canGive: ['AB+'], canReceive: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
    'AB-': { canGive: ['AB+', 'AB-'], canReceive: ['A-', 'B-', 'O-', 'AB-'] }
};

// Check authentication
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        console.log('User logged in:', user.email);
        updateUserDisplay(user);
        
        // Load all data
        await Promise.all([
            loadDonors(),
            loadInventory(),
            loadCamps(),
            loadActivity()
        ]);
        
        // Render everything
        renderInventory();
        renderCamps();
        renderAnalytics();
        renderAlerts();
        updateCompatibility('A+');
        updateStats();
        renderActivityFeed();
    } else {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
    }
});

// Update user display
function updateUserDisplay(user) {
    const userAvatar = document.querySelector('.user-avatar');
    if (userAvatar && user.email) {
        const initials = user.email.substring(0, 2).toUpperCase();
        userAvatar.textContent = initials;
        userAvatar.title = user.email;
    }
}

// Show toast notification
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast show';
    toast.innerHTML = `<span>✓</span> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Load donors from Firestore (user-specific)
async function loadDonors() {
    try {
        console.log('Loading donors for user:', currentUser.uid);
        
        // Query only donors belonging to current user
        const q = query(
            collection(db, 'donors'),
            where('userId', '==', currentUser.uid)
        );
        
        const querySnapshot = await getDocs(q);
        allDonors = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log('Loaded donors:', allDonors.length);
        console.log('Sample donor:', allDonors[0]);
        
        renderDonors(allDonors);
        updateStats();
    } catch (error) {
        console.error('Error loading donors:', error);
        showToast('Error loading donors: ' + error.message);
        
        // Show error in table
        const tbody = document.getElementById('donorTable');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 2rem; color: #DC2626;">
                        <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⚠️</div>
                        <div>Error loading donors. Please check Firestore permissions.</div>
                        <div style="font-size: 0.85rem; margin-top: 0.5rem; color: #888;">${error.message}</div>
                    </td>
                </tr>
            `;
        }
    }
}

// Load blood inventory from Firestore (user-specific)
async function loadInventory() {
    try {
        console.log('Loading inventory for user:', currentUser.uid);
        
        // Query inventory for current user
        const q = query(
            collection(db, 'inventory'),
            where('userId', '==', currentUser.uid)
        );
        
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            // Initialize inventory if empty
            console.log('Inventory collection is empty for this user. Initializing with default values...');
            await initializeInventory();
        } else {
            // Load existing inventory
            querySnapshot.docs.forEach(doc => {
                const data = doc.data();
                // Extract blood type from document ID (format: userId_bloodType)
                const bloodType = doc.id.split('_')[1] || doc.id;
                bloodInventory[bloodType] = data.units || 0;
            });
            console.log('Loaded inventory from database:', bloodInventory);
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
        showToast('Error loading inventory: ' + error.message);
        // Use zeros if error
        bloodTypes.forEach(type => {
            if (!bloodInventory[type]) bloodInventory[type] = 0;
        });
    }
}

// Initialize inventory in Firestore (user-specific)
async function initializeInventory() {
    const initialInventory = {
        'A+': 145, 'A-': 23, 'B+': 98, 'B-': 12,
        'O+': 187, 'O-': 4, 'AB+': 56, 'AB-': 8
    };
    
    try {
        for (const [type, units] of Object.entries(initialInventory)) {
            // Use userId_bloodType as document ID for user-specific inventory
            const docId = `${currentUser.uid}_${type}`;
            await setDoc(doc(db, 'inventory', docId), {
                userId: currentUser.uid,
                bloodType: type,
                units: units,
                maxCapacity: 200,
                lastUpdated: new Date().toISOString()
            });
            bloodInventory[type] = units;
        }
        console.log('Inventory initialized for user:', currentUser.uid);
    } catch (error) {
        console.error('Error initializing inventory:', error);
    }
}

// Load donation camps from Firestore (visible to all users)
async function loadCamps() {
    try {
        console.log('Loading all camps (public view)');
        
        // Query all camps - visible to everyone
        const querySnapshot = await getDocs(collection(db, 'camps'));
        
        allCamps = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log('Loaded camps:', allCamps.length);
    } catch (error) {
        console.error('Error loading camps:', error);
        allCamps = [];
    }
}

// Load activity feed from Firestore (user-specific)
async function loadActivity() {
    try {
        console.log('Loading activity for user:', currentUser.uid);
        
        // Query only activity belonging to current user
        const q = query(
            collection(db, 'activity'),
            where('userId', '==', currentUser.uid),
            orderBy('timestamp', 'desc'),
            limit(10)
        );
        
        const querySnapshot = await getDocs(q);
        allActivity = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        console.log('Loaded activity:', allActivity.length);
    } catch (error) {
        console.error('Error loading activity:', error);
        // Try without ordering if index doesn't exist
        try {
            const q = query(
                collection(db, 'activity'),
                where('userId', '==', currentUser.uid)
            );
            const querySnapshot = await getDocs(q);
            allActivity = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })).sort((a, b) => {
                const timeA = new Date(a.timestamp || 0);
                const timeB = new Date(b.timestamp || 0);
                return timeB - timeA;
            }).slice(0, 10);
            console.log('Loaded activity (fallback):', allActivity.length);
        } catch (err) {
            console.error('Error loading activity (fallback):', err);
            allActivity = [];
        }
    }
}

// Render donors table
function renderDonors(donors) {
    const tbody = document.getElementById('donorTable');
    if (!tbody) {
        console.error('Donor table not found');
        return;
    }
    
    if (donors.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 2rem; color: #888;">
                    No donors found. Click "Register Donor / Source" to add one.
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = donors.map(donor => {
        const sourceClass = {
            'Individual': 'source-individual',
            'Hospital': 'source-hospital',
            'Blood Bank': 'source-bloodbank',
            'Organization': 'source-org'
        }[donor.source] || 'source-individual';
        
        const eligClass = {
            'Eligible': 'eligible',
            'Deferred': 'deferred',
            'Ineligible': 'ineligible'
        }[donor.eligibility] || 'eligible';
        
        const lastDonated = donor.lastDonated || (donor.createdAt ? new Date(donor.createdAt).toLocaleDateString() : 'N/A');
        
        return `
            <tr>
                <td><strong>${donor.name || 'N/A'}</strong></td>
                <td><span class="blood-badge">${donor.bloodType || 'N/A'}</span></td>
                <td><span class="source-badge ${sourceClass}">${donor.source || 'Individual'}</span></td>
                <td>${donor.location || 'N/A'}</td>
                <td><span class="eligibility-badge ${eligClass}">${donor.eligibility || 'Eligible'}</span></td>
                <td style="font-family:'JetBrains Mono',monospace;font-size:0.78rem;color:#888">${lastDonated}</td>
                <td style="font-family:'JetBrains Mono',monospace;font-size:0.78rem">${donor.contact || 'N/A'}</td>
                <td>
                    <button class="action-btn" onclick="window.editDonor('${donor.id}')">Edit</button>
                    <button class="action-btn" onclick="window.deleteDonor('${donor.id}')">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
    
    console.log(`Rendered ${donors.length} donors`);
}

// Update statistics
function updateStats() {
    const totalDonors = allDonors.length;
    const eligible = allDonors.filter(d => d.eligibility === 'Eligible').length;
    const totalUnits = Object.values(bloodInventory).reduce((sum, units) => sum + units, 0);
    const criticalGroups = Object.entries(bloodInventory).filter(([type, units]) => units < 10).length;
    
    // Count unique sources
    const sources = new Set(allDonors.map(d => d.source)).size;
    
    // Update stat cards
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards[0]) {
        statCards[0].querySelector('.stat-value').textContent = totalDonors.toLocaleString();
        const newDonors = allDonors.filter(d => {
            const created = new Date(d.createdAt);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return created > weekAgo;
        }).length;
        statCards[0].querySelector('.stat-sub').textContent = `↑ ${newDonors} new this week`;
    }
    
    if (statCards[1]) {
        statCards[1].querySelector('.stat-value').textContent = totalUnits.toLocaleString();
        statCards[1].querySelector('.stat-sub').textContent = 'Total across all types';
    }
    
    if (statCards[2]) {
        statCards[2].querySelector('.stat-value').textContent = eligible.toLocaleString();
        const percentage = totalDonors > 0 ? ((eligible / totalDonors) * 100).toFixed(1) : 0;
        statCards[2].querySelector('.stat-sub').textContent = `${percentage}% of donors`;
    }
    
    if (statCards[3]) {
        statCards[3].querySelector('.stat-value').textContent = sources;
        statCards[3].querySelector('.stat-sub').textContent = 'Banks, Hospitals, Orgs';
    }
    
    if (statCards[4]) {
        statCards[4].querySelector('.stat-value').textContent = criticalGroups;
        const criticalTypes = Object.entries(bloodInventory)
            .filter(([type, units]) => units < 10)
            .map(([type]) => type)
            .join(', ');
        statCards[4].querySelector('.stat-sub').textContent = criticalTypes || 'All stocks normal';
        statCards[4].querySelector('.stat-value').style.color = criticalGroups > 0 ? 'var(--crimson)' : '#1A7A4A';
    }
}

// Render blood inventory
function renderInventory() {
    const grid = document.getElementById('inventoryGrid');
    if (!grid) return;
    
    grid.innerHTML = Object.entries(bloodInventory).map(([type, units]) => {
        const maxCapacity = 200;
        const percentage = Math.min((units / maxCapacity) * 100, 100);
        
        let status = 'ok';
        let statusText = 'Normal';
        let color = '#1A7A4A';
        
        if (units < 10) {
            status = 'critical';
            statusText = 'Critical';
            color = '#DC2626';
        } else if (units < 30) {
            status = 'low';
            statusText = 'Low';
            color = '#F5A623';
        }
        
        return `
            <div class="blood-card" onclick="openInventoryModal('${type}', ${units})" style="cursor: pointer;">
                <div class="blood-type">${type}</div>
                <div class="blood-units">${units} units</div>
                <div class="blood-status">
                    <span class="status-dot status-${status}"></span>
                    ${statusText}
                </div>
                <div class="blood-bar">
                    <div class="blood-bar-fill" style="width: ${percentage}%; background: ${color}"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Open inventory update modal
function openInventoryModal(bloodType, currentUnits) {
    const modal = document.getElementById('inventoryModal');
    if (!modal) {
        createInventoryModal();
        setTimeout(() => openInventoryModal(bloodType, currentUnits), 100);
        return;
    }
    
    document.getElementById('inventoryBloodType').textContent = bloodType;
    document.getElementById('inventoryCurrentUnits').textContent = currentUnits;
    document.getElementById('inventoryNewUnits').value = currentUnits;
    document.getElementById('inventoryForm').dataset.bloodType = bloodType;
    
    modal.classList.add('active');
}

// Close inventory modal
function closeInventoryModal() {
    const modal = document.getElementById('inventoryModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Create inventory modal dynamically
function createInventoryModal() {
    const modalHTML = `
        <div class="modal-overlay" id="inventoryModal">
            <div class="modal">
                <div class="modal-header">
                    <div class="modal-title">Update Blood Inventory</div>
                    <button class="modal-close" onclick="closeInventoryModal()">✕</button>
                </div>
                <form id="inventoryForm">
                    <div style="margin-bottom: 1.5rem;">
                        <div style="text-align: center; margin-bottom: 1rem;">
                            <div style="font-size: 3rem; color: var(--crimson);" id="inventoryBloodType">A+</div>
                            <div style="color: #888; font-size: 0.9rem;">Current Stock: <span id="inventoryCurrentUnits">0</span> units</div>
                        </div>
                        
                        <div class="form-group full">
                            <label class="form-label">New Stock Level (units)</label>
                            <input class="form-input" type="number" id="inventoryNewUnits" min="0" max="500" required>
                            <small style="color: #888; font-size: 0.8rem; margin-top: 0.5rem; display: block;">
                                Enter the total number of units available
                            </small>
                        </div>
                        
                        <div class="form-group full">
                            <label class="form-label">Reason for Update (Optional)</label>
                            <select class="form-select" id="inventoryReason">
                                <option value="donation">New Donation Received</option>
                                <option value="usage">Blood Used for Patient</option>
                                <option value="expired">Units Expired</option>
                                <option value="transfer">Transfer to/from Another Facility</option>
                                <option value="correction">Stock Correction</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        
                        <div class="form-group full">
                            <label class="form-label">Notes (Optional)</label>
                            <textarea class="form-input" id="inventoryNotes" rows="2" placeholder="Additional details..."></textarea>
                        </div>
                    </div>
                    
                    <div class="form-footer">
                        <button type="button" class="btn btn-outline" onclick="closeInventoryModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Update Stock</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add form submit handler
    document.getElementById('inventoryForm').addEventListener('submit', handleInventoryUpdate);
}

// Handle inventory update
async function handleInventoryUpdate(e) {
    e.preventDefault();
    
    const bloodType = e.target.dataset.bloodType;
    const newUnits = parseInt(document.getElementById('inventoryNewUnits').value);
    const reason = document.getElementById('inventoryReason').value;
    const notes = document.getElementById('inventoryNotes').value.trim();
    const oldUnits = bloodInventory[bloodType] || 0;
    
    try {
        // Update in Firestore using userId_bloodType format for user-specific inventory
        const docId = `${currentUser.uid}_${bloodType}`;
        await setDoc(doc(db, 'inventory', docId), {
            userId: currentUser.uid,
            bloodType: bloodType,
            units: newUnits,
            maxCapacity: 200,
            lastUpdated: new Date().toISOString(),
            updatedBy: currentUser.uid,
            reason: reason,
            notes: notes
        });
        
        // Log activity
        const change = newUnits - oldUnits;
        const changeText = change > 0 ? `+${change}` : change;
        
        await addDoc(collection(db, 'activity'), {
            type: 'inventory_updated',
            userId: currentUser.uid,
            bloodType: bloodType,
            oldUnits: oldUnits,
            newUnits: newUnits,
            change: change,
            reason: reason,
            message: `Inventory updated: ${bloodType} ${changeText} units (${oldUnits} → ${newUnits})`,
            timestamp: new Date().toISOString()
        });
        
        showToast(`${bloodType} inventory updated to ${newUnits} units!`);
        
        closeInventoryModal();
        await loadInventory();
        await loadActivity();
        renderInventory();
        renderActivityFeed();
        renderAlerts();
        updateStats();
        
    } catch (error) {
        console.error('Error updating inventory:', error);
        showToast('Error updating inventory: ' + error.message);
    }
}

// Update compatibility checker
function updateCompatibility(bloodType) {
    const compat = compatibility[bloodType];
    if (!compat) return;
    
    const canGiveEl = document.getElementById('canGive');
    const canReceiveEl = document.getElementById('canReceive');
    
    if (canGiveEl) {
        canGiveEl.innerHTML = compat.canGive.map(type => 
            `<span class="compat-tag compat-can-give">${type}</span>`
        ).join('');
    }
    
    if (canReceiveEl) {
        canReceiveEl.innerHTML = compat.canReceive.map(type => 
            `<span class="compat-tag compat-can-receive">${type}</span>`
        ).join('');
    }
}

// Filter donors
function filterDonors() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const filterType = document.getElementById('filterType')?.value || '';
    const filterBlood = document.getElementById('filterBlood')?.value || '';
    const filterStatus = document.getElementById('filterStatus')?.value || '';
    
    let filtered = allDonors.filter(donor => {
        const matchesSearch = !searchTerm || 
            (donor.name || '').toLowerCase().includes(searchTerm) ||
            (donor.location || '').toLowerCase().includes(searchTerm) ||
            (donor.bloodType || '').toLowerCase().includes(searchTerm);
        
        const matchesType = !filterType || donor.source === filterType;
        const matchesBlood = !filterBlood || donor.bloodType === filterBlood;
        const matchesStatus = !filterStatus || donor.eligibility === filterStatus;
        
        return matchesSearch && matchesType && matchesBlood && matchesStatus;
    });
    
    renderDonors(filtered);
}

// Open modal for adding donor
function openModal() {
    const modal = document.getElementById('donorModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('modalTitle').textContent = 'Register New Donor / Source';
        document.getElementById('donorForm').reset();
        document.getElementById('donorForm').dataset.mode = 'add';
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('donorModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Handle donor form submission
async function handleDonorSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const mode = form.dataset.mode || 'add';
    const donorId = form.dataset.donorId;
    
    const donorData = {
        userId: currentUser.uid, // Add userId for multi-tenancy
        name: document.getElementById('donorName').value,
        bloodType: document.getElementById('donorBlood').value,
        source: document.getElementById('donorSource').value,
        location: document.getElementById('donorLocation').value,
        contact: document.getElementById('donorContact').value,
        eligibility: document.getElementById('donorEligibility').value,
        updatedAt: new Date().toISOString()
    };
    
    try {
        // If source is Blood Bank, geocode the location
        if (donorData.source === 'Blood Bank' && donorData.location) {
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = '🌍 Geocoding address...';
            
            try {
                const response = await fetch('http://localhost:3000/api/bloodbanks/find-nearest', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        hospitalAddress: donorData.location,
                        bloodGroup: 'A+', // dummy value just to geocode
                        unitsRequired: 1,
                        limit: 1
                    })
                });
                
                const result = await response.json();
                if (result.success && result.hospital) {
                    donorData.latitude = result.hospital.latitude;
                    donorData.longitude = result.hospital.longitude;
                    donorData.displayAddress = result.hospital.displayAddress;
                    console.log('✅ Geocoded:', donorData.displayAddress);
                }
            } catch (geoError) {
                console.warn('Geocoding failed, continuing without coordinates:', geoError);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
        
        if (mode === 'add') {
            donorData.createdAt = new Date().toISOString();
            const docRef = await addDoc(collection(db, 'donors'), donorData);
            
            // Log activity
            await addDoc(collection(db, 'activity'), {
                type: 'donor_added',
                userId: currentUser.uid,
                donorId: docRef.id,
                message: `New ${donorData.source} registered: ${donorData.name} (${donorData.bloodType})${donorData.latitude ? ' with location' : ''}`,
                timestamp: new Date().toISOString()
            });
            
            showToast(`${donorData.source} registered successfully!${donorData.latitude ? ' 📍 Location saved' : ''}`);
        } else {
            await updateDoc(doc(db, 'donors', donorId), donorData);
            
            // Log activity
            await addDoc(collection(db, 'activity'), {
                type: 'donor_updated',
                userId: currentUser.uid,
                donorId: donorId,
                message: `${donorData.source} updated: ${donorData.name}`,
                timestamp: new Date().toISOString()
            });
            
            showToast(`${donorData.source} updated successfully!`);
        }
        
        closeModal();
        await loadDonors();
        await loadActivity();
        renderActivityFeed();
        renderAlerts();
        updateStats();
    } catch (error) {
        console.error('Error saving donor:', error);
        showToast('Error saving donor');
    }
}

// Edit donor
async function editDonor(id) {
    const donor = allDonors.find(d => d.id === id);
    if (!donor) return;
    
    const modal = document.getElementById('donorModal');
    const form = document.getElementById('donorForm');
    
    document.getElementById('modalTitle').textContent = 'Edit Donor / Source';
    document.getElementById('donorName').value = donor.name || '';
    document.getElementById('donorBlood').value = donor.bloodType || '';
    document.getElementById('donorSource').value = donor.source || '';
    document.getElementById('donorLocation').value = donor.location || '';
    document.getElementById('donorContact').value = donor.contact || '';
    document.getElementById('donorEligibility').value = donor.eligibility || '';
    
    form.dataset.mode = 'edit';
    form.dataset.donorId = id;
    modal.classList.add('active');
}

// Delete donor
async function deleteDonor(id) {
    if (!confirm('Are you sure you want to delete this donor?')) return;
    
    try {
        await deleteDoc(doc(db, 'donors', id));
        showToast('Donor deleted successfully!');
        await loadDonors();
    } catch (error) {
        console.error('Error deleting donor:', error);
        showToast('Error deleting donor');
    }
}

// Tab switching
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`tab-${tabName}`)?.classList.add('active');
    event.target.classList.add('active');
}

// Refresh inventory
async function refreshInventory() {
    await loadInventory();
    renderInventory();
    updateStats();
    showToast('Inventory refreshed!');
}

// Render donation camps
function renderCamps() {
    const grid = document.getElementById('campsGrid');
    if (!grid) return;
    
    if (allCamps.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #888;">
                <div style="font-size: 2.5rem; margin-bottom: 1rem;">🏕️</div>
                <div>No donation camps scheduled yet</div>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = allCamps.map(camp => {
        const statusColors = {
            upcoming: '#4A90E2',
            ongoing: '#F5A623',
            completed: '#4CD08A'
        };
        const color = statusColors[camp.status] || '#888';
        const campDate = camp.date ? new Date(camp.date).toLocaleDateString() : 'TBD';
        
        // Check if current user is the creator
        const isOwner = camp.userId === currentUser.uid;
        const deleteButton = isOwner ? `
            <button 
                onclick="deleteCamp('${camp.id}')" 
                style="position:absolute;top:0.75rem;right:0.75rem;background:rgba(200,16,46,0.1);border:1px solid rgba(200,16,46,0.3);color:var(--crimson);padding:0.3rem 0.6rem;border-radius:6px;font-size:0.7rem;cursor:pointer;transition:all 0.2s;font-family:'DM Sans',sans-serif;font-weight:600;"
                onmouseover="this.style.background='var(--crimson)';this.style.color='white'"
                onmouseout="this.style.background='rgba(200,16,46,0.1)';this.style.color='var(--crimson)'"
                title="Delete this camp"
            >
                🗑️ Delete
            </button>
        ` : '';
        
        return `
            <div class="camp-card" style="position:relative;">
                ${deleteButton}
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.5rem;padding-right:${isOwner ? '80px' : '0'}">
                    <div class="camp-name">${camp.name}</div>
                    <span style="font-size:0.65rem;padding:0.2rem 0.6rem;border-radius:20px;background:${color}22;color:${color};border:1px solid ${color}44;font-weight:700;white-space:nowrap;text-transform:uppercase">
                        ${camp.status}
                    </span>
                </div>
                <div class="camp-meta">
                    <span>🏢 ${camp.organization}</span>
                    <span>📅 ${campDate}</span>
                    <span>📍 ${camp.location}</span>
                </div>
                <div class="camp-stats">
                    <div class="camp-stat">
                        <div class="camp-stat-val">${camp.registered || 0}</div>
                        <div class="camp-stat-lbl">Registered</div>
                    </div>
                    <div class="camp-stat">
                        <div class="camp-stat-val">${camp.target || 0}</div>
                        <div class="camp-stat-lbl">Target</div>
                    </div>
                    <div class="camp-stat">
                        <div class="camp-stat-val" style="color:${camp.collected > 0 ? '#1A7A4A':'#aaa'}">
                            ${camp.collected || 0}
                        </div>
                        <div class="camp-stat-lbl">Collected</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Render analytics
function renderAnalytics() {
    renderMonthlyChart();
    renderSourceBreakdown();
    renderSupplyDemand();
    renderEligibilityStatus();
}

// Render monthly donations chart
function renderMonthlyChart() {
    const chart = document.getElementById('barChart');
    if (!chart) return;
    
    // Calculate monthly data from donors
    const monthlyData = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        monthlyData[months[monthIndex]] = 0;
    }
    
    // Count donors by month
    allDonors.forEach(donor => {
        if (donor.createdAt) {
            const date = new Date(donor.createdAt);
            const month = months[date.getMonth()];
            if (monthlyData.hasOwnProperty(month)) {
                monthlyData[month]++;
            }
        }
    });
    
    const values = Object.values(monthlyData);
    const max = Math.max(...values, 1);
    
    chart.innerHTML = Object.entries(monthlyData).map(([month, count]) => `
        <div class="bar-wrap">
            <div class="bar" style="height:${Math.round((count/max)*100)}%" title="${count} donations in ${month}"></div>
            <div class="bar-lbl">${month}</div>
        </div>
    `).join('');
}

// Render source breakdown
function renderSourceBreakdown() {
    const sources = {};
    allDonors.forEach(donor => {
        const source = donor.source || 'Individual';
        sources[source] = (sources[source] || 0) + 1;
    });
    
    const total = allDonors.length || 1;
    const legend = document.querySelector('.donut-legend');
    if (!legend) return;
    
    const colors = {
        'Individual': '#C8102E',
        'Hospital': '#4A90E2',
        'Blood Bank': '#4CD08A',
        'Organization': '#F5A623'
    };
    
    legend.innerHTML = Object.entries(sources).map(([source, count]) => {
        const percentage = ((count / total) * 100).toFixed(1);
        return `
            <div class="legend-item">
                <div class="legend-dot" style="background:${colors[source] || '#888'}"></div>
                ${source} — ${percentage}%
            </div>
        `;
    }).join('');
}

// Render supply vs demand
function renderSupplyDemand() {
    const tbody = document.getElementById('supplyDemandTable');
    if (!tbody) return;
    
    // Show only supply data
    tbody.innerHTML = bloodTypes.map(type => {
        const supply = bloodInventory[type] || 0;
        
        return `
            <tr>
                <td><span class="blood-badge">${type}</span></td>
                <td style="font-family:'JetBrains Mono',monospace">${supply}</td>
                <td style="font-family:'JetBrains Mono',monospace">-</td>
                <td style="color:#888;font-family:'JetBrains Mono',monospace;font-weight:600">
                    N/A
                </td>
            </tr>
        `;
    }).join('');
}

// Render eligibility status
function renderEligibilityStatus() {
    const total = allDonors.length || 1;
    const eligible = allDonors.filter(d => d.eligibility === 'Eligible').length;
    const deferred = allDonors.filter(d => d.eligibility === 'Deferred').length;
    const ineligible = allDonors.filter(d => d.eligibility === 'Ineligible').length;
    
    const eligiblePct = ((eligible / total) * 100).toFixed(1);
    const deferredPct = ((deferred / total) * 100).toFixed(1);
    const ineligiblePct = ((ineligible / total) * 100).toFixed(1);
    
    // Update the eligibility chart if it exists
    const chartPanel = document.querySelector('.chart-panel:has(.eligibility-chart)');
    if (chartPanel) {
        const container = chartPanel.querySelector('.eligibility-chart') || chartPanel;
        container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:0.75rem; margin-top:0.5rem">
                <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.3rem">
                        <span>Eligible</span><span>${eligiblePct}%</span>
                    </div>
                    <div style="height:8px;background:rgba(0,0,0,0.08);border-radius:4px;overflow:hidden">
                        <div style="width:${eligiblePct}%;height:100%;background:var(--success);border-radius:4px"></div>
                    </div>
                </div>
                <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.3rem">
                        <span>Temporarily Deferred</span><span>${deferredPct}%</span>
                    </div>
                    <div style="height:8px;background:rgba(0,0,0,0.08);border-radius:4px;overflow:hidden">
                        <div style="width:${deferredPct}%;height:100%;background:#F5A623;border-radius:4px"></div>
                    </div>
                </div>
                <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.3rem">
                        <span>Permanently Ineligible</span><span>${ineligiblePct}%</span>
                    </div>
                    <div style="height:8px;background:rgba(0,0,0,0.08);border-radius:4px;overflow:hidden">
                        <div style="width:${ineligiblePct}%;height:100%;background:var(--crimson);border-radius:4px"></div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Render activity feed
function renderActivityFeed() {
    const feed = document.getElementById('activityFeed');
    if (!feed) return;
    
    if (allActivity.length === 0) {
        feed.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #888;">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">📊</div>
                <div>No recent activity</div>
            </div>
        `;
        return;
    }
    
    feed.innerHTML = allActivity.map(activity => {
        const time = activity.timestamp ? new Date(activity.timestamp).toLocaleTimeString() : 'Just now';
        const colors = {
            donor_added: '#4CD08A',
            donor_updated: '#4A90E2',
            request_created: '#DC2626',
            request_fulfilled: '#10B981',
            inventory_updated: '#4A90E2'
        };
        const color = colors[activity.type] || '#DC2626';
        
        return `
            <div class="activity-item">
                <div class="activity-dot" style="background: ${color}"></div>
                <div>
                    <div class="activity-msg">${activity.message || 'Activity recorded'}</div>
                    <div class="activity-time">${time}</div>
                </div>
            </div>
        `;
    }).join('');
}

// Generate and render alerts based on real data
function renderAlerts() {
    const alertsList = document.getElementById('alertsList');
    if (!alertsList) return;
    
    const alerts = [];
    
    // Check for critical blood stock
    Object.entries(bloodInventory).forEach(([type, units]) => {
        if (units < 10) {
            alerts.push({
                type: 'critical',
                icon: '🚨',
                message: `<strong>Critical:</strong> ${type} stock at ${units} units — Immediate action required`,
                time: 'Now',
                class: ''
            });
        } else if (units < 30) {
            alerts.push({
                type: 'warning',
                icon: '⚠️',
                message: `<strong>Low Stock:</strong> ${type} below threshold (${units} units)`,
                time: 'Now',
                class: 'warning'
            });
        }
    });
    
    // Check for upcoming camps
    const upcomingCamps = allCamps.filter(c => c.status === 'upcoming');
    upcomingCamps.forEach(camp => {
        alerts.push({
            type: 'info',
            icon: 'ℹ️',
            message: `<strong>Camp Scheduled:</strong> ${camp.name} on ${new Date(camp.date).toLocaleDateString()} — ${camp.registered} registrations`,
            time: 'Upcoming',
            class: 'info'
        });
    });
    
    // If no alerts, show success message
    if (alerts.length === 0) {
        alertsList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #4CD08A;">
                <div style="font-size: 2rem; margin-bottom: 0.5rem;">✅</div>
                <div style="font-weight: 600;">All systems normal</div>
                <div style="font-size: 0.85rem; margin-top: 0.5rem; color: #888;">No critical alerts at this time</div>
            </div>
        `;
        return;
    }
    
    // Render alerts (limit to 5 most important)
    alertsList.innerHTML = alerts.slice(0, 5).map(alert => `
        <div class="alert-item ${alert.class}">
            <div class="alert-icon">${alert.icon}</div>
            <div>
                <div class="alert-text">${alert.message}</div>
                <div class="alert-time">${alert.time}</div>
            </div>
        </div>
    `).join('');
}

// Logout
async function handleLogout() {
    try {
        await signOut(auth);
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Error logging out');
    }
}

// Open camp modal
function openCampModal() {
    const modal = document.getElementById('campModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('campForm').reset();
        
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = tomorrow.toISOString().split('T')[0];
        document.getElementById('campDate').value = dateStr;
    }
}

// Close camp modal
function closeCampModal() {
    const modal = document.getElementById('campModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Handle camp form submission
async function handleCampSubmit(e) {
    e.preventDefault();
    
    const campData = {
        userId: currentUser.uid,
        name: document.getElementById('campName').value,
        organization: document.getElementById('campOrganization').value,
        date: document.getElementById('campDate').value,
        location: document.getElementById('campLocation').value,
        target: parseInt(document.getElementById('campTarget').value),
        status: document.getElementById('campStatus').value,
        registered: 0,
        collected: 0,
        createdAt: new Date().toISOString()
    };
    
    try {
        const docRef = await addDoc(collection(db, 'camps'), campData);
        
        // Log activity
        await addDoc(collection(db, 'activity'), {
            type: 'camp_scheduled',
            userId: currentUser.uid,
            campId: docRef.id,
            message: `New camp scheduled: ${campData.name} on ${new Date(campData.date).toLocaleDateString()}`,
            timestamp: new Date().toISOString()
        });
        
        showToast('Camp scheduled successfully!');
        closeCampModal();
        await loadCamps();
        await loadActivity();
        renderCamps();
        renderActivityFeed();
        renderAlerts();
        
    } catch (error) {
        console.error('Error scheduling camp:', error);
        showToast('Error scheduling camp: ' + error.message);
    }
}

// Delete camp
async function deleteCamp(campId) {
    const camp = allCamps.find(c => c.id === campId);
    
    // Security check: only allow deletion if user is the creator
    if (!camp || camp.userId !== currentUser.uid) {
        showToast('You can only delete camps you created');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete "${camp.name}"?`)) {
        return;
    }
    
    try {
        await deleteDoc(doc(db, 'camps', campId));
        
        // Log activity
        await addDoc(collection(db, 'activity'), {
            type: 'camp_deleted',
            userId: currentUser.uid,
            campId: campId,
            message: `Camp deleted: ${camp.name}`,
            timestamp: new Date().toISOString()
        });
        
        showToast('Camp deleted successfully!');
        await loadCamps();
        await loadActivity();
        renderCamps();
        renderActivityFeed();
        
    } catch (error) {
        console.error('Error deleting camp:', error);
        showToast('Error deleting camp: ' + error.message);
    }
}

// Make functions globally available
window.openModal = openModal;
window.closeModal = closeModal;
window.editDonor = editDonor;
window.deleteDonor = deleteDonor;
window.showTab = showTab;
window.filterDonors = filterDonors;
window.refreshInventory = refreshInventory;
window.updateCompatibility = updateCompatibility;
window.openInventoryModal = openInventoryModal;
window.closeInventoryModal = closeInventoryModal;
window.openCampModal = openCampModal;
window.closeCampModal = closeCampModal;
window.deleteCamp = deleteCamp;

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    const donorForm = document.getElementById('donorForm');
    if (donorForm) {
        donorForm.addEventListener('submit', handleDonorSubmit);
    }
    
    const campForm = document.getElementById('campForm');
    if (campForm) {
        campForm.addEventListener('submit', handleCampSubmit);
    }
    
    const modalOverlay = document.getElementById('donorModal');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }
    
    const campModalOverlay = document.getElementById('campModal');
    if (campModalOverlay) {
        campModalOverlay.addEventListener('click', (e) => {
            if (e.target === campModalOverlay) closeCampModal();
        });
    }
    
    const modalClose = document.querySelector('.modal-close');
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Logout button
    const logoutBtn = document.querySelector('.user-avatar');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Do you want to logout?')) {
                handleLogout();
            }
        });
    }
    
    // Compatibility selector
    const compatSelect = document.querySelector('.compat-select');
    if (compatSelect) {
        compatSelect.addEventListener('change', (e) => {
            updateCompatibility(e.target.value);
        });
    }
});
