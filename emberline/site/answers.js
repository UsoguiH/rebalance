'use strict';
// Local demonstration content. Text typed into the chat stays on this page.
const Dialogue=(()=>{
 const topics={
   services:['Services','What services do you offer?','grid'],
   pricing:['Pricing','How much does it cost?','tag'],
   work:['Our work','Can I see your work?','bag'],
   call:['Book a call','How can I book a call?','call'],
   projects:['Project rates','How much is a one-off project?','tag'],
   audit:['Audit','What does an audit include?','audit'],
   retainer:['Plans','How do the monthly plans compare?','layers'],
   industries:['Industries','Who do you work with?','bag']
 };
 const services={
  product:['Product design','255 124 57','Turn an idea into user flows, interactive prototypes and a design system for your app.'],
  website:['Websites','73 145 255','Launch a responsive site in Framer or Webflow, from a single landing page to a full site.'],
  branding:['Branding','182 126 255','Define your visual identity with a logo, typography, a color palette and guidelines.'],
  video:['Launch videos','255 80 127','Show your product in action with interface animation, motion design and 3D.'],
  development:['Development','57 235 184','Build the first working release of your app with the features your users need most.'],
  ai:['AI integration','255 175 64','Prototype a chat assistant or add a guided workflow to your existing product.']
 };
 const home=['services','pricing','work'],after=['pricing','work','call'];
 const replies={
  services:['We design brands, build digital products and help you launch. Explore all six services.',after],
  pricing:['Projects start at $5,000. For ongoing work, choose a monthly plan.', ['projects','audit','call']],
  retainer:['Pick a plan to compare the scope and monthly cost.', ['projects','services','call']],
  work:['Scroll the page to see a launch we designed: the wave rises into the Ember Pay app.', ['services','pricing','call']],
  call:['This demo can’t schedule meetings. To prepare for a call, write down what you’re building, your budget and your target launch date.', ['projects','services','work']],
  projects:['One-off projects start at $5,000. The final price depends on the deliverables, timeline and integrations.', ['services','retainer','call']],
  audit:['A $3,000 audit reviews your product or website for design and usability issues. You get a prioritized list of improvements.', ['services','projects','call']],
  industries:['We design for mobile apps, AI startups and technology companies. Explore our work or choose a service.',home],
  intro:['Hi! What would you like to explore?',home],
  fallback:['I can answer questions about services, pricing and the work in this demo. Which would you like to explore?',home]
 };
 const plans=[
  ['Core','7,000','One active design request at a time. Get updates every 48 to 72 hours, unlimited revisions and a weekly call.'],
  ['Extended','10,000','Ongoing design and development across your website, brand and product.'],
  ['Department','20,000','A dedicated design team for product, brand and marketing projects.']
 ];
 function match(q){
   const rules=[
     ['audit',/audit|تدقيق/],['retainer',/compare|retainer|plans|قارن|باقات|اشتراك/],
     ['projects',/one.off|fixed.price|project rate/],['pricing',/cost|pric|budget|much|charge|fee|rate|سعر|أسعار|اسعار|بكم|كم|تكلف/],
     ['industries',/industr|sector|clients|قطاع|مجال/],['call',/book|contact|call|meet|تواصل|موعد|مكالمة/],
     ['work',/portfolio|examples?|previous|your work|أعمال|اعمال/],['services',/services?|offer|what do you do|خدم|تقدم/],
     ['website',/website|web design|webflow|framer|موقع/],['ai',/\bai\b|integration|ذكاء/],['branding',/brand|identity|هوية/],
     ['product',/product|app|تصميم|تطبيق/],['video',/video|motion|فيديو/],['development',/build|develop|mvp|برمجة/],
     ['intro',/hello|\bhi\b|\bhey\b|مرحبا|السلام|هلا/]
   ];
   return rules.find(([,r])=>r.test(q.toLowerCase()))?.[0]||'fallback';
 }
 function response(key){
   return services[key]?[services[key][2],['services','pricing','call']]:replies[key]||replies.fallback;
 }
 return {topics,services,home,match,response,plans};
})();
