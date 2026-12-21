// Legal & regulatory pages.
// DRAFT TEXT — have it reviewed by a qualified professional before going live.
// {tokens} are filled from `regulatory` below; values in [square brackets]
// are placeholders and are highlighted on the page until you replace them.

const regulatory = {
  legalName: '[Registered business name]',
  arn: '[ARN-XXXXXX]',
  arnRegistered: '[DD/MM/YYYY]',
  arnValidTill: '[DD/MM/YYYY]',
  euin: '[EUIN-XXXXXXX]',
  address: '[Registered office address]',
  email: 'support@appanmoney.com',
  grievanceOfficer: '[Grievance officer name]',
  grievanceEmail: '[grievance@appanmoney.com]',
  grievancePhone: '[+91 XXXXX XXXXX]',
  lastUpdated: '[DD Month YYYY]',
};

const pages = {
  'privacy-policy': {
    title: 'Privacy Policy',
    intro: 'This Privacy Policy explains how {legalName} (“Appan Money”, “we”, “us”) collects, uses and protects your personal information when you use our website and services.',
    sections: [
      ['Information we collect', [
        'Details you give us: name, email address, mobile number, and information you share in forms, such as investment preferences, goals and messages.',
        'Account information: login email and a securely hashed password. We never store your password in readable form.',
        'KYC-related information you share with us or our distributor partners to complete the investment process.',
        'Technical information: IP address, browser type and pages visited, collected through server logs and essential cookies.',
      ]],
      ['How we use your information', [
        'To create and manage your account and respond to your enquiries.',
        'To process investment requests and facilitate investments through AMFI-registered Mutual Fund Distributors.',
        'To assist with KYC and comply with applicable legal and regulatory requirements.',
        'To improve our website, tools and services, and to keep them secure.',
      ]],
      ['Cookies', [
        'We use essential cookies to keep you signed in and to protect forms against misuse. These cookies are required for the website to work.',
        'We do not currently use advertising cookies.',
      ]],
      ['Sharing your information', [
        'We share information only as needed to provide our services — for example with AMFI-registered distributors, asset management companies, registrars and KYC registration agencies — or where required by law.',
        'We do not sell your personal information.',
      ]],
      ['Data security and retention', [
        'We use reasonable technical and organisational measures to protect your information.',
        'We keep information for as long as needed to provide our services and meet legal and regulatory record-keeping requirements.',
      ]],
      ['Your rights', [
        'You can access and update your profile details from your dashboard, or ask us to correct or delete your information by emailing {email}, subject to legal retention requirements.',
      ]],
      ['Contact', [
        'For privacy questions, contact us at {email} or write to {address}.',
      ]],
    ],
  },

  terms: {
    title: 'Terms & Conditions',
    intro: 'These Terms & Conditions govern your use of the Appan Money website and services, operated by {legalName}. By using the website or creating an account, you agree to these terms.',
    sections: [
      ['About our services', [
        '{legalName} acts as a mutual fund distributor registered with AMFI (ARN: {arn}). We provide information, investor assistance and facilitation of mutual fund investments.',
        'We do not provide investment advisory services. Information on this website is for general awareness and should not be treated as investment advice.',
      ]],
      ['Your account', [
        'You must provide accurate information and keep your login details confidential. You are responsible for activity on your account.',
        'We may suspend or close accounts that are misused or that provide false information.',
      ]],
      ['Investment requests', [
        'Submitting a request on this website does not place an investment or debit money. Investments are made only after required KYC and documentation are complete, through the applicable platforms and processes.',
        'Scheme availability, minimum amounts and other terms are set by the respective mutual funds.',
      ]],
      ['Calculators and tools', [
        'Calculator results are illustrative estimates based on information you enter and assumed rates of return. Actual returns may differ and are not guaranteed.',
      ]],
      ['Market risks', [
        'Mutual fund investments are subject to market risks. Read all scheme-related documents carefully before investing. Past performance does not guarantee future returns.',
      ]],
      ['Intellectual property', [
        'Content, branding and design on this website belong to {legalName} unless stated otherwise and may not be reused without permission.',
      ]],
      ['Limitation of liability', [
        'To the extent permitted by law, we are not liable for investment losses or for decisions made based on information on this website.',
      ]],
      ['Changes and governing law', [
        'We may update these terms from time to time. Continued use of the website means you accept the updated terms.',
        'These terms are governed by the laws of India. Courts at [City] will have jurisdiction.',
      ]],
    ],
  },

  disclaimer: {
    title: 'Disclaimer',
    intro: 'Please read this disclaimer carefully before using the Appan Money website or acting on any information on it.',
    sections: [
      ['Market risk', [
        'Mutual Fund investments are subject to market risks, read all scheme-related documents carefully before investing.',
        'The value of investments and any income from them can go down as well as up. Past performance is not indicative of future returns.',
      ]],
      ['Distributor, not adviser', [
        '{legalName} is an AMFI-registered Mutual Fund Distributor (ARN: {arn}). We may receive commission from the mutual funds whose schemes we distribute. We do not offer investment advice.',
      ]],
      ['Information on this website', [
        'Content on this website is for general information and investor awareness. It is not an offer or a recommendation to buy or sell any scheme.',
        'While we try to keep information accurate and up to date, we do not guarantee its completeness or accuracy. Please verify scheme details from the official Scheme Information Document (SID), Statement of Additional Information (SAI) and Key Information Memorandum (KIM).',
      ]],
      ['Calculators', [
        'Calculator outputs are illustrative only, based on assumed rates of return, and do not guarantee future returns.',
      ]],
      ['Third-party links', [
        'Links to third-party websites are provided for convenience. We are not responsible for their content.',
      ]],
    ],
  },

  'grievance-redressal': {
    title: 'Grievance Redressal',
    intro: 'We are committed to resolving investor concerns promptly and fairly. If you are not satisfied with our service, please follow the steps below.',
    sections: [
      ['Step 1 — Contact us', [
        'Email {email} or use our contact form, selecting “Complaint / grievance” as the topic. Please include your name, registered mobile number and details of the issue.',
        'We aim to acknowledge complaints within 2 working days and resolve them within [X] working days.',
      ]],
      ['Step 2 — Escalate to our Grievance Officer', [
        'If your concern is not resolved, write to our Grievance Officer: {grievanceOfficer}, {grievanceEmail}, {grievancePhone}.',
      ]],
      ['Step 3 — Contact the mutual fund or regulators', [
        'For scheme-related matters, you may contact the investor service centre of the respective asset management company.',
        'If your complaint remains unresolved, you may lodge it on SEBI’s SCORES portal (scores.sebi.gov.in) or use the SMART ODR online dispute resolution platform (smartodr.in), as applicable.',
        'Complaints about mutual fund distributors may also be raised with AMFI (amfiindia.com).',
      ]],
    ],
  },

  'investor-charter': {
    title: 'Investor Charter',
    intro: 'This charter sets out what you can expect from Appan Money and what we expect from you, to help you invest with clarity and confidence.',
    sections: [
      ['Our commitment', [
        'Provide clear and accurate information about mutual fund categories, features and risks.',
        'Disclose that we act as a mutual fund distributor and may receive commission from mutual funds.',
        'Recommend that you read scheme documents and consider your goals, risk appetite and horizon before investing.',
        'Handle your personal information securely and use it only as described in our Privacy Policy.',
        'Respond to queries and complaints promptly, as described in our Grievance Redressal process.',
      ]],
      ['Your rights as an investor', [
        'Receive scheme documents (SID, SAI, KIM) and account statements from the mutual fund.',
        'Receive information about the costs and commissions associated with your investments.',
        'Redeem your units as per scheme terms, and receive redemption proceeds within the timelines set by regulation.',
        'Raise complaints and have them resolved through the available channels.',
      ]],
      ['Your responsibilities', [
        'Complete KYC and keep your contact and bank details updated.',
        'Read all scheme-related documents carefully before investing.',
        'Invest according to your own financial goals and risk appetite.',
        'Never share passwords or OTPs with anyone, and make payments only through official channels.',
      ]],
    ],
  },

  'regulatory-information': {
    title: 'AMFI & Regulatory Information',
    intro: 'Appan Money operates as a mutual fund distributor. Our registration details are below.',
    details: [
      ['Registered name', '{legalName}'],
      ['AMFI Registration Number (ARN)', '{arn}'],
      ['Date of initial registration', '{arnRegistered}'],
      ['Current validity of ARN', '{arnValidTill}'],
      ['EUIN', '{euin}'],
      ['Registered office', '{address}'],
      ['Email', '{email}'],
    ],
    sections: [
      ['Nature of our services', [
        'We are an AMFI-registered Mutual Fund Distributor. We do not provide investment advisory services.',
        'We may receive commission from the mutual funds whose schemes we distribute.',
      ]],
      ['Important', [
        'Mutual Fund investments are subject to market risks, read all scheme-related documents carefully before investing.',
        'You can verify the ARN of any mutual fund distributor on the AMFI website (amfiindia.com).',
      ]],
    ],
  },
};

module.exports = { regulatory, pages };
