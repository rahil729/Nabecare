/* ==========================================
   NABECARE - Healthcare Login/Signup JavaScript
   ========================================== */

const configuredApiUrl = window.NABECARE_API_URL || '';
const API_BASE_URL = configuredApiUrl.includes('REPLACE_WITH_RENDER')
    ? 'http://127.0.0.1:8001'
    : configuredApiUrl.replace(/\/$/, '');

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // TAB SWITCHING
    // ==========================================
    const tabBtns = document.querySelectorAll('.tab-btn');

    function setActiveTab(tab) {
        tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        const activePanelId = tab === 'signup' ? 'signup-form' : 'login-form';
        document.querySelectorAll('.form-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === activePanelId);
        });
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setActiveTab(btn.dataset.tab);
        });
    });

    // ==========================================
    // PASSWORD VISIBILITY TOGGLE
    // ==========================================
    window.togglePassword = function(inputId, btn) {
        const input = document.getElementById(inputId);
        const icon = btn.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.replace('fa-eye', 'fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.replace('fa-eye-slash', 'fa-eye');
        }
    };

    // ==========================================
    // PASSWORD STRENGTH METER
    // ==========================================
    const signupPassword = document.getElementById('signupPassword');
    const strengthBar = document.getElementById('strengthBar');

    if (signupPassword) {
        signupPassword.addEventListener('input', () => {
            const val = signupPassword.value;
            const strength = calculatePasswordStrength(val);
            
            strengthBar.className = 'strength-bar';
            
            if (val.length === 0) {
                strengthBar.style.width = '0%';
                return;
            }
            
            if (strength < 2) {
                strengthBar.classList.add('weak');
            } else if (strength < 4) {
                strengthBar.classList.add('medium');
            } else {
                strengthBar.classList.add('strong');
            }
        });
    }

    function calculatePasswordStrength(password) {
        let score = 0;
        
        // Length
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        
        // Contains uppercase
        if (/[A-Z]/.test(password)) score++;
        
        // Contains lowercase
        if (/[a-z]/.test(password)) score++;
        
        // Contains number
        if (/[0-9]/.test(password)) score++;
        
        // Contains special char
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        return score;
    }

    // ==========================================
    // AADHAAR / ABHA FORMATTING
    // ==========================================
    function formatAadhaar(value) {
        // Remove non-digits
        const digits = value.replace(/\D/g, '');
        // Format: XXXX XXXX XXXX
        if (digits.length <= 4) return digits;
        if (digits.length <= 8) return digits.slice(0, 4) + ' ' + digits.slice(4);
        return digits.slice(0, 4) + ' ' + digits.slice(4, 8) + ' ' + digits.slice(8, 12);
    }

    function formatABHA(value) {
        // Remove non-digits
        const digits = value.replace(/\D/g, '');
        // Format: XX-XXXX-XXXX-XXXX
        if (digits.length <= 2) return digits;
        if (digits.length <= 6) return digits.slice(0, 2) + '-' + digits.slice(2);
        if (digits.length <= 10) return digits.slice(0, 2) + '-' + digits.slice(2, 6) + '-' + digits.slice(6);
        return digits.slice(0, 2) + '-' + digits.slice(2, 6) + '-' + digits.slice(6, 10) + '-' + digits.slice(10, 14);
    }

    // ==========================================
    // LOGIN FORM - ID TYPE SWITCH
    // ==========================================
    const loginIdRadios = document.querySelectorAll('input[name="loginIdType"]');
    const loginIdInput = document.getElementById('loginId');
    const loginIdLabel = document.getElementById('loginIdLabel');
    const loginIdHint = document.getElementById('loginIdHint');
    const loginIdError = document.getElementById('loginIdError');

    if (loginIdRadios.length) {
        loginIdRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                const type = radio.value;
                loginIdInput.value = '';
                loginIdInput.classList.remove('error', 'success');
                loginIdError.textContent = '';
                
                if (type === 'aadhaar') {
                    loginIdLabel.textContent = 'Aadhaar Number';
                    loginIdInput.placeholder = 'Enter 12-digit Aadhaar number';
                    loginIdInput.maxLength = 14;
                    loginIdHint.textContent = 'Format: XXXX XXXX XXXX';
                } else {
                    loginIdLabel.textContent = 'ABHA ID';
                    loginIdInput.placeholder = 'Enter 14-digit ABHA ID';
                    loginIdInput.maxLength = 17;
                    loginIdHint.textContent = 'Format: XX-XXXX-XXXX-XXXX';
                }
            });
        });

        // Format login ID input
        loginIdInput.addEventListener('input', () => {
            const type = document.querySelector('input[name="loginIdType"]:checked').value;
            loginIdInput.classList.remove('error', 'success');
            loginIdError.textContent = '';
            
            if (type === 'aadhaar') {
                loginIdInput.value = formatAadhaar(loginIdInput.value);
            } else {
                loginIdInput.value = formatABHA(loginIdInput.value);
            }
        });
    }

    // ==========================================
    // SIGNUP FORM - AADHAAR & ABHA FORMATTING
    // ==========================================
    const aadhaarInput = document.getElementById('aadhaar');
    if (aadhaarInput) {
        aadhaarInput.addEventListener('input', () => {
            aadhaarInput.value = formatAadhaar(aadhaarInput.value);
            aadhaarInput.classList.remove('error', 'success');
            document.getElementById('aadhaarError').textContent = '';
        });
    }

    const abhaInput = document.getElementById('abha');
    if (abhaInput) {
        abhaInput.addEventListener('input', () => {
            abhaInput.value = formatABHA(abhaInput.value);
            abhaInput.classList.remove('error', 'success');
            document.getElementById('abhaError').textContent = '';
        });
    }

    // ==========================================
    // MOBILE NUMBER FORMATTING
    // ==========================================
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '').slice(0, 10);
        });
    });

    // ==========================================
    // LOGIN FORM VALIDATION
    // ==========================================
    const appShell = document.getElementById('appShell');
    const authSection = document.querySelector('.auth-section');
    const homePage = document.getElementById('homePage');
    const logoutBtn = document.getElementById('logoutBtn');
    const userName = document.getElementById('userName');

    function showHomePage(name = 'Patient') {
        if (authSection) authSection.classList.add('hidden');
        if (homePage) homePage.classList.remove('hidden');
        if (userName) userName.textContent = name;
    }

    function showAuthPage() {
        if (authSection) authSection.classList.remove('hidden');
        if (homePage) homePage.classList.add('hidden');
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            showAuthPage();
            showToast('You have been logged out.', 'info');
        });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const type = document.querySelector('input[name="loginIdType"]:checked').value;
            const loginId = loginIdInput.value.trim();
            const password = document.getElementById('loginPassword').value;
            
            let isValid = true;
            
            // Validate ID
            if (!loginId) {
                showFieldError(loginIdInput, loginIdError, 'Please enter your ID');
                isValid = false;
            } else if (type === 'aadhaar') {
                const digits = loginId.replace(/\s/g, '');
                if (digits.length !== 12 || !/^\d{12}$/.test(digits)) {
                    showFieldError(loginIdInput, loginIdError, 'Please enter a valid 12-digit Aadhaar number');
                    isValid = false;
                } else {
                    showFieldSuccess(loginIdInput);
                }
            } else {
                const digits = loginId.replace(/\D/g, '');
                if (digits.length !== 14 || !/^\d{14}$/.test(digits)) {
                    showFieldError(loginIdInput, loginIdError, 'Please enter a valid 14-digit ABHA ID');
                    isValid = false;
                } else {
                    showFieldSuccess(loginIdInput);
                }
            }
            
            // Validate password
            if (!password) {
                showFieldError(
                    document.getElementById('loginPassword'), 
                    document.getElementById('loginPasswordError'), 
                    'Please enter your password'
                );
                isValid = false;
            } else if (password.length < 6) {
                showFieldError(
                    document.getElementById('loginPassword'), 
                    document.getElementById('loginPasswordError'), 
                    'Password must be at least 6 characters'
                );
                isValid = false;
            } else {
                showFieldSuccess(document.getElementById('loginPassword'));
            }
            
            if (isValid) {
                await submitLogin(loginId, password);
            }
        });
    }

    async function submitLogin(identifier, password) {
        const btn = loginForm.querySelector('.submit-btn');
        btn.classList.add('loading');
        btn.innerHTML = '<span class="spinner"></span>';
        
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, password })
            });
            const result = await response.json();

            if (response.ok && result.success) {
                showToast(result.message || 'Welcome back! Login successful.', 'success');
                loginForm.reset();
                document.querySelectorAll('#loginForm .error-message').forEach(el => el.textContent = '');
                document.querySelectorAll('#loginForm input').forEach(el => el.classList.remove('error', 'success'));
                const name = result.user?.fullName || 'Patient';
                showHomePage(name || 'Patient');
            } else {
                showToast(result.message || 'Login failed. Please try again.', 'error');
            }
        } catch (error) {
            showToast('Unable to reach the authentication server. Please try again.', 'error');
        } finally {
            btn.classList.remove('loading');
            btn.innerHTML = '<span>Sign In</span><i class="fas fa-arrow-right"></i>';
        }
    }

    // ==========================================
    // SIGNUP FORM - MULTI-STEP
    // ==========================================
    let currentStep = 1;
    const totalSteps = 3;

    window.nextSignupStep = function(step) {
        // Validate current step
        if (!validateSignupStep(currentStep)) return;
        
        // Move to next step
        goToStep(step);
    };

    window.prevSignupStep = function(step) {
        goToStep(step);
    };

    function goToStep(step) {
        currentStep = step;
        
        // Update step indicators
        document.querySelectorAll('.step').forEach(el => {
            const stepNum = parseInt(el.dataset.step);
            el.classList.remove('active', 'completed');
            
            if (stepNum === step) {
                el.classList.add('active');
            } else if (stepNum < step) {
                el.classList.add('completed');
            }
        });
        
        // Show step content
        document.querySelectorAll('.step-content').forEach(el => {
            el.classList.remove('active');
            if (parseInt(el.dataset.step) === step) {
                el.classList.add('active');
            }
        });
    }

    function validateSignupStep(step) {
        let isValid = true;
        
        if (step === 1) {
            // Validate personal info
            const fullName = document.getElementById('fullName');
            const dob = document.getElementById('dob');
            const gender = document.getElementById('gender');
            const phone = document.getElementById('phone');
            const email = document.getElementById('email');
            
            if (!fullName.value.trim()) {
                showFieldError(fullName, document.getElementById('fullNameError'), 'Please enter your full name');
                isValid = false;
            } else if (fullName.value.trim().length < 2) {
                showFieldError(fullName, document.getElementById('fullNameError'), 'Name must be at least 2 characters');
                isValid = false;
            } else {
                showFieldSuccess(fullName);
                document.getElementById('fullNameError').textContent = '';
            }
            
            if (!dob.value) {
                showFieldError(dob, document.getElementById('dobError'), 'Please select your date of birth');
                isValid = false;
            } else {
                const birthDate = new Date(dob.value);
                const today = new Date();
                let age = today.getFullYear() - birthDate.getFullYear();
                const m = today.getMonth() - birthDate.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
                
                if (age < 12) {
                    showFieldError(dob, document.getElementById('dobError'), 'You must be at least 12 years old');
                    isValid = false;
                } else if (age > 120) {
                    showFieldError(dob, document.getElementById('dobError'), 'Please enter a valid date of birth');
                    isValid = false;
                } else {
                    showFieldSuccess(dob);
                    document.getElementById('dobError').textContent = '';
                }
            }
            
            if (!gender.value) {
                showFieldError(gender, document.getElementById('genderError'), 'Please select your gender');
                isValid = false;
            } else {
                showFieldSuccess(gender);
                document.getElementById('genderError').textContent = '';
            }
            
            const phoneVal = phone.value.replace(/\D/g, '');
            if (!phoneVal) {
                showFieldError(phone, document.getElementById('phoneError'), 'Please enter your mobile number');
                isValid = false;
            } else if (phoneVal.length !== 10) {
                showFieldError(phone, document.getElementById('phoneError'), 'Please enter a valid 10-digit mobile number');
                isValid = false;
            } else {
                showFieldSuccess(phone);
                document.getElementById('phoneError').textContent = '';
            }
            
            if (!email.value.trim()) {
                showFieldError(email, document.getElementById('emailError'), 'Please enter your email address');
                isValid = false;
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
                showFieldError(email, document.getElementById('emailError'), 'Please enter a valid email address');
                isValid = false;
            } else {
                showFieldSuccess(email);
                document.getElementById('emailError').textContent = '';
            }
        }
        
        if (step === 2) {
            // Validate identity info
            const aadhaar = document.getElementById('aadhaar');
            const digits = aadhaar.value.replace(/\s/g, '');
            
            if (!digits) {
                showFieldError(aadhaar, document.getElementById('aadhaarError'), 'Please enter your Aadhaar number');
                isValid = false;
            } else if (digits.length !== 12 || !/^\d{12}$/.test(digits)) {
                showFieldError(aadhaar, document.getElementById('aadhaarError'), 'Please enter a valid 12-digit Aadhaar number');
                isValid = false;
            } else {
                showFieldSuccess(aadhaar);
                document.getElementById('aadhaarError').textContent = '';
            }
            
            // ABHA is optional, but validate format if provided
            const abha = document.getElementById('abha');
            if (abha.value.trim()) {
                const abhaDigits = abha.value.replace(/\D/g, '');
                if (abhaDigits.length !== 14) {
                    showFieldError(abha, document.getElementById('abhaError'), 'ABHA ID must be 14 digits');
                    isValid = false;
                } else {
                    showFieldSuccess(abha);
                    document.getElementById('abhaError').textContent = '';
                }
            }
        }
        
        if (step === 3) {
            // Validate security info
            const password = document.getElementById('signupPassword');
            const confirm = document.getElementById('confirmPassword');
            const agreeTerms = document.getElementById('agreeTerms');
            
            if (!password.value) {
                showFieldError(password, document.getElementById('signupPasswordError'), 'Please create a password');
                isValid = false;
            } else if (password.value.length < 8) {
                showFieldError(password, document.getElementById('signupPasswordError'), 'Password must be at least 8 characters');
                isValid = false;
            } else {
                showFieldSuccess(password);
                document.getElementById('signupPasswordError').textContent = '';
            }
            
            if (!confirm.value) {
                showFieldError(confirm, document.getElementById('confirmPasswordError'), 'Please confirm your password');
                isValid = false;
            } else if (confirm.value !== password.value) {
                showFieldError(confirm, document.getElementById('confirmPasswordError'), 'Passwords do not match');
                isValid = false;
            } else {
                showFieldSuccess(confirm);
                document.getElementById('confirmPasswordError').textContent = '';
            }
            
            if (!agreeTerms.checked) {
                document.getElementById('agreeTermsError').textContent = 'Please agree to the Terms of Service';
                isValid = false;
            } else {
                document.getElementById('agreeTermsError').textContent = '';
            }
        }
        
        return isValid;
    }

    // ==========================================
    // SIGNUP FORM SUBMIT
    // ==========================================
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!validateSignupStep(3)) return;
            
            const btn = signupForm.querySelector('.submit-btn');
            btn.classList.add('loading');
            btn.innerHTML = '<span class="spinner"></span>';

            const payload = {
                fullName: document.getElementById('fullName').value.trim(),
                dob: document.getElementById('dob').value,
                gender: document.getElementById('gender').value,
                phone: document.getElementById('phone').value,
                email: document.getElementById('email').value.trim(),
                aadhaar: document.getElementById('aadhaar').value.trim(),
                abha: document.getElementById('abha').value.trim(),
                address: document.getElementById('address').value.trim(),
                password: document.getElementById('signupPassword').value
            };
            
            try {
                const response = await fetch(`${API_BASE_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    showToast('Account created successfully! Welcome to NabeCare.', 'success');
                    signupForm.reset();
                    document.querySelectorAll('#signupForm .error-message').forEach(el => el.textContent = '');
                    document.querySelectorAll('#signupForm input, #signupForm select').forEach(el => el.classList.remove('error', 'success'));
                    strengthBar.style.width = '0%';
                    strengthBar.className = 'strength-bar';
                    goToStep(1);
                    setActiveTab('login');
                } else {
                    showToast(result.message || 'Account creation failed.', 'error');
                }
            } catch (error) {
                showToast('Unable to reach the authentication server. Please try again.', 'error');
            } finally {
                btn.classList.remove('loading');
                btn.innerHTML = '<span>Create Account</span><i class="fas fa-user-check"></i>';
            }
        });
    }

    // ==========================================
    // FORGOT PASSWORD
    // ==========================================
    const forgotPanel = document.getElementById('forgot-password');
    const loginPanel = document.getElementById('login-form');

    window.showForgotPassword = function(e) {
        if (e) e.preventDefault();
        document.querySelectorAll('.form-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'forgot-password');
        });
    };

    window.hideForgotPassword = function() {
        document.querySelectorAll('.form-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'login-form');
        });
    };

    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
        forgotForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const resetId = document.getElementById('resetId');
            const errorEl = document.getElementById('resetIdError');
            
            if (!resetId.value.trim()) {
                showFieldError(resetId, errorEl, 'Please enter your Aadhaar or ABHA ID');
                return;
            }
            
            const digits = resetId.value.replace(/\D/g, '');
            if (digits.length !== 12 && digits.length !== 14) {
                showFieldError(resetId, errorEl, 'Please enter a valid Aadhaar (12-digit) or ABHA ID (14-digit)');
                return;
            }
            
            showFieldSuccess(resetId);
            
            // Simulate sending OTP
            const btn = forgotForm.querySelector('.submit-btn');
            btn.classList.add('loading');
            btn.innerHTML = '<span class="spinner"></span>';
            
            setTimeout(() => {
                btn.classList.remove('loading');
                btn.innerHTML = '<i class="fas fa-paper-plane"></i><span>Send OTP</span>';
                
                showToast('OTP sent to your registered mobile number!', 'success');
                
                // Hide forgot and show login
                hideForgotPassword();
                forgotForm.reset();
                resetId.classList.remove('success');
                errorEl.textContent = '';
                
                // Show info message on login
                showToast('Please check your phone for OTP to reset password.', 'info');
            }, 2000);
        });
    }

    // ==========================================
    // OTP LOGIN
    // ==========================================
    const otpPanel = document.getElementById('otp-login');

    window.showOtpLogin = function() {
        document.querySelectorAll('.form-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'otp-login');
        });
    };

    window.hideOtpLogin = function() {
        document.querySelectorAll('.form-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'login-form');
        });
        resetOtpForm();
    };

    const otpForm = document.getElementById('otpForm');
    const otpPhone = document.getElementById('otpPhone');
    const otpSection = document.getElementById('otpSection');
    const otpSubmitBtn = document.getElementById('otpSubmitBtn');
    let otpTimer = null;
    let otpCountdown = 30;

    function resetOtpForm() {
        otpSection.classList.add('hidden');
        document.getElementById('otpDemoHint').classList.add('hidden');
        document.getElementById('otpDemoHint').textContent = '';
        otpSubmitBtn.innerHTML = '<span>Send OTP</span><i class="fas fa-arrow-right"></i>';
        document.querySelectorAll('.otp-box').forEach(box => box.value = '');
        if (otpTimer) clearInterval(otpTimer);
        document.getElementById('otpTimer').querySelector('span').textContent = '30';
        document.getElementById('resendOtp').disabled = true;
        otpPhone.value = '';
        otpPhone.classList.remove('error', 'success');
        document.getElementById('otpPhoneError').textContent = '';
    }

    if (otpForm) {
        otpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const phoneVal = otpPhone.value.replace(/\D/g, '');
            
            if (otpSection.classList.contains('hidden')) {
                // Step 1: Send OTP
                if (!phoneVal) {
                    showFieldError(otpPhone, document.getElementById('otpPhoneError'), 'Please enter your mobile number');
                    return;
                }
                if (phoneVal.length !== 10) {
                    showFieldError(otpPhone, document.getElementById('otpPhoneError'), 'Please enter a valid 10-digit mobile number');
                    return;
                }
                
                showFieldSuccess(otpPhone);
                otpSubmitBtn.classList.add('loading');
                otpSubmitBtn.innerHTML = '<span class="spinner"></span>';
                try {
                    const response = await fetch(`${API_BASE_URL}/otp/request`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phone: phoneVal })
                    });
                    const result = await response.json();
                    if (!response.ok || !result.success) {
                        showFieldError(otpPhone, document.getElementById('otpPhoneError'), result.message || 'Unable to send OTP');
                        return;
                    }
                    otpSection.classList.remove('hidden');
                    document.getElementById('otpDemoHint').classList.add('hidden');
                    otpSubmitBtn.innerHTML = '<span>Verify OTP</span><i class="fas fa-check"></i>';
                    startOtpTimer();
                    showToast('OTP sent to your registered mobile number.', 'success');
                    document.querySelector('.otp-box').focus();
                } catch (error) {
                    showToast('Unable to reach the authentication server. Please try again.', 'error');
                } finally {
                    otpSubmitBtn.classList.remove('loading');
                    if (otpSection.classList.contains('hidden')) {
                        otpSubmitBtn.innerHTML = '<span>Send OTP</span><i class="fas fa-arrow-right"></i>';
                    }
                }
            } else {
                // Step 2: Verify OTP
                let otpValue = '';
                document.querySelectorAll('.otp-box').forEach(box => {
                    otpValue += box.value;
                });
                
                if (otpValue.length !== 6) {
                    document.getElementById('otpCodeError').textContent = 'Please enter complete 6-digit OTP';
                    return;
                }
                
                document.getElementById('otpCodeError').textContent = '';
                
                otpSubmitBtn.classList.add('loading');
                otpSubmitBtn.innerHTML = '<span class="spinner"></span>';
                
                try {
                    const response = await fetch(`${API_BASE_URL}/otp/verify`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phone: phoneVal, code: otpValue })
                    });
                    const result = await response.json();
                    if (!response.ok || !result.success) {
                        document.getElementById('otpCodeError').textContent = result.message || 'Invalid or expired OTP';
                        return;
                    }
                    otpSubmitBtn.classList.remove('loading');
                    otpSubmitBtn.innerHTML = '<span>Verify OTP</span><i class="fas fa-check"></i>';
                    showToast('OTP verified! Welcome to NabeCare.', 'success');
                    resetOtpForm();
                    hideOtpLogin();
                    showHomePage(result.user?.fullName || 'Patient');
                } catch (error) {
                    showToast('Unable to reach the authentication server. Please try again.', 'error');
                } finally {
                    otpSubmitBtn.classList.remove('loading');
                    otpSubmitBtn.innerHTML = '<span>Verify OTP</span><i class="fas fa-check"></i>';
                }
            }
        });
    }

    function startOtpTimer() {
        otpCountdown = 30;
        const timerSpan = document.getElementById('timerCount');
        const resendBtn = document.getElementById('resendOtp');
        resendBtn.disabled = true;
        
        if (otpTimer) clearInterval(otpTimer);
        
        otpTimer = setInterval(() => {
            otpCountdown--;
            timerSpan.textContent = otpCountdown;
            
            if (otpCountdown <= 0) {
                clearInterval(otpTimer);
                resendBtn.disabled = false;
                timerSpan.textContent = '0';
            }
        }, 1000);
    }

    document.getElementById('resendOtp').addEventListener('click', async () => {
        const phoneVal = otpPhone.value.replace(/\D/g, '');
        const resendBtn = document.getElementById('resendOtp');
        resendBtn.disabled = true;
        try {
            const response = await fetch(`${API_BASE_URL}/otp/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: phoneVal })
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                showToast(result.message || 'Unable to resend OTP.', 'error');
                return;
            }
            startOtpTimer();
            showToast('OTP resent successfully.', 'info');
            document.querySelectorAll('.otp-box').forEach(box => {
                box.value = '';
                box.classList.remove('filled');
            });
            document.querySelector('.otp-box').focus();
        } catch (error) {
            showToast('Unable to reach the authentication server. Please try again.', 'error');
        } finally {
            if (otpCountdown > 0) resendBtn.disabled = true;
        }
    });

    // OTP input auto-focus
    document.querySelectorAll('.otp-box').forEach((box, index, boxes) => {
        box.addEventListener('input', () => {
            if (box.value.length === 1) {
                box.classList.add('filled');
                if (index < boxes.length - 1) {
                    boxes[index + 1].focus();
                }
            }
        });
        
        box.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !box.value && index > 0) {
                boxes[index - 1].focus();
                boxes[index - 1].classList.remove('filled');
            }
        });
        
        box.addEventListener('paste', (e) => {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            const digits = paste.replace(/\D/g, '').slice(0, 6);
            
            digits.split('').forEach((digit, i) => {
                if (boxes[i]) {
                    boxes[i].value = digit;
                    boxes[i].classList.add('filled');
                }
            });
            
            const nextIndex = Math.min(digits.length, boxes.length - 1);
            boxes[nextIndex].focus();
        });
    });

    // ==========================================
    // FIELD ERROR / SUCCESS HELPERS
    // ==========================================
    function showFieldError(input, errorEl, message) {
        input.classList.add('error');
        input.classList.remove('success');
        if (errorEl) errorEl.textContent = message;
    }

    function showFieldSuccess(input) {
        input.classList.remove('error');
        input.classList.add('success');
    }

    // ==========================================
    // TOAST NOTIFICATIONS
    // ==========================================
    window.showToast = function(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle'
        };
        
        toast.innerHTML = `
            <i class="fas ${icons[type] || icons.info}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 4000);
    };

    // ==========================================
    // KEYBOARD SHORTCUTS
    // ==========================================
    document.addEventListener('keydown', (e) => {
        // Escape key - close forgot password or OTP
        if (e.key === 'Escape') {
            if (forgotPanel.classList.contains('active')) {
                hideForgotPassword();
            } else if (otpPanel.classList.contains('active')) {
                hideOtpLogin();
            }
        }
    });

    // ==========================================
    // INITIAL SETUP
    // ==========================================
    console.log('🏥 NabeCare - Healthcare Login System');
    console.log('🔐 Secure Aadhaar & ABHA Authentication');
    console.log('📋 System initialized successfully');

});

