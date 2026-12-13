// src/planets/comp-484/content.js

export const COMP484_CONTENT = {
  description: {
    title: "COMP 484: Web Engineering",
    overview:
      "Internet infrastructure and the underlying networking technologies. Study of system and software architectures for web applications, e-business and e-commerce systems. Principles of website design. Advances in web-engineering technologies. Principles of web-based based transaction processing. XML and the associated technologies. Web service technology. Security and privacy issues. Study of the emerging Internet technologies.",
    objectives: [
      "Understand internet infrastructure and networking fundamentals",
      "Learn system and software architectures for web applications",
      "Master principles of modern website design",
      "Explore web-based transaction processing",
      "Work with XML and related technologies",
      "Understand web service technologies and APIs",
      "Address security and privacy considerations in web development",
    ],
  },
  assignments: {
    title: "Assignments",
    items: [
      {
        id: 1,
        title: "Lab 1: The $8 Webpage",
        description:
          "Built a 1990s-era website from scratch using only HTML and CSS (no frameworks, no JavaScript). Created an 8-cell image table navigation (lab1.html) where each image links to a different site. Built a styled secondary page (lab1A.html) with an external CSS stylesheet featuring a name/image header div with red borders, a 4-cell table layout containing a hierarchical hobbies list, a form submitting to a PHP endpoint, a CSS-only hover dropdown menu for network layers, and a Google search form using GET method.",
        status: "completed",
        link: "https://nirvanafan205.github.io/WebEng/",
      },
      {
        id: 2,
        title: "Lab 2: JavaScript Form Validation",
        description:
          "Built a registration form with client-side validation using vanilla JavaScript (no regex allowed). Implemented validation for username (lowercase only), password (mix of uppercase, lowercase, and numbers), 9-digit student ID, semester/year fields (must not be in the future), and a 25-word-limited textarea with a live countdown. Used the Event Listener model with no inline event handlers. Invalid submissions change the page background and display detailed error messages; valid submissions show a success message without actually submitting the form.",
        status: "completed",
        link: "https://github.com/nirvanafan205/Form_Validation",
      },
    ],
  },
  projects: {
    title: "Projects",
    items: [
      {
        id: 1,
        title: "Counter App - Full Stack Web Application",
        description:
          "A cloud-native, full-stack web application demonstrating modern software development practices. Users can create accounts and maintain their own personal counter with secure authentication. Features include user registration, JWT-based session management, bcrypt password hashing, and a responsive UI. Deployed serverlessly on AWS with Lambda, DynamoDB, API Gateway, CloudFront, and S3. Built with Infrastructure as Code using AWS SAM and containerized local development with Docker Compose.",
        technologies: [
          "React 18",
          "Vite",
          "Tailwind CSS",
          "Node.js",
          "Express",
          "AWS Lambda",
          "DynamoDB",
          "API Gateway",
          "CloudFront",
          "S3",
          "JWT",
          "Docker",
          "AWS SAM",
        ],
        link: "https://comp484.click",
      },
    ],
  },
};

// A blacklight poster: black, with a rainbow round every edge.
export const COMP484_THEME = {
  primaryColor: "#FF4FD8",
  backgroundColor: "rgba(10, 4, 18, 0.72)",
  textColor: "#F6E9FF",
  borderColor: "rgba(255, 79, 216, 0.4)",
  accentColor: "#7DF9FF",
  secondaryBackground: "#07030D",

  // The poster lettering is loaded by trip.css. Body text keeps the usual
  // font: the write-ups are long, and long text in a display font is tiring.
  headingFont: "'Spicy Rice', 'Cooper Black', Georgia, serif",
  radius: 14,
  prism: true,
  prismFill: "#0B0612",
  bodyColor: "#E4D9F2",
  backdropColor: "rgba(5, 2, 10, 0.82)",
};
