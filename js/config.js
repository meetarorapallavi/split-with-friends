// Where the online database lives.
// Both values below are PUBLIC by design: every visitor's browser needs them.
// The database's own rules (trip-code actions only, no direct table access) keep trips safe.
// Never put the admin ("service role") key or any password in this file.
window.APP_CONFIG = {
  supabaseUrl: 'https://neakrsibseiltqanfhou.supabase.co',
  supabaseKey: 'sb_publishable_qLjrmqgekCm_PCq_1-XAAA_xZ5N3rvl'
};
