export type Source = 'site' | 'news' | 'social'

export const SOURCE_LABEL: Record<Source, string> = {
  site: 'Website',
  news: 'News',
  social: 'LinkedIn',
}

export interface DemoScenario {
  url: string
  company: string
  seconds: number
  facts: Record<Source, string>
  subject: string
  sentences: { text: string; src: Source | null }[]
}

/** Fictional companies used by the landing-page demo. */
export const SCENARIOS: DemoScenario[] = [
  {
    url: 'northwindfreight.com',
    company: 'Northwind Freight',
    seconds: 24,
    facts: {
      site: 'Runs temperature-controlled routes across 14 European ports',
      news: 'Opened a cold-chain hub in Rotterdam in October',
      social: 'Hiring six route planners this quarter',
    },
    subject: 'Rotterdam, and the six planners you’re hiring',
    sentences: [
      { text: 'Congrats on opening the Rotterdam cold-chain hub.', src: 'news' },
      { text: ' With 14 ports already on temperature-controlled routes,', src: 'site' },
      { text: ' the six planners you’re hiring will feel every manual handoff.', src: 'social' },
      { text: ' We cut that planning time roughly in half. Worth 15 minutes next week?', src: null },
    ],
  },
  {
    url: 'halcyonhealth.io',
    company: 'Halcyon Health',
    seconds: 19,
    facts: {
      site: 'Remote physiotherapy for patients after knee and hip surgery',
      news: 'Closed a $28M Series B two weeks ago',
      social: 'CEO posted that readmissions dropped 40% this year',
    },
    subject: 'After the Series B: keeping readmissions at -40%',
    sentences: [
      { text: 'A 40% drop in readmissions is a number most clinics would frame.', src: 'social' },
      { text: ' Now that the $28M Series B is closed,', src: 'news' },
      { text: ' scaling remote physio without losing that outcome is the hard part.', src: 'site' },
      { text: ' We help teams keep patient check-ins personal at 10x the volume. Open to a short call?', src: null },
    ],
  },
  {
    url: 'paperplane.studio',
    company: 'Paperplane Studio',
    seconds: 27,
    facts: {
      site: 'Brand identity studio, 22 people, based in Lisbon',
      news: 'Shortlisted for a design award for the Aurora rebrand',
      social: 'Launched a small type foundry as a side project',
    },
    subject: 'The Aurora shortlist, and a question about your foundry',
    sentences: [
      { text: 'The Aurora rebrand deserved that shortlist.', src: 'news' },
      { text: ' Launching a type foundry on the side', src: 'social' },
      { text: ' while running a 22-person studio in Lisbon is a lot of plates.', src: 'site' },
      { text: ' We handle licensing and sales ops for independent foundries. Could I send a two-minute overview?', src: null },
    ],
  },
]
