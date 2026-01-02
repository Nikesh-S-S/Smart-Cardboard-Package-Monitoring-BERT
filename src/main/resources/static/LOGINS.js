// Toggle between login and registration forms
function toggleForm() { 
    let loginBox = document.getElementById("login-box");
    let registerBox = document.getElementById("register-box");

    if (loginBox.classList.contains("hidden")) {
        registerBox.classList.add("hidden");
        setTimeout(() => loginBox.classList.remove("hidden"), 300);
    } else {
        loginBox.classList.add("hidden");
        setTimeout(() => registerBox.classList.remove("hidden"), 300);
    }
}

// Validate registration form before submitting
function validateRegister() {
    let password = document.getElementById("register-password").value;
    let confirmPassword = document.getElementById("confirm-password").value;
    let errorMsg = document.getElementById("error-msg");

    let passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{6,}$/; // Must contain a number, special char & 6+ chars

    if (!passwordRegex.test(password)) {
        errorMsg.innerText = "Password must contain at least one number, one special character, and be at least 6 characters long.";
        errorMsg.classList.add("show");
        return false;
    }

    if (password !== confirmPassword) {
        errorMsg.innerText = "Passwords do not match!";
        errorMsg.classList.add("show");
        return false;
    }

    errorMsg.classList.remove("show");
    return true;
}

// Register User
function registerUser(event) {
    event.preventDefault(); // Prevent form refresh

    if (!validateRegister()) return false; // Validate before sending request

    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    fetch("http://localhost:8081/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    })
    .then(response => {
        if (!response.ok) return response.text().then(text => { throw new Error(text); });
        return response.json();
    })
    .then(data => {
        Swal.fire({
            icon: 'success',
            title: 'Registration Successful!',
            text: 'Please log in.',
            timer: 1500,
            showConfirmButton: false
        }).then(() => {
            window.location.href = "LOGINS.html"; // Redirect to login page
        });
    })
    .catch(error => {
        Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: error.message
        });
    });

    return false;
}

// User Login
function userLogin(event) {
    event.preventDefault(); // Prevent form refresh

    const email = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    // Basic validation
    if (!email || !password) {
        Swal.fire({
            icon: 'error',
            title: 'Login Failed',
            text: 'Please enter both email and password'
        });
        return false;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        Swal.fire({
            icon: 'error',
            title: 'Invalid Email',
            text: 'Please enter a valid email address'
        });
        return false;
    }

    console.log('Attempting login with email:', email);

    fetch("http://localhost:8081/api/users/login", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => {
        console.log('Login response status:', response.status);
        if (!response.ok) {
            return response.text().then(text => {
                console.error('Login error response:', text);
                throw new Error(text || 'Login failed. Please check your credentials.');
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Login successful, user data:', data);
        if (!data || !data.id) {
            throw new Error('Invalid response from server');
        }

        // Clear any existing session data
        sessionStorage.clear();
        
        // Store user information in session storage
        sessionStorage.setItem('userId', data.id);
        sessionStorage.setItem('userName', data.name || 'User');
        sessionStorage.setItem('userEmail', data.email);
        
        Swal.fire({
            icon: 'success',
            title: 'Login Successful!',
            text: 'Redirecting to your dashboard.',
            timer: 1500,
            showConfirmButton: false
        }).then(() => {
            window.location.href = "userdashboard.html";
        });
    })
    .catch(error => {
        console.error('Login error:', error);
        Swal.fire({
            icon: 'error',
            title: 'Login Failed',
            text: error.message || 'An error occurred during login. Please try again.'
        });
    });

    return false;
}

// Admin Login
function adminLogin(event) {
    event.preventDefault(); // Prevent form refresh

    const username = document.getElementById("admin-username").value;
    const password = document.getElementById("admin-password").value;

    fetch("http://localhost:8081/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(response => {
        if (!response.ok) return response.text().then(text => { throw new Error(text); });
        return response.json();
    })
    .then(data => {
        // Clear any existing session data
        sessionStorage.clear();
        
        // Store admin information in session storage
        sessionStorage.setItem('adminId', data.id);
        sessionStorage.setItem('adminName', data.username);
        
        Swal.fire({
            icon: 'success',
            title: 'Admin Login Successful!',
            text: 'Redirecting to admin dashboard.',
            timer: 1500,
            showConfirmButton: false
        }).then(() => {
            window.location.href = "admindashboard.html"; // Redirect on success
        });
    })
    .catch(error => {
        Swal.fire({
            icon: 'error',
            title: 'Admin Login Failed',
            text: error.message || 'Invalid credentials'
        });
    });

    return false;
}
