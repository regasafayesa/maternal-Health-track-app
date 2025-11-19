# Shared Care Component - Configuration Guide

## Overview
The Shared Care component is designed for both mothers and medical personnel, providing side-by-side guidance and checklists for pregnancy care, danger signs, ANC visits, immunization, and documentation.

## Amharic Translation

### How to Add Amharic Translations

The component is prepared for Amharic translations but currently uses English placeholder text. To add Amharic translations:

1. **Text Content Structure**: All user-facing text is in plain language and can be easily replaced.

2. **Translation Locations**:
   - `SharedCare.jsx`: Main component text (title, labels, placeholders)
   - `DangerCard.jsx`: Danger signs descriptions and actions
   - `VisitCard.jsx`: ANC visit instructions
   - `ImmunizationCard.jsx`: Immunization schedule and guidance
   - `DocNoteModal.jsx`: Documentation form labels

3. **Language Toggle**: The language toggle button is already implemented. To add translations:
   ```javascript
   // In SharedCare.jsx
   const texts = {
     english: {
       title: 'Shared Care (Mother & Clinician)',
       // ... other texts
     },
     amharic: {
       title: 'የጋራ እንክብካቤ (እናት እና ክሊኒካዊ ሰራተኛ)',
       // ... other texts
     }
   };
   ```

4. **Replace Hardcoded Text**: Replace all hardcoded strings with references to the `texts[language]` object based on the current language state.

## Emergency Contact Configuration

### Setting Emergency Phone Number

The emergency phone number is configured in `SharedCare.jsx`:

```javascript
// Line ~30 in SharedCare.jsx
const EMERGENCY_PHONE = '911'; // TODO: Make this configurable via settings
```

To make it configurable:

1. **Option 1: Environment Variable**
   ```javascript
   const EMERGENCY_PHONE = process.env.REACT_APP_EMERGENCY_PHONE || '911';
   ```
   Then set in `.env` file:
   ```
   REACT_APP_EMERGENCY_PHONE=117
   ```

2. **Option 2: Settings Component**
   Create a settings modal where users can configure the emergency number, and save to localStorage.

3. **Option 3: Hardcode for Ethiopia**
   ```javascript
   const EMERGENCY_PHONE = '117'; // Ethiopian emergency number
   ```

## LocalStorage Data Structure

The component saves the following to localStorage:

- **`motherName`**: String - Mother's name
- **`clinicianNotes`**: JSON object with keys:
  - `anc`: String - Notes for ANC visits
  - `immunization`: String - Notes for immunizations
  - Additional section notes as needed

### Clearing Data

Users can clear all local data using the "Clear Local Data" button, which removes:
- motherName
- clinicianNotes
- visitRecords (if implemented)

## Export Features

### PDF Export (Print)
- Uses browser's print dialog
- Print styles are included in `SharedCare.css` (@media print)
- Hides action buttons and toggles for clean printing

### JSON Export
- Generates visit summary as JSON file
- Includes: timestamp, mother name, GA, EDD, notes, referral data
- Downloadable file: `visit-summary-{timestamp}.json`

## Print/PDF Layout

Print styles ensure:
- Both columns visible on printed page
- Section cards don't break across pages
- Clean, readable format for patient records

## Component Structure

```
SharedCare.jsx (Main component)
├── DangerCard.jsx (8 danger signs)
├── VisitCard.jsx (WHO 8 ANC contacts)
├── ImmunizationCard.jsx (EPI schedule)
└── DocNoteModal.jsx (Referral note generator)
```

## Safety Disclaimer

The component includes a safety disclaimer at the bottom:
> "This tool is for informational support only. Always follow facility protocols and national MOH guidance. Consult with qualified healthcare providers for medical decisions."

## Testing

### Next ANC Contact Highlighting
The component automatically highlights the next upcoming ANC contact based on GA. Test with:
- GA < 12 weeks → Contact 1 highlighted
- GA 15 weeks → Contact 2 highlighted
- GA 25 weeks → Contact 3 highlighted
- etc.

### Catch-Up Vaccination Helper
Test the immunization catch-up calculator with various ages and past dose combinations.

## Customization

### Styling
All styles are in `SharedCare.css`. Key classes:
- `.mother-column` / `.clinician-column`: Side-by-side columns
- `.section-card`: Individual section containers
- `.column-badge`: Badge styling for Mother/Clinician labels

### Adding New Sections
1. Create new component in `shared-care/` folder
2. Import and add to `SharedCare.jsx`
3. Follow existing column structure (mother/clinician)

## Notes

- All medical language is conservative and non-prescriptive
- No dosages or detailed prescriptions visible to mothers
- Clinician sections contain protocol steps but avoid requiring supervised training
- Component is non-destructive - doesn't modify existing pages

