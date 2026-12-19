# Design system

## Purpose and visual direction

myNews is a modern, trustworthy and editorial mobile product. The interface
should help people scan current information calmly: readable content first,
clear actions second, decoration last. The first implementation is light mode
only and mobile-first.

Avoid heavy gradients, elevated or bubble-like cards, strong shadows, dense
border treatments and social-network visual clutter. Prefer white surfaces on
a warm-white background, ink-black actions, restrained red accents and generous
whitespace.

## Source of truth

The implementation tokens live in
`front-app/theme/tokens.ts`. New or redesigned screens must consume these
tokens rather than introducing local equivalents. Sprint 11 applies these tokens across the signed-out, onboarding and authenticated screens.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `background` | `#F8F7F5` | Screen background |
| `surface` | `#FFFFFF` | Cards, sheets and controls |
| `primary` | `#111111` | Solid main action |
| `primaryLight` | `#303030` | Pressed primary button |
| `primarySoft` | `#FCE9ED` | Soft red selection and informational background |
| `textPrimary` | `#111111` | Titles and main body copy |
| `textSecondary` | `#575757` | Metadata and supporting copy |
| `textMuted` | `#777777` | Low-priority, non-interactive information |
| `iconDefault` | `#575757` | Inactive functional icons |
| `iconActive` | `#DC0028` | Active or selected functional icons |
| `border` | `#DAD8D5` | Delicate separators and control outlines |
| `success` | `#10B981` | Confirmed success only |
| `favoriteActive` | `#2563EB` | Saved article action |
| `readActive` | `#15803D` | Read article action |
| `error` | `#BC0024` | Errors and destructive feedback only |
| `brandBlack` | `#111111` | Ink-black brand and primary actions |
| `brandRed` | `#DC0028` | Links, selections and active navigation |

Black anchors primary actions and editorial typography. Red highlights selected controls, links and navigation. Checkmarks, text and icons communicate selection, read states and feedback.

## Brand identity

`assets/branding/mynews-logo.png` is the horizontal logo for light surfaces.
Use it sparingly in prominent branding contexts: Welcome, the Login and Register headers, onboarding and the compact Home header. Preserve its 3:1 ratio with `contain`;
it is decorative when adjacent text already identifies the context.

`mynews-logo-inverse.png` is reserved for an existing dark surface. No current
screen uses it. `mynews-mark.png` remains available for future compact brand
contexts and must not replace functional product icons.

The web favicon and the Expo splash image use their dedicated branding assets.
The splash is a centered `contain` logo over `#F8F7F5`. The current app-icon
asset has transparent pixels, so it is not yet suitable for the required
opaque iOS app icon; keep the existing native icon configuration until an
opaque square asset is supplied. Android keeps its existing adaptive-icon
assets until dedicated adaptive artwork is prepared.

## Typography

Inter is loaded once in the root layout using the existing Expo font packages:
Regular (400), Medium (500), SemiBold (600) and Bold (700). The root waits for
those files before rendering the application, avoiding a fallback-font flash.
Screen styles use the shared typography values.

| Style | Size / line height | Weight | Typical use |
| --- | --- | --- | --- |
| `display` | 32 / 38 | 700 | Exceptional top-level editorial emphasis |
| `screenTitle` | 24 / 30 | 700 | Screen title |
| `sectionTitle` | 20 / 26 | 700 | Section heading |
| `cardTitle` | 18 / 24 | 700 | Article title |
| `body` | 16 / 24 | 400 | Main readable text |
| `bodySecondary` | 15 / 22 | 400 | Descriptions and metadata groups |
| `caption` | 12 / 16 | 500 | Source, date and compact labels |
| `button` | 16 / 20 | 600 | Action labels |

Use sentence case, concise labels and a readable line length. Article titles
may span multiple lines; do not reduce their size merely to force one line.

## Spacing and layout

The base spacing scale is `4, 8, 12, 16, 24, 32` (`xs` to `xxl`). Use it for
padding, gaps and vertical rhythm. The default horizontal screen padding is
`24`; compact groups can use `16`. Prefer vertical separation over visible
containers when grouping editorial content.

## Shape, elevation and borders

Use radii of `8`, `12` and `16` (`sm`, `md`, `lg`). Controls and chips normally
use `12`; article cards use `16` when a distinct surface is necessary. Use the
`pill` radius only for compact status or filter chips. Borders are thin and
subtle (`border`); shadows are normally unnecessary. A surface should earn its
border or elevation through interaction or meaningful grouping.

## Iconography

Use the existing `@expo/vector-icons` / Ionicons direction for product icons.
Icons are functional, familiar and paired with labels where an action could be
ambiguous. Default icons use `textSecondary`; selected navigation or primary
actions use `brandRed` or `primary` according to their emphasis. Preserve a practical minimum touch target of 44 × 44 pt
around icon-only actions.

## Shared UI patterns

These patterns are implemented in shared React Native components.

### Actions and buttons

- Primary action: solid `primary` surface, white `button` text, radius `md`.
- Secondary action: red outline and red label.
- Text action: no container, `brandRed` label, reserved for low-emphasis flows.
- Disabled controls reduce emphasis and remain readable; they are not the only
  way to communicate why an action is unavailable.

The implemented `PrimaryButton` supplies a 52 pt primary action with loading
and disabled states. `TextButton` is used for secondary navigation and a
destructive session action. `FormField` pairs a persistent visible label with
one native input and a clear focus border; it is intentionally not a form
framework.

### Language and topic selection

The interface language uses a segmented control. Content languages have
independent selection controls. TopicGrid presents the existing nine topics as
photographic tiles with visible checkmarks and red selected outlines.
Topic photographs and the onboarding introduction are bundled JPG assets
under `front-app/assets/topics`, derived from the approved design concepts.

### Article cards

Home presents the first article as the editorial lead with a large image,
metadata, headline and optional excerpt. Follow-up articles use compact rows
with full-width topic, source and date metadata, a headline and actions on the
left, and a right-aligned thumbnail. Compact headlines use at most three lines
with tail ellipsis and a smaller font for longer titles. Home's follow-up
articles and Saved share the white compact card with a subtle outline and
rounded corners.
Favorite and Read controls are
separate 44 × 44 pt targets with accessible labels. Article images use the
provider images with a neutral fallback.

### Read and Favorite states

Read and Favorite are independent states. An unread article keeps its normal
contrast and strong title with an inactive read check. A read article uses a
slightly softer title or metadata contrast and an active check; it must never
become difficult to read. A non-favorited article uses a bookmark outline; a
favorited article uses a white bookmark on a blue selected background. A read
article uses a white check on a green selected background. The product vocabulary
remains “Favorite”, even when the control is represented by that bookmark.

### Feedback states

Loading uses a clear progress indicator and a stable layout. Empty states
state what is missing and offer one relevant next action when available. Error states use a branded heading and an icon, name the problem in French or English, and offer retry where it is safe. Quota exhaustion offers access to Saved and manual retry. Inline notices preserve the visible articles when a refresh fails.
Success feedback uses `success` sparingly and never as the sole confirmation.
Pressed states use a subtle, momentary contrast change without shifting the
layout. Selected states use color plus a visible selection cue. Disabled states
remain readable and explain unavailable important actions in nearby text.

## Navigation

Three authenticated tabs use red for the active state and neutral text for inactive tabs. All platforms use bottom navigation and the same single-column mobile screen layouts. On Web below 640 px, the application fills the browser viewport. At 640 px and above, a centered, 420 px wide simulated phone frame with a dark bezel, decorative camera and home indicator surrounds the application. Its height follows the available viewport up to 880 px. Scrolling takes place inside the application; resizing the browser preserves the active route. The Web frame is implemented in the platform-specific `app-viewport.web.tsx` and CSS. Home exposes an explicit refresh icon on Web because the native refresh gesture is unavailable there. The root navigation theme uses shared light tokens.

## Accessibility

- Maintain readable contrast for text, controls and selected states.
- Keep body text at 16 px by default and avoid encoding meaning by color only.
- Provide accessible labels for icon-only buttons.
- Preserve 44 × 44 pt touch targets for tap controls.
- Respect screen-reader order: context, content, then actions.
- Test text scaling and long French labels before considering a screen done.

## Native asset follow-up

Before a native release, provide an opaque iOS app-icon export that fills its
square canvas and dedicated Android adaptive foreground, background and
monochrome assets. Verify icon, splash and favicon rendering in native builds
as well as in Expo Go and web.
