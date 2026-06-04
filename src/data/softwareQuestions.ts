import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q15=A (NO_PROD_CLOUD): 16, 18
// NO_BACKUPS flag skips Q25

export const SOFTWARE_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'IDENTIFY (ID)',
    title: 'Asset & Repository Inventory',
    text: 'Do you maintain a formally documented access list detailing exactly which developers have access to which client source-code repositories and cloud hosting platforms?',
    nistMapping: 'NIST ID.AM-5 / ISO A.8.1.1',
    resilienceMetric: 'System Integrity / Access Control',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, a formal, regularly updated matrix tracks all developer access to repositories and cloud environments.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Access is informally managed; we generally know who is working on what, but no formal document exists.',
        immediateActionableIds: ['S1'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No tracking exists; all developers have broad access to all client codebases.',
        immediateActionableIds: ['S1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'The BYOD Risk',
    text: 'To save hardware costs, how frequently do your developers write and store proprietary client source code on their personal, unencrypted laptops (Bring Your Own Device - BYOD)?',
    nistMapping: 'NIST ID.AM-4 / NIST PR.DS-1 / ISO A.8.2.3',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. Developers exclusively use company-issued, encrypted machines.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Occasionally. Developers use personal laptops, but are instructed to keep code in secure cloud environments only.',
        immediateActionableIds: ['S2'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Routinely. Developers freely download and store complete client codebases on their personal, unencrypted hard drives.',
        immediateActionableIds: ['S2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'Logical Isolation (Development vs. Production)',
    text: 'Is your testing/development environment logically isolated from the live production server hosting the client\'s actual data?',
    nistMapping: 'NIST PR.DS-7',
    resilienceMetric: 'System Integrity / Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Local/Offline Delivery Only: We do not host live production applications (e.g., we only deliver offline software packages).',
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
        text: 'Yes, strictly isolated. Development, staging, and production servers operate on completely separate network segments or VPCs.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'Partially isolated. They are different servers, but they share the same database or network access credentials.',
        immediateActionableIds: ['S3'], futureActionableIds: [],
      },
      {
        label: 'D', points: 0,
        text: 'No isolation. Developers test new code directly on the live production server.',
        immediateActionableIds: ['S3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Client Cloud Access Control',
    text: 'Do developers share generic, joint administrative accounts (e.g., admin@softwarehouse.com) to access client cloud servers, rather than having individual tracking accounts?',
    nistMapping: 'NIST PR.AC-1 / ISO A.9.2.1',
    resilienceMetric: 'Accountability / System Integrity',
    isMultiSelect: true,
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every developer has an explicitly assigned, individual IAM account to access cloud servers.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We use individual accounts, but a few senior developers share one "root" or "master" admin account.',
        immediateActionableIds: ['S4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Yes, all developers share a single, joint administrative login to access client cloud dashboards.',
        immediateActionableIds: ['S4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'PROTECT (PR)',
    title: 'Repository Authentication Enforcement',
    text: 'Is Two-Factor Authentication (2FA/MFA) strictly enforced for all developer access to source code repositories (e.g., GitHub, GitLab)?',
    nistMapping: 'NIST PR.AC-7',
    resilienceMetric: 'System Integrity / Access Control',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, 2FA/MFA is mandatory and enforced globally across the repository platform.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: '2FA is encouraged but left up to the individual developer to enable.',
        immediateActionableIds: ['S5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No, standard username and passwords are used without any secondary authentication.',
        immediateActionableIds: ['S5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'PROTECT (PR)',
    title: 'Production Credential Data Flow',
    text: 'Are sensitive production credentials (e.g., AWS passwords, database API keys) shared among the development team via personal, unmonitored WhatsApp groups?',
    nistMapping: 'NIST ID.AM-3 / ISO A.13.2.1',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. We use a secure, encrypted secrets manager (e.g., HashiCorp, AWS Secrets) to inject keys dynamically.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We share them over internal secure Slack/Teams channels, but never personal WhatsApp.',
        immediateActionableIds: ['S6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Routinely. API keys and live database passwords are copy-pasted directly into general staff WhatsApp groups.',
        immediateActionableIds: ['S6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'PROTECT (PR)',
    title: 'Security Requirements in Initial Phase',
    text: 'During the initial client negotiation and architecture phase, are specific security requirements formally documented before coding begins?',
    nistMapping: 'NIST PR.IP-2',
    resilienceMetric: 'System Integrity / Proactive Defense',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, security requirements (encryption, role matrices) are embedded into the initial software requirement specification (SRS).',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Security is discussed informally, but not explicitly documented as a project milestone.',
        immediateActionableIds: ['S7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No, we only focus on functional features; security is treated as an afterthought.',
        immediateActionableIds: ['S7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'DETECT (DE)',
    title: 'Social Engineering against Developers',
    text: 'Scenario: A highly targeted phishing email arrives containing a link to a malicious open-source library or fake npm package. Have your developers received training on this specific threat?',
    nistMapping: 'NIST PR.AT-2 / ISO A.7.2.2',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, developers are formally trained to verify package authenticity and signatures before integrating them into projects.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Developers are generally aware of phishing, but no specific training on malicious libraries exists.',
        immediateActionableIds: ['S8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No training exists; developers freely download and integrate external libraries without verification.',
        immediateActionableIds: ['S8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'DETECT (DE)',
    title: 'Continuous Repository Monitoring',
    text: 'Do you receive automated email alerts if an abnormally large amount of source code is downloaded, deleted, or altered in your repository by a single user?',
    nistMapping: 'NIST DE.CM-1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, continuous monitoring and alert thresholds are configured on the repository platform.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We periodically check the commit logs manually, but no automated alerts are configured.',
        immediateActionableIds: ['S9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. Code can be mass-downloaded or wiped without management being notified.',
        immediateActionableIds: ['S9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'DETECT (DE)',
    title: 'Third-Party Dependency Vulnerability Scanning',
    text: 'How frequently do you use automated tools to scan your codebase for known vulnerabilities in third-party open-source libraries or dependencies?',
    nistMapping: 'NIST DE.CM-8 / ISO A.8.28',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Continuously. Automated scanners (e.g., Dependabot, Snyk) run on every code commit.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Occasionally. We manually review dependencies only before a major client release.',
        immediateActionableIds: ['S10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. We do not track or scan the security status of imported third-party libraries.',
        immediateActionableIds: ['S10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'RESPOND (RS)',
    title: 'Incident Response (API Key/Source Code Leak)',
    text: 'Scenario: You discover that a developer accidentally committed a live client AWS API key to a public repository. What is the immediate containment protocol?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'A predefined protocol dictates instantly revoking/rotating the compromised key from the cloud provider, followed by removing it from the commit history.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Developers would simply delete the code file, not realizing the key itself must be revoked at the source.',
        immediateActionableIds: ['S11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Complete panic; there is no protocol for handling exposed digital secrets.',
        immediateActionableIds: ['S11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'RECOVER (RC)',
    title: 'Version Control for Configuration Changes',
    text: 'Are all software configuration changes, infrastructure updates, and code commits strictly tracked via a version control system (e.g., Git) with mandatory commit messages?',
    nistMapping: 'NIST PR.IP-3',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, every change is committed with a clear message, allowing instant rollback to a safe state.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Code is version-controlled, but infrastructure or server configuration changes are made manually and undocumented.',
        immediateActionableIds: ['S12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No, we do not strictly use version control; files are often overwritten locally.',
        immediateActionableIds: ['S12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'RECOVER (RC)',
    title: 'Remote Codebase Backup Verification',
    text: 'If your primary cloud repository platform (e.g., GitHub) suffered a catastrophic outage or your account was locked, how frequently do you test the restoration of your codebase from a secondary, local backup?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every quarter. We verify that local, offline clones of the codebase can successfully build and run the application.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We assume the cloud provider will never go down or delete our data.',
        immediateActionableIds: ['S13'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. We rely entirely on the live cloud repository and do not maintain offline, verified backups of the source code.',
        immediateActionableIds: ['S13'], futureActionableIds: [],
      },
    ],
  },
];
