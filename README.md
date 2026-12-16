# Mic Dahryl Caybin | Portfolio

My personal portfolio as an AI Engineer, Full Stack Developer, and UI Specialist from Sikatuna, Bohol, Philippines. It brings together my projects, skills, services, and ways to get in touch.

## Explore the site

- **Home** features a rotating glass cube over three headlines. Use the arrows, side dots, or arrow keys while a slide control has focus. Click or tap the cube to pause or play. Each slide links to a section of the portfolio.
- **Works** features four projects and lists the rest below. Each opens a dialog with details, technologies and available links.
- **Lab** groups skills by discipline and includes expandable services and process sections.
- **About** includes a biography, work availability, the time in Bohol, contact links and a dated GitHub contribution calendar.
- **Contact Me** opens the Formspree inquiry form. **Ask me anything** opens the chat with built-in answers and optional AI responses.

Use Alt+K for chat, Alt+M for the form, Alt+C to copy the email address and Escape to close a dialog. The footer theme switch applies to the content and dialogs. The header and home artwork stay dark. Motion effects respect the device’s reduced-motion setting.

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
  public/                     Glass animation fallbacks, monogram, projects and local fonts
  scripts/update-activity.mjs GitHub calendar refresh script
  src/
    main.ts                   Application entry point
    activity.json             Public GitHub contribution snapshot
    data.ts                   Profile, projects, services, and links
    templates.ts              Page markup and project dialogs
    interactions.ts           Navigation, themes, dialogs and contact form
    showcase.ts               Slides, playback and the fallback for software rendering
    cube.ts                   WebGL 2 renderer, type texture and rotation timing
    glass.frag                Glass refraction, dispersion and edge reflections
    motion.ts                 Opening, scroll reveals and project card interaction
    motion.css                Opening, hover and focus animations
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

- Place project images and an optional CV in `my-project/public/`, then reference their paths in `data.ts`.
- Set `profile.formspreeId` to your Formspree form ID, or leave it empty to use the visitor's email app.
- Set `profile.cvUrl` to show the CV download button.
- Update the description, social sharing metadata, and favicon in [`my-project/index.html`](my-project/index.html).
- Adjust the design in [`my-project/src/style.css`](my-project/src/style.css).

## Glass cube

The opening artwork uses Poppins and a custom WebGL 2 shader. For [the motion reference](https://pin.it/6Yet1ZNy8), the central slide uses the “Explore New Ideas” headline. The cube interpolates between poses over a ten-second loop. Pointer movement gently adjusts its tilt. The render loop stops outside the viewport.

Browsers without accelerated WebGL use local silent renders in `public/glass/`. These are alternate renders of the same cube and headlines. The fallback only loads a video when playback is active. With reduced motion enabled, the first pose stays still until the visitor opts into playback. When changing the slide words or cube artwork, update the corresponding MP4 loop and WebP still as well.

## GitHub activity

The calendar uses a local snapshot with a visible date range. It loads without a token or a request from the visitor’s browser. To refresh the snapshot, run the following commands from `my-project/` with Node.js 22.18 or later.

```sh
node scripts/update-activity.mjs
npm run build
```

The script reads the GitHub link in `profile.socials` and uses the public contribution calendar. If GitHub changes its markup or the response is incomplete, the previous snapshot is kept.

## Optional AI chat

With `profile.chatUrl` empty, the chat answers from the portfolio data. To enable AI responses, follow the setup notes in [`my-project/supabase/functions/chat/index.ts`](my-project/supabase/functions/chat/index.ts), deploy the `chat` Edge Function, and set `profile.chatUrl` to its URL.

The function reads `GEMINI_API_KEY` from Supabase secrets. It also supports `GEMINI_MODEL` and `ALLOWED_ORIGINS`. Keep the API key in the backend secrets rather than the frontend source. If AI responses are unavailable, the chat falls back to its built-in answers.

## Hosting

Firebase Hosting is configured to serve `dist/` from the `my-project/` directory. The current configuration selects project `login-a39d3` and hosting site `micdahryl`.

Build the site before deploying through Firebase Hosting. If you use your own Firebase project, update [`my-project/.firebaserc`](my-project/.firebaserc) and [`my-project/firebase.json`](my-project/firebase.json). If you enable AI chat on another domain, update the function's `ALLOWED_ORIGINS` secret as well.

## Contact

- Email: [caybinmicdahryl@gmail.com](mailto:caybinmicdahryl@gmail.com)
- GitHub: [miccyyxxmhrga01](https://github.com/miccyyxxmhrga01)
- LinkedIn: [Mic Dahryl Caybin](https://www.linkedin.com/in/mic-dahryl-caybin-6a995a403/)
