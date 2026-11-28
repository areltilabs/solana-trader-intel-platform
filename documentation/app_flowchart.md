flowchart TD
  A[User opens app] --> B[Sign In or Sign Up]
  B --> C{Authenticated?}
  C -->|No| B
  C -->|Yes| D[Load Dashboard]
  D --> E[Token Scanner]
  D --> F[Portfolio Overview]
  D --> G[Alerts Panel]
  E --> H[Select Token]
  H --> I[Load Token Detail]
  I --> J[Show Charts and Data]
  J --> K[Execute Trade]
  K --> L{Trade Success?}
  L -->|Yes| M[Update Portfolio]
  L -->|No| N[Show Error]