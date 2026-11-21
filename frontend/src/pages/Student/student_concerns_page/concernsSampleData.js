export const sampleConcerns = [
  {
    id: 1,
    title: 'Air conditioning malfunction in CCS Computer Lab 301',
    description:
      'The AC units in Lab 301 frequently shut down during afternoon classes, causing the room to become uncomfortably warm and computers to throttle.',
    category: 'Facilities',
    status: 'In Progress',
    voteCount: 24,
    userVoted: null, // 'up' | 'down' | null
    reportCount: 8,
    date: '2026-11-15',
    officialResponse:
      'Maintenance has inspected the unit. Replacement cooling fans have been ordered and installation is scheduled for this weekend.',
  },
  {
    id: 2,
    title: 'Slow Wi-Fi connectivity in Arrupe Hall 4th Floor Hub',
    description:
      'Student Wi-Fi speeds drop significantly between 1:00 PM and 4:00 PM. Many students are unable to submit lab assignments or access research materials online.',
    category: 'Facilities',
    status: 'Under Review',
    voteCount: 19,
    userVoted: null,
    reportCount: 12,
    date: '2026-11-14',
    officialResponse:
      'IT Services is reviewing the bandwidth distribution and optimizing access point configurations in the 4th floor study area.',
  },
  {
    id: 3,
    title: 'Conflicting schedules for CS Elective 2 Laboratory slots',
    description:
      'The 3rd-year CS Elective lab schedule overlaps with the required Software Engineering lecture period, causing enrollment conflicts for 35 students.',
    category: 'Academic',
    status: 'In Progress',
    voteCount: 28,
    userVoted: null,
    reportCount: 15,
    date: '2026-11-13',
    officialResponse:
      'The Department Chair is coordinating with the University Registrar to open an alternate Thursday evening laboratory section.',
  },
  {
    id: 4,
    title: 'Extension of CCS Reading Room and Library hours during Midterms',
    description:
      'Requesting extended open hours for the student study hub and departmental reading room until 9:30 PM throughout the examination week.',
    category: 'Campus',
    status: 'Resolved',
    voteCount: 35,
    userVoted: null,
    reportCount: 21,
    date: '2026-11-10',
    officialResponse:
      'Approved. The CCS Reading Room will remain open until 9:30 PM with roving security personnel starting next Monday.',
  },
  {
    id: 5,
    title: 'Faulty HDMI cables in Multimedia Classrooms 204 & 205',
    description:
      'Projector displays flicker and disconnect repeatedly during student presentations and code reviews due to loose cable pins.',
    category: 'Facilities',
    status: 'Resolved',
    voteCount: 14,
    userVoted: null,
    reportCount: 6,
    date: '2026-11-09',
    officialResponse:
      'New heavy-duty braided HDMI cables have been installed and tested in both rooms.',
  },
  {
    id: 6,
    title: 'Request for updated Docker and Node.js versions on Linux Lab VMs',
    description:
      'The current LTS version on the virtual lab machines is outdated and lacks support for newer web framework libraries required in Web Systems courses.',
    category: 'Academic',
    status: 'Under Review',
    voteCount: 22,
    userVoted: null,
    reportCount: 9,
    date: '2026-11-08',
    officialResponse:
      'Lab administrators are testing the updated VM image snapshots. Deployment is targeted before the finals project cycle.',
  },
  {
    id: 7,
    title: 'Water dispenser maintenance on CCS Building 2nd Floor',
    description:
      'The hot water nozzle is clogged and the filter replacement indicator light has been blinking for over two weeks.',
    category: 'Facilities',
    status: 'In Progress',
    voteCount: 17,
    userVoted: null,
    reportCount: 11,
    date: '2026-11-07',
    officialResponse:
      'Facilities management has logged the ticket. Routine filter replacement is scheduled for Friday morning.',
  },
  {
    id: 8,
    title: 'Lack of accessible power outlets in the Student Collaboration Lounge',
    description:
      'Students working on group programming projects frequently run out of battery. Additional power strips or surge protectors would greatly help.',
    category: 'Campus',
    status: 'Under Review',
    voteCount: 31,
    userVoted: null,
    reportCount: 18,
    date: '2026-11-05',
    officialResponse: null,
  },
  {
    id: 9,
    title: 'Capstone 1 defense rubric and documentation guidelines clarification',
    description:
      'Inconsistencies between the distributed PDF guidelines and the verbal instructions given during the orientation regarding chapter formatting.',
    category: 'Academic',
    status: 'Resolved',
    voteCount: 16,
    userVoted: null,
    reportCount: 7,
    date: '2026-11-04',
    officialResponse:
      'An updated and unified Capstone Manual v2.1 has been published to the department announcement board.',
  },
]

export const concernCategories = ['All', 'Facilities', 'Academic', 'Campus', 'Faculty']

export const concernStatuses = ['All', 'In Progress', 'Under Review', 'Resolved']

export const sortOptions = [
  { value: 'most-voted', label: 'Most Upvoted' },
  { value: 'least-voted', label: 'Least Upvoted' },
  { value: 'most-reported', label: 'Most Reported' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
]
