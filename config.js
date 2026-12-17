// Light plot settings. Fill these in after creating your Supabase project (see README.md).
// The anon key is meant to be public: the database rules in supabase.sql keep each person's plots private.
window.LIGHTPLOT_CONFIG = {
  supabaseUrl: 'https://qaysjdrxxtsaeqdkbknu.supabase.co',      // Project Settings › Data API › Project URL, e.g. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: 'sb_publishable_m9so2R5XL6d0CgF0Ze-SMA_RkxkHIZd',  // Project Settings › API Keys › anon / public key
  google: false,        // set to true after turning on Google in Authentication › Sign In / Providers
  allowedDomain: '',    // e.g. 'yourschool.org' to allow only school email addresses (also edit supabase.sql)
  turnstileSiteKey: '0x4AAAAAAGzhE8LPIoSp-jYp'  // Cloudflare Turnstile site key for the sign-in check (public). See SETUP.md before filling it in.
};
