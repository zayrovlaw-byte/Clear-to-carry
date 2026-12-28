/* License pages: one page per license type and per problem people search for.
   English only (the site is English-only at launch). Each page carries its own
   title, description, FAQs and structured data, and links to the others.
   Ad rules (NY RPC 7.1): no "specialist", "expert" or promised outcomes. */

export const BOROUGHS = ["Manhattan", "Brooklyn", "Queens", "the Bronx", "Staten Island"];

export const LICENSES = [
  {
    slug: "concealed-carry-license-nyc",
    nav: "Concealed Carry",
    metaTitle: "NYC Concealed Carry License Lawyer | Clear to Carry",
    metaDescription:
      "Get a NYC concealed carry license with an attorney handling the whole NYPD application: eligibility, training, references, interview and the 180-day clock.",
    eyebrow: "Concealed carry · New York City",
    h1: "A New York City concealed carry license, handled by an attorney",
    lede:
      "The Carry Business license lets you carry a concealed handgun across the five boroughs and, outside the City, across New York State. Since the Supreme Court's Bruen decision you no longer have to prove a special need. You do have to get through one of the most demanding applications in the country.",
    sections: [
      {
        h: "What changed, and what did not",
        p: [
          "Before 2022 the NYPD License Division could deny a carry application because the applicant had not shown 'proper cause.' The Supreme Court struck that requirement down in New York State Rifle & Pistol Association v. Bruen. Ordinary, law-abiding New Yorkers are now eligible.",
          "New York answered with the Concealed Carry Improvement Act. Carry applicants now complete 16 hours of classroom training and 2 hours of live-fire training, submit character references, sit for an in-person interview and disclose household members. Parts of the law have been challenged in federal court, and the rules continue to shift. Most denials and delays today come from the paperwork, not from eligibility.",
        ],
      },
      {
        h: "What the attorney handles",
        list: [
          "An honest eligibility review before you spend anything, including old arrests, sealed cases, orders of protection and driving history",
          "The full NYPD License Division application, drafted and checked against your records so nothing contradicts",
          "Placement with an approved instructor for the 18-hour course",
          "Character references: who qualifies, and the letters drafted for them",
          "Interview preparation, and the investigator's follow-up requests",
          "Tracking the six-month decision deadline in Penal Law § 400.00(4-b), and pressing when it passes",
        ],
      },
      {
        h: "Who it is for",
        p: [
          "Residents of Manhattan, Brooklyn, Queens, the Bronx and Staten Island who want to carry for personal protection, and people whose work is in the City. If you already hold a license from another New York county, see special carry instead.",
        ],
      },
    ],
    faqs: [
      { q: "Do I need a reason to carry in NYC anymore?", a: "No. Since Bruen, New York cannot require you to show a special need for self-protection. You must still meet the eligibility requirements and complete the application, training and interview." },
      { q: "How long does a NYC carry license take?", a: "New York law gives the licensing officer six months from a complete application to decide. In practice many applicants wait longer, usually because the file is returned for missing or inconsistent documents. A complete file is the fastest file." },
      { q: "Where can I carry once I have a license?", a: "Most public places, but New York lists 'sensitive places' where carry is banned, including government buildings, schools, public transit, Times Square and places of worship, with some provisions still in litigation. We go through the current list with every client." },
    ],
  },
  {
    slug: "premise-license-nyc",
    nav: "Premises (Home)",
    metaTitle: "NYC Premises Pistol License for Your Home | Clear to Carry",
    metaDescription:
      "Keep a handgun at home in New York City. An attorney prepares your NYPD premises residence license application and handles it through approval.",
    eyebrow: "Premises license · Residence",
    h1: "A pistol license for your home in New York City",
    lede:
      "The Premises Residence license lets you keep a handgun at your home in the five boroughs and transport it, unloaded and locked, to and from authorized ranges. It is the most common license in the City and, for many people, the first step toward carry.",
    sections: [
      {
        h: "How it works",
        p: [
          "The application goes to the NYPD License Division. You are fingerprinted, the investigator reviews your criminal, mental health, driving and protection-order history, and you are interviewed. Everyone living with you is disclosed.",
          "A premises license does not allow carry on the street. If carry is the goal, we can apply for carry from the start, or plan the move from premises to carry.",
        ],
      },
      {
        h: "What the attorney handles",
        list: [
          "Eligibility review before anything is filed",
          "Proof of residence and the household information the Division requires",
          "Records for any past arrest, sealed matter or order of protection, presented correctly",
          "Safe-storage and cohabitant requirements explained before the interview",
          "Follow-up with the investigator until the license is issued",
        ],
      },
    ],
    faqs: [
      { q: "Can I carry with a premises license?", a: "No. It covers your residence and direct transport to and from authorized locations, unloaded and locked. Carry in public needs a carry license." },
      { q: "Does my roommate or spouse matter?", a: "Yes. Everyone in the household is disclosed, and the Division asks about their history and safe storage. We prepare that part of the file with you." },
    ],
  },
  {
    slug: "business-carry-license-nyc",
    nav: "Business Carry",
    metaTitle: "NYC Business Gun License & Business Carry | Clear to Carry",
    metaDescription:
      "Gun licenses for NYC business owners: premises business and carry business licenses for jewelers, cash businesses and late-night stores, attorney-prepared.",
    eyebrow: "Business owners · New York City",
    h1: "Gun licenses for New York City business owners",
    lede:
      "If you run a store, carry cash deposits or close late, there are two routes: a Premises Business license for the handgun kept at your place of business, or a carry license so protection goes with you between the business, the bank and home.",
    sections: [
      {
        h: "Which license fits",
        list: [
          "Premises Business: a handgun kept at a specific business address in the City",
          "Carry Business: concealed carry, with your business documented as part of the file",
          "Security guard: armed guard work needs the license and the State armed guard registration together",
        ],
      },
      {
        h: "What the attorney handles",
        p: [
          "Business files need more than a personal application: proof of the business, the address, the lease or ownership, and how the license will be used. We assemble that, align it with your personal history and keep the file consistent so it is not sent back.",
        ],
      },
    ],
    faqs: [
      { q: "Do I need to prove my business is dangerous?", a: "Not to qualify for carry. Since Bruen, a special need is no longer required. Business documents still matter for a premises business license and for how the file is reviewed." },
      { q: "Can my employees use the business license?", a: "No. Licenses are personal. Each person who possesses a handgun needs their own license." },
    ],
  },
  {
    slug: "special-carry-license-nyc",
    nav: "Special Carry",
    metaTitle: "NYC Special Carry License | Clear to Carry",
    metaDescription:
      "Hold a pistol license from Nassau, Suffolk, Westchester or another NY county? A special carry license lets you carry in New York City. Attorney-handled.",
    eyebrow: "Special carry · Out-of-city license holders",
    h1: "Carry in New York City with a license from another county",
    lede:
      "A pistol license issued outside the City does not, on its own, let you carry in the five boroughs. The NYPD Special Carry license does. It is built for commuters and anyone whose work or family brings them into the City.",
    sections: [
      {
        h: "How it works",
        p: [
          "You keep your county license, and the NYPD License Division reviews a separate special carry application. The Division looks at the same history it reviews for City residents, and may ask for training records or additional training.",
        ],
      },
      {
        h: "What the attorney handles",
        list: [
          "Confirming your county license is in order, including any recent amendments",
          "The special carry application and supporting documents",
          "Training records and references in the form the City expects",
          "Follow-up through issuance, and renewal reminders",
        ],
      },
    ],
    faqs: [
      { q: "My Nassau County license lets me carry. Why not in NYC?", a: "New York City licenses separately. A license issued by another county is not valid in the City unless the NYPD validates it with a special carry license." },
      { q: "Do I need to retake training?", a: "It depends on when and how your county license was issued and what training you completed. We check your records and tell you exactly what is needed." },
    ],
  },
  {
    slug: "rifle-shotgun-permit-nyc",
    nav: "Rifle & Shotgun",
    metaTitle: "NYC Rifle & Shotgun Permit Lawyer | Clear to Carry",
    metaDescription:
      "New York City requires a permit for rifles and shotguns, and a separate license for semi-automatic rifles. An attorney prepares the NYPD application for you.",
    eyebrow: "Long guns · New York City",
    h1: "Rifle and shotgun permits in New York City",
    lede:
      "Unlike most of New York State, the City requires a permit to own a rifle or shotgun. Since 2022, buying or taking possession of a semi-automatic rifle also requires a separate license. Hunters, sport shooters and collectors in the five boroughs all go through the NYPD.",
    sections: [
      {
        h: "What the attorney handles",
        list: [
          "The NYPD rifle and shotgun permit application",
          "The semi-automatic rifle license, where it applies",
          "Records review for any past arrest, sealed matter or order of protection",
          "Coordinating long gun and handgun applications when you want both",
        ],
      },
    ],
    faqs: [
      { q: "I have a pistol license. Do I still need a rifle permit?", a: "In New York City, yes. Long guns are licensed separately from handguns." },
      { q: "Can I bring a rifle into the City from another county?", a: "Only within the City's rules for transport and possession. If you will keep it in the five boroughs, you need the City permit." },
    ],
  },
  {
    slug: "security-guard-gun-license-nyc",
    nav: "Security Guard",
    metaTitle: "Armed Security Guard Gun License NYC | Clear to Carry",
    metaDescription:
      "Armed guard work in NYC needs a carry guard license and New York State armed guard registration. An attorney sequences both so you can start work sooner.",
    eyebrow: "Armed guards · New York City",
    h1: "Gun licenses for armed security guards in New York City",
    lede:
      "Working armed in the City means two credentials that depend on each other: an NYPD license tied to guard work and the State's armed guard registration, each with its own training. Filed in the wrong order, one waits on the other.",
    sections: [
      {
        h: "What the attorney handles",
        list: [
          "The NYPD license application tied to your employer",
          "Coordinating the State armed guard training and registration",
          "Records review before anything is filed",
          "Changes of employer and renewals",
        ],
      },
    ],
    faqs: [
      { q: "Can I carry off duty with a guard license?", a: "A guard license is limited to guard duties. Carrying off duty needs a carry license. We can apply for the license that fits how you want to carry." },
    ],
  },
  {
    slug: "pistol-license-denied-nyc",
    nav: "Denials & Appeals",
    metaTitle: "NYC Pistol License Denied? Appeals | Clear to Carry",
    metaDescription:
      "Pistol license denied, suspended or revoked by the NYPD? An attorney handles the License Division appeal and, if needed, an Article 78 case in court.",
    eyebrow: "Denials · Suspensions · Revocations",
    h1: "Pistol license denied, suspended or revoked in New York City",
    lede:
      "A notice of disapproval is not the end. The NYPD License Division has an administrative appeal, and a final denial can be challenged in New York Supreme Court under Article 78. The deadlines are short, and what you file first shapes everything after it.",
    sections: [
      {
        h: "How a challenge works",
        p: [
          "First, the administrative appeal to the License Division, filed within the deadline stated in your notice. This is where the record is built: the documents, explanations and legal arguments the Division must consider.",
          "If the Division upholds the denial, an Article 78 petition asks a court to decide whether the decision was arbitrary, unsupported or unlawful. It generally must be filed within four months of the final determination (CPLR 217). Since Bruen, denials resting on the old 'proper cause' standard, or on vague findings, deserve close review.",
        ],
      },
      {
        h: "What we handle",
        list: [
          "Denials of new carry, premises, special carry and long gun applications",
          "Suspensions after an arrest, an order of protection or a domestic incident report",
          "Revocations, and getting surrendered firearms back where the law allows",
          "Applications stuck past the six-month deadline",
          "Article 78 petitions in New York Supreme Court",
        ],
      },
    ],
    faqs: [
      { q: "My license was suspended after an arrest. What now?", a: "Act quickly. The outcome of the criminal case matters, but the license case runs on its own track and its own deadlines. Call before you respond to the License Division." },
      { q: "Can I just reapply instead of appealing?", a: "Sometimes, but a new application is reviewed against the prior denial. Often the stronger move is to fix the record on appeal first. We tell you which applies to your file." },
      { q: "How long do I have to go to court?", a: "An Article 78 petition generally must be filed within four months of the final administrative decision. Missing it usually ends the challenge." },
    ],
  },
  {
    slug: "second-amendment-rights-nyc",
    nav: "Second Amendment Rights",
    metaTitle: "Second Amendment Lawyer NYC | Clear to Carry",
    metaDescription:
      "What Bruen, the Concealed Carry Improvement Act and sensitive-place rules mean for your Second Amendment rights in New York City, from a NYC licensing attorney.",
    eyebrow: "Second Amendment · New York City",
    h1: "Your Second Amendment rights in New York City",
    lede:
      "The Supreme Court has held that the Second Amendment protects carrying a handgun in public for self-defense. New York still regulates who may carry, how they apply and where they may go. Knowing where that line sits is part of every license we file.",
    sections: [
      {
        h: "Where the law stands",
        p: [
          "District of Columbia v. Heller (2008) recognized an individual right to keep a handgun at home. New York State Rifle & Pistol Association v. Bruen (2022) extended it to carrying in public, and struck down New York's requirement that applicants show proper cause. United States v. Rahimi (2024) confirmed that people found to be a credible threat can be disarmed.",
          "New York's Concealed Carry Improvement Act added training, references, an interview and a long list of sensitive places. Federal courts have upheld some of those provisions and blocked others, and challenges continue. What applies to you depends on where you live, where you go and what the courts have decided most recently.",
        ],
      },
      {
        h: "How we help",
        list: [
          "Applications built to meet today's requirements",
          "Challenges to denials and delays that conflict with Bruen",
          "Advice on sensitive places, transport and travel through the five boroughs",
          "Suspensions and revocations",
        ],
      },
    ],
    faqs: [
      { q: "Does the Second Amendment mean I don't need a license in NYC?", a: "No. New York still requires a license to possess a handgun, and carrying without one is a serious crime. Bruen changed the standard for getting a license, not the need for one." },
      { q: "Is New York's sensitive places list constitutional?", a: "Parts have been upheld and parts blocked, and litigation is ongoing. Follow the current rules until a court says otherwise. We keep clients updated." },
    ],
  },
];

export const licenseBySlug = (slug) => LICENSES.find((l) => l.slug === slug);
