# Mic Dahryl Caybin | Portfolio

My personal portfolio as a web and mobile developer from Sikatuna, Bohol, Philippines. It brings together my projects, skills, services, and ways to get in touch.

## Features

- Responsive layout with desktop sidebar and mobile navigation.
- Light, dark, and system themes, with your preference saved between visits.
- Project cards with detailed previews, including SPOT, my campus talent app.
- Sections for my background, skills, services, and work process.
- Contact form with Formspree integration and an email fallback when Formspree is not configured.
- Portfolio chat with built-in answers and optional AI responses through a Supabase Edge Function.
- Motion effects that respect the reduced-motion preference.

## Built with

- TypeScript, HTML, and CSS
- Vite for local development and production builds
- Firebase Hosting configuration
- Formspree for contact form submissions
- Optional Supabase Edge Function using Google Gemini for chat

## Run locally

Use Node.js 20.19+ on the 20.x release line, or Node.js 22.12+ with npm, as required by the locked Vite version.

```sh
git clone https://github.com/miccyyxxmhrga01/portfolio.git
cd portfolio/my-project
npm ci
npm run dev
```

Open the local URL printed by Vite. The application lives in `my-project/`, so run npm commands from that folder. The default portfolio chat works without an API key or a deployed backend.

## Build and preview

```sh
npm run build
npm run preview
```

The build checks TypeScript and writes the production website to `my-project/dist/`. The preview command serves that build locally.

## Project structure

```text
my-project/
  public/                     Photos, favicon, and project images
  src/
    main.ts                   Application entry point
    data.ts                   Profile, projects, services, and links
    templates.ts              Page markup and project dialogs
    interactions.ts           Navigation, themes, motion, and contact form
    chat.ts                   Portfolio chat and optional AI integration
    icons.ts                  SVG icon definitions
    style.css                 Layout, themes, and responsive styles
  supabase/functions/chat/
    index.ts                  Optional chat backend
  index.html                  Page metadata, fonts, and app shell
  firebase.json               Hosting configuration
  .firebaserc                 Firebase project selection
```

## Customize the content

Edit [`my-project/src/data.ts`](my-project/src/data.ts) to update the profile, skills, projects, services, budget ranges, and social links.

- Place photos, project images, and an optional CV in `my-project/public/`, then reference their paths in `data.ts`.
- Set `profile.formspreeId` to your Formspree form ID, or leave it empty to use the visitor's email app.
- Set `profile.cvUrl` to show the CV download button.
- Update the description, social sharing metadata, and favicon in [`my-project/index.html`](my-project/index.html).
- Adjust the design in [`my-project/src/style.css`](my-project/src/style.css).

## Optional AI chat

With `profile.chatUrl` empty, the chat answers from the portfolio data. To enable AI responses, follow the setup notes in [`my-project/supabase/functions/chat/index.ts`](my-project/supabase/functions/chat/index.ts), deploy the `chat` Edge Function, and set `profile.chatUrl` to its URL.

The function reads `GEMINI_API_KEY` from Supabase secrets. It also supports `GEMINI_MODEL` and `ALLOWED_ORIGINS`. Keep the API key in the backend secrets rather than the frontend source. If AI responses are unavailable, the chat falls back to its built-in answers.

## Hosting

Firebase Hosting is configured to serve `dist/` from the `my-project/` directory. The current configuration selects project `login-a39d3` and hosting site `micdahryl`.

Build the site before deploying through Firebase Hosting. If you use your own Firebase project, update [`my-project/.firebaserc`](my-project/.firebaserc) and [`my-project/firebase.json`](my-project/firebase.json). If you enable AI chat on another domain, update the function's `ALLOWED_ORIGINS` secret as well.

## Contact

- Email: [caybinmicdahryl01@gmail.com](mailto:caybinmicdahryl01@gmail.com)
- GitHub: [miccyyxxmhrga01](https://github.com/miccyyxxmhrga01)
- LinkedIn: [Mic Dahryl Caybin](https://www.linkedin.com/in/mic-dahryl-caybin-6a995a403/)
