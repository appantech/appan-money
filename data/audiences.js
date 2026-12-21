// Copy for the /customer and /distributor landing pages.

module.exports = {
  customer: {
    route: '/customer',
    title: 'For Investors',
    crumb: 'For Investors',
    heading: 'Investing Made Simpler, From Your First SIP Onwards',
    intro: [
      'Appan Money helps individual investors understand mutual funds, choose an approach that suits their goals and complete the investment process with guidance from an AMFI-registered Mutual Fund Distributor.',
    ],
    guestActions: [
      { label: 'Create a free account', href: 'https://www.appanmoney.com/', style: 'btn-yellow' },
      { label: 'Customer login', href: 'https://www.appanmoney.com/', style: 'btn-ghost' },
    ],
    userActions: [{ label: 'Go to my dashboard', href: '/dashboard', style: 'btn-yellow' }],
    benefitsTitle: 'What You Get as an Appan Money Investor',
    benefits: [
      { icon: 'shield', title: 'KYC assistance', text: 'Guidance on completing your KYC so you are ready to invest, with your KYC status visible in your dashboard.' },
      { icon: 'calendar', title: 'SIP and lumpsum requests', text: 'Request a monthly or quarterly SIP, or a one-time lumpsum investment, online in a few minutes.' },
      { icon: 'target', title: 'Goal-based approach', text: 'Plan for goals such as education, a home or retirement and understand how much you may need to invest.' },
      { icon: 'calculator', title: 'Free calculators', text: 'SIP, lumpsum, goal planning and fund comparison tools to explore scenarios before you invest.' },
      { icon: 'layers', title: 'Fund category guides', text: 'Plain-language explanations of equity, debt and hybrid funds, their risks and typical horizons.' },
      { icon: 'wallet', title: 'One place to track', text: 'See your investment requests, enquiries and their status in one dashboard.' },
    ],
    stepsTitle: 'How It Works for Investors',
    stepsLead: 'From sign-up to your first investment, your Nivesh Sathi is there to help at each step.',
    steps: [
      'Create your free Appan Money account',
      'Complete your KYC with our assistance',
      'Submit a SIP or lumpsum request',
      'Your Nivesh Sathi calls to understand your goals',
      'Invest in a suitable scheme and track it in your dashboard',
    ],
    faqs: [
      ['Is there a fee to create an account?', 'No. Creating an Appan Money account is free. As a mutual fund distributor, Appan Money may receive commission from the mutual funds whose schemes it distributes.'],
      ['Do I need KYC before investing?', 'Yes. KYC is mandatory for investing in mutual funds in India. If your KYC is not done yet, we can help you complete it.'],
      ['What is the minimum amount I can invest?', 'Many schemes allow SIPs from ₹500 a month and lumpsum investments from ₹1,000, but minimums vary by scheme.'],
      ['Can I invest without creating an account?', 'Yes. You can submit a SIP or lumpsum request as a guest. With an account you can also track your requests and KYC status.'],
    ],
    cta: {
      heading: 'Ready to Start Your Investment Journey?',
      text: 'Create your account in a minute and let your Nivesh Sathi guide you through the rest.',
      guest: { label: 'Get Started', href: 'https://www.appanmoney.com/' },
      user: { label: 'Start a SIP', href: '/start-sip' },
    },
  },

  distributor: {
    route: '/distributor',
    title: 'For Distributors',
    crumb: 'For Distributors',
    heading: 'Partner With Appan Money as a Mutual Fund Distributor',
    intro: [
      'Appan Money works with AMFI-registered Mutual Fund Distributors to serve investors. Our distributor dashboard brings investor requests, enquiries and KYC tracking together so you can focus on helping your clients.',
    ],
    guestActions: [
      { label: 'Become a partner', href: '/contact?topic=distributor', style: 'btn-yellow' },
      { label: 'Distributor login', href: 'https://www.appanmoney.com/Login', style: 'btn-ghost' },
    ],
    userActions: [{ label: 'Go to distributor dashboard', href: '/distributor/dashboard', style: 'btn-yellow' }],
    benefitsTitle: 'Tools Built for Distributors',
    benefits: [
      { icon: 'layers', title: 'Investment request inbox', text: 'Every SIP and lumpsum request from investors and guests in one list, with amount, category and horizon.' },
      { icon: 'check', title: 'Status tracking', text: 'Move requests and enquiries from New to In progress to Completed, and filter by status.' },
      { icon: 'shield', title: 'KYC management', text: 'See each registered investor’s KYC status and update it as verification progresses.' },
      { icon: 'wallet', title: 'Investor enquiries', text: 'Questions from the contact form, grouped by topic such as KYC, SIP or general investing.' },
      { icon: 'trendingUp', title: 'Investor-ready content', text: 'Fund category guides and calculators you can share with clients to explain options clearly.' },
      { icon: 'target', title: 'Goal-led conversations', text: 'Requests capture each investor’s goal and horizon, so your first call starts with context.' },
    ],
    stepsTitle: 'How to Become a Partner',
    stepsLead: 'Distributing mutual funds in India requires a valid AMFI Registration Number (ARN).',
    steps: [
      'Pass the NISM Series V-A Mutual Fund Distributors certification',
      'Obtain your ARN and EUIN from AMFI',
      'Send us a partnership enquiry',
      'Complete our onboarding and verification',
      'Receive your distributor login and start serving investors',
    ],
    faqs: [
      ['Who can partner with Appan Money?', 'Individuals and entities holding a valid ARN from AMFI. If you are not yet registered, you will need to clear the NISM Series V-A certification and apply for an ARN first.'],
      ['How do I get a distributor login?', 'Distributor accounts are created by Appan Money after onboarding. Send us an enquiry using the Become a partner button and our team will contact you.'],
      ['What can I see in the distributor dashboard?', 'Investment requests, investor enquiries and the list of registered investors with their KYC status, each of which you can update.'],
      ['I forgot my distributor password. What should I do?', 'Use the Forgot password link on the distributor login page to set a new one.'],
    ],
    cta: {
      heading: 'Grow Your Practice With Appan Money',
      text: 'Tell us about yourself and your ARN details, and our partnerships team will get in touch.',
      guest: { label: 'Become a Partner', href: '/contact?topic=distributor' },
      user: { label: 'Open Dashboard', href: '/distributor/dashboard' },
    },
  },
};
