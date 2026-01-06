async function sha256Hex(input){
  const enc = new TextEncoder();
  const data = enc.encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

document.addEventListener('DOMContentLoaded', function(){
  const form = document.getElementById('loginForm');
  const err = document.getElementById('error');
  const toggle = document.getElementById('togglePw');
  const pw = document.getElementById('password');
  const userInput = document.getElementById('username');
  const rememberEl = document.getElementById('remember');

  // Toggle show/hide password
  toggle.addEventListener('click', ()=>{
    if(pw.type === 'password'){ pw.type = 'text'; toggle.textContent = 'Hide'; }
    else { pw.type = 'password'; toggle.textContent = 'Show'; }
  });

  // Pre-fill username if remembered
  const remembered = localStorage.getItem('cq_remember');
  if(remembered){ userInput.value = remembered; rememberEl.checked = true; }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    err.hidden = true;
    const u = userInput.value.trim();
    const p = pw.value;
    const remember = rememberEl.checked;

    if(!u || !p){ err.textContent = 'Please enter both username and password.'; err.hidden = false; return; }

    // Check local storage users
    const users = JSON.parse(localStorage.getItem('cq_users') || '{}');
    if(users[u]){
      const salt = users[u].salt;
      const hash = await sha256Hex(salt + p);
      if(hash === users[u].hash){
        if(remember) localStorage.setItem('cq_remember', u); else localStorage.removeItem('cq_remember');
        err.style.background = 'rgba(56, 252, 184, 0.06)';
        err.style.color = '#bfffe6';
        err.textContent = 'Signed in — redirecting to Home…';
        err.hidden = false;
        setTimeout(()=> window.location.href = 'Home.html', 700);
        return;
      }
      // fallthrough invalid
    }

    // Demo fallback
    if(u === 'demo' && p === 'demo'){
      if(remember) localStorage.setItem('cq_remember', u); else localStorage.removeItem('cq_remember');
      err.style.background = 'rgba(56, 252, 184, 0.06)';
      err.style.color = '#bfffe6';
      err.textContent = 'Signed in (demo) — redirecting to Home…';
      err.hidden = false;
      setTimeout(()=> window.location.href = 'Home.html', 700);
      return;
    }

    err.style.background = '';
    err.style.color = '';
    err.textContent = 'Invalid username or password.';
    err.hidden = false;
  });

  document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission

    // Add your login validation logic here
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Example validation (replace with your actual logic)
    if (username && password) {
        // Redirect to index.html after successful login
        window.location.href = 'index.html';
    } else {
        // Handle login error (e.g., show an error message)
        document.getElementById('error').textContent = 'Invalid credentials';
        document.getElementById('error').hidden = false;
    }
});
});