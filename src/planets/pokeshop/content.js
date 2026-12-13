// src/planets/pokeshop/content.js

export const POKESHOP_CONTENT = {
  overview: {
    type: "overview",
    title: "PokeShop",
    overview:
      "A production e-commerce site for buying and selling Pokemon cards, live at chrillspoketcg.click. " +
      "Buyers browse sellers' storefronts, fill a cart and pay through Stripe; sellers list their own cards with photos; " +
      "admins approve sellers and manage accounts.\n\n" +
      "I collect the cards myself, so this is the shop I wanted to use: fast to browse, honest about prices, and built end to end by me, " +
      "from the React frontend to the serverless API and the AWS setup it runs on.",
    pointsTitle: "At a glance",
    points: [
      "React frontend with infinite scroll and skeleton loading, so browsing never stalls on a spinner",
      "Node/Express REST API with more than 15 endpoints, running on AWS Lambda",
      "Auth0 sign-in with JWT verification and three roles: buyer, seller and admin",
      "Stripe checkout for a single card or a whole cart, confirmed by webhook",
      "A three-layer cache that cut featured-card responses from 25-60 seconds to under 200 milliseconds",
    ],
    link: "https://chrillspoketcg.click/",
    linkLabel: "Visit PokeShop",
  },

  features: {
    type: "cards",
    title: "Features",
    items: [
      {
        id: 1,
        title: "Browsing",
        description:
          "A landing page with a rotating carousel of featured cards and their market prices, and a scrolling showcase of featured sets. " +
          "The shop lists active sellers, and each seller has a public storefront of the cards they have for sale.",
      },
      {
        id: 2,
        title: "Accounts and roles",
        description:
          "Sign-up and login through Auth0. Every account has a username and a chosen avatar, and one of three roles. " +
          "A buyer can ask to become a seller; the request waits for an admin to approve or reject it, with a reason.",
      },
      {
        id: 3,
        title: "Selling",
        description:
          "Sellers get a dashboard to create, edit and remove listings: card name, set, price and a photo. " +
          "Photos are checked for type and size and stored in S3. Sellers also see their sales history.",
      },
      {
        id: 4,
        title: "Cart and checkout",
        description:
          "Buyers add listings to a cart that is kept on the server, then pay through a Stripe checkout session. " +
          "A Stripe webhook marks the order complete and the listing sold, or cancels the order if the session expires. " +
          "Past purchases are listed in an order history.",
      },
      {
        id: 5,
        title: "Admin dashboard",
        description:
          "Admins see every user, change roles, activate or deactivate accounts, and work through the queue of seller requests.",
      },
    ],
  },

  tech: {
    type: "projects",
    title: "Architecture & Tech",
    items: [
      {
        id: 1,
        title: "Frontend",
        description:
          "A single-page React app. Server data goes through TanStack Query, which caches responses and refetches in the background; " +
          "cart and user state live in React context. Dark theme built with Tailwind.",
        technologies: [
          "React 19",
          "React Router 7",
          "TanStack Query",
          "Tailwind CSS",
          "Auth0 React SDK",
          "Vite",
        ],
      },
      {
        id: 2,
        title: "Backend",
        description:
          "An Express REST API with Prisma over PostgreSQL. Auth0 tokens are verified against its key set on every protected route, " +
          "and role checks run as middleware before the handlers for seller and admin routes.",
        technologies: [
          "Node.js",
          "Express",
          "Prisma",
          "PostgreSQL",
          "express-jwt + jwks-rsa",
          "Stripe",
          "Multer",
        ],
      },
      {
        id: 3,
        title: "The three-layer cache",
        description:
          "The card-data API the site first relied on took 25 to 60 seconds to answer and often timed out, and because every route shared one Lambda, " +
          "its failures broke login too. Featured cards and sets are now fetched once and stored in S3 as JSON with their images. " +
          "At run time a request is answered from the browser's query cache (fresh for 30 minutes), then the Lambda's in-memory cache (1 hour), " +
          "then S3. Responses went from 25-60 seconds to under 200 milliseconds.",
        technologies: ["TanStack Query", "In-memory cache", "AWS S3"],
      },
      {
        id: 4,
        title: "Infrastructure",
        description:
          "The frontend is static files in S3 behind CloudFront. The API is the same Express app wrapped for Lambda behind API Gateway, " +
          "deployed with the Serverless Framework. The database is PostgreSQL on RDS, and the domain is managed in Route 53.",
        technologies: [
          "AWS Lambda",
          "API Gateway",
          "S3",
          "CloudFront",
          "RDS",
          "Route 53",
          "Serverless Framework",
        ],
      },
      {
        id: 5,
        title: "Testing",
        description:
          "More than 120 tests: unit tests for the role-checking middleware and the user and admin routes, component tests for the pages, " +
          "and integration tests that run components against a mocked network.",
        technologies: ["Vitest", "React Testing Library", "MSW", "jsdom"],
      },
    ],
  },
};

// Theme: the text box of a 16-bit game. Pale panels with a rounded double
// border and dark ink, headings in a pixel font, and a small arrow that
// marks the button the pointer is on (see shared/themeStyle.js).
export const POKESHOP_THEME = {
  primaryColor: "#2F6FB5", // the box's inner border, and its headings
  accentColor: "#C0463A", // the titles of cards, and the arrows
  backgroundColor: "#F6F3E4",
  secondaryBackground: "#ECE7D2",
  textColor: "#22263A",
  borderColor: "#22263A",

  // The pixel font is loaded by meadow.css. Body text keeps the usual font:
  // the write-ups are long, and long text in a pixel font is tiring.
  headingFont: "'Silkscreen', 'Segoe UI', system-ui, sans-serif",
  radius: 8,
  dialog: true,
  bodyColor: "#333850",
  backdropColor: "rgba(8, 10, 28, 0.8)",
};
