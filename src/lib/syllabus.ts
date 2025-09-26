import type { Syllabus, StudyComponent } from './types';

export const defaultStudyComponents: StudyComponent[] = [
  {
    key: 'pyq',
    label: 'PYQ',
    fullName: 'Previous Year Questions',
    icon: '📝',
    color: 'bg-blue-50 border-blue-200',
    priority: 'High',
  },
  {
    key: 'dpp',
    label: 'DPP',
    fullName: 'Daily Practice Problems',
    icon: '📚',
    color: 'bg-green-50 border-green-200',
    priority: 'High',
  },
  {
    key: 'excelTest',
    label: 'Excel Test',
    fullName: 'Excel Mock Tests',
    icon: '📊',
    color: 'bg-purple-50 border-purple-200',
    priority: 'Medium',
  },
  {
    key: 'pwTest',
    label: 'PW Test',
    fullName: 'Physics Wallah Tests',
    icon: '🎯',
    color: 'bg-orange-50 border-orange-200',
    priority: 'Medium',
  },
  {
    key: 'sRevision',
    label: 'S.Revision',
    fullName: 'Short Revision',
    icon: '🔄',
    color: 'bg-pink-50 border-pink-200',
    priority: 'High',
  },
  {
    key: 'nRevision',
    label: 'N.Revision',
    fullName: 'Notes Revision',
    icon: '✨',
    color: 'bg-yellow-50 border-yellow-200',
    priority: 'Medium',
  },
];

export const gateCseSyllabus: Syllabus = [
  {
    id: 'general-aptitude',
    name: 'General Aptitude',
    marks: 15,
    topics: [
        { id: 'ga-1', name: 'Verbal Aptitude' },
        { id: 'ga-2', name: 'Quantitative Aptitude' },
        { id: 'ga-3', name: 'Analytical Aptitude' },
        { id: 'ga-4', name: 'Spatial Aptitude' },
    ],
  },
  {
    id: 'engineering-mathematics',
    name: 'Engineering Mathematics',
    marks: 13,
    topics: [
      { id: 'em-1', name: 'Discrete Mathematics' },
      { id: 'em-2', name: 'Linear Algebra' },
      { id: 'em-3', name: 'Calculus' },
      { id: 'em-4', name: 'Probability and Statistics' },
    ],
  },
  {
    id: 'digital-logic',
    name: 'Digital Logic',
    marks: 6,
    topics: [
      { id: 'dl-1', name: 'Number Representations and Computer Arithmetic' },
      { id: 'dl-2', name: 'Combinational and Sequential Circuits' },
    ],
  },
  {
    id: 'computer-organization',
    name: 'Computer Organization and Architecture',
    marks: 8,
    topics: [
      { id: 'coa-1', name: 'Machine Instructions and Addressing Modes' },
      { id: 'coa-2', name: 'CPU Data Path and Control' },
      { id: 'coa-3', name: 'Memory Hierarchy' },
      { id: 'coa-4', name: 'I/O Interface' },
    ],
  },
  {
    id: 'programming-and-data-structures',
    name: 'Programming and Data Structures',
    marks: 15,
    topics: [
      { id: 'pds-1', name: 'Programming in C' },
      { id: 'pds-2', name: 'Recursion' },
      { id: 'pds-3', name: 'Arrays, Stacks, Queues, Linked Lists' },
      { id: 'pds-4', name: 'Trees, Heaps' },
      { id: 'pds-5', name: 'Graph' },
      { id: 'pds-6', name: 'Hashing' },
    ],
  },
  {
    id: 'algorithms',
    name: 'Algorithms',
    marks: 7,
    topics: [
        { id: 'algo-1', name: 'Searching, Sorting, Hashing' },
        { id: 'algo-2', name: 'Asymptotic Worst-Case Time and Space Complexity' },
        { id: 'algo-3', name: 'Algorithm Design Techniques' },
        { id: 'algo-4', name: 'Graph Traversal, Minimum Spanning Trees, Shortest Paths' },
    ],
  },
  {
    id: 'theory-of-computation',
    name: 'Theory of Computation',
    marks: 6,
    topics: [
      { id: 'toc-1', name: 'Regular Expressions and Finite Automata' },
      { id: 'toc-2', name: 'Context-Free Grammars and Push-Down Automata' },
      { id: 'toc-3', name: 'Turing Machines and Undecidability' },
    ],
  },
  {
    id: 'compiler-design',
    name: 'Compiler Design',
    marks: 4,
    topics: [
        { id: 'cd-1', name: 'Lexical Analysis, Parsing, Syntax-Directed Translation' },
        { id: 'cd-2', name: 'Runtime Environments' },
        { id: 'cd-3', name: 'Intermediate Code Generation' },
        { id: 'cd-4', name: 'Code Optimization' },
    ]
  },
  {
    id: 'operating-system',
    name: 'Operating System',
    marks: 9,
    topics: [
        { id: 'os-1', name: 'System Calls, Processes, Threads, Inter-Process Communication, Concurrency, and Synchronization' },
        { id: 'os-2', name: 'CPU Scheduling' },
        { id: 'os-3', name: 'Deadlock' },
        { id: 'os-4', name: 'Memory Management and Virtual Memory' },
        { id: 'os-5', name: 'File Systems' },
    ]
  },
  {
    id: 'databases',
    name: 'Databases',
    marks: 7,
    topics: [
      { id: 'db-1', name: 'ER-model, Relational Model' },
      { id: 'db-2', name: 'SQL' },
      { id: 'db-3', name: 'Integrity Constraints, Normal Forms' },
      { id: 'db-4', name: 'File Organization, Indexing' },
      { id: 'db-5', name: 'Transactions and Concurrency Control' },
    ]
  },
  {
    id: 'computer-networks',
    name: 'Computer Networks',
    marks: 8,
    topics: [
        { id: 'cn-1', name: 'Concept of Layering' },
        { id: 'cn-2', name: 'LAN Technologies (Ethernet)' },
        { id: 'cn-3', name: 'Flow and Error Control Techniques, Switching' },
        { id: 'cn-4', name: 'IPv4/IPv6, Routers, and Routing Algorithms' },
        { id: 'cn-5', name: 'TCP/UDP and Sockets, Congestion Control' },
        { id: 'cn-6', name: 'Application Layer Protocols' },
    ]
  },
];
