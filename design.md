# UI/UX Design Guidelines

> A practical design system for building clean, modern, accessible, and user-friendly interfaces.

## 1. Design Philosophy

Build interfaces that are:

- **Simple:** Avoid unnecessary elements, decorations, and visual noise.
- **Intuitive:** Users should understand how to use the interface without instructions.
- **Consistent:** Maintain the same design language across every page and component.
- **Responsive:** Work naturally on mobile, tablet, laptop, and desktop.
- **Accessible:** Prioritize readable typography, sufficient contrast, keyboard navigation, and clear interaction states.
- **Functional:** Every visual element should serve a purpose.

**Core principle:** Prioritize usability over visual complexity. Do not sacrifice user experience for aesthetics.

## 2. Color System

Use orange as the primary brand color, supported by a clean white background and neutral gray tones.

### Primary Colors

| Token | Color | Usage |
|---|---|---|
| Primary | `#F97316` | Main brand color, primary buttons, active states |
| Primary Hover | `#EA580C` | Hover and pressed states |
| Primary Light | `#FFF7ED` | Subtle backgrounds, highlights |
| Primary Border | `#FED7AA` | Orange-tinted borders |

### Neutral Colors

| Token | Color | Usage |
|---|---|---|
| Background | `#FFFFFF` | Main application background |
| Surface | `#FFFFFF` | Cards, dialogs, panels |
| Surface Secondary | `#F9FAFB` | Secondary sections and muted surfaces |
| Border | `#E5E7EB` | Dividers, inputs, card borders |
| Text Primary | `#111827` | Headings and important text |
| Text Secondary | `#6B7280` | Descriptions and supporting text |
| Text Muted | `#9CA3AF` | Placeholders and less important information |

### Semantic Colors

- Success: `#16A34A`
- Warning: `#D97706`
- Error: `#DC2626`
- Information: `#2563EB`

### Color Rules

- White must remain the dominant background color.
- Use orange strategically to guide attention.
- Do not make every button, icon, or section orange.
- Maintain sufficient contrast between text and backgrounds.
- Avoid unnecessary gradients, colorful backgrounds, and excessive shadows.
- Use semantic colors consistently.

## 3. Typography

Use a clean, modern, highly readable sans-serif font.

Preferred font stack:

```css
font-family: Inter, ui-sans-serif, system-ui, sans-serif;
```

Typography guidelines:

| Element | Size | Weight |
|---|---|---|
| Page heading | 28–36px | 700 |
| Section heading | 20–24px | 600 |
| Card heading | 16–18px | 600 |
| Body text | 14–16px | 400 |
| Supporting text | 12–14px | 400 |
| Button text | 14–16px | 500–600 |

Rules:
- Establish a clear visual hierarchy.
- Avoid excessively large headings.
- Keep paragraphs short and readable.
- Use consistent line heights (1.5–1.7 for body text).
- Avoid using too many font weights or font sizes.

## 4. Layout and Spacing

Use a consistent spacing system based on multiples of 4px.

| Token | Size |
|---|---|
| xs | 4px |
| sm | 8px |
| md | 12px |
| base | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| 3xl | 64px |

Layout rules:

- Use generous whitespace.
- Keep content aligned to a consistent grid.
- Avoid unnecessarily wide text content.
- Use a centered content container where appropriate.
- Maintain consistent horizontal and vertical spacing.
- Group related information visually.
- Avoid overcrowding cards and sections.

Suggested maximum content width: `1200px`, depending on the page.

## 5. Components

All components must follow a consistent visual language.

### Buttons

- Primary buttons use the primary orange color.
- Secondary buttons use white or neutral backgrounds.
- Destructive actions use the error color.
- Use clear, action-oriented labels.
- Provide hover, active, disabled, and focus states.
- Avoid unnecessary button variations.

Suggested styling:
- Height: 40–44px.
- Horizontal padding: 16px.
- Border radius: 8px.
- Font weight: 500–600.

### Cards

- White background.
- Subtle neutral border.
- Border radius: 10–12px.
- Padding: 16–24px.
- Minimal or no shadow.

Cards should group related content, not simply decorate the page.

### Inputs and Forms

- Clear labels above inputs.
- Visible focus states using the primary color.
- Helpful placeholder text.
- Clear validation and error messages.
- Consistent input heights (40–44px).
- Never rely on placeholders as the only labels.

### Navigation

- Keep navigation predictable and easy to understand.
- Clearly distinguish active navigation items.
- Use recognizable icons where appropriate.
- Avoid excessive navigation options.
- On mobile, use a suitable compact navigation pattern.

### Dialogs and Modals

- Use only when necessary.
- Keep content focused on one task.
- Include clear close and cancel actions.
- Avoid nested dialogs.

## 6. Border Radius and Shadows

Use consistent, subtle rounded corners.

| Element | Radius |
|---|---|
| Small controls | 6px |
| Inputs and buttons | 8px |
| Cards | 12px |
| Dialogs | 16px |
| Pills and badges | 999px |

Shadows should be subtle and functional.

Avoid:
- Heavy drop shadows.
- Excessive glassmorphism.
- Excessive rounded containers.
- Decorative borders without purpose.

## 7. Icons and Visual Assets

- Use one consistent icon library throughout the application.
- Prefer Lucide icons when available.
- Use icons that communicate recognizable actions.
- Keep icon sizes consistent (16–24px).
- Do not mix emoji with professional interface icons.
- Avoid using icons without a clear purpose.
- Use illustrations only when they improve understanding.

## 8. Interaction and Feedback

Every interactive element must communicate its state.

Support:

- Hover states.
- Active and pressed states.
- Keyboard focus states.
- Disabled states.
- Loading states.
- Success feedback.
- Error feedback.
- Empty states.

Guidelines:

- Show loading indicators during asynchronous operations.
- Prevent accidental duplicate submissions.
- Provide meaningful error messages.
- Confirm destructive actions when appropriate.
- Give users feedback after completing important actions.
- Avoid interactions that unexpectedly change the layout.

## 9. Responsive Design

Design mobile-first, then progressively enhance the layout for larger screens.

### Mobile
- Single-column layouts where appropriate.
- Comfortable touch targets (minimum 44×44px).
- Compact and accessible navigation.
- Avoid horizontal scrolling unless essential.
- Ensure forms and buttons fit the viewport.

### Tablet
- Use flexible grids.
- Maintain readable spacing.
- Avoid unnecessarily stretched content.

### Desktop
- Use available space efficiently.
- Keep content within a reasonable maximum width.
- Use multi-column layouts only when they improve usability.

Test at approximately:
- Mobile: 320–480px.
- Tablet: 481–1024px.
- Desktop: 1025px and above.

## 10. Animation and Motion

Keep animations minimal, smooth, and purposeful.

- Prefer transitions between 150–250ms.
- Use subtle hover transitions.
- Avoid unnecessary page animations.
- Avoid excessive parallax and scroll effects.
- Do not animate elements simply to make the interface look impressive.
- Respect `prefers-reduced-motion`.
- Avoid heavy animation libraries unless genuinely necessary.

Performance and usability take priority over animation.

## 11. Accessibility

Follow WCAG 2.2 AA principles wherever practical.

- Use semantic HTML.
- Provide accessible labels for inputs.
- Maintain sufficient color contrast.
- Support keyboard navigation.
- Make focus indicators visible.
- Provide alternative text for meaningful images.
- Do not communicate information through color alone.
- Use appropriate ARIA attributes when native HTML semantics are insufficient.

## 12. UX Writing

Use clear, natural, human-readable language.

- Prefer short and descriptive labels.
- Use action-oriented button text.
- Avoid technical jargon in user-facing interfaces.
- Explain errors in a way users can understand.
- Make empty states helpful.
- Avoid unnecessary confirmation messages.

Example:

Bad: `Error 400: Invalid request`

Good: `We couldn't process your request. Please check your information and try again.`

## 13. Implementation Guidelines for AI Coding Agents

These rules must be followed when implementing the interface.

1. Inspect the existing project structure before making changes.
2. Identify the framework, styling approach, and existing component library.
3. Follow the project's existing architecture and conventions.
4. Reuse existing components before creating new ones.
5. Centralize design tokens and reusable styles.
6. Avoid duplicating CSS and component logic.
7. Keep components small, reusable, and easy to maintain.
8. Use semantic HTML and accessible patterns.
9. Do not introduce unnecessary dependencies.
10. Do not replace existing functionality just to simplify the UI.
11. Preserve existing business logic and application behavior.
12. Avoid placeholder content when real application data is available.
13. Ensure all visible interactive controls actually work.
14. Check responsive behavior before considering the task complete.

### Framework Independence

These guidelines are framework-agnostic.

Adapt them to the existing stack, whether it uses:
- React / Next.js
- Vue / Nuxt
- Svelte / SvelteKit
- Angular
- HTML, CSS, and JavaScript
- Other modern frontend frameworks

Do not introduce a new framework or styling library simply because it is familiar.

## 14. Things to Avoid

Do not introduce these patterns without a clear usability reason:

- Overdesigned dashboards.
- Unnecessary gradients.
- Excessive glassmorphism.
- Too many cards and nested containers.
- Random spacing and inconsistent typography.
- Excessive animations.
- Unnecessary floating elements.
- Huge hero sections that push useful content below the fold.
- Unnecessary decorative icons.
- Inconsistent button styles.
- Fake interactive elements.
- Overcomplicated navigation.
- Unnecessary dependencies.

## 15. Definition of Done

Before completing any UI/UX implementation, verify:

- [ ] The interface is clean and visually consistent.
- [ ] Orange is used as the primary accent color.
- [ ] White remains the dominant background.
- [ ] Typography is readable and consistent.
- [ ] Spacing and alignment are consistent.
- [ ] All interactive elements work.
- [ ] Loading, empty, success, and error states are handled where relevant.
- [ ] Mobile, tablet, and desktop layouts work.
- [ ] Keyboard navigation and focus states work.
- [ ] No unnecessary dependencies were introduced.
- [ ] Existing functionality has been preserved.
- [ ] No obvious layout overflow or visual bugs remain.

---

## Final Instruction to AI Agents

Build a UI that feels natural, polished, and effortless to use.

Do not interpret modern design as adding more visual effects, animations, gradients, or components.

**Less visual noise. More clarity. Better usability.**

When making design decisions, always prioritize:

1. User experience.
2. Accessibility.
3. Clarity and consistency.
4. Performance.
5. Visual aesthetics.

Use these guidelines as the default design system unless the project has explicit requirements that justify a different approach.