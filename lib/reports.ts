export const reportTypes = [
  {
    id: 'executive-summary',
    title: 'Executive summary',
    description: 'Headline results, key wins, and risks.',
    focus: 'overall performance, top three takeaways, and recommended next steps.',
  },
  {
    id: 'performance-breakdown',
    title: 'Performance breakdown',
    description: 'Compare segments, regions, and products.',
    focus: 'compare categories and segments, identify the best and worst performers.',
  },
  {
    id: 'growth-opportunities',
    title: 'Growth opportunities',
    description: 'Where to invest next, backed by data.',
    focus: 'trends, underperforming areas with potential, and concrete actions to grow.',
  },
] as const

export type Report = {
  id: string
  title: string
  dataset: string
  createdAt: string
  content: string
}

export const sampleReports: Report[] = [
  {
    id: 'r-1',
    title: 'Executive summary',
    dataset: 'Sales Performance 2026',
    createdAt: '2026-12-18T10:30:00.000Z',
    content:
      'Overview\nRevenue grew steadily through 2026, with every region finishing the year above its January level.\n\nKey Takeaways\n- North America remains the largest region by revenue.\n- Return on ad spend stayed healthy above 6x across the year.\n- Latin America is the smallest region and the clearest expansion opportunity.\n\nNext Steps\n- Increase marketing investment in Latin America.\n- Protect North American margins as spend scales.',
  },
  {
    id: 'r-2',
    title: 'Growth opportunities',
    dataset: 'Sales Performance 2026',
    createdAt: '2026-12-11T15:05:00.000Z',
    content:
      'Trends\nRevenue rose month over month with a seasonal dip in late autumn.\n\nOpportunities\n- Asia Pacific has strong order growth but lower average order value.\n- Enterprise plan upsells could raise revenue per customer.\n\nRecommended Actions\n- Launch an annual-plan promotion in Asia Pacific.\n- Pilot an Enterprise sales motion with the top 50 accounts.',
  },
]
