// Settings for copies of Light plot running on your own computer (localhost).
// Copy this file to config.dev.js (which git ignores) and fill in your separate TEST Supabase project.
// Never put the real project here, and never the secret or service_role key.
window.LIGHTPLOT_CONFIG = {
  supabaseUrl: '',       // test project: Project Settings › Data API › Project URL (ends in .supabase.co)
  supabaseAnonKey: '',   // test project: Project Settings › API Keys › publishable key
  google: false,
  allowedDomain: '',
  turnstileSiteKey: '',  // leave empty: the Turnstile widget is set up for the real site's address
  dev: true
};
