
// ----------------------------------------------------------------------
// DOMAIN-RESTRICTED UI INTERPRETATION AGENT WITH API SUPPORT
// ----------------------------------------------------------------------

const COMPONENT_WHITELIST = ['Button', 'Card', 'Input', 'Table', 'Modal', 'Sidebar', 'Navbar', 'Chart'];

// API Registry for Dynamic Data
const API_REGISTRY = {
  'users': { 
      url: 'https://jsonplaceholder.typicode.com/users', 
      type: 'Table', 
      map: "data.map(u => ({ID: u.id, Name: u.name, Email: u.email, Company: u.company.name}))" 
  },
  'posts': { 
      url: 'https://jsonplaceholder.typicode.com/posts?_limit=10', 
      type: 'Table', 
      map: "data.map(p => ({ID: p.id, Title: p.title.substring(0, 20)+'...', Body: p.body.substring(0, 30)+'...'}))" 
  },
  'todos': { 
      url: 'https://jsonplaceholder.typicode.com/todos?_limit=10', 
      type: 'Table', 
      map: "data.map(t => ({ID: t.id, Task: t.title, Completed: t.completed ? 'Yes' : 'No'}))" 
  },
  'cryptos': { 
      url: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,dogecoin&vs_currencies=usd', 
      type: 'Chart', 
      map: "Object.keys(data).map(k => data[k].usd)" 
  } 
};

// 1. REQUIREMENT EXTRACTION (NLP-like Heuristics)
const extractRequirements = (prompt) => {
  const p = prompt.toLowerCase();
  
  const reqs = {
    components: [],
    layoutContext: 'generic', 
    dataSource: null,
    intent: 'build',
    purpose: null
  };

  // 1. Detect Explicit Components
  if (p.includes('chart') || p.includes('graph')) reqs.components.push('Chart');
  if (p.includes('table') || p.includes('list') || p.includes('grid')) reqs.components.push('Table');
  if (p.includes('modal') || p.includes('popup')) reqs.components.push('Modal');
  if (p.includes('form') || p.includes('input') || p.includes('login') || p.includes('search')) reqs.components.push('Input');
  if (p.includes('sidebar') || p.includes('menu')) reqs.components.push('Sidebar');
  if (p.includes('navbar') || p.includes('header')) reqs.components.push('Navbar');

  // 2. Detect API Intent
  if (p.includes('users') || p.includes('people')) reqs.dataSource = 'users';
  else if (p.includes('posts') || p.includes('articles') || p.includes('blog')) reqs.dataSource = 'posts';
  else if (p.includes('todos') || p.includes('tasks')) reqs.dataSource = 'todos';
  else if (p.includes('crypto') || p.includes('price')) reqs.dataSource = 'cryptos';
  
  // 3. Infer Layout Context & Purpose (Priority Order)
  if (p.includes('login') || p.includes('sign in') || p.includes('auth')) {
    reqs.layoutContext = 'auth';
    reqs.purpose = 'auth';
  } else if (p.includes('editor') || p.includes('builder') || p.includes('workspace')) {
    reqs.layoutContext = 'workspace';
    reqs.purpose = 'workspace';
  } else if (p.includes('track') || p.includes('manage') || p.includes('organize') || p.includes('plan') || p.includes('tasks') || p.includes('habits')) {
    reqs.layoutContext = 'productivity';
    reqs.purpose = 'productivity';
  } else if (p.includes('stats') || p.includes('numbers') || p.includes('growth') || p.includes('progress') || p.includes('visualize') || p.includes('dashboard')) {
    reqs.layoutContext = 'analytics';
    reqs.purpose = 'analytics';
  } else if (p.includes('compare') || p.includes('plans') || p.includes('pricing') || p.includes('tiers') || p.includes('marketing') || p.includes('landing')) {
    reqs.layoutContext = 'marketing';
    reqs.purpose = 'marketing';
  } else if (p.includes('users') || p.includes('data') || p.includes('list') || p.includes('records') || p.includes('admin')) {
    reqs.layoutContext = 'admin';
    reqs.purpose = 'admin';
  } else {
    reqs.layoutContext = 'general_utility';
    reqs.purpose = 'general_utility';
  }

  // 4. Infer Action/Intent
  const modifyKeywords = ['change', 'update', 'remove', 'add', 'move', 'fix', 'make this', 'switch'];
  if (modifyKeywords.some(k => p.includes(k))) reqs.intent = 'modify';
  
  return reqs;
};

// 2. PLANNER (Requirements -> Structure)
export const planUI = async (userPrompt, currentPlan) => {
  await new Promise(resolve => setTimeout(resolve, 600));

  const p = userPrompt.toLowerCase();
  const nonUIKeywords = ['capital of', 'how to cook', 'history of', 'solve math', 'joke'];
  const uiKeywords = ['ui', 'layout', 'design', 'page', 'screen', 'app', 'dashboard', 'form', 'button', 'input', 'data', 'api'];
  if (nonUIKeywords.some(k => p.includes(k)) && !uiKeywords.some(k => p.includes(k))) {
     return { layout: 'out_of_scope' };
  }

  const reqs = extractRequirements(userPrompt);
  
  let plan;
  let isRebuild = true;

  if (reqs.intent === 'modify' && currentPlan && currentPlan.layout !== 'out_of_scope') {
      const contextSwitch = currentPlan.layoutContext !== reqs.layoutContext && reqs.layoutContext !== 'generic';
      if (!contextSwitch) {
         plan = JSON.parse(JSON.stringify(currentPlan));
         isRebuild = false;
      }
  }

  if (isRebuild) {
     plan = generateBaseLayout(reqs.layoutContext);
     plan.layoutContext = reqs.layoutContext; 
  }
  
  // Apply Requirements
  reqs.components.forEach(comp => {
      if (!componentExists(plan, comp)) {
          addComponentToPlan(plan, comp, userPrompt);
      }
  });
  
  // Apply Data Source (Force ensure Table/Chart if data requested)
  if (reqs.dataSource) {
      plan.dataSource = reqs.dataSource;
      const requiredType = API_REGISTRY[reqs.dataSource].type;
      
      // If the plan doesn't have the required component for this data, add it
      if (!componentExists(plan, requiredType)) {
          addComponentToPlan(plan, requiredType, userPrompt);
      }
  }

  // Handle Removal
  if (p.includes('remove') || p.includes('delete') || p.includes('no ')) {
      const componentsToRemove = ['Sidebar', 'Navbar', 'Chart', 'Table', 'Input', 'Card'].filter(c => p.includes(c.toLowerCase()));
      componentsToRemove.forEach(c => removeComponentFromPlan(plan, c));
  }

  sanitizePlan(plan, reqs.layoutContext);
  plan.requirements = reqs; 
  return plan;
};


// 3. BASE LAYOUT GENERATION
const generateBaseLayout = (context) => {
   const navbar = { type: 'Navbar', props: { logo: 'App', links: [{label:'Home', href:'#'}] } };
   
   switch(context) {
      case 'auth':
         return {
            layoutContext: 'auth',
            components: [
               {
                  type: 'div',
                  props: { className: 'min-h-screen flex items-center justify-center bg-gray-50' },
                  children: [
                     {
                        type: 'Card',
                        props: { title: 'Sign In', className: 'w-full max-w-md shadow-md' },
                        children: [
                           { type: 'Input', props: { label: 'Email', type: 'email' } },
                           { type: 'Input', props: { label: 'Password', type: 'password' } },
                           { type: 'Button', props: { className: 'w-full mt-4' }, children: 'Login' }
                        ]
                     }
                  ]
               }
            ]
         };
      case 'productivity':
         return {
            layoutContext: 'productivity',
            components: [
               navbar,
               {
                  type: 'div',
                  props: { className: 'p-8 max-w-5xl mx-auto' },
                  children: [
                     { type: 'h1', props: { className: 'text-2xl font-bold mb-6' }, children: 'My Plan' },
                     { type: 'Card', props: { className: 'mb-6' }, children: 'You have 3 tasks pending today.' },
                     { type: 'Card', children: [
                        { type: 'Table', props: { headers:['Item','Due Date','Status'], data:[{Item:'Project A', Due:'Tomorrow', Status:'In Progress'}] } }
                     ]},
                     { type: 'Button', props: { className: 'mt-6' }, children: 'Add Item' }
                  ]
               }
            ]
         };
      case 'analytics':
      case 'dashboard':
         return {
            layoutContext: 'analytics',
            components: [
               navbar,
               {
                  type: 'div',
                  props: { className: 'flex h-screen bg-app' },
                  children: [
                     { type: 'Sidebar', props: { items: [{label:'Overview', icon:'Home'}, {label:'Reports', icon:'BarChart'}] } },
                     {
                        type: 'main',
                        props: { className: 'flex-1 p-8 overflow-auto' },
                        children: [
                           { type: 'h1', props: { className: 'text-2xl font-bold mb-6' }, children: 'Analytics Dashboard' },
                           { type: 'div', props: { className: 'grid grid-cols-1 md:grid-cols-3 gap-6 mb-8' }, children: [
                              { type: 'Card', children: [{type:'h3', children:'Users'}, {type:'p', props:{className:'text-2xl font-bold'}, children:'14,203'}] },
                              { type: 'Card', children: [{type:'h3', children:'Sessions'}, {type:'p', props:{className:'text-2xl font-bold'}, children:'8,405'}] },
                              { type: 'Card', children: [{type:'h3', children:'Bounce Rate'}, {type:'p', props:{className:'text-2xl font-bold'}, children:'42%'}] },
                           ]},
                           { type: 'Card', props: { title: 'Traffic Trends' }, children: [
                               { type: 'Chart', props: { data: [65, 59, 80, 81, 56, 55, 40] } }
                           ]}
                        ]
                     }
                  ]
               }
            ]
         };
      case 'marketing':
      case 'landing':
         return {
             layoutContext: 'marketing',
             components: [
                 navbar,
                 {
                     type: 'div',
                     props: { className: 'bg-white' },
                     children: [
                         { type: 'div', props: { className: 'py-20 px-4 text-center bg-gray-50' }, children: [
                             { type: 'h1', props: { className: 'text-5xl font-bold mb-6' }, children: 'The Perfect Solution' },
                             { type: 'p', props: { className: 'text-xl text-gray-600 mb-8 max-w-2xl mx-auto' }, children: 'Compare plans and choose the best tier for your needs.' },
                             { type: 'Button', props: { size: 'large' }, children: 'Get Started' }
                         ]},
                         { type: 'div', props: { className: 'py-16 px-4 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8', id: 'features-grid' }, children: [
                             { type: 'Card', props:{title:'Starter'}, children:'Essential features.' },
                             { type: 'Card', props:{title:'Professional'}, children:'Advanced tools.' },
                             { type: 'Card', props:{title:'Enterprise'}, children:'Maximum performance.' }
                         ]}
                     ]
                 }
             ]
         };
      case 'admin':
         return {
            layoutContext: 'admin',
            components: [
               navbar,
               {
                  type: 'div',
                  props: { className: 'flex h-screen' },
                  children: [
                     { type: 'Sidebar', props: { items: [{label:'Users', icon:'Users'}, {label:'Audit', icon:'Shield'}] } },
                     {
                        type: 'main',
                        props: { className: 'flex-1 p-8 overflow-auto' },
                        children: [
                           { type: 'h1', props: { className: 'text-2xl font-bold mb-6' }, children: 'System Admin' },
                           { type: 'div', props: { className: 'mb-6 max-w-sm' }, children: [
                               { type: 'Input', props: { placeholder: 'Filter records...' } }
                           ]},
                           { type: 'Card', props: { className: 'p-0' }, children: [
                               { type: 'Table', props: { headers:['ID','User','Role','Status'], data:[{ID:'1',User:'Alice',Role:'Admin',Status:'Active'}] } }
                           ]}
                        ]
                     }
                  ]
               }
            ]
         };
      case 'workspace':
         return {
             layoutContext: 'workspace',
             components: [
                 { type: 'Navbar', props: { logo: 'Editor', links: [{label:'File', href:'#'}, {label:'Edit', href:'#'}, {label:'View', href:'#'}] } },
                 {
                     type: 'div',
                     props: { className: 'flex h-screen border-t border-gray-200' },
                     children: [
                         { type: 'Sidebar', props: { items:[{label:'Files', icon:'Folder'}, {label:'Search', icon:'Search'}] }, className:'w-64 border-r' },
                         { type: 'div', props: { className:'flex-1 bg-gray-50 p-8 flex items-center justify-center' }, children: [
                             { type: 'Card', props:{className:'w-full h-full shadow-inner bg-white border-dashed border-2 flex items-center justify-center text-gray-400'}, children:'Workspace Canvas' }
                         ]},
                         { type: 'div', props: { className:'w-72 bg-white border-l p-4' }, children: [
                             { type: 'h3', props:{className:'font-semibold mb-4'}, children:'Properties' },
                             { type: 'Input', props:{label:'Name'} }
                         ]}
                     ]
                 }
             ]
         };
      case 'general_utility':
      default:
         return {
            layoutContext: 'general_utility',
            components: [
               navbar,
               {
                  type: 'div',
                  props: { className: 'p-8 max-w-3xl mx-auto' },
                  children: [
                     { type: 'h1', props: { className: 'text-2xl font-bold mb-6' }, children: 'Page Title' },
                     { type: 'div', props: { className: 'grid gap-6' }, children: [ 
                        { type: 'Card', props: { title: 'Section One' }, children: 'Content goes here.' },
                        { type: 'Card', props: { title: 'Section Two' }, children: 'More content here.' }
                     ]},
                     { type: 'Button', props: { className: 'mt-6' }, children: 'Take Action' }
                  ]
               }
            ]
         };
   }
};

// 4. HELPER UTILS & VALIDATION
const sanitizePlan = (plan, context) => {
   if (context === 'auth') {
       removeComponentFromPlan(plan, 'Sidebar');
       removeComponentFromPlan(plan, 'Navbar');
       removeComponentFromPlan(plan, 'Chart');
   }
   if ((context === 'analytics' || context === 'dashboard') && !componentExists(plan, 'Chart') && !componentExists(plan, 'Card')) {
       addComponentToPlan(plan, 'Chart'); 
   }
};

const getDefaultComponent = (type, prompt) => {
   const p = prompt ? prompt.toLowerCase() : '';
   
   switch (type) {
     case 'Chart': return { type: 'Card', props: { title: 'Analytics', className: 'col-span-full' }, children: [{ type: 'Chart', props: { data: [65, 59, 80, 81, 56, 55, 40] } }] };
     case 'Table': return { type: 'Card', props: { title: 'Data Record', className: 'col-span-full overflow-hidden' }, children: [{ type: 'Table', props: { headers: ['ID', 'Name', 'Status'], data: [{ID:'1', Name:'Item A', Status:'Active'}, {ID:'2', Name:'Item B', Status:'Pending'}] } }] };
     case 'Modal': return { type: 'Modal', props: { isOpen: true, title: 'Notification' }, children: [{ type: 'p', children: 'This is a modal dialog.' }, { type: 'Button', props: { className: 'mt-4' }, children: 'Close' }] };
     case 'Input': 
        if (p.includes('search')) return { type: 'Input', props: { placeholder: 'Search...', className: 'max-w-xs' } };
        return { type: 'Input', props: { label: 'Field', placeholder: '...' } };
     case 'Button': 
        if (p.includes('submit')) return { type: 'Button', children: 'Submit' };
        if (p.includes('cancel')) return { type: 'Button', children: 'Cancel', variant: 'secondary' };
        return { type: 'Button', children: 'Action' };
     case 'Card': return { type: 'Card', props: { title: 'New Section' }, children: 'Content area.' };
     case 'Sidebar': return { type: 'Sidebar', props: { items: [{label:'Home', icon:'Home'}, {label:'Settings', icon:'Settings'}] } };
     case 'Navbar': return { type: 'Navbar', props: { logo: 'Brand', links: [{label:'Link', href:'#'}] } };
     default: return { type: 'div', children: 'Element' };
   }
};

const componentExists = (plan, type) => {
  let found = false;
  const traverse = (nodes) => {
    if (!nodes || found) return;
    nodes.forEach(node => {
      if (node.type === type) found = true;
      if (node.children && Array.isArray(node.children)) traverse(node.children);
    });
  };
  traverse(plan.components);
  return found;
};

const addComponentToPlan = (plan, type, prompt) => {
  let target = null;
  const traverse = (nodes) => {
    if (!nodes) return;
    nodes.forEach(node => {
      if (node.props && (node.props.id === 'main-content' || node.props.id === 'features-grid' || node.props.className?.includes('grid'))) target = node;
      if (node.children && Array.isArray(node.children)) traverse(node.children);
    });
  };
  traverse(plan.components);
  
  if (!target && plan.components.length > 0) {
      const root = plan.components.find(c => c.type === 'div') || plan.components[0];
      if (root.children && Array.isArray(root.children)) {
          target = root.children.find(c => c.type === 'main') || root;
      } else {
          target = root;
      }
  }

  if (target) {
     if (!target.children) target.children = [];
     if (Array.isArray(target.children)) target.children.push(getDefaultComponent(type, prompt));
  } else {
     plan.components.push(getDefaultComponent(type, prompt));
  }
};

const removeComponentFromPlan = (plan, type) => {
   const traverseAndRemove = (nodes) => {
      if (!nodes) return;
      for (let i = nodes.length - 1; i >= 0; i--) {
         if (nodes[i].type === type) nodes.splice(i, 1);
         else if (nodes[i].children && Array.isArray(nodes[i].children)) traverseAndRemove(nodes[i].children);
      }
   };
   traverseAndRemove(plan.components);
};

// 5. GENERATOR (Plan -> Code) WITH API SUPPORT
export const generateCode = async (plan) => {
  await new Promise(resolve => setTimeout(resolve, 600));

  if (!plan || plan.layout === 'out_of_scope') {
      return `// 🚫 OUT OF SCOPE\n// I am a UI Interpretation & Generation Agent.\n// I generate layouts based on your UI needs.`;
  }

  // Imports
  let imports = `import React, { useState, useEffect } from 'react';\nimport { Button, Card, Input, Table, Modal, Sidebar, Navbar, Chart } from './components/ui';\nimport './components/ui/styles.css';\n\n`;

  // API Logic Injection
  let stateHooks = '';
  let effectHooks = '';


  if (plan.dataSource && API_REGISTRY[plan.dataSource]) {
     const api = API_REGISTRY[plan.dataSource];
     const stateVar = `apiData`;
     
     stateHooks += `  const [${stateVar}, set${stateVar}] = useState(null);\n  const [isLoading, setIsLoading] = useState(true);\n`;
     
     effectHooks += `
  useEffect(() => {
    fetch('${api.url}')
      .then(res => res.json())
      .then(data => {
         const mapped = (${api.map})(data);
         set${stateVar}(mapped);
         setIsLoading(false);
      })
      .catch(err => setIsLoading(false));
  }, []);\n`;
  }

  const buildJSX = (node, indent = 6) => {
     if (typeof node === 'string') return node;
     if (typeof node === 'number') return `{${node}}`;
     
     // Detect if this node serves the API data
     let isApiTarget = false;
     if (plan.dataSource) {
         const apiConfig = API_REGISTRY[plan.dataSource];
         if (node.type === apiConfig.type) {
             // Heuristic: If we haven't targeted yet, or this looks like the main data display
             // For simplicity, target the FIRST matching component type
             // To prevent targeting all tables, we could use a flag, but for now targeting all matches is safer for "show me users" -> Table
             isApiTarget = true;
         }
     }

     const props = node.props ? Object.entries(node.props)
        .filter(([k]) => !(isApiTarget && k === 'data')) // Remove static data if API active
        .map(([k, v]) => {
         if (k === 'className') return `className="${v}"`;
         if (k === 'onClick') return `onClick={${v}}`; 
         if (typeof v === 'string') return `${k}="${v}"`;
         if (typeof v === 'boolean' || typeof v === 'number') return `${k}={${v}}`;
         return `${k}={${JSON.stringify(v)}}`;
     }).join(' ') : '';
     
     let finalProps = props;
     if (isApiTarget) {
         finalProps += ` data={apiData || []}`; // Inject API data
     }

     const space = ' '.repeat(indent);
     
     if (node.children) {
        if (Array.isArray(node.children)) {
            const childrenJSX = node.children.map(c => buildJSX(c, indent + 2)).join(`\n${space}  `);
            return `<${node.type} ${finalProps}>\n${space}  ${childrenJSX}\n${space}</${node.type}>`;
        }
        return `<${node.type} ${finalProps}>${node.children}</${node.type}>`;
     }
     
     return `<${node.type} ${finalProps} />`;
  };
  
  const componentTree = plan.components.map(c => buildJSX(c)).join('\n      ');
  
  // Modal State
  const hasModal = componentExists(plan, 'Modal');
  const modalState = hasModal ? 'const [isModalOpen, setIsModalOpen] = useState(false);' : '';
  const modalHandler = hasModal ? 'const toggleModal = () => setIsModalOpen(!isModalOpen);' : '';
  
  let jsxBody = componentTree;
  if (hasModal) {
      jsxBody = jsxBody.replace(/isOpen={true}/g, 'isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}');
      if (!jsxBody.includes('onClick={toggleModal}')) {
         jsxBody = jsxBody.replace(/<Button (.*?)>/, '<Button onClick={toggleModal} $1>');
      }
  }

  // Inject Loading State if API used
  let content = jsxBody;
  if (plan.dataSource) {
      content = `
      {isLoading ? (
        <div className="flex items-center justify-center p-12 text-gray-500">Loading data...</div>
      ) : (
        <>
          ${jsxBody}
        </>
      )}`;
  }

  return `${imports}export default function GeneratedPage() {
${stateHooks}
${modalState}
${modalHandler}
${effectHooks}

  return (
    <div className="bg-app min-h-screen font-sans text-slate-900">
      ${content}
    </div>
  );
}`;
};

// 6. EXPLAINER
export const explainChanges = async (prompt, plan) => {
   await new Promise(resolve => setTimeout(resolve, 400));
   
   if (plan.layout === 'out_of_scope') {
      return "I’m designed to generate and modify UI layouts.\nIf you’d like, I can create a UI for this use case.";
   }
   
   const context = plan.requirements ? plan.requirements.layoutContext : 'generic';
   const intent = plan.requirements ? plan.requirements.intent : 'build';
   
   let explanation = "";
   
   if (intent === 'build') {
       const mappedContexts = {
           'productivity': 'productivity-focused interface and created a simple tracker-style layout',
           'analytics': 'analytics-focused interface aimed at visualizing data',
           'marketing': 'marketing page designed to compare plans and features',
           'admin': 'admin interface suited for managing records and users',
           'general_utility': 'general utility layout with clear actions',
           'auth': 'secure authentication page',
           'workspace': 'workspace interface for editing and creation'
       };
       
       const desc = mappedContexts[context] || `${context} layout`;
       
       if (['productivity', 'analytics', 'marketing', 'admin', 'general_utility'].includes(context)) {
           explanation += `The request was UI-related but open-ended, so I inferred a **${desc}**.\n`;
       } else {
           explanation += `I inferred a **${context}** layout from your request.\n`;
       }
   } else {
       explanation += `I updated the **${context}** layout based on your feedback.\n`;
   }

   // Mention Data Source
   if (plan.dataSource) {
       explanation += `\n**Dynamic Data:**\n- Connected to **${plan.dataSource} API** to fetch live data.\n`;
   }
   
   explanation += `\n**Extracted Requirements:**\n`;
   if (plan.requirements && plan.requirements.components.length > 0) {
       explanation += `- Identified components: ${plan.requirements.components.join(', ')}\n`;
   } else {
       explanation += `- Used standard defaults for ${context}.\n`;
   }
   
   return explanation;
};
