// ═══════════════════════════════
//  auth.js — Login / Register
// ═══════════════════════════════

function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const pass  = document.getElementById('reg-pass').value;
  const role  = document.getElementById('reg-role').value;

  if (!name)            return showToast('Please enter your full name.', 'error');
  if (!email)           return showToast('Please enter your email address.', 'error');
  if (!pass)            return showToast('Please enter a password.', 'error');
  if (pass.length < 6)  return showToast('Password must be at least 6 characters.', 'error');
  if (APP.users.find(u => u.email === email))
    return showToast('This email is already registered.', 'error');

  const newUser = {
    id: 'u' + Date.now(),
    name, email, password: pass, role,
    registered: new Date().toISOString().slice(0,10),
    active: true
  };
  APP.users.push(newUser);
  addLog('USER_REGISTER', email, `New ${role} registered`);
  showToast('Account created! Please sign in.', 'success');
  showPage('login');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass  = document.getElementById('login-pass').value;

  if (!email || !pass) return showToast('Please enter your email and password.', 'error');
  const user = APP.users.find(u => u.email === email && u.password === pass);
  if (!user) return showToast('Incorrect email or password.', 'error');
  loginUser(user);
}

function demoLogin(role) {
  const user = APP.users.find(u => u.role === role);
  if (user) loginUser(user);
}

function loginUser(user) {
  APP.currentUser = user;
  addLog('USER_LOGIN', user.email, 'Signed in successfully');
  updateNavbar();
  showToast(`Welcome back, ${user.name.split(' ')[0]}! 👋`, 'success');
  if (user.role === 'admin') showPage('admin');
  else showPage('voter-dashboard');
}

function doLogout() {
  if (APP.currentUser) {
    addLog('USER_LOGOUT', APP.currentUser.email, 'Signed out');
  }
  APP.currentUser = null;
  updateNavbar();
  showPage('landing');
  showToast('You have been signed out.', 'success');
}

function updateNavbar() {
  const nav = document.getElementById('nav-actions');
  if (APP.currentUser) {
    const dashPage = APP.currentUser.role === 'admin' ? 'admin' : 'voter-dashboard';
    nav.innerHTML = `
      <span style="font-size:.82rem;color:var(--muted)">👤 ${APP.currentUser.name}</span>
      <button class="btn btn-ghost" onclick="showPage('${dashPage}')">
        ${APP.currentUser.role === 'admin' ? '⚙️ Admin' : '🏠 Dashboard'}
      </button>
      <button class="btn btn-danger" onclick="doLogout()">Sign Out</button>`;
  } else {
    nav.innerHTML = `
      <button class="btn btn-ghost" onclick="showPage('login')">Login</button>
      <button class="btn btn-primary" onclick="showPage('register')">Register</button>`;
  }
}
