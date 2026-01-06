async function sha256Hex(input){
  const enc = new TextEncoder();
  const data = enc.encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

function randomSaltHex(){
  const a = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');
}

document.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('signupForm');
  const err = document.getElementById('error');

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    err.hidden = true;
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;

    if(!u || !p){ err.textContent = 'Please fill in all fields.'; err.hidden = false; return; }
    if(p.length < 6){ err.textContent = 'Password must be at least 6 characters.'; err.hidden = false; return; }

    const users = JSON.parse(localStorage.getItem('cq_users') || '{}');
    if(users[u]){ err.textContent = 'Username already taken.'; err.hidden = false; return; }

    const salt = randomSaltHex();
    const hash = await sha256Hex(salt + p);
    users[u] = { salt, hash };
    localStorage.setItem('cq_users', JSON.stringify(users));

    if(remember) localStorage.setItem('cq_remember', u);

    err.style.background = 'rgba(56, 252, 184, 0.06)';
    err.style.color = '#bfffe6';
    err.textContent = 'Account created — redirecting to sign in…';
    err.hidden = false;

    setTimeout(()=> location.href = 'login.html', 900);
  });
});