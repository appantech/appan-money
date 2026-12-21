// All site copy, taken from the Appan Money design.

const site = {
  email: 'support@appanmoney.com',
  tagline: 'Making Mutual Fund Investing Easier to Understand.',
  // Customer login lives on the main Appan Money site.
  customerLoginUrl: 'https://www.appanmoney.com/',
  // Distributor login lives on the main Appan Money site.
  distributorLoginUrl: 'https://www.appanmoney.com/Login',
  nav: [
    { label: 'Products', href: '/products' },
    { label: 'Nivesh Sathi', href: '/nivesh-sathi' },
    {
      label: 'Tools',
      href: '/tools',
      children: [
        { label: 'SIP Calculator', href: '/tools#sip' },
        { label: 'Lumpsum Calculator', href: '/tools#lumpsum' },
        { label: 'Mutual Fund Comparison', href: '/tools#compare' },
        { label: 'Goal Planning Calculator', href: '/tools#goal' },
      ],
    },
    { label: 'FAQ', href: '/faq' },
    { label: 'About Us', href: '/about' },
  ],
  footer: [
    {
      title: 'Company',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About Us', href: '/about' },
        { label: 'Products', href: '/products' },
        { label: 'Nivesh Sathi', href: '/nivesh-sathi' },
        { label: 'For Investors', href: '/customer' },
        { label: 'For Distributors', href: '/distributor' },
      ],
    },
    {
      title: 'Tools',
      links: [
        { label: 'SIP Calculator', href: '/tools#sip' },
        { label: 'Lumpsum Calculator', href: '/tools#lumpsum' },
        { label: 'Mutual Fund Comparison', href: '/tools#compare' },
        { label: 'Goal Planning Calculator', href: '/tools#goal' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'FAQ', href: '/faq' },
        { label: 'Contact Us', href: '/contact' },
        { label: 'Grievance Redressal', href: '/grievance-redressal' },
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms & Conditions', href: '/terms' },
        { label: 'Disclaimer', href: '/disclaimer' },
      ],
    },
  ],
  legalLinks: [
    { label: 'Investor Charter', href: '/investor-charter' },
    { label: 'AMFI & Regulatory Information', href: '/regulatory-information' },
  ],
  disclaimer:
    'Mutual Fund investments are subject to market risks, read all scheme-related documents carefully before investing. Appan Money acts as a mutual fund distributor, subject to applicable registration and regulatory requirements. Investment decisions should be made after considering individual financial objectives, risk appetite and investment horizon.',
};

const products = [
  {
    id: 'equity',
    href: '/products/equity-funds',
    icon: 'trendingUp',
    title: 'Equity Mutual Funds',
    short: 'Explore funds that primarily invest in company shares and carry market-related risks.',
    subtitle: 'Participate in Equity Market Opportunities',
    body: 'Equity mutual funds primarily invest in shares of companies across different sectors and market capitalisations. These funds are generally suited to investors who have a longer investment horizon and can accept market fluctuations.',
    points: [
      'Primarily invest in equity and equity-related instruments.',
      'Offer exposure to different sectors and companies.',
      'Carry market-related investment risks.',
      'Suitable investment horizons depend on the scheme and investor objectives.',
    ],
    cta: 'Explore Equity Funds',
  },
  {
    id: 'debt',
    href: '/products/debt-funds',
    icon: 'shield',
    title: 'Debt Mutual Funds',
    short: 'Understand funds that primarily invest in fixed-income securities such as bonds and government securities.',
    subtitle: 'Understand Fixed-Income Investment Opportunities',
    body: 'Debt mutual funds primarily invest in fixed-income securities such as government securities, corporate bonds and money market instruments. Their risk and return characteristics depend on factors such as interest rates, credit quality and portfolio composition.',
    points: [
      'Invest primarily in debt and money market instruments.',
      'Different schemes have different maturity profiles.',
      'Subject to interest-rate and credit risks.',
      'Investment suitability depends on financial objectives and risk appetite.',
    ],
    cta: 'Explore Debt Funds',
  },
  {
    id: 'hybrid',
    href: '/products/hybrid-funds',
    icon: 'layers',
    title: 'Hybrid Mutual Funds',
    short: 'Explore funds that combine equity and debt investments according to their investment objectives.',
    subtitle: 'Explore a Combination of Equity and Debt',
    body: 'Hybrid mutual funds invest in a combination of equity and debt instruments according to the scheme’s investment objective. They offer different asset allocation approaches depending on the type of scheme.',
    points: [
      'Combine equity and debt exposure.',
      'Different schemes follow different asset allocation strategies.',
      'Carry risks associated with their underlying investments.',
      'Suitability depends on investment objectives and risk tolerance.',
    ],
    cta: 'Explore Hybrid Funds',
  },
  {
    id: 'sip',
    href: '/start-sip',
    icon: 'calendar',
    title: 'Systematic Investment Plan (SIP)',
    tocTitle: 'Systematic Investment Plan',
    short: 'Develop an investment habit by investing a fixed amount at regular intervals.',
    subtitle: 'Invest Regularly. Build Investment Discipline.',
    body: 'A Systematic Investment Plan allows you to invest a fixed amount in a mutual fund scheme at regular intervals. SIPs can help develop a disciplined investment habit and provide a structured approach to long-term investing.',
    points: [
      'Regular investment intervals.',
      'Flexible investment amounts depending on scheme requirements.',
      'Rupee cost averaging may occur.',
      'Supports disciplined investing.',
    ],
    cta: 'Start Your SIP Journey',
  },
  {
    id: 'lumpsum',
    href: '/lumpsum',
    icon: 'wallet',
    title: 'Lumpsum Investment',
    short: 'Explore the option of investing a one-time amount in a mutual fund scheme.',
    subtitle: 'Invest a One-Time Amount Towards Your Financial Goals',
    body: 'Lumpsum investment involves investing a one-time amount in a mutual fund scheme. Before investing, consider your investment horizon, liquidity requirements, financial goals and risk appetite.',
    points: [
      'One-time investment approach.',
      'Potential exposure to market movements.',
      'Suitable investment decisions depend on individual circumstances.',
      'Returns are market-linked and not guaranteed.',
    ],
    cta: 'Explore Lumpsum Investments',
  },
];

const tools = [
  {
    id: 'sip',
    icon: 'calculator',
    title: 'SIP Calculator',
    short: 'Estimate the potential future value of your regular investments.',
    subtitle: 'Estimate Your SIP Investment Growth',
    body: 'A SIP Calculator helps estimate the potential future value of regular investments based on your monthly investment amount, expected annual return and investment duration.',
    info: [
      'Inputs: Monthly Investment Amount, Expected Annual Return, Investment Duration.',
      'Outputs: Total Amount Invested, Estimated Returns, Estimated Future Value.',
    ],
    cta: 'Calculate SIP',
  },
  {
    id: 'lumpsum',
    icon: 'wallet',
    title: 'Lumpsum Calculator',
    short: 'Calculate the estimated future value of a one-time investment.',
    subtitle: 'Estimate Your One-Time Investment Value',
    body: 'A Lumpsum Calculator estimates the potential future value of a one-time mutual fund investment over a selected investment period.',
    info: [
      'Inputs: Initial Investment Amount, Expected Annual Return, Investment Duration.',
      'Outputs: Initial Investment, Estimated Returns, Estimated Future Value.',
    ],
    cta: 'Calculate Lumpsum',
  },
  {
    id: 'compare',
    icon: 'layers',
    title: 'Mutual Fund Comparison',
    pageTitle: 'Mutual Fund Comparison Tool',
    short: 'Compare selected mutual fund schemes using relevant investment parameters.',
    subtitle: 'Compare Schemes with More Clarity',
    body: 'Explore and compare selected mutual fund schemes using relevant scheme information.',
    info: [
      'Comparison parameters: Scheme Category, Investment Objective, Risk Level, Expense Ratio, Historical Performance and Fund Benchmark.',
      'Historical performance does not guarantee future returns.',
    ],
    cta: 'Compare Mutual Funds',
  },
  {
    id: 'goal',
    icon: 'target',
    title: 'Goal Planning Calculator',
    short: 'Estimate the investment amount that may be required to work towards your financial goals.',
    subtitle: 'Give Your Financial Goals a Clearer Direction',
    body: 'Estimate the investment amount that may be required to work towards your future financial objectives.',
    info: [
      'Inputs: Financial Goal, Target Amount, Investment Duration, Expected Annual Return.',
      'Outputs: Estimated Investment Requirement, Potential Investment Value, Estimated Monthly SIP Requirement.',
    ],
    cta: 'Plan Your Goal',
  },
];

const faqCategories = [
  {
    id: 'general',
    title: 'General Mutual Fund Questions',
    items: [
      ['What is a mutual fund?', 'A mutual fund collects money from multiple investors and invests it in securities such as equity shares, bonds and other financial instruments according to its investment objective.'],
      ['How do mutual funds work?', 'Investors purchase units of a mutual fund scheme. The fund invests the collected money according to its stated investment objective, and the value of units changes with the value of its underlying portfolio.'],
      ['What are the different types of mutual funds?', 'Common categories include equity funds, debt funds, hybrid funds, index funds and other scheme categories.'],
      ['Are mutual funds suitable for beginners?', 'Beginners can explore mutual funds after understanding investment objectives, risk tolerance, time horizon and the features of individual schemes.'],
    ],
  },
  {
    id: 'sip',
    title: 'SIP and Investment Questions',
    items: [
      ['What is a SIP?', 'A Systematic Investment Plan is a method of investing a fixed amount in a mutual fund scheme at regular intervals.'],
      ['What is the difference between SIP and lumpsum investment?', 'SIP involves investing periodically, whereas lumpsum investment involves investing a one-time amount.'],
      ['Can I start a SIP with a small amount?', 'The minimum SIP amount varies by mutual fund scheme. Check the scheme’s applicable minimum investment requirements.'],
      ['Can I stop or modify my SIP?', 'SIP modification, pause and cancellation facilities depend on the scheme and applicable platform or distributor processes.'],
    ],
  },
  {
    id: 'risk',
    title: 'Risk and Returns Questions',
    items: [
      ['Are mutual fund returns guaranteed?', 'No. Mutual fund returns are market-linked and are not guaranteed.'],
      ['Can I lose money in mutual funds?', 'Yes. Depending on market movements and the underlying securities, mutual fund investments can generate losses.'],
      ['What is NAV in mutual funds?', 'NAV stands for Net Asset Value. It represents the per-unit value of a mutual fund scheme, calculated according to applicable valuation rules.'],
      ['What is an expense ratio?', 'The expense ratio represents the annual expenses charged by a mutual fund scheme as a percentage of its assets, as applicable.'],
    ],
  },
  {
    id: 'kyc',
    title: 'KYC and Appan Money Questions',
    items: [
      ['What is KYC in mutual funds?', 'KYC stands for Know Your Customer. It is a verification process used to establish investor identity and comply with applicable regulatory requirements.'],
      ['What is Nivesh Sathi?', 'Nivesh Sathi is an investor-support initiative by Appan Money designed to assist with the mutual fund investment process, including KYC, SIP setup, tracking and financial goal assessment tools.'],
      ['Through whom are mutual fund investments facilitated?', 'Nivesh Sathi facilitates mutual fund investments exclusively through AMFI-registered Mutual Fund Distributors.'],
      ['How can I contact Appan Money?', 'You can connect with Appan Money through our official email address: support@appanmoney.com.'],
    ],
  },
];

// Questions shown in the short FAQ block on the home page
const homeFaqs = [
  faqCategories[0].items[0],
  faqCategories[1].items[0],
  faqCategories[2].items[0],
  faqCategories[3].items[1],
];

const approach = [
  ['Simplified Investment Information', 'Understand mutual fund concepts through accessible information.'],
  ['Investor-Focused Assistance', 'Get assistance in understanding investment options and the investment process.'],
  ['Structured Investment Process', 'Follow a systematic approach to exploring and accessing mutual fund investments.'],
  ['Transparency and Awareness', 'Understand scheme features, investment risks and important information before investing.'],
  ['Digital Convenience', 'Explore available investment services and tools through a convenient digital experience.'],
];

const lifeGoals = ['Wealth Creation', 'Children’s Education', 'Dream Home', 'Retirement Planning', 'Future Financial Security'];

const niveshPoints = [
  'Assistance with KYC, SIP registration and investment tracking.',
  'Risk profiling and financial goal assessment tools.',
  'Investment facilitation exclusively through AMFI-registered Mutual Fund Distributors.',
  'A structured, compliant and transparent investment process.',
];

const services = [
  ['KYC Assistance', 'Get assistance with the Know Your Customer (KYC) process and understand the documentation requirements for mutual fund investments.'],
  ['SIP Setup and Tracking', 'Get assistance with SIP registration and access available investment tracking facilities to monitor your investment details.'],
  ['Risk Profiling', 'Understand your risk preferences through risk profiling tools that help assess your comfort with investment-related risks.'],
  ['Financial Goal Assessment', 'Explore financial goal tools to understand your investment requirements and planning horizon.'],
  ['AMFI-Registered Distributor Facilitation', 'Mutual fund investments are facilitated exclusively through AMFI-registered Mutual Fund Distributors.'],
  ['Structured and Transparent Process', 'Follow a process designed around applicable regulatory requirements, clear communication and transparency.'],
];

const steps = [
  ['Understand Your Goals', 'Identify your financial objectives and investment priorities.'],
  ['Complete Risk Profiling', 'Understand your risk preferences and investment comfort level.'],
  ['Explore Mutual Funds', 'Discover different mutual fund categories and available schemes.'],
  ['Complete KYC', 'Complete the applicable KYC requirements and necessary documentation.'],
  ['Investment Facilitation', 'Proceed with your investment through an AMFI-registered Mutual Fund Distributor.'],
  ['Track Your Investments', 'Use available tracking facilities to stay informed about your investment details.'],
];

const whyNivesh = [
  'Simplified investment assistance.',
  'Support with KYC and SIP setup.',
  'Risk profiling and goal assessment tools.',
  'Investment facilitation through AMFI-registered distributors.',
  'Structured and transparent processes.',
];

const values = [
  ['Transparency', 'We believe in clear communication and access to relevant investment information.'],
  ['Trust', 'We aim to build long-term relationships through responsible and transparent interactions.'],
  ['Simplicity', 'We make financial concepts easier to understand through accessible information.'],
  ['Investor Awareness', 'We encourage investors to understand investment objectives, risks and scheme-related information.'],
  ['Responsible Distribution', 'We believe in following applicable regulatory requirements and responsible mutual fund distribution practices.'],
];

module.exports = {
  site,
  products,
  tools,
  faqCategories,
  homeFaqs,
  approach,
  lifeGoals,
  niveshPoints,
  services,
  steps,
  whyNivesh,
  values,
};
