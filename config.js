// Light plot settings. Fill these in after creating your Supabase project (see README.md).
// The anon key is meant to be public: the database rules in supabase.sql keep each person's plots private.
window.LIGHTPLOT_CONFIG = {
  supabaseUrl: 'https://qaysjdrxxtsaeqdkbknu.supabase.co',      // Project Settings › Data API › Project URL, e.g. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: 'sb_publishable_m9so2R5XL6d0CgF0Ze-SMA_RkxkHIZd',  // Project Settings › API Keys › anon / public key
  google: false,        // set to true after turning on Google in Authentication › Sign In / Providers
  allowedDomain: '',    // e.g. 'yourschool.org' to allow only school email addresses (also edit supabase.sql)
  turnstileSiteKey: '0x4AAAAAAGzhE8LPIoSp-jYp'  // Cloudflare Turnstile site key for the sign-in check (public). See SETUP.md before filling it in.
};

// Copies of the site running on this computer (localhost, or a file opened directly) never use the real
// database above. They load config.dev.js instead: a separate test project, kept out of git (see SETUP.md).
// If config.dev.js is missing, sign-in is simply switched off for the local copy.
if (/^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)?$/.test(location.hostname)) {
  window.LIGHTPLOT_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', google: false, allowedDomain: '', turnstileSiteKey: '', dev: true };
  document.write('<script src="config.dev.js"><\/script>');
}
