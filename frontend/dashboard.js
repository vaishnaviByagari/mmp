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
    query,
    where,
    orderBy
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
let allRequests = [];
let currentFilter = 'All';

// Check authentication
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        console.log('User logged in:', user.email);
        await loadDashboardData();
    } else {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
    }
});

// Load all dashboard data
async function loadDashboardData() {
    try {
        await loadBloodRequests();
        updateStats();
        renderRequests();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Load blood requests from Firestore
async function loadBloodRequests() {
    try {
        console.log('Loading blood requests...');
        
        // Query all blood requests (you can filter by userId if needed)
        const q = query(
            collection(db, 'bloodRequests'),
            orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(q);
        allRequests = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log('Loaded requests:', allRequests.length);
    } catch (error) {
        console.error('Error loading requests:', error);
        // Try without ordering if index doesn't exist
        try {
            const querySnapshot = await getDocs(collection(db, 'bloodRequests'));
            allRequests = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })).sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
            });
            console.log('Loaded requests (fallback):', allRequests.length);
        } catch (err) {
            console.error('Error loading requests (fallback):', err);
            allRequests = [];
        }
    }
}

// Update statistics cards
function updateStats() {
    const total = allRequests.length;
    const pending = allRequests.filter(r => r.status === 'Pending').length;
    const partial = allRequests.filter(r => r.status === 'Partial').length;
    const completed = allRequests.filter(r => r.status === 'Completed').length;
    
    const cards = document.querySelectorAll('.stats .card');
    if (cards[0]) {
        cards[0].querySelector('h4').textContent = 'TOTAL REQUESTS';
        cards[0].querySelector('p').textContent = `${total} requests`;
    }
    if (cards[1]) {
        cards[1].querySelector('h4').textContent = 'PENDING';
        cards[1].querySelector('p').textContent = `${pending} awaiting`;
    }
    if (cards[2]) {
        cards[2].querySelector('h4').textContent = 'PARTIALLY FULFILLED';
        cards[2].querySelector('p').textContent = `${partial} in progress`;
    }
    if (cards[3]) {
        cards[3].querySelector('h4').textContent = 'COMPLETED';
        cards[3].querySelector('p').textContent = `${completed} fulfilled`;
    }
}

// Render requests table
function renderRequests() {
    const tbody = document.querySelector('tbody');
    if (!tbody) return;
    
    // Filter requests based on current filter
    let filteredRequests = allRequests;
    if (currentFilter !== 'All') {
        filteredRequests = allRequests.filter(r => r.status === currentFilter);
    }
    
    if (filteredRequests.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: #8B837A;">
                    <div style="font-size: 2rem; margin-bottom: 10px;">📋</div>
                    <div>No blood requests found</div>
                    <div style="font-size: 0.9rem; margin-top: 8px;">Click "+ New Request" to create one</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filteredRequests.map((request, index) => {
        const urgencyColors = {
            'Critical': '#DC2626',
            'Urgent': '#F59E0B',
            'Normal': '#10B981'
        };
        
        const statusColors = {
            'Pending': '#F59E0B',
            'Partial': '#3B82F6',
            'Completed': '#10B981'
        };
        
        const urgencyColor = urgencyColors[request.priority] || '#6B645C';
        const statusColor = statusColors[request.status] || '#6B645C';
        
        // Calculate priority score (simple algorithm)
        let priorityScore = 0;
        if (request.priority === 'Critical') priorityScore = 100;
        else if (request.priority === 'Urgent') priorityScore = 75;
        else priorityScore = 50;
        
        return `
            <tr>
                <td style="font-weight: 600;">#${String(index + 1).padStart(3, '0')}</td>
                <td>${request.hospitalName || request.hospital || 'N/A'}</td>
                <td>
                    <span style="display: inline-block; padding: 4px 12px; background: rgba(194,31,50,0.1); color: #C21F32; border-radius: 20px; font-weight: 600; font-size: 13px;">
                        ${request.bloodGroup || 'N/A'}
                    </span>
                </td>
                <td style="font-weight: 600;">${request.unitsRequired || 0}</td>
                <td>
                    <span style="color: ${urgencyColor}; font-weight: 600;">
                        ${request.priority || 'Normal'}
                    </span>
                </td>
                <td style="font-weight: 600; color: ${urgencyColor};">${priorityScore}</td>
                <td>
                    <span style="display: inline-block; padding: 4px 12px; background: ${statusColor}22; color: ${statusColor}; border-radius: 20px; font-weight: 500; font-size: 13px;">
                        ${request.status || 'Pending'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active state
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update filter
        currentFilter = btn.textContent.trim();
        renderRequests();
    });
});

// Refresh button
document.querySelector('.header-right .btn:not(.btn-primary)').addEventListener('click', async () => {
    const btn = document.querySelector('.header-right .btn:not(.btn-primary)');
    btn.textContent = '⟳ Refreshing...';
    btn.disabled = true;
    
    await loadDashboardData();
    
    btn.textContent = '↻ Refresh';
    btn.disabled = false;
});

// New Request button
document.querySelector('.btn-primary').addEventListener('click', () => {
    // Redirect to request form
    window.location.href = 'request.html';
});

// Sidebar navigation
document.querySelectorAll('.nav-item').forEach((item, index) => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        if (index === 0) {
            // Dashboard - already here
        } else if (index === 1) {
            // New Request
            window.location.href = 'request.html';
        } else if (index === 2) {
            // Find Donors
            window.location.href = 'donor_page.html';
        }
    });
});
