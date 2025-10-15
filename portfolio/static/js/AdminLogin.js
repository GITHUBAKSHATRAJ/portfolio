document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    fetch("/admin-login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.location.href = "/admin-dashboard";  // redirect on success
        } else {
            errorDiv.textContent = data.error || "Login failed";
        }
    })
    .catch(error => {
        errorDiv.textContent = "Server error";
        console.error(error);
    });
});
