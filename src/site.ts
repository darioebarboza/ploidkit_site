// What the pages share. CONTACT is the address the legal pages give: create
// that mailbox (or a forward, e.g. Cloudflare Email Routing) before launch.
export const SITE = {
  name: 'Ploidkit',
  url: 'https://ploidkit.com',
  owner: 'Dario Barboza',
  contact: 'contact@ploidkit.com',
  description:
    'Ploidkit is an AI-assisted development methodology for Claude Code: one person in control, agents doing the research, design, code, tests and documentation.',
};

// The order of the guide's pages; a page not listed comes after them.
export const GUIDE_ORDER = [
  'install',
  'new-project',
  'existing-project',
  'feature-cycle',
  'changes-and-hotfix',
  'integrate-and-publish',
  'troubleshooting',
];

export const INSTALL = {
  unix: 'curl -fsSL https://ploidkit.com/install.sh | sh',
  windows: 'irm https://ploidkit.com/install.ps1 | iex',
};
