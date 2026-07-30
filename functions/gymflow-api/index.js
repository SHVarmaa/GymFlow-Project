// Catalyst Advanced IO Function entry point
// The actual server is the compiled API from apps/api/dist/index.js
// This file is replaced during build by the Catalyst deploy script

const path = require('path');

// In Catalyst, the PORT is injected via environment
process.env.PORT = process.env.X_ZOHO_CATALYST_IS_LOCAL ? '4000' : process.env.PORT || '9000';

// Load the compiled Express app
require('./dist/index.js');
