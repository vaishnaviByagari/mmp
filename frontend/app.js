// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    onAuthStateChanged,
    signOut 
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

(function () {
    'use strict';

    const ROTATE_INTERVAL_MS = 10000;
    const slides = document.querySelectorAll('.rotating-slide');
    const dots = document.getElementById('slideDots');
    const loginModal = document.getElementById('loginModal');
    const loginSignupBtn = document.getElementById('loginSignupBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userEmailEl = document.getElementById('userEmail');
    const modalClose = document.getElementById('modalClose');
    const modalLoginForm = document.getElementById('modalLoginForm');
    const actionCards = document.querySelectorAll('.action-card [data-go]');

    let currentIndex = 0;
    let rotateTimer = null;
    let currentUser = null;

    // Show loading indicator
    function showLoading(button) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = 'Loading...';
    }

    function hideLoading(button) {
        button.disabled = false;
        button.textContent = button.dataset.originalText || 'Submit';
    }

    // Show toast notification
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'error' ? '#DC2626' : type === 'success' ? '#16A34A' : '#3B82F6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Update navigation based on auth state
    function updateNavForAuth(user) {
        if (user) {
            userEmailEl.textContent = user.email;
            userEmailEl.style.display = 'inline';
            loginSignupBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';
        } else {
            userEmailEl.style.display = 'none';
            userEmailEl.textContent = '';
            loginSignupBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
        }
    }

    // Firebase Auth State Observer
    onAuthStateChanged(auth, (user) => {
        currentUser = user;
        updateNavForAuth(user);
        console.log('Auth state changed:', user ? user.email : 'Not logged in');
    });

    // Slide functionality
    function showSlide(index) {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;
        currentIndex = index;

        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === currentIndex);
        });

        const dotButtons = dots ? dots.querySelectorAll('.dot') : [];
        dotButtons.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
            dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
        });
    }

    function nextSlide() {
        showSlide(currentIndex + 1);
    }

    function startRotation() {
        if (rotateTimer) clearInterval(rotateTimer);
        rotateTimer = setInterval(nextSlide, ROTATE_INTERVAL_MS);
    }

    // Modal functions
    function openLoginModal() {
        if (loginModal) {
            loginModal.classList.add('is-open');
            loginModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeLoginModal() {
        if (loginModal) {
            loginModal.classList.remove('is-open');
            loginModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    // Handle login form submission
    if (modalLoginForm) {
        modalLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const emailInput = document.getElementById('modalEmail');
            const passwordInput = document.getElementById('modalPassword');
            const submitBtn = modalLoginForm.querySelector('button[type="submit"]');
            
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                showToast('Please fill in all fields', 'error');
                return;
            }

            showLoading(submitBtn);

            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                showToast('Login successful!', 'success');
                closeLoginModal();
                modalLoginForm.reset();
                
                // Redirect to donor page after short delay
                setTimeout(() => {
                    window.location.href = 'donor_page.html';
                }, 1000);
            } catch (error) {
                console.error('Login error:', error);
                let errorMessage = 'Login failed. Please try again.';
                
                if (error.code === 'auth/user-not-found') {
                    errorMessage = 'No account found with this email.';
                } else if (error.code === 'auth/wrong-password') {
                    errorMessage = 'Incorrect password.';
                } else if (error.code === 'auth/invalid-email') {
                    errorMessage = 'Invalid email address.';
                } else if (error.code === 'auth/too-many-requests') {
                    errorMessage = 'Too many failed attempts. Try again later.';
                }
                
                showToast(errorMessage, 'error');
            } finally {
                hideLoading(submitBtn);
            }
        });
    }

    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await signOut(auth);
                showToast('Logged out successfully', 'success');
                window.location.href = 'index.html';
            } catch (error) {
                console.error('Logout error:', error);
                showToast('Logout failed', 'error');
            }
        });
    }

    // Handle donate/request buttons
    function handleDonateClick() {
        if (currentUser) {
            window.location.href = 'donor_page.html';
        } else {
            openLoginModal();
        }
    }

    function handleRequestClick() {
        if (currentUser) {
            window.location.href = 'dashboard.html';
        } else {
            openLoginModal();
        }
    }

    // Event listeners
    if (dots) {
        dots.addEventListener('click', (e) => {
            const dot = e.target.closest('.dot');
            if (!dot) return;
            const index = parseInt(dot.getAttribute('data-index'), 10);
            if (!isNaN(index)) {
                showSlide(index);
                startRotation();
            }
        });
    }

    if (loginSignupBtn) {
        loginSignupBtn.addEventListener('click', openLoginModal);
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeLoginModal);
    }

    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) closeLoginModal();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && loginModal.classList.contains('is-open')) {
                closeLoginModal();
            }
        });
    }

    actionCards.forEach((btn) => {
        if (!btn) return;
        btn.addEventListener('click', () => {
            const go = btn.getAttribute('data-go');
            if (go === 'donate') handleDonateClick();
            else if (go === 'request') handleRequestClick();
        });
    });

    // Initialize
    showSlide(0);
    startRotation();
})();
