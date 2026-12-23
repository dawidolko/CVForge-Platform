/* What the example pages say about each trade in English: words from adverts, lines before and after, questions. */
import type { Trade } from './trades';

export const TRADES_EN: Record<string, Trade> = {
  'software-developer': {
    words: ['TypeScript', 'REST and GraphQL APIs', 'automated tests', 'CI/CD', 'code review', 'cloud (AWS, Azure, GCP)', 'SQL', 'working in English'],
    pairs: [['Worked on the company website', 'Moved 40 product pages to server rendering, which cut load time on a phone from 5 to 2 seconds'], ['Responsible for fixing bugs', 'Cleared a backlog of 60 bug reports in one quarter and added a test for each fix'], ['Good knowledge of databases', 'Rewrote three PostgreSQL queries behind the search page; the slowest dropped from 900 to 80 ms']],
    faq: [['Should a developer CV list every technology I have touched?', 'No. List what you could use on Monday, starting with what the advert names. Older or lightly used tools can stand next to the project where you used them.'], ['Do I need a GitHub link?', 'Only if there is something to see: a readable repository with a description and tests. An empty profile helps nobody, and many good developers work only on private code.']],
  },
  student: {
    words: ['part-time or full-time availability', 'weekend shifts', 'willing to learn', 'customer contact', 'Microsoft Office or Google Workspace', 'student status', 'punctuality', 'English'],
    pairs: [['I am hard-working and eager to learn', 'Combined full-time studies with 10 hours a week of tutoring for two years'], ['Helped at school events', 'Ran the ticket desk at three school concerts with about 200 guests each'], ['Computer skills', 'Excel: sorting, filters and simple charts, used in a survey of 120 people for a school project']],
    faq: [['What do I put under experience if I have never had a job?', 'Projects, volunteering, a school club, helping in a family business or tutoring. Write each one like a job: what you did, how often and what came of it.'], ['Do I list primary school?', 'No. The current or latest school is enough, with the expected end date and one or two subjects that fit the job.']],
  },
  'sales-assistant': {
    words: ['till and card payments', 'stock replenishment', 'visual merchandising', 'returns and complaints', 'sales targets', 'stocktaking', 'weekend availability', 'opening and closing the shop'],
    pairs: [['Served customers', 'Served about 120 customers a day at two tills and closed the till without a shortage'], ['Took care of the shop floor', 'Changed the display of a 300 m² shop every two weeks to the head office plan'], ['Dealt with deliveries', 'Unpacked and priced three deliveries a week, about 25 cartons each, before opening']],
    faq: [['Is a photo needed for a job in a shop?', 'No. An employer may not require one. In the UK it is best left out; elsewhere it is your choice.'], ['How do I describe a short job in a shop?', 'Give months and years, one line on the scale and one on what you learned to do alone. Three honest months are better than a gap.']],
  },
  driver: {
    words: ['licence category B, C or C+E', 'Driver CPC', 'digital tachograph card', 'multi-drop routes', 'proof of delivery', 'tail lift', 'route planning apps', 'clean driving record'],
    pairs: [['Delivered goods', 'Completed 70 to 90 parcel drops a day in a 3.5 t van across two postcodes'], ['Looked after the vehicle', 'Did daily walk-round checks and reported faults early; no roadside prohibition in four years'], ['Contact with customers', 'Collected cash and signatures at 25 shops a day with no unexplained difference']],
    faq: [['Where do licence categories go?', 'High on the first page, with the expiry date of the licence, driver card and CPC. A transport manager checks them before reading anything else.'], ['Should I mention penalty points?', 'You do not have to put them in the CV. If the advert asks for a clean licence, answer truthfully when asked, because the employer can check with your permission.']],
  },
  nurse: {
    words: ['registration and PIN', 'medication rounds', 'wound care', 'cannulation and venepuncture', 'patient handover', 'electronic patient records', 'infection control', 'night shifts'],
    pairs: [['Looked after patients', 'Cared for 8 to 10 patients per shift on a 28-bed surgical ward'], ['Helped new staff', 'Mentored four newly qualified nurses through their first three months'], ['Kept documentation', 'Kept electronic records and led the evening handover for a team of five']],
    faq: [['Do I put my registration number in the CV?', 'In the UK the NMC register is public, so giving the PIN is common and saves a question. State at least that your registration is current.'], ['How do I describe work on several wards?', 'One entry per employer, then a line per ward with beds, type of patients and dates. Bank shifts can go together under one heading.']],
  },
  accountant: {
    words: ['month-end close', 'reconciliations', 'VAT returns', 'accounts payable and receivable', 'management accounts', 'ACCA, ACA or CIMA', 'SAP, Sage or Xero', 'Excel: pivot tables, XLOOKUP'],
    pairs: [['Kept the books', 'Closed the month for three companies within five working days'], ['Handled invoices', 'Processed about 900 purchase invoices a month and cut overdue ones from 12% to 3%'], ['Prepared reports', 'Built a cash flow sheet that the board uses every Monday; it replaced four separate files']],
    faq: [['How do I show exams I have not finished?', 'Write the body, the papers passed and the next sitting, for example: ACCA, 9 of 13 papers, next exam in June. Progress is a fact, so give it as one.'], ['May I name the companies whose books I kept?', 'If you work in an accounting office, describe clients by trade and size instead of by name. Their finances are confidential.']],
  },
  electrician: {
    words: ['18th Edition wiring regulations', 'inspection and testing', 'consumer units', 'containment', 'fault finding', 'reading drawings', 'ECS or CSCS card', 'EV chargers and solar'],
    pairs: [['Did electrical installations', 'Wired 24 flats from first fix to test certificate, two people, nine weeks'], ['Repaired faults', 'Attended 5 to 7 call-outs a day and closed most of them on the first visit'], ['Worked on industrial sites', 'Built and connected control panels for two packing lines, working from drawings']],
    faq: [['Which certificates should an electrician list?', 'Those that are current and match the job, each with level and year: wiring regulations, inspection and testing, access equipment, site card. Expired ones can be left out.'], ['Do I separate employed and self-employed work?', 'Yes. Put self-employment as one entry with dates, then two or three typical jobs with their size.']],
  },
  'warehouse-worker': {
    words: ['counterbalance or reach truck licence', 'order picking', 'RF scanner', 'WMS', 'goods in and goods out', 'stock counts', 'shift work', 'manual handling'],
    pairs: [['Worked in a warehouse', 'Picked 130 to 150 lines an hour with a scanner at 99.6% accuracy'], ['Drove a forklift', 'Unloaded 8 to 12 trailers a shift with a counterbalance truck, no damage reports in two years'], ['Checked stock', 'Counted 300 locations a week and traced the differences in the WMS']],
    faq: [['Should I write my pick rate?', 'Yes, if you know it and could repeat it. Add what a line meant in your warehouse, because rates cannot be compared between small parts and full cartons.'], ['How do I list agency work?', 'One entry with the agency, the dates and the warehouses you worked in. It looks calmer than six jobs of two months.']],
  },
  teacher: {
    words: ['qualified teacher status', 'key stage or age range', 'lesson planning', 'assessment and feedback', 'special educational needs', 'classroom management', 'safeguarding', 'contact with parents'],
    pairs: [['Taught mathematics', 'Taught mathematics to five classes, 140 pupils aged 11 to 16'], ['Ran extra activities', 'Started a robotics club that grew from 6 to 22 pupils in a year'], ['Worked with pupils with special needs', 'Prepared adapted materials for seven pupils with a support plan and reviewed them each term']],
    faq: [['Should exam results of my classes go in the CV?', 'Yes, as a group figure with the year and the size of the class. Never name a pupil or describe a case that others could recognise.'], ['Where do training courses go?', 'In their own short section, only those from recent years or needed for the post. Twenty one-hour webinars weaken the two courses that count.']],
  },
  'office-worker': {
    words: ['document flow', 'diary management', 'incoming post and e-mail', 'invoices and orders', 'Microsoft 365', 'travel booking', 'records and archiving', 'phone and visitors'],
    pairs: [['Responsible for administration', 'Kept the diaries of three managers and booked about 15 meetings a week'], ['Worked with documents', 'Moved four years of contracts to a searchable archive, so a copy is found in a minute'], ['Ordered supplies', 'Compared suppliers twice a year and lowered the cost of office supplies by 14%']],
    faq: [['How do I write about Excel honestly?', 'Name what you do with it: pivot tables, lookups, a monthly report from two sources. “Advanced” means something else to each reader.'], ['Is an office CV too plain without a photo or colour?', 'No. A calm one-column page suits this job; order and no mistakes are the best sample of your work.']],
  },
  waiter: {
    words: ['table service', 'allergen knowledge', 'EPOS till', 'wine and food pairing', 'banqueting', 'food hygiene certificate', 'evenings and weekends', 'English and other languages'],
    pairs: [['Served guests', 'Looked after a section of eight tables, 60 to 80 covers an evening'], ['Recommended dishes', 'Learned a list of 45 wines and raised bottle sales in my section by a fifth'], ['Helped in a team', 'Trained five new waiters on the till and the allergen sheet']],
    faq: [['Do I list every restaurant and season?', 'The last three or four with dates are enough. Group summer work into one entry: place, months and what kind of service it was.'], ['What do managers look for first?', 'When you can work, whether you have carried a full section and whether you speak to guests in another language. Put these three in the profile.']],
  },
  'project-manager': {
    words: ['scope, schedule and budget', 'stakeholders', 'risk register', 'Agile, Scrum or PRINCE2', 'supplier management', 'Jira or MS Project', 'change control', 'reporting to a board'],
    pairs: [['Managed projects', 'Delivered a warehouse system for 180 users in 11 months, 3% under a budget of 400,000'], ['Worked with stakeholders', 'Agreed one scope with five departments after two failed attempts and froze it for the first release'], ['Handled risks', 'Found a supplier delay eight weeks ahead and moved the start by swapping two stages']],
    faq: [['May I show budgets and client names?', 'Check your contract first. A safe form is an order of magnitude and a trade: a system for a retail chain, budget above one million.'], ['Is a certificate enough without experience?', 'It opens some doors. Next to it describe a piece of work you led, even a small one: people, deadline and result.']],
  },
  cook: {
    words: ['food hygiene level 2 or 3', 'HACCP', 'hot or cold section', 'prep and portioning', 'allergens', 'stock and ordering', 'split shifts', 'menu development'],
    pairs: [['Cooked dishes from the menu', 'Ran the hot section on evenings with 120 covers, eight dishes at a time'], ['Kept the kitchen clean', 'Filled in temperature logs daily; two inspections without remarks'], ['Helped with orders', 'Took over ordering meat and fish and brought waste down from 9% to 5%']],
    faq: [['Does a cook need a photo of dishes in the CV?', 'Not on the page itself. A link or a QR code to a small gallery works better and keeps the file readable.'], ['How do I describe work without a culinary school?', 'By the sections you have run and the number of covers. Add courses with the year and put them after experience.']],
  },
  hairdresser: {
    words: ['women’s and men’s cutting', 'balayage and foils', 'colour correction', 'consultation', 'keratin and care treatments', 'booking system', 'retail sales', 'own client base'],
    pairs: [['Cut and coloured hair', 'See 7 to 9 clients a day, about half of them for colour'], ['Good contact with clients', 'Two clients in three book the next visit before they leave'], ['Took part in courses', 'Finished three colour courses in two years and trained the salon’s juniors in balayage']],
    faq: [['How do I show my work?', 'Link a gallery with 10 to 15 photos in good light, before and after, with the clients’ consent. Put the link in the contact line and a QR code on the printed copy.'], ['Should I write that clients will follow me?', 'You can say how many regular clients you serve. Do not promise to bring them, because your present contract may forbid it.']],
  },
  receptionist: {
    words: ['check-in and check-out', 'Opera or Mews', 'phone and e-mail', 'visitor register', 'invoices and payments', 'handling complaints', 'languages', 'shift work'],
    pairs: [['Welcomed guests', 'Checked in up to 80 arrivals a shift in a hotel of 140 rooms'], ['Answered the phone', 'Took about 90 calls a day and connected them without a second transfer'], ['Solved problems', 'Settled most complaints at the desk; the review score rose from 8.4 to 8.9 in a year']],
    faq: [['Hotel, clinic and office: is it one CV?', 'One base, three versions. For a hotel put the booking system and languages first, for a clinic confidentiality and scheduling, for an office visitors and post.'], ['How do I prove a language?', 'Give the level and how you use it: German B2, daily phone calls with guests. A certificate helps, everyday use convinces more.']],
  },
  'customer-service': {
    words: ['phone, chat and e-mail', 'CRM (Salesforce, Zendesk)', 'first contact resolution', 'complaints', 'service level (SLA)', 'cross-selling', 'typing while talking', 'languages'],
    pairs: [['Helped customers', 'Handled 45 to 55 contacts a day by phone and chat, satisfaction 4.7 out of 5'], ['Dealt with complaints', 'Closed 8 complaints in 10 on the first contact, against a team average of 7'], ['Worked with a CRM', 'Wrote 20 reply templates in Zendesk that shortened the average answer by two minutes']],
    faq: [['Which figures may I quote?', 'Your own results from reviews or reports, with the period. Do not copy internal dashboards or name customers.'], ['How do I leave the phone line for another job?', 'Show the parts that travel: a product you know deeply, training others, a process you improved. Put those above the number of calls.']],
  },
  'graphic-designer': {
    words: ['portfolio', 'Figma', 'Adobe Illustrator, Photoshop, InDesign', 'brand identity', 'print preparation', 'social media formats', 'typography', 'working to a brief'],
    pairs: [['Designed graphics for social media', 'Made a set of 30 templates that lets the marketing team publish without waiting for a designer'], ['Created logos', 'Led a rebrand of a bakery chain: logo, 12 packages and signs for 9 shops'], ['Prepared files for print', 'Sent 40 catalogues to print in a year with no reprint for a file error']],
    faq: [['May a designer’s CV be colourful?', 'Yes, if it stays readable. Keep a plain one-column copy for online forms, where software reads the text and ignores the look.'], ['How many projects belong in a portfolio?', 'Six to ten finished ones, each with the task, your part and the effect. Take out what you would not want to do again.']],
  },
  'marketing-specialist': {
    words: ['campaign budget', 'Google Ads and Meta Ads', 'GA4', 'SEO', 'e-mail automation', 'content plan', 'cost per lead', 'A/B tests'],
    pairs: [['Ran campaigns', 'Managed 25,000 a month in Google Ads and lowered the cost of an order by 22% in half a year'], ['Wrote content', 'Published 36 articles; 9 of them bring half of the site’s search traffic'], ['Sent newsletters', 'Split a list of 18,000 addresses into four groups, which doubled clicks']],
    faq: [['What if I may not reveal figures?', 'Use change instead of amounts: cost per order down by a fifth. Say what you did to get there, because the method matters more than the number.'], ['Do likes and followers count?', 'Only when reach was the goal. For most employers a line about enquiries, orders or subscribers says more.']],
  },
  'hr-specialist': {
    words: ['recruitment from brief to offer', 'onboarding', 'employment law', 'payroll and time records', 'applicant tracking system', 'employee relations', 'GDPR', 'training plans'],
    pairs: [['Recruited staff', 'Filled 46 posts in a year, average time to hire 31 days'], ['Handled documents', 'Kept files for 220 employees; an outside audit found two minor gaps'], ['Organised training', 'Wrote a two-week onboarding plan; departures in the first three months fell from 18% to 9%']],
    faq: [['Payroll and recruitment: show both?', 'Lead with the one the advert is about and keep the other as a single entry. A generalist post is the exception: there both belong at the top.'], ['How do I write about dismissals or disputes?', 'By scale and role, without names or details: supported managers in 12 disciplinary cases. Discretion is part of what is being checked.']],
  },
  'car-mechanic': {
    words: ['computer diagnostics', 'engine and timing', 'brakes and suspension', 'air conditioning certificate', 'electric and hybrid vehicles', 'service schedules', 'MOT preparation', 'driving licence'],
    pairs: [['Repaired cars', 'Complete 4 to 6 jobs a day, from brakes to timing belts, mostly VW Group and Ford'], ['Did diagnostics', 'Find faults with VCDS and an oscilloscope; repeat visits fell to 2 in 100'], ['Worked with customers', 'Explain the estimate before work starts and show the replaced parts afterwards']],
    faq: [['Do I need to list every make?', 'Write the two or three you know best and the rest in one line. A garage wants to know what you can take on without help.'], ['Is my own project car worth a line?', 'Yes, early in a career. Say what you did yourself, for example an engine rebuild, and how long it has been running since.']],
  },
  cleaner: {
    words: ['offices, hotels or homes', 'scrubbing machine', 'cleaning chemicals and safety sheets', 'daily and deep cleaning', 'windows', 'early or night shifts', 'references', 'discretion'],
    pairs: [['Cleaned rooms', 'Prepare 14 to 16 hotel rooms a shift to the house standard'], ['Cleaned an office', 'Keep 1,200 m² of offices with one other person, five evenings a week'], ['Used machines', 'Run a ride-on scrubber in a shop of 2,000 m² and look after its batteries and brushes']],
    faq: [['Does a cleaner need a CV at all?', 'For private homes a phone call is often enough. Hotels, hospitals and cleaning companies usually ask for one, and a single clear page is all they need.'], ['How do I write about work for private people?', 'Without names or addresses: three houses, once a week, since 2021. Add that references are available on request.']],
  },
  'security-guard': {
    words: ['SIA licence or local equivalent', 'access control', 'CCTV monitoring', 'patrols', 'incident reports', 'first aid', '12-hour shifts', 'calm under pressure'],
    pairs: [['Guarded a building', 'Controlled access to an office block with 600 people a day, alone on night shifts'], ['Watched cameras', 'Monitored 48 cameras and wrote 5 to 8 incident notes a week'], ['Reacted to incidents', 'Led two evacuations; the building was empty in under six minutes']],
    faq: [['Where does the licence go?', 'Right under your name or as the first skill, with its type and expiry date. Without it many posts cannot be offered to you.'], ['What if I am still waiting for the licence?', 'Write the course and the date you applied. Look for posts that do not need it, such as reception or monitoring, and name them as your aim.']],
  },
  'production-worker': {
    words: ['machine operation', 'assembly from drawings', 'quality control', 'CNC', '5S and lean', 'health and safety', 'three-shift work', 'packing and labelling'],
    pairs: [['Worked on a production line', 'Run a filling line of 6,000 bottles an hour and change formats in 25 minutes'], ['Checked quality', 'Measure every fiftieth part with a calliper; rejects fell from 2.4% to 1.1%'], ['Followed safety rules', 'Five years with no accident; first aider on the shift']],
    faq: [['Should I give machine models?', 'Yes, if you ran them on your own. The name and the control system tell a foreman more than “machine operator”.'], ['How do I move from the line to a shift leader?', 'Show where you already lead: training new people, replacing the leader, reporting output. One line for each, with a number of people.']],
  },
  'construction-worker': {
    words: ['CSCS card', 'reading drawings', 'formwork and concrete', 'bricklaying or drylining', 'working at height', 'scaffolding', 'power tools', 'own transport'],
    pairs: [['Worked on building sites', 'Fixed 40 to 50 m² of plasterboard a day on three residential blocks'], ['Helped with concrete work', 'Built formwork for the ground slab and stairs of a school, in a team of four'], ['Finished interiors', 'Tiled 60 bathrooms in a year; four needed a correction at handover']],
    faq: [['How do I list work for many contractors?', 'By site rather than by company: place, year, size of the building and your part. Three good sites are enough.'], ['Which cards and tests should I add?', 'Those with a current date: site card, working at height, scaffold or plant tickets. Write the month of expiry next to each.']],
  },
};
