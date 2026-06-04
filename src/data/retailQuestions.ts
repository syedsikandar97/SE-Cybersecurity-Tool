import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q13=A (MANUAL_REGISTER): 15, 18, 19, 23, 25
// Internal skip IDs driven by Q6=A (SOLE_PROPRIETOR): 15, 19
// NO_BACKUPS flag skips Q22
// NO_VENDORS flag skips Q25

export const RETAIL_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'PROTECT (PR)',
    title: 'POS Infrastructure & Network Segregation',
    text: 'Does your shop utilize a computerized Point of Sale (POS) system, and if so, how is it segregated from the public/customer Wi-Fi?',
    nistMapping: 'NIST PR.AC-5 / ISO A.13.1.1',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Manual Register Only: We do not use a computerized POS system.',
        capabilitySkip: true,
        capabilitySkipMeta: {
          missingCapability: 'Digital POS Infrastructure',
          whySkipped: 'Your shop does not use a computerized Point of Sale system.',
          futureNote: 'When you upgrade to a digital POS, implement the controls listed below.',
        },
        internalSkipTrigger: [15, 18, 19, 23, 25],
        immediateActionableIds: [],
        futureActionableIds: ['R1', 'R3', 'R6', 'R7', 'R11', 'R13'],
      },
      {
        label: 'B', points: 10,
        text: 'The POS system runs on a completely separate, hidden, and secured network switch or segregated Wi-Fi network.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'The POS is on the same router as the public, but the Wi-Fi has a password.',
        immediateActionableIds: ['R1'], futureActionableIds: [],
      },
      {
        label: 'D', points: 0,
        text: 'The POS computer is connected to the exact same open, free Wi-Fi network offered to walk-in customers.',
        immediateActionableIds: ['R1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'Default Passwords on Edge Devices',
    text: 'How are the administrative passwords managed for the retail shop\'s internet routers and CCTV cameras?',
    nistMapping: 'NIST PR.AC-7 / ISO A.9.4.3',
    resilienceMetric: 'System Integrity',
    isMultiSelect: true,
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'All default passwords are changed immediately upon installation to unique, complex passphrases.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Some passwords were changed by the vendor, but management does not know them.',
        immediateActionableIds: ['R2'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Devices are still using factory default passwords (e.g., admin/admin).',
        immediateActionableIds: ['R2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'Removable Media in POS (Cashier Behavior)',
    text: 'How frequently are cashiers allowed to plug external devices (USBs, mobile phones) into the primary POS billing computer?',
    nistMapping: 'NIST PR.PT-2 / ISO A.8.2.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. USB ports are physically locked or disabled via software.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. Staff are told not to plug in USBs, but there is no technical block.',
        immediateActionableIds: ['R3'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Routinely. Cashiers regularly plug phones into the POS to charge them.',
        immediateActionableIds: ['R3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Physical Security of Core Network',
    text: 'Where is the main shop server, DVR, or core internet router physically located?',
    nistMapping: 'NIST PR.PE-1 / ISO A.11.1.1',
    resilienceMetric: 'System Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Highly Secure: Locked in a dedicated back office or a secure metal cabinet.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Moderately Secure: Behind the counter, out of reach but accessible if a cashier steps away.',
        immediateActionableIds: ['R4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Insecure: Kept in an open area easily accessible to walk-in customers.',
        immediateActionableIds: ['R4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'DETECT (DE)',
    title: 'Event Anomalies & Audit Logs',
    text: 'How frequently does management review system logs to detect unauthorized access attempts to the central billing system?',
    nistMapping: 'NIST DE.AE-1 / ISO A.12.4.1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Weekly. The OS is configured to log failed login attempts, which are formally reviewed.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. The billing software tracks sales, but failed system logins are ignored.',
        immediateActionableIds: ['R5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. No anomaly logging is enabled.',
        immediateActionableIds: ['R5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'DETECT (DE)',
    title: 'Physical Threat Detection',
    text: 'Scenario: A customer attempts to plug a hidden USB card skimmer/keylogger into the back of your POS monitor. How is this detected?',
    nistMapping: 'NIST DE.CM-2 / ISO A.11.1.2',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Security cameras are actively pointed directly at the POS terminal with 30-day loop recording.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Cameras exist but point at the aisles, missing the actual POS hardware.',
        immediateActionableIds: ['R6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'There are no cameras near the cash register.',
        immediateActionableIds: ['R6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'RESPOND (RS)',
    title: 'Containment Strategy (Staff Protocol)',
    text: 'Scenario: The POS system is acting highly maliciously, opening files, and attempting to spread a virus. What is the immediate physical containment protocol?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Staff are trained that the first step is to physically unplug the ethernet/Wi-Fi connection.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Staff might turn off the monitor, but network isolation is an unknown concept.',
        immediateActionableIds: ['R7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Staff will leave it connected to the internet while waiting for help.',
        immediateActionableIds: ['R7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'RESPOND (RS)',
    title: 'Emergency Communications',
    text: 'Scenario: You suspect that customer credit card data has been stolen. How is this cyber incident reported during the crisis?',
    nistMapping: 'NIST RS.CO-2 / ISO A.16.1.2',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'A predefined emergency contact sheet is taped to the desk with numbers for IT, bank fraud divisions, and PKCERT.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'The manager has the IT vendor\'s number saved in their personal phone.',
        immediateActionableIds: ['R8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'There is no designated list of who to call during a data breach.',
        immediateActionableIds: ['R8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'RECOVER (RC)',
    title: 'Business Continuity (Manual Fallback)',
    text: 'Scenario: A severe cyberattack completely crashes your digital billing system during peak hours. How does the shop continue to make sales?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.2',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'A documented fallback process exists utilizing carbon-copy receipt books and printed master price lists.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Staff will write sales on blank paper, but there is no updated price list available.',
        immediateActionableIds: ['R9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'The shop will halt all sales and close the doors until the IT system is fixed.',
        immediateActionableIds: ['R9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'RECOVER (RC)',
    title: 'Backup Testing & Verification',
    text: 'How frequently are your shop\'s sales backups actually tested to ensure the database isn\'t corrupted?',
    nistMapping: 'NIST PR.IP-10 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every quarter. The backup drive is plugged into an offline computer to verify the database opens.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. Management assumes it works because the progress bar says 100%.',
        immediateActionableIds: ['R10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. No backups are verified or tested at all.',
        immediateActionableIds: ['R10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'PROTECT (PR)',
    title: 'POS Terminal Functionality Restriction',
    text: 'Are your Point-of-Sale (POS) terminals restricted strictly to "essential functionality" (i.e., running only the billing software), or can staff use them for general web browsing?',
    nistMapping: 'NIST PR.PT-3 / ISO A.8.1.1',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Strictly Restricted. The POS is locked down, and web browsing or installing unauthorized apps is technically blocked.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Partially Restricted. Staff are verbally told not to browse the web, but there are no technical blocks in place.',
        immediateActionableIds: ['R11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Unrestricted. The POS terminal is freely used by cashiers to browse the internet or use social media during downtime.',
        immediateActionableIds: ['R11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'PROTECT (PR)',
    title: 'Customer Data Handling and Privacy',
    text: 'How does your shop manage and eventually dispose of physical or digital records containing sensitive customer information (e.g., credit card slips, loyalty program details, or delivery addresses)?',
    nistMapping: 'NIST PR.DS-3 / ISO A.8.2.4',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Securely Managed. Digital records are encrypted, and physical receipts/ledgers are cross-cut shredded before disposal.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Informally Managed. Records are kept safe while in use, but physical copies are thrown intact into the regular trash.',
        immediateActionableIds: ['R12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Unmanaged. Customer data is stored openly and discarded without any privacy considerations.',
        immediateActionableIds: ['R12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'PROTECT (PR)',
    title: 'POS Vendor Software Updates',
    text: 'How frequently does the third-party vendor providing your retail billing software deploy security updates or patches to the POS application?',
    nistMapping: 'NIST PR.MA-1 / ISO A.8.24',
    resilienceMetric: 'System Integrity / MTTD',
    skipIfFlags: ['NO_VENDORS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Regularly. The billing software receives automated security updates or is manually patched by the vendor periodically.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. The software was installed once and has only been updated when a new feature was needed, not for security.',
        immediateActionableIds: ['R13'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. The software is unsupported, obsolete, or updates are permanently ignored to avoid vendor fees.',
        immediateActionableIds: ['R13'], futureActionableIds: [],
      },
    ],
  },
];
