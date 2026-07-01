import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q14=A (MANUAL_FACTORY): 15, 19, 21, 24
// NO_VENDORS flag skips Q16
// SOLE_PROPRIETOR flag skips Q17
// NO_BACKUPS flag skips Q23

export const FACTORY_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'IDENTIFY (ID)',
    title: 'Factory Computer List',
    text: 'Is there a list of all the computers and controllers in your factory machines?',
    nistMapping: 'NIST ID.AM-1 / ISO A.8.1.1',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, all industrial computers and machinery controllers are formally listed.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We know which ones run which machines in our heads, but nothing is written down.',
        immediateActionableIds: ['F1'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'No tracking; computers are moved or replaced without any record.',
        immediateActionableIds: ['F1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'Factory Wi-Fi Separation',
    text: 'Do all the computers in your machines use the same Wi-Fi as office computers and guests?',
    nistMapping: 'NIST PR.PT-4 / ISO A.13.1.2',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Fully Manual Factory: We do not have any computer-controlled or digital equipment.',
        capabilitySkip: true,
        capabilitySkipMeta: {
          missingCapability: 'Digital Industrial Control Systems (ICS)',
          whySkipped: 'Your factory does not use computerized machinery or digital ICS.',
          futureNote: 'When you digitize manufacturing, implement F2, F3, F7, F9, and F12.',
        },
        internalSkipTrigger: [15, 19, 21, 24],
        immediateActionableIds: [],
        futureActionableIds: ['F2', 'F3', 'F7', 'F9', 'F12'],
      },
      {
        label: 'B', points: 10,
        text: 'Isolated: Machinery runs on its own private network that is physically separate from the office.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 4,
        text: 'Partially Isolated: They use the same router but are on a separate, password-protected virtual network (VLAN).',
        immediateActionableIds: ['F2'], futureActionableIds: [],
      },
      {
        label: 'D', points: 1,
        text: 'Not Isolated: Machine computers are on the exact same network used by office staff and walk-ins.',
        immediateActionableIds: ['F2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'Machine Software Updates',
    text: 'How often are you updating the machine controllers\' internal software (firmware)?',
    nistMapping: 'NIST PR.DS-8',
    resilienceMetric: 'System Integrity / MTTD',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Annual. Authorized vendors verify and install updates.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Rarely. Only updated when a machine fails or requires a new feature.',
        immediateActionableIds: ['F3'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Never. The original software is still used with a machine as it was many years ago.',
        immediateActionableIds: ['F3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Remote Factory Access',
    text: 'Can your outside technician access your factory computers anytime using software like AnyDesk or TeamViewer?',
    nistMapping: 'NIST ID.SC-2 / ISO A.15.1.1',
    resilienceMetric: 'System Integrity / Supply Chain Security',
    skipIfFlags: ['NO_VENDORS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'No. Remote access is disabled and each connection has to be accepted manually.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'They can use it, but they need to phone us first to let us know before logging in.',
        immediateActionableIds: ['F4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Yes. They are free to sign in anytime they wish, without informing us first.',
        immediateActionableIds: ['F4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'PROTECT (PR)',
    title: 'Design Sharing on WhatsApp',
    text: 'How many times a day do people send proprietary designs (such as AutoCAD or formulas) to the floor with personal WhatsApp?',
    nistMapping: 'NIST PR.DS-2 / ISO A.13.2.1',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. There is no sharing of designs through social apps; designs remain on a secured server.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Occasionally. Despite being not recommended, we use WhatsApp because it\'s quick.',
        immediateActionableIds: ['F5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Daily. Blueprints move to the machine computers through WhatsApp.',
        immediateActionableIds: ['F5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'PROTECT (PR)',
    title: 'Network Hardware Security',
    text: 'Do the major network switches and servers that support your factory\'s network infrastructure have access to a safe room or cabinet?',
    nistMapping: 'NIST PR.PE-1 / ISO A.11.1.1',
    resilienceMetric: 'System Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Highly Secure: Core hardware is located in a dedicated room, which is locked and dust free.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Moderately Secure: Hardware is located in an office, but door is often open.',
        immediateActionableIds: ['F6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Insecure: Servers and switches are located on open desk, right on the factory floor.',
        immediateActionableIds: ['F6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'DETECT (DE)',
    title: 'Machine Anomaly Detection',
    text: 'Is there a method for you to determine if someone sends strange signals to your machines (such as sudden acceleration, deceleration, or heating)?',
    nistMapping: 'NIST DE.AE-1 / ISO A.12.4.1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, we have monitoring tools that alert us instantly to abnormal behavior.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Operators might notice if the machine acts strangely, but there are no digital alerts.',
        immediateActionableIds: ['F7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'No. As long as the machines are running, we don\'t check for unusual commands.',
        immediateActionableIds: ['F7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'RESPOND (RS)',
    title: 'Safety Plan for Cyber Failures',
    text: 'If a critical machine fails in the event of a hack, does your safety plan include what to do to protect workers\' lives?',
    nistMapping: 'NIST ID.RA-4 / ISO A.16.1.1',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, a specific connection is made between computer failures and emergencies in the manual.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'We have safety rules, but they don\'t cover that a hack could make it dangerous.',
        immediateActionableIds: ['F8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'No, we don\'t have a plan that links digital hacks to physical hazards.',
        immediateActionableIds: ['F8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'RESPOND (RS)',
    title: 'Stopping a Dangerous Machine',
    text: 'If a machine starts acting dangerously due to a virus, do your workers know how to stop it?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, workers are trained to hit the E-Stop and pull the internet cable immediately.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'They would turn off the screen or call a boss, but they wouldn\'t pull the network plug.',
        immediateActionableIds: ['F9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Complete panic; workers do not know how to safely halt and isolate machinery.',
        immediateActionableIds: ['F9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'RECOVER (RC)',
    title: 'Production Continuity',
    text: 'Your material tracking database gets lost due to ransomware. What do you do to move the line?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.2',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'We have a backup system in place (manual log books, order manifests, printouts).',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Floor managers would make a guess about production requirements which may result in major delays.',
        immediateActionableIds: ['F10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 2,
        text: 'Production would cease and workers will be ushered back to work once IT is fixed.',
        immediateActionableIds: ['F10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'RECOVER (RC)',
    title: 'Backup Testing',
    text: 'How regularly do you test your backups to ensure that blueprints and machine settings haven\'t been corrupted?',
    nistMapping: 'NIST PR.IP-10 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'We check offline backups can be restored onto clean machines every quarter.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Rarely. We do not test the USB drive for issues opening the files, but trust it to be okay.',
        immediateActionableIds: ['F11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Never. We don\'t maintain or test secure, offline backups for machine settings.',
        immediateActionableIds: ['F11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'PROTECT (PR)',
    title: 'USB on Factory Computers',
    text: 'Is it okay for employees to charge phones with their own personal USB or transfer designs to machines via their USB?',
    nistMapping: 'NIST PR.PT-2 / ISO A.8.2.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. USB ports are secured and transfers are through a secure network.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 4,
        text: 'Sometimes. They have company USBs but we don\'t scan them for malware first.',
        immediateActionableIds: ['F12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 1,
        text: 'Routinely. Any USB device is used for transferring files between personal computers.',
        immediateActionableIds: ['F12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'PROTECT (PR)',
    title: 'IoT Sensor Passwords',
    text: 'Have you changed the original factory passwords for any "smart" IoT sensors (heat and/or pressure)?',
    nistMapping: 'NIST PR.AC-7 / ISO A.9.4.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'No IoT Used: None on the floor (no smart wireless sensors and cameras).',
        capabilitySkip: true,
        capabilitySkipMeta: {
          missingCapability: 'IoT / Smart Industrial Devices',
          whySkipped: 'No IoT or smart sensors are currently deployed on the factory floor.',
          futureNote: 'When IoT devices are introduced, implement F13.',
        },
        internalSkipTrigger: [],
        immediateActionableIds: [],
        futureActionableIds: ['F13'],
      },
      {
        label: 'B', points: 10,
        text: 'Highly Secure: All smart sensors and cameras have unique, strong passphrases.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 4,
        text: 'Moderately Secure: Changed camera passwords but left sensors on default.',
        immediateActionableIds: ['F13'], futureActionableIds: [],
      },
      {
        label: 'D', points: 1,
        text: 'Insecure: All smart devices are using original "admin" passwords.',
        immediateActionableIds: ['F13'], futureActionableIds: [],
      },
    ],
  },
];
