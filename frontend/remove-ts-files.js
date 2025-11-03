const fs = require('fs');
const path = require('path');
const util = require('util');
const rimraf = util.promisify(require('rimraf'));

const filesToRemove = [
  'src/utils/http.ts',
  'src/utils/validator.ts',
  'src/utils/dateUtils.ts',
  'src/utils/loanQRGenerator.ts',
  'src/utils/cookies.ts',
  'src/pages/dashboard.tsx',
  'src/pages/login.tsx',
  'src/pages/profile.tsx',
  'src/components/Layout.tsx',
  'src/components/auth/LoginForm.tsx'
];

async function removeFiles() {
  for (const file of filesToRemove) {
    try {
      await rimraf(path.join(__dirname, file));
      console.log(`Removed ${file}`);
    } catch (error) {
      console.error(`Failed to remove ${file}:`, error);
    }
  }
}

removeFiles();