import { QuestionModel } from '../engine/types';

// Internal skip IDs driven by Q14=A (MANUAL_FACTORY): 15, 19, 21, 24
// NO_VENDORS flag skips Q16
// SOLE_PROPRIETOR flag skips Q17
// NO_BACKUPS flag skips Q23

export const FACTORY_QUESTIONS: QuestionModel[] = [
  {
    id: 13,
    phase: 'IDENTIFY (ID)',
    title: 'ICS Asset Inventory',
    text: 'Do you maintain a written list of all computers, servers, and programmable logic controllers (PLCs) actively running your factory machinery (Industrial Control Systems - ICS)?',
    nistMapping: 'NIST ID.AM-1 / ISO A.8.1.1',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes, all industrial computers and machinery controllers are formally inventoried.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Management knows which computers run which machines, but no formal written list exists.',
        immediateActionableIds: ['F1'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No tracking exists; factory floor computers are replaced or moved without documentation.',
        immediateActionableIds: ['F1'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 14,
    phase: 'PROTECT (PR)',
    title: 'OT Network Segregation',
    text: 'Are the computers controlling your factory machinery connected directly to the standard office Wi-Fi without a dedicated hardware firewall isolating them?',
    nistMapping: 'NIST PR.PT-4 / ISO A.13.1.2',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'Fully Manual Factory: We do not use computerized machinery or digital Industrial Control Systems.',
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
        text: 'Strictly Segregated. Factory machinery runs on a completely separate, physically isolated network from the office/public Wi-Fi.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'Partially Segregated. They use the same router, but are placed on a separate VLAN.',
        immediateActionableIds: ['F2'], futureActionableIds: [],
      },
      {
        label: 'D', points: 0,
        text: 'Not Segregated. Factory machines are connected to the exact same network used by office staff and guests.',
        immediateActionableIds: ['F2'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 15,
    phase: 'PROTECT (PR)',
    title: 'ICS Firmware Integrity Checks',
    text: 'How frequently are firmware integrity checks and security updates conducted for the PLCs and hardware controllers running your heavy machinery?',
    nistMapping: 'NIST PR.DS-8',
    resilienceMetric: 'System Integrity / MTTD',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Annually/Quarterly. Machinery firmware is actively patched and verified by authorized vendors.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We only update firmware if a machine breaks down or requires a new feature.',
        immediateActionableIds: ['F3'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. Machinery runs on outdated, factory-default firmware that is never checked or patched.',
        immediateActionableIds: ['F3'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 16,
    phase: 'PROTECT (PR)',
    title: 'Industrial Vendor Risk',
    text: 'Does your factory rely on an informal external technician ("IT wala" or machinery vendor) who has permanent, unattended remote access (e.g., AnyDesk, TeamViewer) to your industrial computers for troubleshooting?',
    nistMapping: 'NIST ID.SC-2 / ISO A.15.1.1',
    resilienceMetric: 'System Integrity / Supply Chain Security',
    skipIfFlags: ['NO_VENDORS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'No. Remote access is strictly disabled. If a vendor needs to troubleshoot machinery, a local manager must manually approve the session.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Vendors have remote access, but they are contractually obligated to call us before connecting.',
        immediateActionableIds: ['F4'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Yes. External technicians have permanent, unmonitored remote access to factory computers 24/7.',
        immediateActionableIds: ['F4'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 17,
    phase: 'PROTECT (PR)',
    title: 'IP & Design Data Flow',
    text: 'Are critical manufacturing designs (e.g., AutoCAD files, CNC cutting blueprints) or proprietary product formulas shared among staff via unencrypted personal WhatsApp groups?',
    nistMapping: 'NIST PR.DS-2 / ISO A.13.2.1',
    resilienceMetric: 'Data Confidentiality',
    skipIfFlags: ['SOLE_PROPRIETOR'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. Blueprints and formulas are kept strictly on secured internal servers and never shared via personal messaging apps.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Occasionally. Staff use WhatsApp to send designs quickly to the floor, but it is discouraged.',
        immediateActionableIds: ['F5'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Routinely. The primary method of moving manufacturing designs to floor machines is through staff WhatsApp groups.',
        immediateActionableIds: ['F5'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 18,
    phase: 'PROTECT (PR)',
    title: 'Physical Security of Factory Network Hardware',
    text: 'Are the factory\'s main network switches, routers, and servers stored in open areas accessible to all floor workers, rather than in locked, restricted cabinets?',
    nistMapping: 'NIST PR.PE-1 / ISO A.11.1.1',
    resilienceMetric: 'System Availability',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Highly Secure. All core IT/OT hardware is locked in a dedicated, climate-controlled server room restricted to authorized personnel.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Moderately Secure. Hardware is in an office, but the door is frequently left unlocked during shifts.',
        immediateActionableIds: ['F6'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Insecure. Network switches and servers sit on open desks or open walls directly on the busy factory floor.',
        immediateActionableIds: ['F6'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 19,
    phase: 'DETECT (DE)',
    title: 'OT Anomaly Detection',
    text: 'Do you have any system or protocol in place to detect unauthorized or unusual commands sent to your machinery (e.g., sudden changes in heat, pressure, or cutting speed)?',
    nistMapping: 'NIST DE.AE-1 / ISO A.12.4.1',
    resilienceMetric: 'MTTD (Mean Time to Detect)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes. We utilize industrial monitoring tools or strict operational baselines that alert managers to abnormal machine behavior instantly.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Sort of. Operators might notice the machine acting strangely, but there are no automated digital alerts for the network.',
        immediateActionableIds: ['F7'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'No. As long as the machine is running, we do not monitor the network for unauthorized commands.',
        immediateActionableIds: ['F7'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 20,
    phase: 'RESPOND (RS)',
    title: 'Safety Risk Assessment (Kinetic Impact)',
    text: 'Scenario: A cyberattack targets your systems, causing a critical hardware failure on the factory floor. Does your current cyber incident response plan actively account for the physical safety of your workers?',
    nistMapping: 'NIST ID.RA-4 / ISO A.16.1.1',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Yes. Cyber incident response is integrated with our physical occupational health and safety (OHS) protocols.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'We have physical safety protocols, but they are not linked to IT/cyber failures.',
        immediateActionableIds: ['F8'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'We do not have protocols for handling the physical consequences of a cyber-induced hardware failure.',
        immediateActionableIds: ['F8'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 21,
    phase: 'RESPOND (RS)',
    title: 'OT Incident Containment (E-Stops)',
    text: 'Scenario: A computerized machine begins acting dangerously erratic due to suspected malware. What is the immediate containment protocol for floor workers?',
    nistMapping: 'NIST RS.MI-1 / ISO A.16.1.5',
    resilienceMetric: 'MTTR (Mean Time to Respond)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Floor workers are trained to hit the physical Emergency Stop (E-Stop) button and disconnect the machine from the network immediately.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Workers will turn off the monitor or call a supervisor, but may not physically isolate the machine in time.',
        immediateActionableIds: ['F9'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Complete panic; workers do not know how to safely halt and digitally isolate infected machinery.',
        immediateActionableIds: ['F9'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 22,
    phase: 'RECOVER (RC)',
    title: 'Supply Chain & Production Fallback',
    text: 'Scenario: A ransomware attack completely destroys the digital database tracking your raw materials and pending client orders. How does the factory continue to meet production quotas?',
    nistMapping: 'NIST RC.RP-1 / ISO A.17.1.2',
    resilienceMetric: 'RTO (Recovery Time Objective)',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'A manual fallback process exists, utilizing physical logbooks, whiteboards, and printed raw-material manifests to keep the line moving.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Floor managers will attempt to guess production needs, but severe delays will occur without the IT system.',
        immediateActionableIds: ['F10'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Production will completely halt, and laborers will be sent home until the IT system is restored.',
        immediateActionableIds: ['F10'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 23,
    phase: 'RECOVER (RC)',
    title: 'Factory Blueprint & Configuration Backups',
    text: 'How frequently are your proprietary CAD designs, product formulas, and machinery configuration files backed up and verified offline?',
    nistMapping: 'NIST PR.IP-10 / ISO A.17.1.3',
    resilienceMetric: 'RTO / RPO',
    skipIfFlags: ['NO_BACKUPS'],
    options: [
      {
        label: 'A', points: 10,
        text: 'Every quarter. We verify that offline backups can successfully be restored to factory machines without corruption.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Rarely. We rely on the computers themselves or a plugged-in USB drive, without testing restoration.',
        immediateActionableIds: ['F11'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Never. We do not maintain secure, offline backups of machine configurations or blueprints.',
        immediateActionableIds: ['F11'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 24,
    phase: 'PROTECT (PR)',
    title: 'Removable Media on the Factory Floor',
    text: 'How frequently do floor workers use random or personal USB drives to transfer design files directly into computerized machinery (e.g., CNC machines or 3D printers)?',
    nistMapping: 'NIST PR.PT-2 / ISO A.8.2.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 10,
        text: 'Never. USB ports on machinery are physically locked, and files are transferred via a secured, monitored network.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'B', points: 5,
        text: 'Sometimes. Workers use dedicated company USBs, but they are not scanned for malware before insertion.',
        immediateActionableIds: ['F12'], futureActionableIds: [],
      },
      {
        label: 'C', points: 0,
        text: 'Routinely. Workers use any available USB drive to move files from personal laptops straight into factory machinery.',
        immediateActionableIds: ['F12'], futureActionableIds: [],
      },
    ],
  },
  {
    id: 25,
    phase: 'PROTECT (PR)',
    title: 'IoT & Smart Sensor Security',
    text: 'If your factory utilizes "Smart" IoT devices (e.g., wireless temperature sensors, smart pressure gauges, or IP security cameras), how are their default passwords managed?',
    nistMapping: 'NIST PR.AC-7 / ISO A.9.4.3',
    resilienceMetric: 'System Integrity',
    skipIfFlags: [],
    options: [
      {
        label: 'A', points: 0,
        text: 'No IoT Devices Used: We do not use any smart sensors or wireless industrial internet-of-things devices.',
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
        text: 'Highly Secure. All smart sensors and cameras have their factory-default passwords changed to strong passphrases before installation.',
        immediateActionableIds: [], futureActionableIds: [],
      },
      {
        label: 'C', points: 5,
        text: 'Moderately Secure. We changed the passwords on the cameras, but left the environmental sensors on default settings.',
        immediateActionableIds: ['F13'], futureActionableIds: [],
      },
      {
        label: 'D', points: 0,
        text: 'Insecure. All smart devices are plugged in and operating on their factory-default passwords (e.g., admin/admin).',
        immediateActionableIds: ['F13'], futureActionableIds: [],
      },
    ],
  },
];
