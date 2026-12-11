const dialog = document.querySelector('#login-dialog');
const openAccount = document.querySelector('#open-login');
const heading = document.querySelector('#login-title');
const form = document.querySelector('#account-form');
const emailLabel = document.querySelector('#account-email');
const status = document.querySelector('#account-status');
const signOut = document.querySelector('#account-signout');
const submit = form.querySelector('button[type="submit"]');
const unavailable = 'Serviciul de logare nu este disponibil momentan. Încearcă din nou după reîncărcarea paginii.';
const client = window.supabase?.createClient(
  'https://caajrctjlxehhofuwhag.supabase.co',
  "sb_publishable_9MJ6QZaJ13nfuwYJyLZSmA_WAh0Rret",
  { auth: { storageKey: 'ai-games-auth', detectSessionInUrl: false } }
);

function renderAccount(session) {
  const email = session?.user?.email;
  openAccount.textContent = email ? 'Contul meu' : 'Logare';
  heading.textContent = openAccount.textContent;
  emailLabel.textContent = email ?? '';
  emailLabel.hidden = !email;
  form.hidden = Boolean(email) || !client;
  signOut.hidden = !email;
}

renderAccount(null);
openAccount.addEventListener('click', () => {
  status.textContent = client ? '' : unavailable;
  dialog.showModal();
});
dialog.addEventListener('close', () => form.elements.password.value = '');

if (client) {
  client.auth.onAuthStateChange((_event, session) => renderAccount(session));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    status.textContent = 'Se conectează…';
    try {
      const { error } = await client.auth.signInWithPassword({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value
      });
      if (error) {
        status.textContent = error.code === 'invalid_credentials'
          ? 'Emailul sau parola sunt incorecte.'
          : 'Conectarea nu a reușit. Încearcă din nou.';
        return;
      }
      form.reset();
      dialog.close();
    } catch {
      status.textContent = unavailable;
    } finally {
      submit.disabled = false;
    }
  });

  signOut.addEventListener('click', async () => {
    signOut.disabled = true;
    try {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) {
        status.textContent = 'Deconectarea nu a putut fi confirmată.';
        return;
      }
      dialog.close();
    } catch {
      status.textContent = unavailable;
    } finally {
      signOut.disabled = false;
    }
  });
}
