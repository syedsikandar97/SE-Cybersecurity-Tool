import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q13=A (MANUAL_REGISTER): 15, 18, 19, 23, 25
// Internal skip IDs driven by Q6=A (SOLE_PROPRIETOR): 15, 19
// NO_BACKUPS flag skips Q22
// NO_VENDORS flag skips Q25

export const RETAIL_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'PROTECT (PR)',
    title: 'Billing System & Wi-Fi',
    text: 'Do you have a computer software system to generate your billings (point of sale), and do you have it separate from the Wi-Fi you provide your customers?',
    nistMapping: 'NIST PR.AC-5 / ISO A.13.1.1',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Manual Register Only: We have no computer billing or POS system used.',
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
        text: 'Yes, our billing system operates on its own private Wi-Fi which is invisible to customers.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'It is on the same router as customers, but the Wi-Fi is password protected.',
        immediateActionableIds: ['R1'], futureActionableIds: [],
      },
      {
        label: 'D', points: 2,
        text: 'Yes, it is on the same open Wi-Fi offered to walk-in customers.',
        immediateActionableIds: ['R1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'Router & Camera Passwords',
    text: 'Have you changed the standard user passwords (such as "admin") of your internet router and store cameras?',
    nistMapping: 'NIST PR.AC-7 / ISO A.9.4.3',
    resilienceMetric: 'System Integrity',
        skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, all of them were changed to unique, secret passwords right away.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Some were changed by the guy who installed them, but I don\'t know them.',
        immediateActionableIds: ['R2'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'No, they are still using the factory passwords that they were given.',
        immediateActionableIds: ['R2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'USB on Billing Machine',
    text: 'Can cashiers connect personal devices such as phones or USB sticks to the billing computer?',
    nistMapping: 'NIST PR.PT-2 / ISO A.8.2.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. Either physically blocked or software disabled.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We tell them not to do it, but there is no technical block.',
        immediateActionableIds: ['R3'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'Routinely. Phones are plugged into the POS frequently by cashiers to charge them.',
        immediateActionableIds: ['R3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Network Hardware Location',
    text: 'Where do you keep your main internet router and the central computer (server) that holds your store records?',
    nistMapping: 'NIST PR.PE-1 / ISO A.11.1.1',
    resilienceMetric: 'System Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Highly Secure: Locked in a back office or in a secured, wall-mounted metal cabinet.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Moderately Secure: Behind the counter, out of reach but accessible if a cashier steps away.',
        immediateActionableIds: ['R4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Insecure: Sitting out on a counter or shelf where any customer could touch it or unplug it.',
        immediateActionableIds: ['R4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'DETECT (DE)',
    title: 'Billing Login Records',
    text: 'How often do you check the records (logs) of who has signed into your billing system?',
    nistMapping: 'NIST DE.AE-1 / ISO A.12.4.1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Weekly. We review the list of logins to spot any unusual activity.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Yearly. Only checked if we suspect something was stolen.',
        immediateActionableIds: ['R5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'Never. I\'m not sure how to find those records.',
        immediateActionableIds: ['R5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'DETECT (DE)',
    title: 'Cameras on Billing Machine',
    text: 'Have you got security cameras directly overlooking the billing machine to see if it is being tampered with?',
    nistMapping: 'NIST DE.CM-2 / ISO A.11.1.2',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, there is a camera right in front of the machine that is constantly turned on 24/7.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Cameras are there but not clear about the machine.',
        immediateActionableIds: ['R6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'No, we don\'t have any cameras watching the billing area.',
        immediateActionableIds: ['R6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'RESPOND (RS)',
    title: 'Unusual Billing Screen',
    text: 'Does the staff know what to do if the billing machine starts acting unusual or shows up as a virus message?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes; they have been instructed to cut off the internet/network connection immediately.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Staff might turn off the monitor, but network isolation is an unknown concept.',
        immediateActionableIds: ['R7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'Staff will leave it connected to the internet while waiting for help.',
        immediateActionableIds: ['R7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'RESPOND (RS)',
    title: 'Emergency Contacts',
    text: 'Do you have a written list of people to call (like your IT guy or the bank) if your customer data gets stolen?',
    nistMapping: 'NIST RS.CO-2 / ISO A.16.1.2',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes; a written list is posted near the billing machine.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 6,
        text: 'I have it saved in my cell phone but there is no written list for the staff.',
        immediateActionableIds: ['R8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 3,
        text: 'No; there is no strategy as to whom to reach out in case of data breach.',
        immediateActionableIds: ['R8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'RECOVER (RC)',
    title: 'Manual Sales Backup',
    text: 'If the billing system gets broken or hacked, how can you continue to sell things to your customers?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.2',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'We have immediate manual receipt books and a printed price list available.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'We try to write sales on paper, but we don\'t have an updated price list.',
        immediateActionableIds: ['R9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'All sales would have to be stopped and the shop closed until it is fixed.',
        immediateActionableIds: ['R9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'RECOVER (RC)',
    title: 'Backup Testing',
    text: 'Have you made an effort to open and restore your backups recently to ensure that they are functional?',
    nistMapping: 'NIST PR.IP-10 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every quarter. We check if the files can be opened on another computer.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Rarely. We assume they work because the "Backup Successful" message appeared.',
        immediateActionableIds: ['R10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Never. We have never tried to restore or check our backup files.',
        immediateActionableIds: ['R10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'PROTECT (PR)',
    title: 'Billing Computer Restrictions',
    text: 'Is the billing computer locked so that staff cannot use it for Facebook or general internet use?',
    nistMapping: 'NIST PR.PT-3 / ISO A.8.1.1',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes — it\'s strictly locked down and only runs the software for billing.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'I do not allow them to browse the internet, but there is no actual block.',
        immediateActionableIds: ['R11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'No, staff use the billing machine as a source of information when not in use.',
        immediateActionableIds: ['R11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'PROTECT (PR)',
    title: 'Disposing Customer Bills',
    text: 'When you throw away old customer bills or credit card receipts, what do you do with them?',
    nistMapping: 'NIST PR.DS-3 / ISO A.8.2.4',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'We put all of them in our trash after shredding them with a machine.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We store them for a period of time but simply drop them in the bin.',
        immediateActionableIds: ['R12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'We don\'t really have a plan; just thrown away with the rubbish.',
        immediateActionableIds: ['R12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'PROTECT (PR)',
    title: 'POS Security Updates',
    text: 'Would your billing software vendor ever release a patch to resolve security flaws on the system?',
    nistMapping: 'NIST PR.MA-1 / ISO A.8.24',
    resilienceMetric: 'System Integrity / MTTD',
    skipIfFlags: ['NO_VENDORS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, the system is updated or the vendor patches it regularly.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Rarely. It was only updated once when we required a new feature, not for security reasons.',
        immediateActionableIds: ['R13'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Never. The software is old and we don\'t get any updates for it anymore.',
        immediateActionableIds: ['R13'], futureActionableIds: [],
      },
    ],
  },
];
