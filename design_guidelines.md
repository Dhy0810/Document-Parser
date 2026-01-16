# Design Guidelines: Lean Body Mass Gain Roadmap PoC

## Design Approach

**System**: Material Design principles adapted for fitness/health applications
- Inspired by: MyFitnessPal's data clarity + Notion's structured layouts + Linear's clean interfaces
- Priority: Information hierarchy and data visualization excellence

## Core Design Elements

### Typography
- **Primary Font**: Inter or Noto Sans KR (for Korean text support)
- **Headers**: Bold 600-700 weight, sizes: text-3xl (hero), text-2xl (sections), text-xl (cards)
- **Body**: Regular 400 weight, text-base for content, text-sm for metadata
- **Data/Numbers**: Tabular nums, medium 500 weight for emphasis

### Layout System
**Spacing Units**: Tailwind units 2, 4, 6, 8, 12, 16, 24
- **Desktop**: Two-column layout - Left (input forms) / Right (results output)
- **Mobile**: Single column, stacked vertically (input → output)
- **Container**: max-w-7xl, px-6 md:px-8
- **Card Padding**: p-6 md:p-8
- **Section Gaps**: space-y-6 for forms, space-y-8 for results

### Component Library

**Input Section (Left Panel)**
1. **Gender Selection**: Segmented control buttons (pill-style toggle), prominent at top
2. **Form Cards**: Stacked vertical sections with clear borders/shadows
   - Body Metrics Input (height, weight, BMI, body fat %)
   - Experience Level (chips/radio buttons)
   - Goal Weight Input with period selector (4/8/12 weeks)
   - Target Muscle Areas (multi-select checkbox grid with custom input option)
3. **Validation**: Inline error messages in red below inputs, border highlight on error
4. **Primary CTA**: Large "Generate Roadmap" button, full-width within left panel

**Output Section (Right Panel)**
1. **Summary Cards Grid**: 4 cards in 2x2 grid (single column on mobile)
   - Current Status | Goal Summary
   - Calorie/Macro | Workout Overview
   - Each card: icon + title + key metrics + brief explanation
2. **Charts Section**: 3 visualizations using Recharts
   - Line Chart: 4-12 week weight projection
   - Donut Chart: Daily macro distribution
   - Radar Chart: Muscle group priority visualization
3. **Workout Roadmap**: Accordion/expandable sections
   - Week-by-week structure
   - Exercise cards with: Name / Sets×Reps / Rest / Form tips
   - User-selected muscle groups highlighted/bolded
4. **Meal Plan**: Template cards (A/B/C variations)
   - Time-based meal layout
   - Food items with portions
   - Rationale notes

**UI Patterns**
- Cards: rounded-xl, shadow-md, border border-gray-200
- Inputs: rounded-lg, h-12, focus ring offset
- Buttons: rounded-lg, h-12 min, font-medium
- Chips/Tags: rounded-full, px-4 py-2
- Sections: Clear visual separation with bg-gray-50 alternation

### Visual Hierarchy
- **Level 1**: Service title + tagline (header)
- **Level 2**: Section headers (Input Forms vs Results)
- **Level 3**: Card titles, Chart titles
- **Level 4**: Input labels, List items
- **Level 5**: Helper text, Explanatory notes

### Data Display
- **Numbers**: Large display font for key metrics (text-4xl for goals)
- **Tables**: Zebra striping for exercise routines
- **Lists**: Bulleted for food items, numbered for workout sequences
- **Progress Indicators**: Subtle background bars for macro percentages

### Responsive Breakpoints
- **Mobile** (<768px): Single column, full-width cards, stacked charts
- **Tablet** (768-1024px): Maintain 2-column where possible
- **Desktop** (>1024px): Full side-by-side layout

### Accessibility
- All inputs with proper labels and aria-labels
- Form validation with clear error messages
- Keyboard navigation support
- Sufficient contrast ratios (WCAG AA minimum)
- Focus indicators on all interactive elements

### State Management
- **Empty State**: Placeholder in right panel before generation
- **Loading State**: Skeleton screens during calculation
- **Error State**: Friendly messages with retry options
- **Success State**: Smooth transition to populated results

### Images
**No hero image required** - This is a utility-focused dashboard application. All visual interest comes from:
- Chart visualizations (primary visual elements)
- Iconography for muscle groups and metrics
- Structured data presentation