import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q15=A (NO_PROD_CLOUD): 16, 18
// NO_BACKUPS flag skips Q25

export const SOFTWARE_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'IDENTIFY (ID)',
    title: 'Developer Access List',
    text: 'Do you maintain a formal, written document that maps each developer to the client they are allowed to access, and what their access is to cloud servers?',
    nistMapping: 'NIST ID.AM-5 / ISO A.8.1.1',
    resilienceMetric: 'System Integrity / Access Control',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we have a formal matrix that is updated whenever a project starts or ends.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'No written list but we know generally who is working on what in our heads.',
        immediateActionableIds: ['S1'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'No, all developers can have access to all client codebases for ease of work.',
        immediateActionableIds: ['S1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'Code on Personal Laptops',
    text: 'Do your developers have access to full copies of client source code or databases on their own unencrypted laptops?',
    nistMapping: 'NIST ID.AM-4 / NIST PR.DS-1 / ISO A.8.2.3',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. They use only company machines, or they create strictly in a secure cloud environment.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Some have access to their own laptops; we suggest they store their files safely on the laptop.',
        immediateActionableIds: ['S2'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Routinely. Programmers can easily copy the codebase on their own home computers and code at home.',
        immediateActionableIds: ['S2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'Software Delivery Method',
    text: 'How do you deliver software to your clients — installed on a live server, or just send them the files?',
    nistMapping: 'NIST PR.DS-7',
    resilienceMetric: 'System Integrity / Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Local/Offline Delivery Only: We supply files only (e.g., a .zip or EXE) and don\'t host live servers for clients.',
        capabilitySkip: true,
        capabilitySkipMeta: {
          missingCapability: 'Live Cloud Production Operations',
          whySkipped: 'Your organization does not host live production applications online.',
          futureNote: 'When you deploy live cloud production, implement S3, S4, and S6.',
        },
        internalSkipTrigger: [16, 18],
        immediateActionableIds: [],
        futureActionableIds: ['S3', 'S4', 'S6'],
      },
      {
        label: 'B', points: 10,
        text: 'We host live web/mobile apps for our clients on professional cloud platforms (AWS, Azure, DigitalOcean).',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'We host them, but we use basic or unverified hosting providers to save costs.',
        immediateActionableIds: ['S3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Cloud Login Accounts',
    text: 'Does every developer have their own username and password to access client cloud servers, or do all developers share a common "Admin" login?',
    nistMapping: 'NIST PR.AC-1 / ISO A.9.2.1',
    resilienceMetric: 'Accountability / System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Each developer has their individual login and individual permission for their project.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'We have individual accounts, but some senior leads have a Root/Master account.',
        immediateActionableIds: ['S4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Yes, all developers share a single, joint administrative login to access client cloud dashboards.',
        immediateActionableIds: ['S4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'PROTECT (PR)',
    title: 'Sharing API Keys',
    text: 'Do developers ever share "API Keys" or server passwords over personal, unmonitored WhatsApp groups?',
    nistMapping: 'NIST PR.AC-7',
    resilienceMetric: 'System Integrity / Access Control',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. Production secrets are managed through secure "Environment Variables" or vaulted tools.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We share them over internal secure Slack/Teams channels, but never personal WhatsApp.',
        immediateActionableIds: ['S5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'Routinely. For speed, passwords and keys are frequently messaged on WhatsApp.',
        immediateActionableIds: ['S5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'PROTECT (PR)',
    title: 'Server Security Updates',
    text: 'How often do you check for and apply security updates to the servers (OS and frameworks) where you host client apps?',
    nistMapping: 'NIST ID.AM-3 / ISO A.13.2.1',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every month. We have an automated system that alerts us to new security patches.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Rarely. We only update the server if the application stops working or a client asks.',
        immediateActionableIds: ['S6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Never. Once the app is "Live," we don\'t touch the server settings unless it breaks.',
        immediateActionableIds: ['S6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'PROTECT (PR)',
    title: 'Leaked Password Plan',
    text: 'If an API key or password is accidentally leaked (e.g., pushed to a public GitHub), do you have a plan to fix it?',
    nistMapping: 'NIST PR.IP-2',
    resilienceMetric: 'System Integrity / Proactive Defense',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we have a rule to instantly "rotate" (change) the key and remove it from history.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We would try to delete the code, but might not know how to rotate the key instantly.',
        immediateActionableIds: ['S7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'We would just leave it unless the cloud provider sends us a warning.',
        immediateActionableIds: ['S7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'DETECT (DE)',
    title: 'Open-Source Library Checks',
    text: 'Do you have a rule for checking "Open-Source" libraries or plugins before your developers add them to a client\'s project?',
    nistMapping: 'NIST PR.AT-2 / ISO A.7.2.2',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we check the library\'s popularity and security history before using it.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'We generally trust any popular library we find on Google or NPM.',
        immediateActionableIds: ['S8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'No, developers just download whatever code they need to get the feature working quickly.',
        immediateActionableIds: ['S8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'DETECT (DE)',
    title: 'Version Control for Servers',
    text: 'Do you use a "Version Control" system (like Git) to track every single change made to a client\'s server settings?',
    nistMapping: 'NIST DE.CM-1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, all server and code changes are tracked and linked to a specific developer.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Code is tracked in Git, but changes to the actual server settings are done manually.',
        immediateActionableIds: ['S9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'No, we just edit the files directly on the server when we need to fix something.',
        immediateActionableIds: ['S9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'DETECT (DE)',
    title: 'Offline Code Backup',
    text: 'Besides keeping code on GitHub/GitLab, do you keep a separate backup of your client\'s code on a drive you can access offline?',
    nistMapping: 'NIST DE.CM-8 / ISO A.8.28',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we download a "Master Sync" every week to a separate unplugged drive.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'We rely 100% on GitHub/GitLab and don\'t have any other copies.',
        immediateActionableIds: ['S10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'We don\'t have any backup plan for the code; it just stays on the developers\' laptops.',
        immediateActionableIds: ['S10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'RESPOND (RS)',
    title: 'Developer Offboarding',
    text: 'When a developer finishes their contract or leaves the company, how quickly is their access to client code and servers cut off?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Instantly. We have a checklist to remove them from all repositories and cloud portals.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Usually within a few days, or whenever we remember to check.',
        immediateActionableIds: ['S11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Often we forget, and old developers might still have access to client data for months.',
        immediateActionableIds: ['S11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'RECOVER (RC)',
    title: 'Security Checks Before Delivery',
    text: 'Is there any simple security measure (such as open ports, SQL injection, etc.) you check before passing your code to a client?',
    nistMapping: 'NIST PR.IP-3',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we develop using free security scan tools (linting).',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 6,
        text: 'Bugs will be tested manually, but there is no specific procedure for security holes.',
        immediateActionableIds: ['S12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 3,
        text: 'No, we just ensure software runs as the client desired and deliver it.',
        immediateActionableIds: ['S12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'RECOVER (RC)',
    title: 'Live Application Access',
    text: 'Is it possible for any developer on your team to log in and make changes to a live application, or do only two or three senior devs have that access?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Limited access. No more than one or two high-level leads can make changes on live systems.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Most developers can access it, but we request that they be very cautious.',
        immediateActionableIds: ['S13'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'All have the main password and they can resolve issues at any time on the live system.',
        immediateActionableIds: ['S13'], futureActionableIds: [],
      },
    ],
  },
];
