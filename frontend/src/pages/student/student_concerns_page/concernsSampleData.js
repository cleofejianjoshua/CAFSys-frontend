export const sampleConcerns = [
  {
    id: 1,
    tag: 'C-000013',
    title: 'Air conditioning malfunction in CCS Computer Lab 301',
    description:
      'The AC units in Lab 301 frequently shut down during afternoon classes, causing the room to become uncomfortably warm and computers to throttle. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    category: 'Facilities',
    status: 'In Progress',
    voteCount: 16,
    userVoted: null, // 'up' | 'down' | null
    reportCount: 5,
    date: '2026-11-15',
    timeSubmitted: '09/11/2026 08:00:00 AM',
    resolutionDue: '09/21/2026 11:59:59 PM',
    officialResponse:
      'Good day! We are currently coordinating with the CCS Department Office for further concern. We will provide updates as soon as possible. Thank you for your patience.',
    updates: [
      {
        id: 101,
        title: 'Official Department Response Update',
        timestamp: '09-15-26 09:27:42 AM',
        author: 'Admin',
        message:
          'Good day! We are currently coordinating with the CCS Department Office for further concern. We will provide updates as soon as possible. Thank you for your patience.',
      },
      {
        id: 102,
        title: 'Concern Submitted',
        timestamp: '09-11-26 08:00:00 AM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 2,
    tag: 'C-000014',
    title: 'Slow Wi-Fi connectivity in Arrupe Hall 4th Floor Hub',
    description:
      'Student Wi-Fi speeds drop significantly between 1:00 PM and 4:00 PM. Many students are unable to submit lab assignments or access research materials online. Bandwidth congestion appears particularly acute around the central hallway desks.',
    category: 'Facilities',
    status: 'Under Review',
    voteCount: 19,
    userVoted: null,
    reportCount: 12,
    date: '2026-11-14',
    timeSubmitted: '09/12/2026 01:15:30 PM',
    resolutionDue: '09/25/2026 05:00:00 PM',
    officialResponse:
      'IT Services is reviewing the bandwidth distribution and optimizing access point configurations in the 4th floor study area.',
    updates: [
      {
        id: 201,
        title: 'Investigation In Progress',
        timestamp: '09-14-26 02:40:15 PM',
        author: 'Admin',
        message:
          'Network technicians are analyzing channel overlap on the 4th floor Cisco APs.',
      },
      {
        id: 202,
        title: 'Concern Submitted',
        timestamp: '09-12-26 01:15:30 PM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 3,
    tag: 'C-000015',
    title: 'Conflicting schedules for CS Elective 2 Laboratory slots',
    description:
      'The 3rd-year CS Elective lab schedule overlaps with the required Software Engineering lecture period, causing enrollment conflicts for 35 students.',
    category: 'Academic',
    status: 'In Progress',
    voteCount: 28,
    userVoted: null,
    reportCount: 15,
    date: '2026-11-13',
    timeSubmitted: '09/13/2026 09:30:00 AM',
    resolutionDue: '09/20/2026 11:59:59 PM',
    officialResponse:
      'The Department Chair is coordinating with the University Registrar to open an alternate Thursday evening laboratory section.',
    updates: [
      {
        id: 301,
        title: 'Curriculum & Room Adjustment Pending',
        timestamp: '09-14-26 10:15:00 AM',
        author: 'Admin',
        message:
          'Chairperson has endorsed the additional lab section request to academic scheduling.',
      },
      {
        id: 302,
        title: 'Concern Submitted',
        timestamp: '09-13-26 09:30:00 AM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 4,
    tag: 'C-000016',
    title: 'Extension of CCS Reading Room and Library hours during Midterms',
    description:
      'Requesting extended open hours for the student study hub and departmental reading room until 9:30 PM throughout the examination week.',
    category: 'Campus',
    status: 'Resolved',
    voteCount: 35,
    userVoted: null,
    reportCount: 21,
    date: '2026-11-10',
    timeSubmitted: '09/08/2026 02:20:00 PM',
    resolutionDue: '09/15/2026 11:59:59 PM',
    officialResponse:
      'Approved. The CCS Reading Room will remain open until 9:30 PM with roving security personnel starting next Monday.',
    updates: [
      {
        id: 401,
        title: 'Resolution Completed',
        timestamp: '09-10-26 04:30:00 PM',
        author: 'Admin',
        message:
          'Approved. The CCS Reading Room will remain open until 9:30 PM with roving security personnel starting next Monday.',
      },
      {
        id: 402,
        title: 'Concern Submitted',
        timestamp: '09-08-26 02:20:00 PM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 5,
    tag: 'C-000017',
    title: 'Faulty HDMI cables in Multimedia Classrooms 204 & 205',
    description:
      'Projector displays flicker and disconnect repeatedly during student presentations and code reviews due to loose cable pins.',
    category: 'Facilities',
    status: 'Resolved',
    voteCount: 14,
    userVoted: null,
    reportCount: 6,
    date: '2026-11-09',
    timeSubmitted: '09/05/2026 11:00:00 AM',
    resolutionDue: '09/10/2026 11:59:59 PM',
    officialResponse:
      'New heavy-duty braided HDMI cables have been installed and tested in both rooms.',
    updates: [
      {
        id: 501,
        title: 'Hardware Replacement Installed',
        timestamp: '09-09-26 01:20:00 PM',
        author: 'Admin',
        message:
          'New heavy-duty braided HDMI cables have been installed and tested in both rooms.',
      },
      {
        id: 502,
        title: 'Concern Submitted',
        timestamp: '09-05-26 11:00:00 AM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 6,
    tag: 'C-000018',
    title: 'Request for updated Docker and Node.js versions on Linux Lab VMs',
    description:
      'The current LTS version on the virtual lab machines is outdated and lacks support for newer web framework libraries required in Web Systems courses.',
    category: 'Academic',
    status: 'Under Review',
    voteCount: 22,
    userVoted: null,
    reportCount: 9,
    date: '2026-11-08',
    timeSubmitted: '09/04/2026 03:15:00 PM',
    resolutionDue: '09/18/2026 11:59:59 PM',
    officialResponse:
      'Lab administrators are testing the updated VM image snapshots. Deployment is targeted before the finals project cycle.',
    updates: [
      {
        id: 601,
        title: 'Lab VM Testing Started',
        timestamp: '09-08-26 11:10:00 AM',
        author: 'Admin',
        message:
          'Lab administrators are testing the updated VM image snapshots. Deployment is targeted before the finals project cycle.',
      },
      {
        id: 602,
        title: 'Concern Submitted',
        timestamp: '09-04-26 03:15:00 PM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 7,
    tag: 'C-000019',
    title: 'Water dispenser maintenance on CCS Building 2nd Floor',
    description:
      'The hot water nozzle is clogged and the filter replacement indicator light has been blinking for over two weeks.',
    category: 'Facilities',
    status: 'In Progress',
    voteCount: 17,
    userVoted: null,
    reportCount: 11,
    date: '2026-11-07',
    timeSubmitted: '09/02/2026 09:45:00 AM',
    resolutionDue: '09/12/2026 11:59:59 PM',
    officialResponse:
      'Facilities management has logged the ticket. Routine filter replacement is scheduled for Friday morning.',
    updates: [
      {
        id: 701,
        title: 'Maintenance Ticket Logged',
        timestamp: '09-07-26 10:00:00 AM',
        author: 'Admin',
        message:
          'Facilities management has logged the ticket. Routine filter replacement is scheduled for Friday morning.',
      },
      {
        id: 702,
        title: 'Concern Submitted',
        timestamp: '09-02-26 09:45:00 AM',
        author: 'Admin',
        message: '',
      },
    ],
  },
  {
    id: 8,
    tag: 'C-000020',
    title: 'Lack of accessible power outlets in the Student Collaboration Lounge',
    description:
      'Students working on group programming projects frequently run out of battery. Additional power strips or surge protectors would greatly help.',
    category: 'Campus',
    status: 'Under Review',
    voteCount: 31,
    userVoted: null,
    reportCount: 18,
    date: '2026-11-05',
    timeSubmitted: '09/01/2026 08:30:00 AM',
    resolutionDue: '09/15/2026 11:59:59 PM',
    officialResponse: null,
    updates: [
      {
        id: 801,
        title: 'Concern Submitted',
        timestamp: '09-01-26 08:30:00 AM',
        author: 'Admin',
        message: 'Concern received and routed to campus facilities committee.',
      },
    ],
  },
  {
    id: 9,
    tag: 'C-000021',
    title: 'Capstone 1 defense rubric and documentation guidelines clarification',
    description:
      'Inconsistencies between the distributed PDF guidelines and the verbal instructions given during the orientation regarding chapter formatting.',
    category: 'Academic',
    status: 'Resolved',
    voteCount: 16,
    userVoted: null,
    reportCount: 7,
    date: '2026-11-04',
    timeSubmitted: '08/30/2026 10:15:00 AM',
    resolutionDue: '09/10/2026 11:59:59 PM',
    officialResponse:
      'An updated and unified Capstone Manual v2.1 has been published to the department announcement board.',
    updates: [
      {
        id: 901,
        title: 'Guidelines Published',
        timestamp: '09-04-26 03:00:00 PM',
        author: 'Admin',
        message:
          'An updated and unified Capstone Manual v2.1 has been published to the department announcement board.',
      },
      {
        id: 902,
        title: 'Concern Submitted',
        timestamp: '08-30-26 10:15:00 AM',
        author: 'Admin',
        message: '',
      },
    ],
  },
]

export const concernCategories = ['All', 'Facilities', 'Academic', 'Campus', 'Faculty', 'Student Services', 'Others']

export const concernStatuses = ['All', 'Pending', 'Ongoing', 'Resolved', 'Overdue']

export const sortOptions = [
  { value: 'most-voted', label: 'Most Upvoted' },
  { value: 'least-voted', label: 'Least Upvoted' },
  { value: 'most-reported', label: 'Most Reported' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
]
