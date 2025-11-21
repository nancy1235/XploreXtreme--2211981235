// Handle login form submission
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            try {
                const result = await authAPI.login(email, password);
                
                if (result.access_token) {
                    // Get user profile to check role
                    const user = await authAPI.getCurrentUser();
                    
                    uiHelpers.showSuccess('Login successful! Redirecting...');
                    
                    // Redirect based on role
                    setTimeout(() => {
                        if (user.role === 'ADMIN') {
                            window.location.href = 'admin-dashboard.html';
                        } else {
                            window.location.href = 'user-dashboard.html';
                        }
                    }, 1000);
                }
            } catch (error) {
                console.error('Login error:', error);
                uiHelpers.showError(error.response?.data?.message || 'Invalid email or password');
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;

            if (password !== confirmPassword) {
                uiHelpers.showError('Passwords do not match!');
                return;
            }

            try {
                await authAPI.register(name, email, password);
                uiHelpers.showSuccess('Registration successful! Please login.');
                
                // Switch to login tab
                setTimeout(() => {
                    document.querySelector('[href="#login"]').click();
                    document.getElementById('login-email').value = email;
                }, 1500);
            } catch (error) {
                console.error('Registration error:', error);
                uiHelpers.showError(error.response?.data?.message || 'Registration failed');
            }
        });
    }
});
