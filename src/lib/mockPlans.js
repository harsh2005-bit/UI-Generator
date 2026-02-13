export const DASHBOARD_PLAN = {
  layout: "dashboard",
  components: [
    {
      type: "Navbar",
      props: {
        logo: "Analytics Pro",
        links: [
          { label: "Overview", href: "#" },
          { label: "Reports", href: "#" },
          { label: "Settings", href: "#" },
        ],
      },
    },
    {
      type: "div",
      props: { className: "dashboard-layout" },
      children: [
        {
          type: "Sidebar",
          props: {
            items: [
              { label: "Dashboard", icon: "📊" },
              { label: "Users", icon: "👥" },
              { label: "Sales", icon: "💰" },
              { label: "Support", icon: "📞" },
            ],
            activeItem: "Dashboard",
          },
        },
        {
          type: "div",
          props: { className: "dashboard-main" },
          children: [
            {
              type: "h1",
              props: { className: "ui-card-title mb-lg" },
              children: "Dashboard Overview",
            },
            {
              type: "div",
              props: { className: "dashboard-grid" },
              children: [
                {
                  type: "Card",
                  props: { title: "Total Users", description: "+12% from last month" },
                  children: "1,234",
                },
                {
                  type: "Card",
                  props: { title: "Revenue", description: "+5% from last month" },
                  children: "$45,678",
                },
                {
                  type: "Card",
                  props: { title: "Active Sessions", description: "-2% from yesterday" },
                  children: "89",
                },
              ],
            },
            {
              type: "div",
              props: { className: "dashboard-split" },
              children: [
                {
                  type: "Card",
                  props: { title: "Traffic Source" },
                  children: [
                    {
                      type: "Chart",
                      props: { data: [65, 59, 80, 81, 56, 55, 40] },
                    },
                  ],
                },
                {
                  type: "Card",
                  props: { title: "Recent Signups" },
                  children: [
                    {
                      type: "Table",
                      props: {
                        headers: ["Name", "Email", "Status"],
                        data: [
                          { name: "Alice", email: "alice@example.com", status: "Active" },
                          { name: "Bob", email: "bob@example.com", status: "Inactive" },
                          { name: "Charlie", email: "charlie@example.com", status: "Pending" },
                        ],
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const LOGIN_PLAN = {
  layout: "auth",
  components: [
    {
      type: "div",
      props: { className: "auth-layout" },
      children: [
        {
          type: "Card",
          props: { title: "Welcome Back", description: "Please sign in to continue", className: "auth-card" },
          children: [
            {
              type: "Input",
              props: { label: "Email", placeholder: "you@example.com", type: "email" },
            },
            {
              type: "Input",
              props: { label: "Password", placeholder: "********", type: "password" },
            },
            {
              type: "Button",
              props: { variant: "primary", className: "w-full mt-md" },
              children: "Sign In",
            },
            {
              type: "Button",
              props: { variant: "ghost", className: "w-full mt-sm" },
              children: "Forgot Password?",
            },
          ],
        },
      ],
    },
  ],
};

export const LANDING_PLAN = {
  layout: "landing",
  components: [
    {
      type: "Navbar",
      props: {
        logo: "FutureUI",
        links: [
          { label: "Features", href: "#features" },
          { label: "Pricing", href: "#pricing" },
          { label: "Contact", href: "#contact" },
        ],
      },
    },
    {
      type: "div",
      props: { className: "landing-hero" },
      children: [
        {
          type: "h1",
          props: { className: "landing-title" },
          children: "Build UI with AI",
        },
        {
          type: "p",
          props: { className: "landing-subtitle" },
          children: "Create stunning, deterministic user interfaces in seconds using our advanced AI generator.",
        },
        {
          type: "div",
          props: { className: "landing-actions" },
          children: [
            {
              type: "Button",
              props: { variant: "primary", size: "large" },
              children: "Get Started",
            },
            {
              type: "Button",
              props: { variant: "secondary", size: "large" },
              children: "Learn More",
            },
          ],
        },
      ],
    },
    {
      type: "div",
      props: { className: "landing-features" },
      children: [
        {
          type: "Card",
          props: { title: "Fast", description: "Generate code instantly." },
          children: "Our engine is optimized for speed.",
        },
        {
          type: "Card",
          props: { title: "Secure", description: "Enterprise-grade security." },
          children: "Your data is safe with us.",
        },
        {
          type: "Card",
          props: { title: "Reliable", description: "99.9% uptime guarantee." },
          children: "Always available when you need it.",
        },
      ],
    },
  ],
};
