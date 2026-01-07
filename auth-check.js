const onAuthPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html');
const loggedIn = localStorage.getItem('loggedIn') === 'true';

if (onAuthPage) {
    if (loggedIn) {
        window.location.href = 'index.html';
    }
} else {
    const loginButton = document.querySelector('.auth-buttons a[href="login.html"]');
    const registerButton = document.querySelector('.auth-buttons a[href="register.html"]');
    const signOutButton = document.getElementById('sign-out-button');

    if (loggedIn) {
        if (loginButton) loginButton.style.display = 'none';
        if (registerButton) registerButton.style.display = 'none';
        if (signOutButton) signOutButton.style.display = 'block';

        if (signOutButton) {
            signOutButton.addEventListener('click', () => {
                localStorage.removeItem('loggedIn');
                window.location.href = 'login.html';
            });
        }
    } else {
        if (loginButton) loginButton.style.display = 'block';
        if (registerButton) registerButton.style.display = 'block';
        if (signOutButton) signOutButton.style.display = 'none';
    }
}
