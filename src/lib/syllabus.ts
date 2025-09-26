import type { Syllabus } from './types';

export const gateCseSyllabus: Syllabus = [
  {
    id: 'engineering-mathematics',
    name: 'Engineering Mathematics',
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
    topics: [
      { id: 'dl-1', name: 'Number Representations and Computer Arithmetic' },
      { id: 'dl-2', name: 'Combinational and Sequential Circuits' },
    ],
  },
  {
    id: 'computer-organization',
    name: 'Computer Organization and Architecture',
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
    topics: [
      { id: 'pds-1', name: 'Programming in C' },
      { id: 'pds-2', name: 'Recursion' },
      { id: 'pds-3', name: 'Arrays, Stacks, Queues, Linked Lists' },
      { id: 'pds-4', name: 'Trees, Heaps' },
      { id: 'pds-5', name: 'Graph' },
      { id: 'pds-6', name: 'Hashing' },
      { id: 'pds-7', name: 'Algorithms' },
    ],
  },
  {
    id: 'theory-of-computation',
    name: 'Theory of Computation',
    topics: [
      { id: 'toc-1', name: 'Regular Expressions and Finite Automata' },
      { id: 'toc-2', name: 'Context-Free Grammars and Push-Down Automata' },
      { id: 'toc-3', name: 'Turing Machines and Undecidability' },
    ],
  },
  {
    id: 'compiler-design',
    name: 'Compiler Design',
    topics: [
        { id: 'cd-1', name: 'Lexical Analysis, Parsing, Syntax-Directed Translation' },
        { id: 'cd-2', name: 'Runtime Environments' },
        { id: 'cd-3', name: 'Intermediate Code Generation' },
        { id: 'cd-4', name: 'Code Optimization' },
    ]
  },
];
